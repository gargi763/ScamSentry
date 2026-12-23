import { FlaskConical } from 'lucide-react'

export default function SimulationBanner({ label = 'Prototype Simulation', children, className = '' }) {
  return (
    <div
      className={`flex items-start gap-2.5 rounded-xl bg-cyan-500/[0.07] border border-cyan-500/20 px-3.5 py-2.5 text-xs text-cyan-100/90 ${className}`}
    >
      <FlaskConical className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
      <div className="leading-relaxed">
        <span className="font-semibold text-cyan-300 uppercase tracking-wider text-[10px] mr-2">
          {label}
        </span>
        <span className="text-slate-300">{children}</span>
      </div>
    </div>
  )
}
