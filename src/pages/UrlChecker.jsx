import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Link2,
  ShieldCheck,
  ShieldAlert,
  ScanSearch,
  Lock,
  Unlock,
  CheckCircle2,
  ClipboardCheck,
  BotMessageSquare,
  RotateCcw,
} from 'lucide-react'
import { analyzeUrl } from '../engine/urlEngine'
import { SAMPLE_URLS } from '../data/sampleUrls'
import { useScamSentry } from '../context/ScamSentryContext'
import RiskGauge from '../components/RiskGauge'
import RiskBadge from '../components/RiskBadge'
import EvidenceCard from '../components/EvidenceCard'
import SimulationBanner from '../components/SimulationBanner'

export default function UrlChecker() {
  const navigate = useNavigate()
  const { addInvestigation, openAssistantWithContext, showToast } = useScamSentry()
  const [urlInput, setUrlInput] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const runCheck = (raw = urlInput) => {
    const trimmed = raw.trim()
    if (!trimmed) {
      setError('Enter a URL or domain to inspect locally.')
      return
    }
    setError('')
    const analysis = analyzeUrl(trimmed)
    setResult(analysis)

    const invRecord = {
      id: `url_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      source: 'URL Check',
      sender: analysis.hostname || 'Malformed URL',
      originalMessage: trimmed,
      preview: trimmed.length > 100 ? `${trimmed.slice(0, 100)}…` : trimmed,
      riskScore: analysis.riskScore,
      riskLevel: analysis.riskLevel,
      scamCategory: analysis.classification,
      evidenceSufficiency: analysis.evidence.length >= 2 ? 'Strong' : analysis.evidence.length === 1 ? 'Moderate' : 'Limited',
      status: analysis.riskScore >= 60 ? 'Flagged' : analysis.riskScore >= 30 ? 'Under Review' : 'Cleared',
      evidence: analysis.evidence,
      negativeFindings: analysis.negativeFindings,
      highlights: [],
      recommendations: analysis.recommendations,
      explanation: analysis.disclaimer,
    }
    addInvestigation(invRecord)
    showToast(`URL analysed locally: ${analysis.riskLevel} (${analysis.riskScore}/100)`, analysis.riskScore >= 60 ? 'warning' : 'success')
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-2 text-xs font-mono text-cyan-400">
          <Link2 className="w-3.5 h-3.5" />
          <span>Safe Offline Structural Analysis</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-50">
          URL Safety Checker
        </h1>
        <p className="text-sm text-slate-400 max-w-2xl">
          Paste suspicious web addresses to inspect domain structure, HTTPS availability, nested subdomains, IP-address hosts, shorteners, APK links, and potential brand impersonation — without ever opening the URL.
        </p>
      </div>

      <SimulationBanner label="No Live Reputation Lookup">
        Analysis uses local demonstration heuristics only. ScamSentry does not perform live DNS, WHOIS, SSL certificate, VirusTotal, or Google Safe Browsing queries in this prototype. Suspicious URLs are never automatically opened.
      </SimulationBanner>

      {/* Input Card */}
      <section className="ss-card p-5 sm:p-6 space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            runCheck()
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Link2 className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={urlInput}
              onChange={(e) => {
                setUrlInput(e.target.value)
                if (error) setError('')
              }}
              placeholder="Paste URL (e.g. http://sbi-kyc-update-login.xyz/verify)"
              className="ss-input w-full pl-10 pr-4 py-3 text-sm font-mono placeholder:text-slate-600"
              aria-label="URL to inspect"
            />
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setUrlInput('')
                setResult(null)
                setError('')
              }}
              className="ss-btn-secondary px-3.5 py-3 text-sm"
              title="Clear"
              aria-label="Clear URL"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="submit"
              className="ss-btn-primary inline-flex items-center justify-center gap-2 px-5 py-3 text-sm flex-1 sm:flex-initial"
            >
              <ScanSearch className="w-4 h-4" />
              Inspect URL
            </button>
          </div>
        </form>
        {error && <p className="text-xs text-rose-400">{error}</p>}

        <div className="space-y-2 pt-1">
          <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
            Try Sample URLs
          </p>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_URLS.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => {
                  setUrlInput(sample.url)
                  runCheck(sample.url)
                }}
                className={`text-xs px-3 py-1.5 rounded-xl bg-[#070B14]/75 border transition-colors ${
                  sample.tag === 'High Risk'
                    ? 'border-rose-500/30 text-rose-200 hover:bg-rose-500/15'
                    : sample.tag === 'Suspicious'
                      ? 'border-amber-500/30 text-amber-200 hover:bg-amber-500/15'
                      : 'border-emerald-500/30 text-emerald-200 hover:bg-emerald-500/15'
                }`}
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Results */}
      {result && (
        <div className="space-y-5 animate-fade-in">
          <section className="ss-card p-5 sm:p-6">
            <div className="flex flex-col md:flex-row md:items-center gap-6">
              <div className="flex justify-center md:justify-start">
                <RiskGauge score={result.riskScore} />
              </div>

              <div className="flex-1 min-w-0 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <RiskBadge score={result.riskScore} level={result.riskLevel} size="md" />
                  <span className="text-xs px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-200">
                    {result.classification}
                  </span>
                  {result.valid && (
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full border ${
                        result.isHttps
                          ? 'bg-emerald-500/12 border-emerald-500/25 text-emerald-300'
                          : 'bg-amber-500/12 border-amber-500/25 text-amber-300'
                      }`}
                    >
                      {result.isHttps ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                      {result.isHttps ? 'HTTPS Available' : 'No HTTPS'}
                    </span>
                  )}
                </div>

                <div className="rounded-xl bg-[#070B14]/80 border border-slate-800 px-3.5 py-2.5 font-mono text-xs text-slate-200 break-all">
                  {result.input}
                </div>

                <p className="text-xs text-slate-400 leading-relaxed">{result.disclaimer}</p>

                <button
                  type="button"
                  onClick={() => {
                    openAssistantWithContext({
                      id: `url_ctx_${Date.now()}`,
                      source: 'URL Check',
                      originalMessage: result.input,
                      riskScore: result.riskScore,
                      riskLevel: result.riskLevel,
                      scamCategory: result.classification,
                      evidence: result.evidence,
                      recommendations: result.recommendations,
                    })
                    navigate('/assistant')
                  }}
                  className="ss-btn-secondary inline-flex items-center gap-2 px-4 py-2 text-xs"
                >
                  <BotMessageSquare className="w-4 h-4 text-cyan-400" />
                  Ask Assistant About This URL
                </button>
              </div>
            </div>
          </section>

          {/* Anatomy */}
          {result.valid && (
            <section className="ss-card p-5 space-y-3">
              <h2 className="text-sm font-semibold text-slate-100">Extracted URL Anatomy</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                <div className="rounded-xl bg-[#070B14]/75 border border-slate-800 p-3">
                  <div className="text-slate-500 mb-0.5">Extracted Root Domain</div>
                  <div className="font-mono text-cyan-300 font-medium break-all">{result.rootDomain}</div>
                </div>
                <div className="rounded-xl bg-[#070B14]/75 border border-slate-800 p-3">
                  <div className="text-slate-500 mb-0.5">Full Hostname</div>
                  <div className="font-mono text-slate-200 break-all">{result.hostname}</div>
                </div>
                <div className="rounded-xl bg-[#070B14]/75 border border-slate-800 p-3">
                  <div className="text-slate-500 mb-0.5">Subdomains</div>
                  <div className="font-mono text-slate-200 break-all">
                    {result.subdomains.length > 0 ? result.subdomains.join(' . ') : 'None'}
                  </div>
                </div>
                <div className="rounded-xl bg-[#070B14]/75 border border-slate-800 p-3">
                  <div className="text-slate-500 mb-0.5">Path / Query</div>
                  <div className="font-mono text-slate-300 break-all">{result.path}</div>
                </div>
                <div className="rounded-xl bg-[#070B14]/75 border border-slate-800 p-3">
                  <div className="text-slate-500 mb-0.5">IP-Address Host</div>
                  <div className={`font-semibold ${result.isIpAddress ? 'text-rose-300' : 'text-emerald-300'}`}>
                    {result.isIpAddress ? 'Yes (High Risk)' : 'No'}
                  </div>
                </div>
                <div className="rounded-xl bg-[#070B14]/75 border border-slate-800 p-3">
                  <div className="text-slate-500 mb-0.5">Brand Impersonation Check</div>
                  <div
                    className={`font-semibold ${
                      result.impersonatedBrand
                        ? 'text-rose-300'
                        : result.matchedOfficialBrand
                          ? 'text-emerald-300'
                          : 'text-slate-300'
                    }`}
                  >
                    {result.impersonatedBrand
                      ? `Possible spoof of ${result.impersonatedBrand}`
                      : result.matchedOfficialBrand
                        ? `Matches local list: ${result.matchedOfficialBrand}`
                        : 'No known mismatch'}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Evidence */}
          <section className="ss-card p-5 space-y-3.5">
            <div className="flex items-center gap-2">
              {result.evidence.length > 0 ? (
                <ShieldAlert className="w-4 h-4 text-amber-400" />
              ) : (
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
              )}
              <h2 className="text-sm font-semibold text-slate-100">Evidence Findings</h2>
            </div>

            {result.evidence.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {result.evidence.map((ev) => (
                  <EvidenceCard key={ev.id} evidence={ev} />
                ))}
              </div>
            ) : (
              <div className="rounded-xl bg-emerald-500/[0.06] border border-emerald-500/20 p-4 text-xs text-emerald-200">
                No suspicious structural URL patterns were triggered by local heuristics.
              </div>
            )}
          </section>

          {/* Negative findings & Recommendations */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="ss-card p-5 space-y-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-semibold text-slate-100">Checks Passed (Local)</h3>
              </div>
              <ul className="space-y-2 text-xs text-slate-300">
                {result.negativeFindings.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="ss-card p-5 space-y-3">
              <div className="flex items-center gap-2">
                <ClipboardCheck className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-semibold text-slate-100">Recommended Actions</h3>
              </div>
              <ol className="space-y-2 text-xs text-slate-200">
                {result.recommendations.map((rec, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="shrink-0 w-5 h-5 rounded-md bg-cyan-500/15 border border-cyan-500/25 text-cyan-300 font-mono text-[11px] font-semibold flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <span className="pt-0.5">{rec}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
