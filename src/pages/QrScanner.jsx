import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  QrCode,
  Upload,
  ShieldCheck,
  CheckCircle2,
  ClipboardCheck,
  BotMessageSquare,
  AlertCircle,
  FlaskConical,
} from 'lucide-react'
import {
  decodeQrFromImageFile,
  analyzeQrPayload,
  buildQrInvestigationRecord,
} from '../engine/qrEngine'
import { SAMPLE_QR_SCENARIOS } from '../data/sampleQrs'
import { useScamSentry } from '../context/ScamSentryContext'
import RiskGauge from '../components/RiskGauge'
import RiskBadge from '../components/RiskBadge'
import EvidenceCard from '../components/EvidenceCard'
import SimulationBanner from '../components/SimulationBanner'

export default function QrScanner() {
  const navigate = useNavigate()
  const fileInputRef = useRef(null)
  const { addInvestigation, openAssistantWithContext, showToast } = useScamSentry()

  const [dragging, setDragging] = useState(false)
  const [decoding, setDecoding] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [imagePreview, setImagePreview] = useState(null)
  const [qrResult, setQrResult] = useState(null)

  const logQrToHistory = (analysis) => {
    addInvestigation(buildQrInvestigationRecord(analysis))
  }

  const handleFile = async (file) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setUploadError('Please upload a PNG, JPG, or WebP image containing a QR code.')
      return
    }
    setDecoding(true)
    setUploadError('')
    try {
      const decoded = await decodeQrFromImageFile(file)
      setImagePreview(decoded.imagePreview)
      const analysis = analyzeQrPayload(decoded.data, {
        isDemo: false,
        decodedBy: decoded.decodedBy,
      })
      setQrResult(analysis)
      logQrToHistory(analysis)
      showToast(`QR decoded in browser: ${analysis.riskLevel} (${analysis.riskScore}/100)`, analysis.riskScore >= 60 ? 'warning' : 'success')
    } catch (err) {
      setUploadError(err.message)
      setQrResult(null)
    } finally {
      setDecoding(false)
    }
  }

  const handleDemoScenario = (scenario) => {
    setUploadError('')
    setImagePreview(null)
    const analysis = analyzeQrPayload(scenario.payload, {
      isDemo: true,
      decodedBy: `Demonstration payload (${scenario.label})`,
    })
    setQrResult(analysis)
    logQrToHistory(analysis)
    showToast(`Loaded demo QR: ${analysis.riskLevel} (${analysis.riskScore}/100)`, analysis.riskScore >= 60 ? 'warning' : 'info')
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-2 text-xs font-mono text-cyan-400">
          <QrCode className="w-3.5 h-3.5" />
          <span>Client-Side jsQR Decoding + Payload Inspection</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-50">
          QR Code Safety Analyzer
        </h1>
        <p className="text-sm text-slate-400 max-w-2xl">
          Upload a QR code image to decode its destination locally in your browser using <code className="font-mono text-xs text-cyan-300">jsQR</code>, or test labelled demonstration QR payloads covering UPI scams, phishing URLs, and safe merchant codes.
        </p>
      </div>

      <SimulationBanner label="Safe Local Inspection">
        Uploaded QR images are decoded entirely inside your browser canvas — nothing leaves your device. Sample scenarios below are clearly labelled demonstration payloads. Not every QR code is malicious.
      </SimulationBanner>

      {/* Drag and Drop Upload */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-6 ss-card p-5 space-y-4">
          <h2 className="text-sm font-semibold text-slate-100">Upload QR Image</h2>
          <div
            onDragOver={(e) => {
              e.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDragging(false)
              handleFile(e.dataTransfer.files?.[0])
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition-all flex flex-col items-center justify-center gap-3 min-h-[230px] ${
              dragging
                ? 'border-cyan-400 bg-cyan-500/10'
                : 'border-slate-700 hover:border-cyan-500/50 bg-[#070B14]/65'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                handleFile(e.target.files?.[0])
                e.target.value = ''
              }}
            />

            {imagePreview ? (
              <img
                src={imagePreview}
                alt="Uploaded QR preview"
                className="w-28 h-28 object-contain rounded-xl bg-white p-1.5 border border-slate-600"
              />
            ) : (
              <div className="p-3.5 rounded-2xl bg-cyan-500/12 border border-cyan-500/25 text-cyan-400">
                <Upload className="w-7 h-7" />
              </div>
            )}

            <div className="space-y-1">
              <p className="text-sm font-semibold text-slate-100">
                {decoding ? 'Decoding QR code locally…' : 'Drop a QR code image here or click to browse'}
              </p>
              <p className="text-xs text-slate-400">
                Supports PNG, JPG, WebP · Decoded offline via jsQR
              </p>
            </div>
          </div>

          {uploadError && (
            <div className="flex items-start gap-2 rounded-xl bg-rose-500/10 border border-rose-500/25 p-3 text-xs text-rose-200">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{uploadError}</span>
            </div>
          )}
        </div>

        {/* Labelled Demo QR Payloads */}
        <div className="xl:col-span-6 ss-card p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-100">
              Labelled Demonstration QR Scenarios
            </h2>
            <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-500/25 text-cyan-300">
              <FlaskConical className="w-3 h-3" /> Demo Data
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {SAMPLE_QR_SCENARIOS.map((scenario) => (
              <button
                key={scenario.id}
                type="button"
                onClick={() => handleDemoScenario(scenario)}
                className="text-left rounded-xl bg-[#070B14]/75 border border-slate-800 hover:border-cyan-500/40 p-3.5 transition-all space-y-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-100 leading-snug">
                    {scenario.label}
                  </span>
                  <span
                    className={`shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                      scenario.tag === 'High Risk'
                        ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                        : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                    }`}
                  >
                    {scenario.tag}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-snug">{scenario.description}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Decoded Analysis Report */}
      {qrResult && (
        <div className="space-y-5 animate-fade-in">
          <section className="ss-card p-5 sm:p-6">
            <div className="flex flex-col md:flex-row md:items-center gap-6">
              <div className="flex justify-center md:justify-start">
                <RiskGauge score={qrResult.riskScore} />
              </div>

              <div className="flex-1 min-w-0 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <RiskBadge score={qrResult.riskScore} level={qrResult.riskLevel} size="md" />
                  <span className="text-xs px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-200">
                    {qrResult.type}
                  </span>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-violet-500/12 border border-violet-500/25 text-violet-300">
                    {qrResult.classification}
                  </span>
                  {qrResult.isDemo && (
                    <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-500/25 text-cyan-300">
                      Demonstration Result
                    </span>
                  )}
                </div>

                <div>
                  <div className="text-[11px] text-slate-500 mb-1">Decoded Destination / Content</div>
                  <div className="rounded-xl bg-[#070B14]/85 border border-slate-800 px-3.5 py-2.5 font-mono text-xs text-slate-100 break-all">
                    {qrResult.payload}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                  <span>Source: <strong className="text-slate-200">{qrResult.decodedBy}</strong></span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    openAssistantWithContext({
                      id: `qr_ctx_${Date.now()}`,
                      source: 'QR Code',
                      originalMessage: qrResult.payload,
                      riskScore: qrResult.riskScore,
                      riskLevel: qrResult.riskLevel,
                      scamCategory: qrResult.classification,
                      evidence: qrResult.evidence,
                      recommendations: qrResult.recommendations,
                    })
                    navigate('/assistant')
                  }}
                  className="ss-btn-secondary inline-flex items-center gap-2 px-4 py-2 text-xs"
                >
                  <BotMessageSquare className="w-4 h-4 text-cyan-400" />
                  Ask Assistant About This QR
                </button>
              </div>
            </div>
          </section>

          {/* Parsed Payload Fields */}
          {qrResult.details && (
            <section className="ss-card p-5 space-y-3">
              <h2 className="text-sm font-semibold text-slate-100">Extracted QR Metadata</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                {Object.entries(qrResult.details).map(([key, val]) => (
                  <div key={key} className="rounded-xl bg-[#070B14]/75 border border-slate-800 p-3">
                    <div className="text-slate-500 mb-0.5">{key}</div>
                    <div className="font-mono text-slate-200 break-all">{val}</div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Evidence Cards */}
          <section className="ss-card p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-100">Evidence Analysis</h2>
            {qrResult.evidence.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {qrResult.evidence.map((ev) => (
                  <EvidenceCard key={ev.id} evidence={ev} />
                ))}
              </div>
            ) : (
              <div className="rounded-xl bg-emerald-500/[0.06] border border-emerald-500/20 p-4 flex items-center gap-2.5 text-xs text-emerald-200">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>No deceptive QR indicators were triggered. Remember to always double-check merchant names before paying.</span>
              </div>
            )}
          </section>

          {/* Negative findings & Safe actions */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="ss-card p-5 space-y-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-semibold text-slate-100">Negative Findings</h3>
              </div>
              <ul className="space-y-2 text-xs text-slate-300">
                {qrResult.negativeFindings.map((item, idx) => (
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
                <h3 className="text-sm font-semibold text-slate-100">Safe Action Recommendations</h3>
              </div>
              <ol className="space-y-2 text-xs text-slate-200">
                {qrResult.recommendations.map((rec, idx) => (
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
