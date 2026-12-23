import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  History as HistoryIcon,
  Search,
  Trash2,
  Eye,
  BotMessageSquare,
  RotateCcw,
} from 'lucide-react'
import { useScamSentry } from '../context/ScamSentryContext'
import RiskBadge from '../components/RiskBadge'
import ConfirmModal from '../components/ConfirmModal'
import { formatTimestamp } from '../utils/constants'

export default function History() {
  const navigate = useNavigate()
  const {
    history,
    stats,
    setDrawerInvestigation,
    deleteInvestigation,
    clearHistory,
    openAssistantWithContext,
  } = useScamSentry()

  const [query, setQuery] = useState('')
  const [riskFilter, setRiskFilter] = useState('All')
  const [sourceFilter, setSourceFilter] = useState('All')
  const [sortBy, setSortBy] = useState('newest')
  const [confirmClearOpen, setConfirmClearOpen] = useState(false)

  const uniqueSources = useMemo(() => {
    const set = new Set(history.map((item) => item.source).filter(Boolean))
    return ['All', ...Array.from(set)]
  }, [history])

  const filteredHistory = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = history.filter((item) => {
      if (riskFilter !== 'All' && item.riskLevel !== riskFilter) return false
      if (sourceFilter !== 'All' && item.source !== sourceFilter) return false
      if (q) {
        const hay = `${item.originalMessage || ''} ${item.sender || ''} ${item.scamCategory || ''} ${item.source || ''}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })

    if (sortBy === 'highest') return [...list].sort((a, b) => b.riskScore - a.riskScore)
    if (sortBy === 'lowest') return [...list].sort((a, b) => a.riskScore - b.riskScore)
    if (sortBy === 'oldest') return [...list].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
    return [...list].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
  }, [history, query, riskFilter, sourceFilter, sortBy])

  const resetFilters = () => {
    setQuery('')
    setRiskFilter('All')
    setSourceFilter('All')
    setSortBy('newest')
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-cyan-400">
            <HistoryIcon className="w-3.5 h-3.5" />
            <span>Persisted in Browser LocalStorage</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-50">
            Investigation History
          </h1>
          <p className="text-sm text-slate-400">
            Every message, notification, URL, and QR code analysis is automatically recorded locally for review.
          </p>
        </div>

        <button
          type="button"
          disabled={history.length === 0}
          onClick={() => setConfirmClearOpen(true)}
          className="px-4 py-2 text-xs font-semibold rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 disabled:opacity-40 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-1.5 shrink-0"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Clear History
        </button>
      </div>

      {/* Summary pills */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="ss-card px-4 py-3 flex items-center justify-between">
          <span className="text-slate-400">Total Records</span>
          <span className="font-mono text-base font-bold text-slate-100">{stats.total}</span>
        </div>
        <div className="ss-card px-4 py-3 flex items-center justify-between">
          <span className="text-rose-300">High Risk</span>
          <span className="font-mono text-base font-bold text-rose-300">{stats.threats}</span>
        </div>
        <div className="ss-card px-4 py-3 flex items-center justify-between">
          <span className="text-amber-300">Suspicious</span>
          <span className="font-mono text-base font-bold text-amber-300">{stats.suspicious}</span>
        </div>
        <div className="ss-card px-4 py-3 flex items-center justify-between">
          <span className="text-emerald-300">Safe</span>
          <span className="font-mono text-base font-bold text-emerald-300">{stats.safe}</span>
        </div>
      </div>

      {/* Filters */}
      <section className="ss-card p-4 flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search message preview, sender, or category…"
            className="ss-input w-full pl-10 pr-3 py-2 text-sm placeholder:text-slate-500"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
            className="ss-input px-3 py-2 text-xs text-slate-200"
            aria-label="Filter by risk level"
          >
            <option value="All">All Risk Levels</option>
            <option value="High Risk">High Risk</option>
            <option value="Suspicious">Suspicious</option>
            <option value="Safe">Safe</option>
          </select>

          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="ss-input px-3 py-2 text-xs text-slate-200"
            aria-label="Filter by source"
          >
            {uniqueSources.map((src) => (
              <option key={src} value={src}>
                {src === 'All' ? 'All Sources' : src}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="ss-input px-3 py-2 text-xs text-slate-200"
            aria-label="Sort investigations"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="highest">Highest Risk</option>
            <option value="lowest">Lowest Risk</option>
          </select>

          {(query || riskFilter !== 'All' || sourceFilter !== 'All' || sortBy !== 'newest') && (
            <button
              type="button"
              onClick={resetFilters}
              className="ss-btn-secondary px-3 py-2 text-xs inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          )}
        </div>
      </section>

      {/* Table */}
      <section className="ss-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3.5 font-medium">Date & Time</th>
                <th className="px-4 py-3.5 font-medium">Source</th>
                <th className="px-4 py-3.5 font-medium">Message Preview</th>
                <th className="px-4 py-3.5 font-medium">Category</th>
                <th className="px-4 py-3.5 font-medium">Risk</th>
                <th className="px-4 py-3.5 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {filteredHistory.length > 0 ? (
                filteredHistory.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-800/35 transition-colors">
                    <td className="px-5 py-3.5 font-mono text-[11px] text-slate-400 whitespace-nowrap">
                      {formatTimestamp(item.timestamp)}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-200">
                        {item.source}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 max-w-[300px]">
                      <p className="text-slate-200 truncate">{item.preview || item.originalMessage}</p>
                      {item.sender && (
                        <p className="text-[11px] font-mono text-slate-500 truncate mt-0.5">
                          {item.sender}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-slate-300 whitespace-nowrap">
                      {item.scamCategory === 'Potentially legitimate communication'
                        ? 'Legitimate'
                        : item.scamCategory}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <RiskBadge score={item.riskScore} level={item.riskLevel} showScore size="xs" />
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setDrawerInvestigation(item)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-cyan-500/20 text-slate-300 hover:text-cyan-200 transition-colors"
                          title="View details"
                          aria-label="View details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            openAssistantWithContext(item)
                            navigate('/assistant')
                          }}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-violet-500/20 text-slate-300 hover:text-violet-200 transition-colors"
                          title="Ask Assistant"
                          aria-label="Ask Assistant"
                        >
                          <BotMessageSquare className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteInvestigation(item.id)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 transition-colors"
                          title="Delete record"
                          aria-label="Delete record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-slate-500">
                    {history.length === 0
                      ? 'Your investigation history is empty. Analyse a message, URL, or QR code to populate it.'
                      : 'No investigations match your current search or filter criteria.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <ConfirmModal
        open={confirmClearOpen}
        title="Clear all investigation history?"
        description="This permanently removes all saved analysis records from your browser's LocalStorage. This action cannot be undone."
        confirmLabel="Clear All"
        onConfirm={() => {
          clearHistory()
          setConfirmClearOpen(false)
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  )
}
