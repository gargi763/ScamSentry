import { useNavigate } from 'react-router-dom'
import {
  BotMessageSquare,
  CheckCircle2,
  ClipboardCheck,
  Info,
  ShieldCheck,
  FileSearch,
  AlertTriangle,
} from 'lucide-react'
import RiskGauge from './RiskGauge'
import RiskBadge from './RiskBadge'
import HighlightedMessage from './HighlightedMessage'
import EvidenceCard from './EvidenceCard'
import IdentityContextCard from './IdentityContextCard'
import { useScamSentry } from '../context/ScamSentryContext'
import { formatTimestamp } from '../utils/constants'

export default function AnalysisReport({ report, compact = false, onAskAssistant }) {
  const navigate = useNavigate()
  const { openAssistantWithContext } = useScamSentry()

  if (!report) return null

  const handleAskAssistant = () => {
    openAssistantWithContext(report)
    if (onAskAssistant) onAskAssistant()
    navigate('/assistant')
  }

  const messageText = report.originalMessage || report.input || report.payload || ''
  const evidenceList = report.evidence || []
  const negativeFindings = report.negativeFindings || []
  const recommendations = report.recommendations || []
  const totalContribution = evidenceList.reduce((s, e) => s + (e.contribution || 0), 0)

  return (
    <div className={`space-y-5 animate-fade-in ${compact ? '' : ''}`}>
      {/* Final Assessment Hero Card */}
      <div className="ss-card p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center gap-6">
          <div className="flex justify-center md:justify-start">
            <RiskGauge score={report.riskScore} size={compact ? 128 : 148} />
          </div>

          <div className="flex-1 min-w-0 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <RiskBadge score={report.riskScore} level={report.riskLevel} size="md" />
              <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-800/90 border border-slate-700 text-slate-200">
                {report.scamCategory || report.classification}
              </span>
              {report.source && (
                <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-300">
                  {report.source}
                </span>
              )}
              {report.evidenceSufficiency && (
                <span className="text-xs px-2.5 py-1 rounded-full bg-violet-500/10 border border-violet-500/25 text-violet-300">
                  Evidence: {report.evidenceSufficiency}
                </span>
              )}
            </div>

            <div>
              <h3 className="text-lg font-semibold text-slate-50 leading-snug">
                {report.riskScore >= 60
                  ? 'High-Risk Financial Scam Indicators Detected'
                  : report.riskScore >= 30
                    ? 'Suspicious Patterns — Verify Independently'
                    : 'No Major Scam Indicators Triggered'}
              </h3>
              <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
                {report.explanation ||
                  `Deterministic rule-based evaluation scored this item ${report.riskScore}/100.`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-400 pt-1">
              <span>
                Triggered indicators:{' '}
                <strong className="text-slate-200 font-mono">{evidenceList.length}</strong>
              </span>
              <span>
                Raw score sum:{' '}
                <strong className="text-cyan-300 font-mono">
                  {Math.min(100, totalContribution)} / 100
                </strong>
                {totalContribution > 100 && (
                  <span className="text-slate-500"> (capped from {totalContribution})</span>
                )}
              </span>
              {report.timestamp && (
                <span className="font-mono">{formatTimestamp(report.timestamp)}</span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleAskAssistant}
                className="ss-btn-primary inline-flex items-center gap-2 px-4 py-2 text-sm"
              >
                <BotMessageSquare className="w-4 h-4" />
                Ask ScamSentry Assistant
              </button>
              <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
                <Info className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                Rule-based score — not a validated AI probability
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Original Message with Highlighting */}
      {messageText && (
        <div className="ss-card p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileSearch className="w-4 h-4 text-cyan-400" />
              <h4 className="text-sm font-semibold text-slate-100">
                Original Content & Suspicious Phrase Highlighting
              </h4>
            </div>
            <span className="text-[11px] font-mono text-slate-400">
              {(report.highlights || []).length} highlight(s)
            </span>
          </div>
          <HighlightedMessage text={messageText} highlights={report.highlights || []} />
        </div>
      )}

      {/* Context-Aware Identity Detection */}
      {report.identityContext && (
        <IdentityContextCard identityContext={report.identityContext} />
      )}

      {/* Evidence Cards */}
      <div className="ss-card p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <h4 className="text-sm font-semibold text-slate-100">
              Explainable Evidence Breakdown
            </h4>
          </div>
          <span className="text-xs font-mono text-slate-400">
            {evidenceList.length} indicator{evidenceList.length === 1 ? '' : 's'}
          </span>
        </div>

        {evidenceList.length > 0 ? (
          <div className={`grid grid-cols-1 ${compact ? '' : 'lg:grid-cols-2'} gap-3`}>
            {evidenceList.map((item) => (
              <EvidenceCard key={item.id} evidence={item} />
            ))}
          </div>
        ) : (
          <div className="rounded-xl bg-emerald-500/[0.06] border border-emerald-500/20 p-4 flex items-center gap-3 text-sm text-emerald-200">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>
              No suspicious phrasing, risky URL structure, or credential requests matched ScamSentry&apos;s local detection rules.
            </span>
          </div>
        )}
      </div>

      {/* Negative Findings + Recommended Actions */}
      <div className={`grid grid-cols-1 ${compact ? '' : 'lg:grid-cols-2'} gap-4`}>
        <div className="ss-card p-5 space-y-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <h4 className="text-sm font-semibold text-slate-100">Negative Findings</h4>
          </div>
          {negativeFindings.length > 0 ? (
            <ul className="space-y-2">
              {negativeFindings.map((finding, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-slate-300 leading-relaxed">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                  <span>{finding}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-400">All major risk checks were triggered in this sample.</p>
          )}
          <p className="text-[11px] text-slate-500 pt-2 border-t border-slate-800/80">
            Absence of detected indicators does not guarantee complete safety. Always verify unexpected requests independently.
          </p>
        </div>

        <div className="ss-card p-5 space-y-3">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="w-4 h-4 text-cyan-400" />
            <h4 className="text-sm font-semibold text-slate-100">Recommended Safe Actions</h4>
          </div>
          <ol className="space-y-2.5">
            {recommendations.map((action, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-200 leading-relaxed">
                <span className="shrink-0 w-5 h-5 rounded-md bg-cyan-500/15 border border-cyan-500/25 text-cyan-300 font-mono text-[11px] font-semibold flex items-center justify-center">
                  {idx + 1}
                </span>
                <span className="pt-0.5">{action}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  )
}
