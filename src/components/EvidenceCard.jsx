import { AlertCircle, AlertTriangle, Info, ShieldAlert } from 'lucide-react'

const SEVERITY_STYLES = {
  Critical: {
    badge: 'bg-rose-500/15 text-rose-300 border-rose-500/35',
    icon: ShieldAlert,
    iconColor: 'text-rose-400',
  },
  High: {
    badge: 'bg-orange-500/15 text-orange-300 border-orange-500/35',
    icon: AlertTriangle,
    iconColor: 'text-orange-400',
  },
  Medium: {
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
    icon: AlertCircle,
    iconColor: 'text-amber-400',
  },
  Low: {
    badge: 'bg-sky-500/15 text-sky-300 border-sky-500/35',
    icon: Info,
    iconColor: 'text-sky-400',
  },
}

export default function EvidenceCard({ evidence }) {
  const style = SEVERITY_STYLES[evidence.severity] || SEVERITY_STYLES.Medium
  const Icon = style.icon

  return (
    <div className="rounded-xl bg-slate-900/60 border border-slate-700/50 p-4 flex flex-col gap-2.5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${style.iconColor}`} />
          <div className="min-w-0">
            <h4 className="text-sm font-semibold text-slate-100 leading-snug">
              {evidence.indicator}
            </h4>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full border ${style.badge}`}>
                {evidence.severity}
              </span>
              {evidence.category && (
                <span className="text-[11px] text-slate-400">{evidence.category}</span>
              )}
            </div>
          </div>
        </div>

        <span className="shrink-0 font-mono text-xs font-semibold px-2 py-1 rounded-lg bg-slate-800/90 border border-slate-700 text-cyan-300">
          +{evidence.contribution}
        </span>
      </div>

      {evidence.phrase && (
        <div className="text-xs font-mono text-slate-200 bg-[#070B14]/80 border border-slate-800 rounded-lg px-2.5 py-1.5 break-all">
          “{evidence.phrase}”
        </div>
      )}

      <p className="text-xs text-slate-400 leading-relaxed">{evidence.explanation}</p>
    </div>
  )
}
