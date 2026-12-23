import { ShieldAlert, ShieldCheck, AlertTriangle } from 'lucide-react'
import { getRiskMeta, RISK_LEVELS } from '../utils/constants'

export default function RiskBadge({ score, level, showScore = false, size = 'sm' }) {
  const numericScore = typeof score === 'number' ? score : level === RISK_LEVELS.HIGH ? 80 : level === RISK_LEVELS.SUSPICIOUS ? 45 : 10
  const meta = getRiskMeta(numericScore)
  const displayLevel = level || meta.level
  const Icon =
    displayLevel === RISK_LEVELS.HIGH
      ? ShieldAlert
      : displayLevel === RISK_LEVELS.SUSPICIOUS
        ? AlertTriangle
        : ShieldCheck

  const sizeClasses =
    size === 'xs'
      ? 'text-[11px] px-2 py-0.5 gap-1'
      : size === 'md'
        ? 'text-xs px-3 py-1.5 gap-1.5'
        : 'text-[11px] px-2.5 py-1 gap-1.5'

  return (
    <span
      className={`inline-flex items-center font-semibold rounded-full border whitespace-nowrap ${meta.bgClass} ${meta.textClass} ${meta.borderClass} ${sizeClasses}`}
    >
      <Icon className={size === 'md' ? 'w-3.5 h-3.5' : 'w-3 h-3'} />
      <span>{displayLevel}</span>
      {showScore && <span className="font-mono opacity-90">· {numericScore}</span>}
    </span>
  )
}
