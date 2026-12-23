import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BookOpen,
  Search,
  AlertTriangle,
  ShieldCheck,
  ScanSearch,
  X,
  PhoneCall,
} from 'lucide-react'
import { AWARENESS_TOPICS } from '../data/awarenessData'
import { INDIA_HELPLINE } from '../utils/constants'

export default function Awareness() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [activeTopic, setActiveTopic] = useState(null)

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(AWARENESS_TOPICS.map((t) => t.category)))],
    []
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return AWARENESS_TOPICS.filter((topic) => {
      if (selectedCategory !== 'All' && topic.category !== selectedCategory) return false
      if (q) {
        const hay = `${topic.title} ${topic.summary} ${topic.example}`.toLowerCase()
        return hay.includes(q)
      }
      return true
    })
  }, [query, selectedCategory])

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-cyan-400">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Financial Fraud Defence Library</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-50">
            Security Awareness Centre
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl">
            Clear explanations, realistic scam examples, red flags, and practical prevention steps for the most common digital financial scams.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl bg-rose-500/10 border border-rose-500/25 px-3.5 py-2 text-xs text-rose-200 shrink-0">
          <PhoneCall className="w-3.5 h-3.5" />
          <span>India Cybercrime Helpline: <strong className="font-mono">{INDIA_HELPLINE.number}</strong></span>
        </div>
      </div>

      {/* Search + Category Pills */}
      <div className="ss-card p-4 space-y-3">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search scam types (KYC, UPI, QR, OTP…)"
            className="ss-input w-full pl-10 pr-3 py-2 text-sm placeholder:text-slate-500"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                selectedCategory === cat
                  ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-200'
                  : 'bg-[#070B14]/70 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Educational Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {filtered.map((topic) => (
          <article
            key={topic.id}
            onClick={() => setActiveTopic(topic)}
            className="ss-card-interactive cursor-pointer p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-slate-800 text-cyan-300 border border-slate-700">
                  {topic.category}
                </span>
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                    topic.severity === 'Critical' || topic.severity === 'High'
                      ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                      : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                  }`}
                >
                  {topic.severity}
                </span>
              </div>

              <div>
                <h2 className="text-base font-semibold text-slate-100 leading-snug">
                  {topic.title}
                </h2>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  {topic.summary}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
              <span className="text-slate-500">{topic.redFlags.length} red flags · {topic.prevention.length} tips</span>
              <span className="text-cyan-400 font-medium">Read guide →</span>
            </div>
          </article>
        ))}
      </section>

      {/* Topic Detail Modal */}
      {activeTopic && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-950/75 backdrop-blur-sm"
            onClick={() => setActiveTopic(null)}
          />
          <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto ss-card p-6 space-y-5 animate-fade-in">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-400">
                  {activeTopic.category} · {activeTopic.severity} Risk
                </span>
                <h3 className="text-xl font-bold text-slate-50">{activeTopic.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveTopic(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                aria-label="Close guide"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">{activeTopic.summary}</p>

            <div className="rounded-xl bg-[#070B14]/85 border border-slate-800 p-4 space-y-1.5">
              <div className="text-[11px] font-mono uppercase tracking-wider text-amber-400">
                Typical Scam Example
              </div>
              <p className="text-xs text-slate-200 italic leading-relaxed">{activeTopic.example}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl bg-rose-500/[0.06] border border-rose-500/20 p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-rose-300">
                  <AlertTriangle className="w-4 h-4" />
                  Warning Red Flags
                </div>
                <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
                  {activeTopic.redFlags.map((flag, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-400 mt-1.5 shrink-0" />
                      <span>{flag}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl bg-emerald-500/[0.06] border border-emerald-500/20 p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                  <ShieldCheck className="w-4 h-4" />
                  Prevention Tips
                </div>
                <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
                  {activeTopic.prevention.map((tip, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setActiveTopic(null)}
                className="ss-btn-secondary px-4 py-2 text-xs"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTopic(null)
                  navigate('/analyzer')
                }}
                className="ss-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs"
              >
                <ScanSearch className="w-3.5 h-3.5" />
                Test a Suspicious Message
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
