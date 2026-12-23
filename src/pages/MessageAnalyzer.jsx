import { useState } from 'react'
import {
  MessageSquareWarning,
  ScanSearch,
  RotateCcw,
  Sparkles,
  BellRing,
} from 'lucide-react'
import { analyzeMessage } from '../engine/detectionEngine'
import { SAMPLE_MESSAGES } from '../data/sampleMessages'
import { useScamSentry } from '../context/ScamSentryContext'
import AnalysisReport from '../components/AnalysisReport'
import SimulationBanner from '../components/SimulationBanner'

const INPUT_SOURCES = ['WhatsApp', 'SMS', 'Email', 'Financial Alert']

export default function MessageAnalyzer() {
  const { addInvestigation, notifications, showToast } = useScamSentry()
  const [source, setSource] = useState('WhatsApp')
  const [sender, setSender] = useState('')
  const [messageText, setMessageText] = useState('')
  const [report, setReport] = useState(null)
  const [error, setError] = useState('')

  const readableNotifications = notifications.filter((n) => n.previewAvailable && n.message)

  const runAnalysis = (textToAnalyse = messageText, chosenSource = source, chosenSender = sender) => {
    const trimmed = textToAnalyse.trim()
    if (!trimmed) {
      setError('Paste or select a message before running analysis.')
      return
    }
    setError('')
    const result = analyzeMessage({
      text: trimmed,
      source: chosenSource,
      sender: chosenSender,
    })
    setReport(result)
    addInvestigation(result)
    showToast(
      `Analysis saved to history · ${result.riskLevel} (${result.riskScore}/100)`,
      result.riskScore >= 60 ? 'warning' : 'success'
    )
  }

  const handleLoadSample = (sample) => {
    setSource(sample.source)
    setSender(sample.sender)
    setMessageText(sample.text)
    setError('')
    runAnalysis(sample.text, sample.source, sample.sender)
  }

  const handleClear = () => {
    setMessageText('')
    setSender('')
    setReport(null)
    setError('')
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-2 text-xs font-mono text-cyan-400">
          <MessageSquareWarning className="w-3.5 h-3.5" />
          <span>Explainable Rule-Based Engine</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-50">
          Message Scam Analyzer
        </h1>
        <p className="text-sm text-slate-400 max-w-2xl">
          Paste any SMS, WhatsApp snippet, email, or financial alert to detect suspicious indicators, highlight risky phrases, inspect brand-to-domain mismatches, and review safe actions.
        </p>
      </div>

      <SimulationBanner label="Deterministic Scoring">
        Every score (0–100) is computed deterministically from matched rule indicators with no duplicate contributions and no random scoring. Rule scores are not validated AI probabilities.
      </SimulationBanner>

      {/* Preset Scenarios */}
      <section className="ss-card p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-violet-400" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Load Predefined Scenario
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_MESSAGES.map((sample) => {
            const tagClass =
              sample.tag === 'High Risk'
                ? 'border-rose-500/30 hover:bg-rose-500/15 text-rose-200'
                : sample.tag === 'Suspicious'
                  ? 'border-amber-500/30 hover:bg-amber-500/15 text-amber-200'
                  : 'border-emerald-500/30 hover:bg-emerald-500/15 text-emerald-200'
            return (
              <button
                key={sample.id}
                type="button"
                onClick={() => handleLoadSample(sample)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#070B14]/75 border text-xs font-medium transition-colors ${tagClass}`}
              >
                <span>{sample.label}</span>
                <span className="font-mono text-[10px] opacity-70">{sample.source}</span>
              </button>
            )
          })}
        </div>
      </section>

      {/* Input Form */}
      <section className="ss-card p-5 sm:p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
          <div className="sm:col-span-5 space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Message Source</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {INPUT_SOURCES.map((src) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setSource(src)}
                  className={`px-2.5 py-2 rounded-xl text-xs font-medium border transition-colors ${
                    source === src
                      ? 'bg-cyan-500/20 border-cyan-500/45 text-cyan-200'
                      : 'bg-[#070B14]/70 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {src === 'Financial Alert' ? 'Alert' : src}
                </button>
              ))}
            </div>
          </div>

          <div className="sm:col-span-4 space-y-1.5">
            <label htmlFor="sender-input" className="text-xs font-medium text-slate-300">
              Sender / Header (Optional)
            </label>
            <input
              id="sender-input"
              type="text"
              value={sender}
              onChange={(e) => setSender(e.target.value)}
              placeholder="e.g. VM-SBIKYC or +91 98..."
              className="ss-input w-full px-3.5 py-2 text-sm font-mono placeholder:text-slate-600"
            />
          </div>

          <div className="sm:col-span-3 space-y-1.5">
            <label htmlFor="notif-import" className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
              <BellRing className="w-3.5 h-3.5 text-cyan-400" />
              Sample Notification
            </label>
            <select
              id="notif-import"
              defaultValue=""
              onChange={(e) => {
                const chosen = readableNotifications.find((n) => n.id === e.target.value)
                if (chosen) {
                  setSource(chosen.source)
                  setSender(chosen.sender)
                  setMessageText(chosen.message)
                  runAnalysis(chosen.message, chosen.source, chosen.sender)
                }
                e.target.value = ''
              }}
              className="ss-input w-full px-3 py-2 text-xs text-slate-200"
            >
              <option value="">Import from feed…</option>
              {readableNotifications.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.source}: {n.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="message-textarea" className="text-xs font-medium text-slate-300">
              Message Content to Analyse
            </label>
            <span className="text-[11px] font-mono text-slate-500">
              {messageText.length} chars
            </span>
          </div>
          <textarea
            id="message-textarea"
            rows={5}
            value={messageText}
            onChange={(e) => {
              setMessageText(e.target.value)
              if (error) setError('')
            }}
            placeholder="Paste an SMS, WhatsApp message, email body, or payment request here…"
            className="ss-input w-full px-4 py-3 text-sm leading-relaxed placeholder:text-slate-600 resize-y"
          />
          {error && <p className="text-xs text-rose-400">{error}</p>}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-[11px] text-slate-500">
            Tip: Try pasting both suspicious messages and legitimate bank alerts to compare evidence.
          </p>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleClear}
              className="ss-btn-secondary inline-flex items-center gap-1.5 px-4 py-2.5 text-sm"
            >
              <RotateCcw className="w-4 h-4" />
              Clear
            </button>
            <button
              type="button"
              onClick={() => runAnalysis()}
              className="ss-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm"
            >
              <ScanSearch className="w-4 h-4" />
              Analyse Message
            </button>
          </div>
        </div>
      </section>

      {/* Output Report */}
      {report && <AnalysisReport report={report} />}
    </div>
  )
}
