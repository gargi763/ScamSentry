import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { DEFAULT_SETTINGS, RISK_LEVELS, STORAGE_KEYS } from '../utils/constants'
import { INITIAL_HISTORY } from '../data/initialHistory'
import { INITIAL_SIMULATED_NOTIFICATIONS } from '../data/sampleNotifications'
import { getWelcomeMessage, buildContextSummaryReply } from '../data/assistantResponses'

const ScamSentryContext = createContext(null)

function safeRead(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    return parsed ?? fallback
  } catch {
    return fallback
  }
}

export function ScamSentryProvider({ children }) {
  const [history, setHistory] = useState(() => safeRead(STORAGE_KEYS.HISTORY, INITIAL_HISTORY))
  const [settings, setSettings] = useState(() => {
    const stored = safeRead(STORAGE_KEYS.SETTINGS, null)
    if (!stored) return DEFAULT_SETTINGS
    return {
      ...DEFAULT_SETTINGS,
      ...stored,
      supportedApps: {
        ...DEFAULT_SETTINGS.supportedApps,
        ...(stored.supportedApps || {}),
      },
    }
  })
  const [notifications, setNotifications] = useState(() =>
    safeRead(STORAGE_KEYS.NOTIFICATIONS, INITIAL_SIMULATED_NOTIFICATIONS)
  )
  const [assistantLanguage, setAssistantLanguage] = useState(() =>
    safeRead(STORAGE_KEYS.ASSISTANT_LANG, 'en')
  )
  const [assistantMessages, setAssistantMessages] = useState(() => {
    const stored = safeRead(STORAGE_KEYS.ASSISTANT_MESSAGES, null)
    return Array.isArray(stored) && stored.length > 0 ? stored : [getWelcomeMessage('en')]
  })
  const [assistantContext, setAssistantContext] = useState(null)
  const [drawerInvestigation, setDrawerInvestigation] = useState(null)
  const [toast, setToast] = useState(null)

  // Persist to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history))
    } catch {
      // ignore storage quota errors
    }
  }, [history])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings))
    } catch {
      // ignore
    }
  }, [settings])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications))
    } catch {
      // ignore
    }
  }, [notifications])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ASSISTANT_LANG, JSON.stringify(assistantLanguage))
    } catch {
      // ignore
    }
  }, [assistantLanguage])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ASSISTANT_MESSAGES, JSON.stringify(assistantMessages))
    } catch {
      // ignore
    }
  }, [assistantMessages])

  const showToast = useCallback((message, tone = 'info') => {
    const id = Date.now()
    setToast({ id, message, tone })
    setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev))
    }, 3400)
  }, [])

  const addInvestigation = useCallback((entry) => {
    if (!entry) return
    setHistory((prev) => [entry, ...prev])
    if (['WhatsApp', 'SMS', 'Email', 'Financial Alert'].includes(entry.source)) {
      setSettings((prev) => ({
        ...prev,
        lastNotificationAnalysedAt: entry.timestamp || new Date().toISOString(),
      }))
    }
  }, [])

  const deleteInvestigation = useCallback((id) => {
    setHistory((prev) => prev.filter((item) => item.id !== id))
    setDrawerInvestigation((prev) => (prev && prev.id === id ? null : prev))
    showToast('Investigation removed from local history.', 'info')
  }, [showToast])

  const clearHistory = useCallback(() => {
    setHistory([])
    setDrawerInvestigation(null)
    showToast('Local investigation history cleared.', 'info')
  }, [showToast])

  const updateSettings = useCallback((patch) => {
    setSettings((prev) => ({ ...prev, ...patch }))
  }, [])

  const toggleSupportedApp = useCallback((appId) => {
    setSettings((prev) => {
      const current = prev.supportedApps[appId]
      if (!current) return prev
      return {
        ...prev,
        supportedApps: {
          ...prev.supportedApps,
          [appId]: { ...current, enabled: !current.enabled },
        },
      }
    })
  }, [])

  const setAndroidPermission = useCallback((granted) => {
    const now = new Date().toISOString()
    setSettings((prev) => ({
      ...prev,
      androidPermissionGranted: granted,
      monitoringEnabled: granted ? true : false,
      lastSyncAt: granted ? now : prev.lastSyncAt,
    }))
    showToast(
      granted
        ? 'Simulated Android notification access connected (demo only).'
        : 'Simulated notification access disconnected.',
      granted ? 'success' : 'info'
    )
  }, [showToast])

  const syncNotificationsDemo = useCallback(() => {
    setSettings((prev) => ({ ...prev, lastSyncAt: new Date().toISOString() }))
    showToast('Simulated notification feed refreshed.', 'info')
  }, [showToast])

  const markNotificationAnalysed = useCallback((notifId, investigationId, riskLevel, riskScore) => {
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === notifId
          ? { ...n, analysed: true, investigationId, riskLevel, riskScore }
          : n
      )
    )
  }, [])

  const addSimulatedNotification = useCallback((notif) => {
    setNotifications((prev) => [notif, ...prev])
    setSettings((prev) => ({ ...prev, lastSyncAt: new Date().toISOString() }))
  }, [])

  const clearNotificationFeed = useCallback(() => {
    setNotifications([])
    showToast('Simulated notification queue cleared.', 'info')
  }, [showToast])

  const resetNotificationFeed = useCallback(() => {
    setNotifications(INITIAL_SIMULATED_NOTIFICATIONS)
    showToast('Sample notification feed restored.', 'info')
  }, [showToast])

  const openAssistantWithContext = useCallback((investigation) => {
    if (!investigation) return
    const ctx = {
      id: investigation.id,
      source: investigation.source || 'Analysis',
      originalMessage: investigation.originalMessage || investigation.input || investigation.payload || '',
      riskScore: investigation.riskScore ?? 0,
      riskLevel: investigation.riskLevel || RISK_LEVELS.SAFE,
      scamCategory: investigation.scamCategory || investigation.classification || 'General',
      evidence: investigation.evidence || [],
      recommendations: investigation.recommendations || [],
    }
    setAssistantContext(ctx)
    const contextReply = {
      id: `ctx_${Date.now()}`,
      role: 'assistant',
      timestamp: new Date().toISOString(),
      text: buildContextSummaryReply(ctx, assistantLanguage),
      language: assistantLanguage,
      attachedContextId: ctx.id,
    }
    setAssistantMessages((prev) => [...prev, contextReply])
  }, [assistantLanguage])

  const clearAssistantContext = useCallback(() => {
    setAssistantContext(null)
  }, [])

  const clearAssistantChat = useCallback(() => {
    setAssistantMessages([getWelcomeMessage(assistantLanguage)])
    setAssistantContext(null)
    showToast('Conversation cleared.', 'info')
  }, [assistantLanguage, showToast])

  const resetDemoData = useCallback(() => {
    setHistory(INITIAL_HISTORY)
    setNotifications(INITIAL_SIMULATED_NOTIFICATIONS)
    setSettings(DEFAULT_SETTINGS)
    setAssistantMessages([getWelcomeMessage('en')])
    setAssistantLanguage('en')
    setAssistantContext(null)
    showToast('Prototype reset to initial demonstration data.', 'success')
  }, [showToast])

  const stats = useMemo(() => {
    const total = history.length
    const threats = history.filter((item) => item.riskScore >= 60).length
    const suspicious = history.filter((item) => item.riskScore >= 30 && item.riskScore < 60).length
    const safe = history.filter((item) => item.riskScore < 30).length
    const avgScore = total > 0 ? Math.round(history.reduce((s, item) => s + item.riskScore, 0) / total) : 0
    return { total, threats, suspicious, safe, avgScore }
  }, [history])

  const value = {
    history,
    stats,
    settings,
    notifications,
    assistantLanguage,
    setAssistantLanguage,
    assistantMessages,
    setAssistantMessages,
    assistantContext,
    setAssistantContext,
    drawerInvestigation,
    setDrawerInvestigation,
    toast,
    showToast,
    addInvestigation,
    deleteInvestigation,
    clearHistory,
    updateSettings,
    toggleSupportedApp,
    setAndroidPermission,
    syncNotificationsDemo,
    markNotificationAnalysed,
    addSimulatedNotification,
    clearNotificationFeed,
    resetNotificationFeed,
    openAssistantWithContext,
    clearAssistantContext,
    clearAssistantChat,
    resetDemoData,
  }

  return (
    <ScamSentryContext.Provider value={value}>
      {children}
    </ScamSentryContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useScamSentry() {
  const ctx = useContext(ScamSentryContext)
  if (!ctx) throw new Error('useScamSentry must be used inside ScamSentryProvider')
  return ctx
}
