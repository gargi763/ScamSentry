export const APP_NAME = 'ScamSentry'
export const APP_TAGLINE = 'Detect. Investigate. Explain. Protect.'

export const STORAGE_KEYS = {
  HISTORY: 'scamsentry_history_v1',
  SETTINGS: 'scamsentry_settings_v1',
  NOTIFICATIONS: 'scamsentry_notifications_v1',
  ASSISTANT_MESSAGES: 'scamsentry_assistant_messages_v1',
  ASSISTANT_LANG: 'scamsentry_assistant_lang_v1',
}

// Consistent deterministic risk thresholds (0-100 rule-based score)
export const RISK_THRESHOLDS = {
  SAFE_MAX: 29,
  SUSPICIOUS_MAX: 59,
}

export const RISK_LEVELS = {
  SAFE: 'Safe',
  SUSPICIOUS: 'Suspicious',
  HIGH: 'High Risk',
}

export function getRiskLevel(score) {
  if (score >= 60) return RISK_LEVELS.HIGH
  if (score >= 30) return RISK_LEVELS.SUSPICIOUS
  return RISK_LEVELS.SAFE
}

export function getRiskMeta(score) {
  const level = getRiskLevel(score)
  if (level === RISK_LEVELS.HIGH) {
    return {
      level,
      color: '#F43F5E',
      bgClass: 'bg-rose-500/15',
      textClass: 'text-rose-300',
      borderClass: 'border-rose-500/30',
      dotClass: 'bg-rose-400',
    }
  }
  if (level === RISK_LEVELS.SUSPICIOUS) {
    return {
      level,
      color: '#F59E0B',
      bgClass: 'bg-amber-500/15',
      textClass: 'text-amber-300',
      borderClass: 'border-amber-500/30',
      dotClass: 'bg-amber-400',
    }
  }
  return {
    level,
    color: '#10B981',
    bgClass: 'bg-emerald-500/15',
    textClass: 'text-emerald-300',
    borderClass: 'border-emerald-500/30',
    dotClass: 'bg-emerald-400',
  }
}

export const SCAM_CATEGORIES = [
  'Phishing',
  'Fake KYC',
  'UPI/payment fraud',
  'Investment scam',
  'Impersonation',
  'Social engineering',
  'OTP theft',
  'Potentially legitimate communication',
]

export const MESSAGE_SOURCES = [
  'WhatsApp',
  'SMS',
  'Email',
  'URL Check',
  'QR Code',
  'Financial Alert',
]

export const INDIA_HELPLINE = {
  number: '1930',
  portalName: 'National Cyber Crime Reporting Portal',
  portalUrl: 'https://cybercrime.gov.in',
  portalDisplay: 'cybercrime.gov.in',
}

export const HIGHLIGHT_LEGEND = [
  { key: 'critical', label: 'OTP / Credentials / APK', className: 'hl-critical' },
  { key: 'urgency', label: 'Urgency & Threats', className: 'hl-urgency' },
  { key: 'payment', label: 'Payment / Investment', className: 'hl-payment' },
  { key: 'link', label: 'Suspicious URL / Contact', className: 'hl-link' },
  { key: 'impersonation', label: 'Impersonation / Claim', className: 'hl-impersonation' },
]

export const DEFAULT_SETTINGS = {
  androidPermissionGranted: false,
  monitoringEnabled: false,
  lastSyncAt: null,
  lastNotificationAnalysedAt: null,
  retentionDays: 30,
  autoFlagHighRisk: true,
  storeRedactedPreviewOnly: true,
  excludePersonalContacts: true,
  supportedApps: {
    whatsapp: {
      id: 'whatsapp',
      name: 'WhatsApp',
      packageName: 'com.whatsapp',
      enabled: true,
      note: 'Notification preview text only — never accesses encrypted chats or DB.',
    },
    sms: {
      id: 'sms',
      name: 'SMS Messages',
      packageName: 'com.google.android.apps.messaging',
      enabled: true,
      note: 'Reads incoming SMS notification banners exposed by Android.',
    },
    email: {
      id: 'email',
      name: 'Email Notifications',
      packageName: 'com.google.android.gm',
      enabled: false,
      note: 'Demo filter for notification snippets (no live Gmail OAuth sync).',
    },
    other: {
      id: 'other',
      name: 'Other Messaging Apps',
      packageName: 'org.telegram.messenger / SMS apps',
      enabled: true,
      note: 'Covers supported messaging apps when explicitly selected on Android.',
    },
  },
}

export function formatRelativeTime(isoString) {
  if (!isoString) return 'Never'
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return 'Unknown'
  const diffMs = Date.now() - date.getTime()
  const diffSec = Math.floor(diffMs / 1000)
  if (diffSec < 60) return 'Just now'
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `${diffMin}m ago`
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24) return `${diffHr}h ago`
  const diffDay = Math.floor(diffHr / 24)
  if (diffDay < 7) return `${diffDay}d ago`
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

export function formatTimestamp(isoString) {
  if (!isoString) return '—'
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
