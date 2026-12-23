import { useEffect, useRef, useState } from 'react'
import {
  BotMessageSquare,
  Send,
  Trash2,
  PhoneCall,
  AlertOctagon,
  Globe,
  ClipboardList,
  X,
  CheckSquare,
  Square,
  ExternalLink,
} from 'lucide-react'
import { useScamSentry } from '../context/ScamSentryContext'
import {
  ASSISTANT_CAPABILITIES,
  EMERGENCY_SCENARIOS,
  LANGUAGE_META,
  REPORTING_CHECKLIST,
  generateAssistantReply,
  generateEmergencyReply,
} from '../data/assistantResponses'
import RiskBadge from '../components/RiskBadge'
import SimulationBanner from '../components/SimulationBanner'
import { INDIA_HELPLINE } from '../utils/constants'

const QUICK_PROMPTS = {
  en: [
    'Explain why this is risky',
    'How do I preserve evidence?',
    'Give me the fraud reporting checklist',
    'I shared an OTP by mistake',
  ],
  hi: [
    'यह जोखिमपूर्ण क्यों है?',
    'सबूत कैसे सेव करें?',
    'रिपोर्टिंग चेकलिस्ट दें',
    'मैंने गलती से OTP साझा कर दिया',
  ],
  hinglish: [
    'Ye risky kyu hai samjhao',
    'Evidence kaise save karein?',
    'Reporting checklist do',
    'Maine galti se OTP share kar diya',
  ],
}

