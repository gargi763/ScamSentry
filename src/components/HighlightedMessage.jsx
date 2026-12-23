import { HIGHLIGHT_LEGEND } from '../utils/constants'

const CLASS_MAP = {
  critical: 'hl-critical',
  urgency: 'hl-urgency',
  payment: 'hl-payment',
  link: 'hl-link',
  impersonation: 'hl-impersonation',
}

export default function HighlightedMessage({ text = '', highlights = [], showLegend = true }) {
  if (!text) return null

  const sorted = [...highlights].sort((a, b) => a.start - b.start)
  const segments = []
  let cursor = 0

  for (const span of sorted) {
    if (span.start < cursor || span.end > text.length) continue
    if (span.start > cursor) {
      segments.push({ type: 'plain', content: text.slice(cursor, span.start), key: `p_${cursor}` })
    }
    segments.push({
      type: 'mark',
      content: text.slice(span.start, span.end),
      highlightType: span.highlightType || 'urgency',
      title: span.indicator || 'Suspicious phrase',
      key: `m_${span.start}_${span.end}`,
    })
    cursor = span.end
  }
  if (cursor < text.length) {
    segments.push({ type: 'plain', content: text.slice(cursor), key: `p_${cursor}` })
  }

  return (
    <div className="space-y-3">
      <div className="rounded-xl bg-[#070B14]/80 border border-slate-700/50 p-4 text-sm sm:text-[15px] leading-relaxed text-slate-200 whitespace-pre-wrap break-words font-normal">
        {segments.map((seg) =>
          seg.type === 'mark' ? (
            <mark
              key={seg.key}
              title={seg.title}
              className={`${CLASS_MAP[seg.highlightType] || 'hl-urgency'} font-medium`}
            >
              {seg.content}
            </mark>
          ) : (
            <span key={seg.key}>{seg.content}</span>
          )
        )}
      </div>

      {showLegend && highlights.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {HIGHLIGHT_LEGEND.map((item) => (
            <span
              key={item.key}
              className="inline-flex items-center gap-1.5 text-[11px] text-slate-400"
            >
              <span className={`${item.className} text-[10px] leading-none py-0.5 px-1.5 font-mono`}>
                Aa
              </span>
              <span>{item.label}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
