import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BellRing,
  ShieldCheck,
  Smartphone,
  MessageSquare,
  Mail,
  MessagesSquare,
  RefreshCw,
  Trash2,
  EyeOff,
  Play,
  Eye,
  BotMessageSquare,
  Lock,
  CheckCircle2,
  Plus,
  RotateCcw,
  X,
  ArrowRight,
} from 'lucide-react'
import { useScamSentry } from '../context/ScamSentryContext'
import { analyzeMessage } from '../engine/detectionEngine'
import { EXTRA_SIMULATED_NOTIFICATIONS } from '../data/sampleNotifications'
import RiskBadge from '../components/RiskBadge'
import RiskGauge from '../components/RiskGauge'
import HighlightedMessage from '../components/HighlightedMessage'
import SimulationBanner from '../components/SimulationBanner'
import ConfirmModal from '../components/ConfirmModal'
import { formatRelativeTime, formatTimestamp } from '../utils/constants'

const WORKFLOW_STEPS = [
  'Install Android App',
  'Privacy Explanation',
  'User Grants OS Access',
  'NotificationListenerService',
  'Filter Supported Apps',
  'Extract Visible Text',
  'Local Detection Engine',
  'Alert & Explain Evidence',
]

const APP_ICONS = {
  whatsapp: MessageSquare,
  sms: MessagesSquare,
  email: Mail,
  other: BellRing,
}