export default function Assistant() {
  const {
    assistantLanguage,
    setAssistantLanguage,
    assistantMessages,
    setAssistantMessages,
    assistantContext,
    clearAssistantContext,
    clearAssistantChat,
  } = useScamSentry()

  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [showChecklist, setShowChecklist] = useState(false)
  const [checkedSteps, setCheckedSteps] = useState({})
  const endRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [assistantMessages, typing])

  const appendAssistantReply = (replyText) => {
    setTyping(true)
    setTimeout(() => {
      setAssistantMessages((prev) => [
        ...prev,
        {
          id: `asst_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
          role: 'assistant',
          timestamp: new Date().toISOString(),
          text: replyText,
          language: assistantLanguage,
        },
      ])
      setTyping(false)
    }, 480)
  }

  const handleSend = (textOverride = input) => {
    const clean = textOverride.trim()
    if (!clean || typing) return

    setAssistantMessages((prev) => [
      ...prev,
      {
        id: `usr_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        role: 'user',
        timestamp: new Date().toISOString(),
        text: clean,
        language: assistantLanguage,
      },
    ])
    setInput('')

    const reply = generateAssistantReply({
      userText: clean,
      lang: assistantLanguage,
      context: assistantContext,
    })
    appendAssistantReply(reply)
  }

  const handleEmergencyClick = (scenario) => {
    setAssistantMessages((prev) => [
      ...prev,
      {
        id: `usr_em_${Date.now()}`,
        role: 'user',
        timestamp: new Date().toISOString(),
        text: `Emergency Assistance: ${scenario.label}`,
        language: assistantLanguage,
      },
    ])
    setShowChecklist(true)
    appendAssistantReply(generateEmergencyReply(scenario.id, assistantLanguage))
  }

  const checklistItems = REPORTING_CHECKLIST[assistantLanguage] || REPORTING_CHECKLIST.en

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-cyan-400">
            <BotMessageSquare className="w-3.5 h-3.5" />
            <span>Your Personal Financial Safety Companion</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-50">
            ScamSentry Assistant
          </h1>
          <p className="text-sm text-slate-400">
            Multilingual guidance for suspicious messages, post-scam emergency actions, evidence preservation, and reporting in India.
          </p>
        </div>

        {/* Language Selector + Clear */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="inline-flex items-center gap-1 rounded-xl bg-[#0D1424] border border-slate-700/70 p-1">
            <Globe className="w-3.5 h-3.5 text-cyan-400 ml-2 mr-1" />
            {Object.values(LANGUAGE_META).map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => setAssistantLanguage(lang.code)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  assistantLanguage === lang.code
                    ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/35'
                    : 'text-slate-400 hover:text-slate-100 border border-transparent'
                }`}
              >
                {lang.native}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={clearAssistantChat}
            className="ss-btn-secondary inline-flex items-center gap-1.5 px-3 py-2 text-xs"
            title="Clear conversation"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Chat
          </button>
        </div>
      </div>

      <SimulationBanner label="Local Multilingual Demo">
        Responses use predefined English, Hindi, and Hinglish safety playbooks — no external LLM API is connected. Never share OTPs, UPI PINs, or passwords with any chatbot.
      </SimulationBanner>

      {/* Main Split: Chat + Emergency Sidebar */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Chat Panel */}
        <section className="xl:col-span-8 ss-card flex flex-col overflow-hidden h-[680px]">
          {/* Attached Investigation Context Banner */}
          {assistantContext && (
            <div className="shrink-0 px-4 py-3 bg-cyan-500/[0.08] border-b border-cyan-500/25 flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-300 font-semibold">
                    Attached Investigation Context
                  </span>
                  <RiskBadge score={assistantContext.riskScore} level={assistantContext.riskLevel} showScore size="xs" />
                  <span className="text-[11px] text-slate-300">{assistantContext.scamCategory}</span>
                </div>
                <p className="text-xs text-slate-300 truncate">
                  {assistantContext.originalMessage}
                </p>
              </div>
              <button
                type="button"
                onClick={clearAssistantContext}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 shrink-0"
                aria-label="Detach context"
                title="Detach context"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Capability chips */}
          <div className="shrink-0 px-4 py-2.5 border-b border-slate-800/80 flex flex-wrap items-center gap-1.5">
            {ASSISTANT_CAPABILITIES.map((cap) => (
              <span
                key={cap.id}
                className="shrink-0 text-[10px] font-medium px-2.5 py-1 rounded-full bg-slate-800/80 border border-slate-700/70 text-slate-300"
              >
                {cap.label}
              </span>
            ))}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-4">
            {assistantMessages.map((msg) => {
              const isUser = msg.role === 'user'
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[88%] sm:max-w-[80%] rounded-2xl px-4 py-3 text-[13px] leading-relaxed whitespace-pre-line ${
                      isUser
                        ? 'bg-gradient-to-br from-cyan-600/90 to-blue-600/90 text-white rounded-br-md shadow-md'
                        : 'bg-[#070B14]/85 border border-slate-800 text-slate-200 rounded-bl-md'
                    }`}
                  >
                    {!isUser && (
                      <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-cyan-400 mb-1.5">
                        <BotMessageSquare className="w-3 h-3" />
                        ScamSentry Assistant
                      </div>
                    )}
                    {msg.text}
                  </div>
                </div>
              )
            })}

            {typing && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-md bg-[#070B14]/85 border border-slate-800 px-4 py-3 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: '140ms' }} />
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: '280ms' }} />
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Quick Actions + Input */}
          <div className="shrink-0 p-4 border-t border-slate-800/80 bg-[#0A101F]/90 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {(QUICK_PROMPTS[assistantLanguage] || QUICK_PROMPTS.en).map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleSend(prompt)}
                  className="text-[11px] px-3 py-1 rounded-full bg-slate-800/80 hover:bg-cyan-500/18 border border-slate-700 hover:border-cyan-500/35 text-slate-300 hover:text-cyan-200 transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                handleSend()
              }}
              className="flex items-center gap-2.5"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  assistantLanguage === 'hi'
                    ? 'अपना प्रश्न लिखें (OTP/PIN कभी साझा न करें)…'
                    : assistantLanguage === 'hinglish'
                      ? 'Apna sawaal likhein (OTP/PIN kabhi share mat karein)…'
                      : 'Ask about a suspicious message or emergency action (never enter OTPs/PINs)…'
                }
                className="ss-input flex-1 px-4 py-2.5 text-sm placeholder:text-slate-500"
                aria-label="Chat message"
              />
              <button
                type="submit"
                disabled={!input.trim() || typing}
                className="ss-btn-primary inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm shrink-0"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </form>
          </div>
        </section>

        {/* Emergency Assistance & Reporting Checklist Sidebar */}
        <aside className="xl:col-span-4 space-y-4">
          {/* India Helpline Card */}
          <div className="rounded-2xl bg-rose-500/[0.08] border border-rose-500/30 p-5 space-y-3">
            <div className="flex items-center gap-2 text-rose-300">
              <AlertOctagon className="w-5 h-5" />
              <h2 className="text-sm font-bold">Emergency Assistance (India)</h2>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Act quickly if money was debited or credentials were shared. ScamSentry cannot file police complaints automatically or guarantee fund recovery.
            </p>
            <div className="grid grid-cols-1 gap-2">
              <a
                href={`tel:${INDIA_HELPLINE.number}`}
                className="flex items-center justify-between rounded-xl bg-rose-600/25 hover:bg-rose-600/35 border border-rose-500/40 px-4 py-2.5 text-rose-100 transition-colors"
              >
                <span className="flex items-center gap-2 text-xs font-semibold">
                  <PhoneCall className="w-4 h-4" />
                  Cybercrime Helpline
                </span>
                <span className="font-mono text-base font-bold">{INDIA_HELPLINE.number}</span>
              </a>
              <a
                href={INDIA_HELPLINE.portalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl bg-[#070B14]/75 hover:bg-slate-800 border border-slate-700 px-4 py-2.5 text-xs text-slate-200 transition-colors"
              >
                <span className="font-medium">{INDIA_HELPLINE.portalDisplay}</span>
                <ExternalLink className="w-3.5 h-3.5 text-cyan-400" />
              </a>
            </div>
          </div>

          {/* Emergency Playbook Buttons */}
          <div className="ss-card p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-100">
              Select Incident for Immediate Playbook
            </h2>
            <div className="space-y-2">
              {EMERGENCY_SCENARIOS.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => handleEmergencyClick(sc)}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl bg-[#070B14]/75 hover:bg-rose-500/12 border border-slate-800 hover:border-rose-500/35 text-xs font-medium text-slate-200 hover:text-rose-100 transition-colors flex items-center justify-between"
                >
                  <span>{sc.label}</span>
                  <span className="text-[10px] font-mono text-rose-400">GUIDE →</span>
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Reporting Checklist */}
          <div className="ss-card p-5 space-y-3">
            <button
              type="button"
              onClick={() => setShowChecklist((v) => !v)}
              className="w-full flex items-center justify-between text-left"
            >
              <span className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                <ClipboardList className="w-4 h-4 text-cyan-400" />
                Reporting Checklist
              </span>
              <span className="text-xs text-cyan-400">{showChecklist ? 'Hide' : 'Open'}</span>
            </button>

            {showChecklist && (
              <div className="space-y-2 pt-2 border-t border-slate-800/80 animate-fade-in">
                {checklistItems.map((item, idx) => {
                  const checked = Boolean(checkedSteps[idx])
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        setCheckedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }))
                      }
                      className={`w-full text-left flex items-start gap-2.5 p-2.5 rounded-xl border text-xs transition-colors ${
                        checked
                          ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-200 line-through opacity-80'
                          : 'bg-[#070B14]/65 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                      )}
                      <span className="leading-relaxed">{item}</span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}
