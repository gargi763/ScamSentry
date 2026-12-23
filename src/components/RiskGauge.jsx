import { getRiskMeta } from '../utils/constants'

export default function RiskGauge({ score = 0, size = 148, strokeWidth = 11 }) {
  const clamped = Math.min(100, Math.max(0, Math.round(score)))
  const meta = getRiskMeta(clamped)
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference * (1 - clamped / 100)

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(148, 163, 184, 0.14)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={meta.color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{
            transition: 'stroke-dashoffset 600ms cubic-bezier(0.22, 1, 0.36, 1), stroke 300ms ease',
            filter: `drop-shadow(0 0 8px ${meta.color}55)`,
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-mono text-3xl font-bold leading-none text-slate-50">{clamped}</span>
        <span className="text-[11px] font-medium text-slate-400 mt-1">/ 100</span>
        <span className={`text-[11px] font-semibold mt-1.5 ${meta.textClass}`}>{meta.level}</span>
      </div>
    </div>
  )
}
