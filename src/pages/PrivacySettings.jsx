import { useState } from 'react'
import {
  Lock,
  ShieldCheck,
  Smartphone,
  Trash2,
  RotateCcw,
  Download,
  CheckCircle2,
  EyeOff,
  Database,
} from 'lucide-react'
import { useScamSentry } from '../context/ScamSentryContext'
import SimulationBanner from '../components/SimulationBanner'
import ConfirmModal from '../components/ConfirmModal'

export default function PrivacySettings() {
  const {
    settings,
    history,
    updateSettings,
    toggleSupportedApp,
    setAndroidPermission,
    clearHistory,
    resetDemoData,
    showToast,
  } = useScamSentry()

  const [confirmAction, setConfirmAction] = useState(null)

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      prototypeNote: 'ScamSentry frontend demonstration data exported from browser LocalStorage.',
      settings,
      history,
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `scamsentry-local-history-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    showToast('Exported local demo history as JSON.', 'success')
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="space-y-1">
        <div className="inline-flex items-center gap-2 text-xs font-mono text-cyan-400">
          <Lock className="w-3.5 h-3.5" />
          <span>Explicit Consent · Minimum Necessary Data</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-50">
          Privacy & Permissions
        </h1>
        <p className="text-sm text-slate-400 max-w-2xl">
          Understand how ScamSentry handles notification access, manage simulated permissions, configure retention preferences, and control your local browser data.
        </p>
      </div>

      <SimulationBanner label="Browser-Only Controls">
        All toggles and history controls operate purely on local browser state (<code className="font-mono text-[11px]">LocalStorage</code>). No real Android system permissions, Gmail tokens, or external databases are connected.
      </SimulationBanner>

      {/* Core Privacy Commitments */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="ss-card p-5 space-y-2.5">
          <div className="p-2 w-fit rounded-xl bg-emerald-500/12 border border-emerald-500/25 text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <h2 className="text-sm font-semibold text-slate-100">Explicit User Consent</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Notification monitoring only activates after a user reads the explanation and manually enables access inside Android system settings.
          </p>
        </div>

        <div className="ss-card p-5 space-y-2.5">
          <div className="p-2 w-fit rounded-xl bg-cyan-500/12 border border-cyan-500/25 text-cyan-400">
            <EyeOff className="w-4 h-4" />
          </div>
          <h2 className="text-sm font-semibold text-slate-100">No Encrypted DB Access</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            WhatsApp messages remain end-to-end encrypted. ScamSentry never decrypts messages, reads private databases, or collects full chat histories.
          </p>
        </div>

        <div className="ss-card p-5 space-y-2.5">
          <div className="p-2 w-fit rounded-xl bg-violet-500/12 border border-violet-500/25 text-violet-400">
            <Database className="w-4 h-4" />
          </div>
          <h2 className="text-sm font-semibold text-slate-100">Minimum Necessary Data</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Only visible notification snippets from selected apps are inspected. Hidden previews are never reconstructed or invented.
          </p>
        </div>
      </section>

      {/* Permission & Monitoring Status */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-6 ss-card p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Smartphone className="w-4 h-4 text-cyan-400" />
              <h2 className="text-sm font-semibold text-slate-100">
                Simulated Android Permission Status
              </h2>
            </div>
            <span
              className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
                settings.androidPermissionGranted
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                  : 'bg-amber-500/12 text-amber-300 border-amber-500/25'
              }`}
            >
              {settings.androidPermissionGranted ? 'Connected (Demo)' : 'Disconnected'}
            </span>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            Toggle the simulated connection state to test how ScamSentry behaves when Android notification access is granted or revoked.
          </p>

          <div className="space-y-2.5 pt-1 text-xs">
            <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#070B14]/75 border border-slate-800 cursor-pointer">
              <span className="text-slate-200 font-medium">Auto-flag High-Risk alerts (≥ 60)</span>
              <input
                type="checkbox"
                checked={settings.autoFlagHighRisk}
                onChange={(e) => updateSettings({ autoFlagHighRisk: e.target.checked })}
                className="accent-cyan-500 w-4 h-4"
              />
            </label>

            <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#070B14]/75 border border-slate-800 cursor-pointer">
              <span className="text-slate-200 font-medium">Store redacted previews only</span>
              <input
                type="checkbox"
                checked={settings.storeRedactedPreviewOnly}
                onChange={(e) => updateSettings({ storeRedactedPreviewOnly: e.target.checked })}
                className="accent-cyan-500 w-4 h-4"
              />
            </label>

            <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#070B14]/75 border border-slate-800 cursor-pointer">
              <span className="text-slate-200 font-medium">Exclude personal contacts</span>
              <input
                type="checkbox"
                checked={settings.excludePersonalContacts}
                onChange={(e) => updateSettings({ excludePersonalContacts: e.target.checked })}
                className="accent-cyan-500 w-4 h-4"
              />
            </label>
          </div>

          <div className="pt-2 flex flex-wrap gap-2.5">
            {settings.androidPermissionGranted ? (
              <button
                type="button"
                onClick={() => setAndroidPermission(false)}
                className="px-4 py-2 text-xs font-semibold rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 transition-colors"
              >
                Disconnect Simulated Access
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setAndroidPermission(true)}
                className="ss-btn-primary px-4 py-2 text-xs"
              >
                Connect Simulated Access
              </button>
            )}
          </div>
        </div>

        {/* Supported Apps + Data Retention */}
        <div className="xl:col-span-6 ss-card p-5 space-y-5">
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-slate-100">Supported Apps Filter</h2>
            <div className="space-y-2">
              {Object.values(settings.supportedApps).map((app) => (
                <div
                  key={app.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#070B14]/75 border border-slate-800"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-100 flex items-center gap-2">
                      {app.enabled && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                      {app.name}
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 truncate">
                      {app.packageName}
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
              ))}
            </div>
          </div>

          <div className="space-y-2 pt-3 border-t border-slate-800/80">
            <label htmlFor="retention-select" className="text-xs font-semibold text-slate-200 block">
              Local Data Retention Policy
            </label>
            <select
              id="retention-select"
              value={settings.retentionDays}
              onChange={(e) => {
                updateSettings({ retentionDays: Number(e.target.value) })
                showToast('Retention preference saved locally.', 'info')
              }}
              className="ss-input w-full px-3.5 py-2.5 text-xs text-slate-200"
            >
              <option value={0}>Session only (demonstration preference)</option>
              <option value={7}>Keep records for 7 days</option>
              <option value={30}>Keep records for 30 days (Recommended)</option>
              <option value={90}>Keep records for 90 days</option>
            </select>
          </div>
        </div>
      </section>

      {/* Data Management Actions */}
      <section className="ss-card p-5 space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">Your Local Data</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Currently storing <strong className="font-mono text-slate-200">{history.length}</strong> investigation record(s) in browser LocalStorage.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExportJson}
            className="ss-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold"
          >
            <Download className="w-4 h-4 text-cyan-400" />
            Export Local JSON
          </button>

          <button
            type="button"
            onClick={() => setConfirmAction('clearHistory')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Clear Analysis History
          </button>

          <button
            type="button"
            onClick={() => setConfirmAction('resetDemo')}
            className="ss-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold"
          >
            <RotateCcw className="w-4 h-4 text-violet-400" />
            Reset Prototype Demo Data
          </button>
        </div>
      </section>

      <ConfirmModal
        open={confirmAction === 'clearHistory'}
        title="Clear all analysis history?"
        description="This deletes every saved investigation from your browser's LocalStorage. Settings and sample notifications remain intact."
        confirmLabel="Clear History"
        onConfirm={() => {
          clearHistory()
          setConfirmAction(null)
        }}
        onCancel={() => setConfirmAction(null)}
      />

      <ConfirmModal
        open={confirmAction === 'resetDemo'}
        title="Reset ScamSentry to demo defaults?"
        description="This restores initial seeded investigations, sample notifications, assistant messages, and default privacy preferences."
        confirmLabel="Reset Defaults"
        tone="primary"
        onConfirm={() => {
          resetDemoData()
          setConfirmAction(null)
        }}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  )
}