export default function NotificationProtection() {
  const navigate = useNavigate()
  const {
    settings,
    notifications,
    history,
    toggleSupportedApp,
    updateSettings,
    setAndroidPermission,
    syncNotificationsDemo,
    markNotificationAnalysed,
    addSimulatedNotification,
    clearNotificationFeed,
    resetNotificationFeed,
    addInvestigation,
    setDrawerInvestigation,
    openAssistantWithContext,
    showToast,
  } = useScamSentry()

  const [selectedNotifId, setSelectedNotifId] = useState(notifications[0]?.id || null)
  const [liveReport, setLiveReport] = useState(null)
  const [permissionModalOpen, setPermissionModalOpen] = useState(false)
  const [clearModalOpen, setClearModalOpen] = useState(false)
  const [extraIndex, setExtraIndex] = useState(0)

  const selectedNotif = notifications.find((n) => n.id === selectedNotifId) || notifications[0] || null
  const isConnected = settings.androidPermissionGranted

  const handleAnalyseNotification = (notif) => {
    if (!notif) return
    setSelectedNotifId(notif.id)

    if (!notif.previewAvailable || !notif.message.trim()) {
      setLiveReport(null)
      showToast('Notification preview is hidden — ScamSentry will never invent missing content.', 'warning')
      return
    }

    const report = analyzeMessage({
      text: notif.message,
      source: notif.source,
      sender: notif.sender,
    })

    setLiveReport(report)
    addInvestigation(report)
    markNotificationAnalysed(notif.id, report.id, report.riskLevel, report.riskScore)
    showToast(
      `Analysed ${notif.source} notification: ${report.riskLevel} (${report.riskScore}/100)`,
      report.riskScore >= 60 ? 'warning' : 'success'
    )
  }

  const handleSimulateIncoming = () => {
    const template = EXTRA_SIMULATED_NOTIFICATIONS[extraIndex % EXTRA_SIMULATED_NOTIFICATIONS.length]
    setExtraIndex((i) => i + 1)
    const newNotif = {
      ...template,
      id: `notif_sim_${Date.now()}`,
      timestamp: new Date().toISOString(),
      analysed: false,
      investigationId: null,
    }
    addSimulatedNotification(newNotif)
    setSelectedNotifId(newNotif.id)
    setLiveReport(null)
    showToast(`Simulated ${template.source} notification received.`, 'info')
  }

  const handleViewExistingInvestigation = (notif) => {
    const match = history.find((item) => item.id === notif.investigationId)
    if (match) {
      setDrawerInvestigation(match)
    } else {
      handleAnalyseNotification(notif)
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header + Simulation Notice */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-cyan-400">
            <Smartphone className="w-3.5 h-3.5" />
            <span>Android NotificationListenerService Architecture</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-50">
            Notification Protection
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl">
            Simulated demonstration of how ScamSentry&apos;s planned Kotlin Android app monitors incoming notification banners without decrypting WhatsApp chats or scraping the web DOM.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSimulateIncoming}
          className="ss-btn-primary inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm shrink-0"
        >
          <Plus className="w-4 h-4" />
          Simulate Incoming Notification
        </button>
      </div>

      <SimulationBanner label="Simulated Android Feed">
        A web browser cannot request Android <code className="font-mono text-[11px]">BIND_NOTIFICATION_LISTENER_SERVICE</code> permission or monitor real device notifications. All permissions, sync states, and notification items below are interactive demonstrations. WhatsApp messages remain end-to-end encrypted — ScamSentry only plans to inspect text exposed in notification previews.
      </SimulationBanner>

      {/* Proposed Workflow Strip */}
      <section className="ss-card p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Proposed Real Android Workflow (Future Kotlin App)
          </h2>
          <span className="text-[11px] font-mono text-violet-300">No Chrome Extension · No DOM Scraping</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-2">
          {WORKFLOW_STEPS.map((step, idx) => (
            <div
              key={step}
              className="rounded-xl bg-[#070B14]/75 border border-slate-800 px-2.5 py-2.5 flex flex-col gap-1.5"
            >
              <span className="font-mono text-[10px] font-semibold text-cyan-400">
                0{idx + 1}
              </span>
              <span className="text-[11px] font-medium text-slate-200 leading-snug">
                {step}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* A. Permission Card & B. Supported Applications */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* A. Permission Card */}
        <div className="xl:col-span-5 ss-card p-5 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`p-2.5 rounded-xl border ${
                    isConnected
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                      : 'bg-slate-800/80 border-slate-700 text-slate-400'
                  }`}
                >
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-slate-100">
                    Android Notification Access
                  </h2>
                  <p className="text-xs text-slate-400">Simulated permission state</p>
                </div>
              </div>

              <span
                className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
                  isConnected
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                    : 'bg-amber-500/12 text-amber-300 border-amber-500/25'
                }`}
              >
                {isConnected ? 'Connected (Demo)' : 'Disconnected'}
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              On Android, users explicitly enable ScamSentry inside{' '}
              <span className="text-slate-100 font-medium">
                Settings → Security &amp; Privacy → Notification access
              </span>
              . Only notification text exposed by supported apps is analysed locally.
            </p>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl bg-[#070B14]/75 border border-slate-800 p-3">
                <div className="text-slate-500 mb-0.5">Monitor Toggle</div>
                <div className={`font-semibold ${settings.monitoringEnabled ? 'text-emerald-300' : 'text-slate-400'}`}>
                  {settings.monitoringEnabled ? 'Enabled (Demo)' : 'Disabled'}
                </div>
              </div>
              <div className="rounded-xl bg-[#070B14]/75 border border-slate-800 p-3">
                <div className="text-slate-500 mb-0.5">Last Sync</div>
                <div className="font-mono text-slate-200">
                  {settings.lastSyncAt ? formatRelativeTime(settings.lastSyncAt) : 'Not synced'}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-800/80">
            {!isConnected ? (
              <button
                type="button"
                onClick={() => setPermissionModalOpen(true)}
                className="ss-btn-primary px-4 py-2 text-xs sm:text-sm flex-1"
              >
                Simulate Enable Protection
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={syncNotificationsDemo}
                  className="ss-btn-secondary px-3.5 py-2 text-xs inline-flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Sync Demo Feed
                </button>
                <button
                  type="button"
                  onClick={() => setAndroidPermission(false)}
                  className="px-3.5 py-2 text-xs font-medium rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 transition-colors"
                >
                  Disconnect Demo
                </button>
              </>
            )}
          </div>
        </div>

        {/* B. Supported Applications */}
        <div className="xl:col-span-7 ss-card p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">Supported Notification Sources</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Choose which apps ScamSentry filters inside the simulated feed
              </p>
            </div>
            <span className="text-[11px] font-mono text-slate-500">Minimum necessary access</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Object.values(settings.supportedApps).map((app) => {
              const Icon = APP_ICONS[app.id] || BellRing
              return (
                <div
                  key={app.id}
                  className="rounded-xl bg-[#070B14]/70 border border-slate-800 p-3.5 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div className="p-2 rounded-lg bg-slate-800/80 border border-slate-700 text-cyan-400 shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-100 truncate">
                          {app.name}
                        </div>
                        <div className="text-[10px] font-mono text-slate-500 truncate mt-0.5">
                          {app.packageName}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={app.enabled}
                      onClick={() => toggleSupportedApp(app.id)}
                      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                        app.enabled ? 'bg-cyan-500' : 'bg-slate-700'
                      }`}
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                          app.enabled ? 'translate-x-4.5' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>

                  <p className="text-[11px] text-slate-400 leading-relaxed">{app.note}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* C. Simulated Notification Feed & D. Automatic Detection Demo */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Feed List */}
        <div className="xl:col-span-6 ss-card flex flex-col overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                Simulated Notification Feed
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-500/25 text-cyan-300">
                  Simulated
                </span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Select any notification to run local rule-based detection
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={resetNotificationFeed}
                className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-300 hover:bg-slate-800 transition-colors"
                title="Restore sample notifications"
                aria-label="Restore sample notifications"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setClearModalOpen(true)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors"
                title="Clear demonstration feed"
                aria-label="Clear demonstration feed"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="p-4 space-y-3 max-h-[600px] overflow-y-auto">
            {notifications.length > 0 ? (
              notifications.map((notif) => {
                const isSelected = selectedNotif?.id === notif.id
                const appEnabled = settings.supportedApps[notif.appId]?.enabled ?? true
                return (
                  <div
                    key={notif.id}
                    onClick={() => {
                      setSelectedNotifId(notif.id)
                      if (notif.analysed && notif.investigationId) {
                        const existing = history.find((h) => h.id === notif.investigationId)
                        setLiveReport(existing || null)
                      } else {
                        setLiveReport(null)
                      }
                    }}
                    className={`cursor-pointer rounded-xl p-4 border transition-all ${
                      isSelected
                        ? 'bg-cyan-500/[0.08] border-cyan-500/45 shadow-[0_0_0_1px_rgba(6,182,212,0.18)]'
                        : 'bg-[#070B14]/70 border-slate-800 hover:border-slate-700'
                    } ${!appEnabled ? 'opacity-60' : ''}`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div className="flex flex-wrap items-center gap-2 min-w-0">
                        <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-200">
                          {notif.source}
                        </span>
                        <span className="text-xs font-semibold text-slate-100 truncate">
                          {notif.title}
                        </span>
                        {!appEnabled && (
                          <span className="text-[10px] text-amber-300 font-medium">Source paused</span>
                        )}
                      </div>
                      <span className="text-[10px] font-mono text-slate-500 shrink-0">
                        {formatRelativeTime(notif.timestamp)}
                      </span>
                    </div>

                    <div className="text-[11px] font-mono text-slate-400 mb-2 truncate">
                      From: {notif.sender}
                    </div>

                    {notif.previewAvailable ? (
                      <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">
                        {notif.message}
                      </p>
                    ) : (
                      <div className="flex items-start gap-2 rounded-lg bg-slate-900/90 border border-slate-700/60 p-2.5 text-[11px] text-slate-400">
                        <EyeOff className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                        <span>Notification preview unavailable — content hidden by OS privacy setting.</span>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-2.5 border-t border-slate-800/80">
                      <div>
                        {notif.analysed ? (
                          <RiskBadge score={notif.riskScore} level={notif.riskLevel} showScore size="xs" />
                        ) : notif.previewAvailable ? (
                          <span className="text-[11px] text-slate-500">Not analysed yet</span>
                        ) : (
                          <span className="text-[11px] text-slate-500">Cannot invent content</span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {notif.analysed && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleViewExistingInvestigation(notif)
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium transition-colors"
                          >
                            <Eye className="w-3 h-3" />
                            View Investigation
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleAnalyseNotification(notif)
                          }}
                          disabled={!notif.previewAvailable}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-cyan-500/18 hover:bg-cyan-500/30 border border-cyan-500/35 text-cyan-200 text-[11px] font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <Play className="w-3 h-3" />
                          {notif.analysed ? 'Re-analyse' : 'Analyse'}
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })
            ) : (
              <div className="py-12 text-center space-y-3">
                <p className="text-sm text-slate-400">Simulated notification queue is empty.</p>
                <button
                  type="button"
                  onClick={resetNotificationFeed}
                  className="ss-btn-secondary px-4 py-2 text-xs"
                >
                  Restore Sample Notifications
                </button>
              </div>
            )}
          </div>
        </div>

        {/* D. Automatic Detection Demonstration Panel */}
        <div className="xl:col-span-6 ss-card p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">
                Automatic Detection Demonstration
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Inspect visible notification text and explainable scam indicators
              </p>
            </div>
            {selectedNotif && (
              <span className="text-[11px] font-mono text-slate-500">
                {formatTimestamp(selectedNotif.timestamp)}
              </span>
            )}
          </div>

          {!selectedNotif ? (
            <div className="flex-1 flex items-center justify-center py-12 text-sm text-slate-500">
              Select a simulated notification to begin inspection.
            </div>
          ) : !selectedNotif.previewAvailable ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-10 px-4 space-y-3">
              <div className="p-3.5 rounded-2xl bg-slate-800/70 border border-slate-700 text-slate-400">
                <EyeOff className="w-7 h-7" />
              </div>
              <h3 className="text-base font-semibold text-slate-100">
                Preview Unavailable — No Content Fabricated
              </h3>
              <p className="text-xs text-slate-400 max-w-md leading-relaxed">
                {selectedNotif.hiddenReason}
              </p>
              <div className="text-[11px] text-cyan-300 bg-cyan-500/10 border border-cyan-500/20 rounded-xl px-3.5 py-2.5 max-w-md">
                Privacy Guarantee: ScamSentry only inspects content exposed by Android notifications and never decrypts WhatsApp&apos;s private database or reconstructs hidden chat history.
              </div>
            </div>
          ) : liveReport ? (
            <div className="space-y-4 animate-fade-in">
              <div className="flex flex-col sm:flex-row items-center gap-5 rounded-xl bg-[#070B14]/70 border border-slate-800 p-4">
                <RiskGauge score={liveReport.riskScore} size={118} strokeWidth={10} />
                <div className="flex-1 space-y-2 text-center sm:text-left">
                  <div className="flex flex-wrap justify-center sm:justify-start items-center gap-2">
                    <RiskBadge score={liveReport.riskScore} level={liveReport.riskLevel} />
                    <span className="text-xs px-2.5 py-1 rounded-full bg-slate-800 text-slate-200 border border-slate-700">
                      {liveReport.scamCategory}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{liveReport.explanation}</p>
                  <div className="flex flex-wrap justify-center sm:justify-start gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setDrawerInvestigation(liveReport)}
                      className="ss-btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
                    >
                      <Eye className="w-3.5 h-3.5 text-cyan-400" />
                      View Full Investigation
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        openAssistantWithContext(liveReport)
                        navigate('/assistant')
                      }}
                      className="ss-btn-primary px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
                    >
                      <BotMessageSquare className="w-3.5 h-3.5" />
                      Ask Assistant
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Highlighted Suspicious Phrases
                </h3>
                <HighlightedMessage
                  text={liveReport.originalMessage}
                  highlights={liveReport.highlights || []}
                />
              </div>

              {liveReport.evidence.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Top Evidence Triggers
                  </h3>
                  <div className="space-y-2">
                    {liveReport.evidence.slice(0, 3).map((ev) => (
                      <div
                        key={ev.id}
                        className="rounded-xl bg-slate-900/70 border border-slate-800 px-3.5 py-2.5 flex items-start justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-100">{ev.indicator}</div>
                          <div className="text-slate-400 mt-0.5 truncate">“{ev.phrase}”</div>
                        </div>
                        <span className="font-mono font-semibold text-cyan-300 shrink-0">
                          +{ev.contribution}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-10 px-4 space-y-4">
              <div className="w-full rounded-xl bg-[#070B14]/75 border border-slate-800 p-4 text-left space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span>{selectedNotif.source}</span>
                  <span>{selectedNotif.sender}</span>
                </div>
                <p className="text-sm text-slate-200 leading-relaxed">{selectedNotif.message}</p>
              </div>
              <button
                type="button"
                onClick={() => handleAnalyseNotification(selectedNotif)}
                className="ss-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm"
              >
                <Play className="w-4 h-4" />
                Run Detection Engine on Notification
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* E. User Controls & Privacy Preferences */}
      <section className="ss-card p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Lock className="w-4 h-4 text-violet-400" />
          <h2 className="text-sm font-semibold text-slate-100">Monitoring & Privacy Controls</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <label className="flex items-start justify-between gap-3 rounded-xl bg-[#070B14]/70 border border-slate-800 p-3.5 cursor-pointer">
            <div>
              <div className="font-semibold text-slate-100">Monitoring Enabled (Demo)</div>
              <div className="text-slate-400 mt-0.5 leading-snug">
                Pause or resume simulated monitoring status across dashboard.
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.monitoringEnabled}
              onChange={(e) => {
                if (e.target.checked && !settings.androidPermissionGranted) {
                  setPermissionModalOpen(true)
                  return
                }
                updateSettings({ monitoringEnabled: e.target.checked })
              }}
              className="mt-1 accent-cyan-500 w-4 h-4"
            />
          </label>

          <label className="flex items-start justify-between gap-3 rounded-xl bg-[#070B14]/70 border border-slate-800 p-3.5 cursor-pointer">
            <div>
              <div className="font-semibold text-slate-100">Store Redacted Preview Only</div>
              <div className="text-slate-400 mt-0.5 leading-snug">
                Future app preference to avoid retaining full message conversations.
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.storeRedactedPreviewOnly}
              onChange={(e) => updateSettings({ storeRedactedPreviewOnly: e.target.checked })}
              className="mt-1 accent-cyan-500 w-4 h-4"
            />
          </label>

          <label className="flex items-start justify-between gap-3 rounded-xl bg-[#070B14]/70 border border-slate-800 p-3.5 cursor-pointer">
            <div>
              <div className="font-semibold text-slate-100">Exclude Personal Contacts</div>
              <div className="text-slate-400 mt-0.5 leading-snug">
                Skip non-financial personal notifications to preserve privacy.
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.excludePersonalContacts}
              onChange={(e) => updateSettings({ excludePersonalContacts: e.target.checked })}
              className="mt-1 accent-cyan-500 w-4 h-4"
            />
          </label>
        </div>
      </section>

      {/* Simulated Android Permission Consent Modal */}
      {permissionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-950/75 backdrop-blur-sm"
            onClick={() => setPermissionModalOpen(false)}
          />
          <div className="relative w-full max-w-lg ss-card p-6 space-y-5 animate-fade-in">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-50">
                    Simulated Android Permission Flow
                  </h3>
                  <p className="text-xs text-slate-400">Web Prototype Demonstration Only</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPermissionModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-xl bg-[#070B14]/80 border border-slate-800 p-4 space-y-2.5 text-xs text-slate-300 leading-relaxed">
              <p className="font-semibold text-slate-100">
                This button does NOT grant real Android system permission.
              </p>
              <p>
                In the planned Kotlin Android application, tapping &ldquo;Enable Protection&rdquo; explains why access is needed and redirects you to Android&apos;s system Notification Access screen where you must explicitly toggle ScamSentry ON.
              </p>
              <ul className="space-y-1.5 pt-1 text-slate-400">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  No access to WhatsApp&apos;s encrypted message database
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  Analyses only visible notification text from selected apps
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  Can be revoked anytime from Android settings
                </li>
              </ul>
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPermissionModalOpen(false)}
                className="ss-btn-secondary px-4 py-2 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setAndroidPermission(true)
                  setPermissionModalOpen(false)
                }}
                className="ss-btn-primary px-4 py-2 text-xs"
              >
                Simulate “Allow in Android Settings”
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={clearModalOpen}
        title="Clear demonstration notification feed?"
        description="This removes simulated notification cards from the queue. You can restore the sample feed anytime. Existing saved investigations remain in History."
        confirmLabel="Clear Feed"
        onConfirm={() => {
          clearNotificationFeed()
          setLiveReport(null)
          setClearModalOpen(false)
        }}
        onCancel={() => setClearModalOpen(false)}
      />
    </div>
  )
}
