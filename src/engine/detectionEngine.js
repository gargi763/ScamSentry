import { getRiskLevel } from '../utils/constants'
import {
  OFFICIAL_BRAND_DOMAINS,
  analyzeUrl,
  extractUrlsFromText,
  isOfficialDomain,
} from './urlEngine'

// Rule definitions — each group can only contribute once to avoid duplicate scoring.
const DETECTION_RULES = [
  {
    id: 'otp-request',
    indicator: 'OTP / PIN / Password Request',
    category: 'OTP theft',
    severity: 'Critical',
    contribution: 30,
    highlightType: 'critical',
    explanation: 'Legitimate banks, UPI apps, and government agencies never ask you to share an OTP, UPI PIN, ATM PIN, CVV, or netbanking password over SMS, WhatsApp, or calls.',
    patterns: [
      /\b(share|send|enter|provide|tell|reply(?:\s+with)?|forward|verify)\b[^.!?\n]{0,35}\b(otp|one[\s-]time[\s-]password|upi\s*pin|mpin|atm\s*pin|cvv|password|passcode|net\s*banking\s*pin)\b/gi,
      /\b(otp|upi\s*pin|mpin|cvv|password)\b[^.!?\n]{0,25}\b(to\s+(?:receive|refund|cancel|block|verify|complete|claim|unlock)|is\s+required|immediately|urgently|here)\b/gi,
      /\benter\s+(?:your\s+)?(?:4|6)[\s-]digit\s+pin\b/gi,
    ],
  },
  {
    id: 'apk-remote-access',
    indicator: 'Unknown App / Remote Access Request',
    category: 'Social engineering',
    severity: 'Critical',
    contribution: 32,
    highlightType: 'critical',
    explanation: 'Requesting installation of an APK file or screen-sharing tool (like AnyDesk, TeamViewer, QuickSupport) enables scammers to capture OTPs or remotely control your device.',
    patterns: [
      /\b(install|download|open)\b[^.!?\n]{0,35}\b(\.apk|apk\s+file|anydesk|teamviewer|quicksupport|rustdesk|screen\s*share|remote\s+access|support\s+app)\b/gi,
      /\b[a-z0-9_-]+\.apk\b/gi,
      /\b(anydesk|teamviewer|quicksupport)\b/gi,
    ],
  },
  {
    id: 'urgency-threats',
    indicator: 'Urgency & Account Threat Pressure',
    category: 'Fake KYC',
    severity: 'High',
    contribution: 20,
    highlightType: 'urgency',
    explanation: 'High-pressure deadlines and threats of immediate suspension or legal action push victims to act quickly without verifying the claim.',
    patterns: [
      /\b(will\s+be\s+(?:blocked|suspended|deactivated|frozen|closed|terminated)|account\s+(?:blocked|suspended|frozen|on\s+hold)|blocked\s+today|suspended\s+today|disconnected\s+tonight|electricity\s+(?:will\s+be\s+)?(?:cut|disconnected)|within\s+(?:24|12|2|1)\s*hours?|immediately|urgently|last\s+warning|final\s+notice|act\s+now|today\s+only|legal\s+action|arrest\s+warrant|police\s+case)\b/gi,
    ],
  },
  {
    id: 'kyc-impersonation',
    indicator: 'Urgent KYC / PAN / Aadhaar Update',
    category: 'Fake KYC',
    severity: 'High',
    contribution: 20,
    highlightType: 'urgency',
    explanation: 'Scammers routinely claim KYC, PAN, or Aadhaar details have expired to lure users onto phishing websites or malicious forms.',
    patterns: [
      /\b(complete|update|verify|submit|renew|re-?verify|pending)\b[^.!?\n]{0,25}\b(kyc|e-?kyc|pan(?:\s*card)?|aadhaar|aadhar|re-?kyc)\b/gi,
      /\b(kyc|pan)\s+(?:expired|pending|suspended|update\s+required|verification\s+failed)\b/gi,
    ],
  },
  {
    id: 'upi-payment-scam',
    indicator: 'Suspicious Payment / UPI Collect Instruction',
    category: 'UPI/payment fraud',
    severity: 'High',
    contribution: 24,
    highlightType: 'payment',
    explanation: 'You never need to scan a QR code, approve a collect request, or enter a UPI PIN to receive money or refunds.',
    patterns: [
      /\b(scan\s+(?:this\s+|the\s+)?qr|approve\s+(?:the\s+)?(?:upi|collect|payment)\s+request|pay\s+(?:a\s+)?(?:small\s+)?(?:fee|token|refundable|verification|processing)\s+(?:amount|fee|deposit)|receive\s+(?:your\s+)?(?:refund|cashback|money|prize)|send\s+rs\.?\s*\d+|transfer\s+(?:rs\.?|₹|inr)\s*[\d,]+)\b/gi,
      /\b(collect\s+request|enter\s+pin\s+to\s+receive|claim\s+(?:your\s+)?(?:refund|cashback|reward))\b/gi,
    ],
  },
  {
    id: 'investment-promises',
    indicator: 'Unrealistic Investment / Earning Promises',
    category: 'Investment scam',
    severity: 'High',
    contribution: 26,
    highlightType: 'payment',
    explanation: 'Guaranteed high daily returns, "double your money" schemes, and paid Telegram/WhatsApp task groups are classic signatures of financial investment fraud.',
    patterns: [
      /\b(guaranteed\s+(?:returns?|profit|income)|double\s+your\s+money|100%\s+(?:safe|guaranteed|profit)|risk[\s-]free\s+(?:profit|trading|returns?)|earn\s+(?:rs\.?|₹|inr)\s*[\d,]+\s*(?:daily|per\s+day|weekly)|daily\s+profit|ipo\s+allotment\s+guaranteed|vip\s+(?:trading|stock|whatsapp|telegram)\s+group|part[\s-]time\s+(?:job|task).{0,25}(?:earn|daily)|crypto\s+multiplier)\b/gi,
    ],
  },
  {
    id: 'unofficial-support',
    indicator: 'Unofficial Customer-Care Channel',
    category: 'Impersonation',
    severity: 'Medium',
    contribution: 16,
    highlightType: 'link',
    explanation: 'Directing users to call a personal mobile number or join a Telegram/WhatsApp desk for bank or refund support bypasses official verified helplines.',
    patterns: [
      /\b(call\s+(?:our\s+|this\s+)?(?:helpline|customer\s*care|officer|executive|number)\s*(?:on|at|:)?\s*(?:\+91[\s-]?)?[6-9]\d{9}|whatsapp\s+(?:us\s+)?(?:on|at)|join\s+(?:our\s+)?(?:telegram|whatsapp)\s+(?:group|channel)|contact\s+(?:agent|manager)\s+on\s+whatsapp)\b/gi,
      /\b(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b/g,
    ],
  },
  {
    id: 'sensitive-info',
    indicator: 'Sensitive Financial Information Request',
    category: 'Phishing',
    severity: 'High',
    contribution: 22,
    highlightType: 'critical',
    explanation: 'Requests for full card numbers, expiry dates, CVV, Aadhaar/PAN scans, or netbanking login credentials indicate credential harvesting.',
    patterns: [
      /\b(share|send|submit|enter|confirm|upload)\b[^.!?\n]{0,30}\b(card\s+number|debit\s+card|credit\s+card|expiry\s+date|bank\s+details|account\s+credentials|login\s+id|user\s+id|aadhaar\s+copy|pan\s+photo)\b/gi,
    ],
  },
  {
    id: 'social-engineering',
    indicator: 'Social-Engineering / Secrecy Cue',
    category: 'Social engineering',
    severity: 'Medium',
    contribution: 14,
    highlightType: 'impersonation',
    explanation: 'Manipulative phrasing such as keeping a matter secret, impersonating authority/relatives, or claiming you won an unentered lottery exploits trust or panic.',
    patterns: [
      /\b(do\s+not\s+tell\s+anyone|keep\s+this\s+(?:confidential|secret)|don'?t\s+disconnect\s+(?:the\s+)?call|stay\s+on\s+(?:the\s+)?call|congratulations!?\s+you\s+(?:have\s+)?won|lucky\s+(?:winner|draw)|digital\s+arrest|customs\s+(?:seized|held)|narcotics|money\s+laundering|urgent\s+help\s+lost\s+my\s+phone)\b/gi,
    ],
  },
  {
    id: 'impersonation-claim',
    indicator: 'Authority / Bank Impersonation Cue',
    category: 'Impersonation',
    severity: 'Low',
    contribution: 8,
    highlightType: 'impersonation',
    explanation: 'Message claims to originate from a bank, government body, or trusted service. Always verify such claims independently before taking action.',
    patterns: [
      /\b(dear\s+(?:sbi|hdfc|icici|axis|pnb|kotak|valued)?\s*customer|rbi\s+(?:compliance|alert|notice)|income\s+tax\s+department|cyber\s+cell|electricity\s+board|india\s+post|fedex|customs\s+officer)\b/gi,
    ],
  },
]

const NEGATIVE_CHECK_CATALOG = [
  { id: 'otp-request', label: 'No direct OTP, PIN, or password sharing request detected.' },
  { id: 'apk-remote-access', label: 'No APK installation or remote-access app request detected.' },
  { id: 'upi-payment-scam', label: 'No suspicious UPI collect or QR payment instruction detected.' },
  { id: 'suspicious-url', label: 'No suspicious or lookalike web link identified.' },
  { id: 'urgency-threats', label: 'No extreme urgency or account-blocking threat language found.' },
  { id: 'investment-promises', label: 'No unrealistic investment or guaranteed-return claim detected.' },
  { id: 'sensitive-info', label: 'No direct request for card numbers or login credentials found.' },
]

function detectClaimedBrand(text) {
  const lower = text.toLowerCase()
  for (const brand of OFFICIAL_BRAND_DOMAINS) {
    const matchedAlias = brand.aliases.find((alias) => {
      const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      return new RegExp(`\\b${escaped}\\b`, 'i').test(lower)
    })
    if (matchedAlias) {
      return { brand, matchedAlias }
    }
  }
  return null
}

function detectRequestedAction(text) {
  const lower = text.toLowerCase()
  const withoutSafeAdvisory = lower.replace(/\b(?:never|do\s+not|don'?t)\s+share\s+(?:your\s+)?(?:otp|pin|cvv|password)[^.!?\n]*/gi, '')
  if (/\b(otp|pin|cvv|password)\b/.test(withoutSafeAdvisory)) return 'Share OTP / PIN / credentials'
  if (/\b(\.apk|anydesk|teamviewer|quicksupport|install app)\b/.test(lower)) return 'Install unknown app / remote access'
  if (/\b(scan qr|approve|collect request|pay|transfer|send rs)\b/.test(lower)) return 'Approve payment / transfer funds'
  if (/\b(kyc|pan|aadhaar|re-?verify)\b/.test(lower)) return 'Submit KYC / identity verification'
  if (/\b(click|tap|visit|open link|http)\b/.test(lower)) return 'Open external link'
  if (/\b(call|whatsapp|telegram)\b/.test(lower)) return 'Contact via phone / messaging channel'
  if (/\b(credited|debited|transaction successful|avl bal|available balance)\b/.test(lower)) return 'Informational transaction alert'
  return 'No explicit financial action requested'
}

function findNonOverlappingHighlights(spans) {
  // Sort by severity priority (critical > urgency > payment > link > impersonation) then start index
  const priority = { critical: 5, urgency: 4, payment: 3, link: 2, impersonation: 1 }
  const sorted = [...spans].sort((a, b) => {
    const pa = priority[a.highlightType] || 0
    const pb = priority[b.highlightType] || 0
    if (pb !== pa) return pb - pa
    return a.start - b.start
  })

  const accepted = []
  for (const span of sorted) {
    const overlaps = accepted.some((existing) => span.start < existing.end && span.end > existing.start)
    if (!overlaps) accepted.push(span)
  }
  return accepted.sort((a, b) => a.start - b.start)
}

function checkLegitimateTransactionSignals(text) {
  const lower = text.toLowerCase()
  const hasDebitCredit = /\b(debited|credited|a\/c\s*(?:no\.?)?\s*[x*]+\d{2,4}|avl\s*bal|available\s+balance|upi\s+ref\s*(?:no\.?)?\s*\d{6,}|not\s+you\?\s*call)\b/i.test(lower)
  const hasSafeAdvice = /\b(do\s+not\s+share\s+(?:your\s+)?otp|never\s+share\s+(?:your\s+)?pin|if\s+not\s+done\s+by\s+you)\b/i.test(lower)
  return { hasDebitCredit, hasSafeAdvice }
}

export function analyzeMessage({ text, source = 'WhatsApp', sender = '' }) {
  const cleanText = (text || '').trim()
  if (!cleanText) return null

  const evidence = []
  const rawSpans = []
  const triggeredRuleIds = new Set()
  const categoryWeights = {}

  const addCategoryWeight = (cat, amount) => {
    if (!cat) return
    categoryWeights[cat] = (categoryWeights[cat] || 0) + amount
  }

  // Evaluate text rules (each rule contributes at most once)
  for (const rule of DETECTION_RULES) {
    let matchedPhrase = null
    let ruleMatched = false

    for (const pattern of rule.patterns) {
      const regex = new RegExp(pattern.source, pattern.flags)
      let match
      while ((match = regex.exec(cleanText)) !== null) {
        if (!match[0]) break
        ruleMatched = true
        if (!matchedPhrase) matchedPhrase = match[0].trim()
        rawSpans.push({
          start: match.index,
          end: match.index + match[0].length,
          text: match[0],
          ruleId: rule.id,
          indicator: rule.indicator,
          highlightType: rule.highlightType,
        })
      }
    }

    if (ruleMatched && !triggeredRuleIds.has(rule.id)) {
      // Avoid penalizing genuine warning lines like "Never share your OTP with anyone"
      if (rule.id === 'otp-request' && /\b(never|do\s+not|don'?t)\s+share\s+(?:your\s+)?(?:otp|pin|password|cvv)\b/i.test(cleanText)) {
        // Still remove highlights for that advisory phrase
        const filtered = rawSpans.filter((s) => s.ruleId !== rule.id)
        rawSpans.length = 0
        rawSpans.push(...filtered)
        continue
      }

      triggeredRuleIds.add(rule.id)
      evidence.push({
        id: rule.id,
        indicator: rule.indicator,
        phrase: matchedPhrase,
        explanation: rule.explanation,
        severity: rule.severity,
        contribution: rule.contribution,
        category: rule.category,
        highlightType: rule.highlightType,
      })
      addCategoryWeight(rule.category, rule.contribution)
    }
  }

  // Inspect embedded URLs with urlEngine
  const extractedUrls = extractUrlsFromText(cleanText)
  const urlAnalyses = extractedUrls.map((url) => analyzeUrl(url)).filter(Boolean)
  const riskiestUrl = urlAnalyses.sort((a, b) => b.riskScore - a.riskScore)[0] || null

  if (riskiestUrl) {
    const urlIdx = cleanText.indexOf(riskiestUrl.input)
    if (urlIdx !== -1) {
      rawSpans.push({
        start: urlIdx,
        end: urlIdx + riskiestUrl.input.length,
        text: riskiestUrl.input,
        ruleId: 'suspicious-url',
        indicator: 'Embedded URL',
        highlightType: 'link',
      })
    }

    if (riskiestUrl.riskScore >= 20) {
      triggeredRuleIds.add('suspicious-url')
      const urlContribution = riskiestUrl.riskScore >= 50 ? 25 : riskiestUrl.riskScore >= 30 ? 18 : 12
      evidence.push({
        id: 'suspicious-url',
        indicator: 'Suspicious Link Detected',
        phrase: riskiestUrl.input,
        explanation: `Extracted domain "${riskiestUrl.hostname}" triggered local URL risk checks (score ${riskiestUrl.riskScore}/100): ${riskiestUrl.evidence[0]?.indicator || 'unusual pattern'}.`,
        severity: urlContribution >= 25 ? 'High' : 'Medium',
        contribution: urlContribution,
        category: 'Phishing',
        highlightType: 'link',
      })
      addCategoryWeight('Phishing', urlContribution)
    }
  }

  // Context-Aware Identity Detection
  const claimed = detectClaimedBrand(cleanText)
  const requestedAction = detectRequestedAction(cleanText)
  let brandMismatch = false
  let mismatchReason = 'No brand-to-domain mismatch observed from available text.'
  const observedDomain = riskiestUrl ? riskiestUrl.hostname : 'None detected in message'
  const cleanSender = (sender || '').trim() || 'Not provided / unavailable in preview'

  if (claimed && riskiestUrl && riskiestUrl.valid) {
    const matchesOfficial = isOfficialDomain(riskiestUrl.hostname, claimed.brand.domains)
    if (!matchesOfficial) {
      brandMismatch = true
      mismatchReason = `The message references ${claimed.brand.name}, but the link domain (${riskiestUrl.hostname}) does not correspond to its known official domains (${claimed.brand.domains.join(', ')}).`
      if (!triggeredRuleIds.has('brand-mismatch')) {
        triggeredRuleIds.add('brand-mismatch')
        evidence.push({
          id: 'brand-mismatch',
          indicator: 'Identity / Domain Mismatch',
          phrase: `${claimed.matchedAlias} → ${riskiestUrl.hostname}`,
          explanation: mismatchReason,
          severity: 'High',
          contribution: 15,
          category: 'Impersonation',
          highlightType: 'impersonation',
        })
        addCategoryWeight('Impersonation', 15)
      }
    } else {
      mismatchReason = `Link domain (${riskiestUrl.hostname}) aligns with the known official domain list for ${claimed.brand.name}. Sender identity itself is still unverified in this prototype.`
    }
  } else if (claimed && !riskiestUrl) {
    // Check if a standalone unofficial 10-digit mobile number is present (exclude 12-digit UPI Ref numbers)
    const strippedRefs = cleanText.replace(/\b(?:ref(?:\s*no\.?)?|utr|rrn|txn(?:\s*id)?)\s*[:#-]?\s*\d{8,18}\b/gi, '')
    const mobileMatch = strippedRefs.match(/\b(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b/)
    if (mobileMatch) {
      brandMismatch = true
      mismatchReason = `Message claims to represent ${claimed.brand.name} while referencing a personal-format mobile number (${mobileMatch[0]}) rather than an official bank channel.`
    } else {
      mismatchReason = `Message references ${claimed.brand.name}, with no external URL present. Confirm sender authenticity using official bank records.`
    }
  } else if (!claimed && riskiestUrl && riskiestUrl.impersonatedBrand) {
    brandMismatch = true
    mismatchReason = `Link domain (${riskiestUrl.hostname}) resembles ${riskiestUrl.impersonatedBrand} without matching official domains.`
  }

  // Only keep impersonation-claim rule score if another risk factor exists or sender mismatch exists
  let adjustedEvidence = [...evidence]
  const nonInfoRules = evidence.filter((e) => e.id !== 'impersonation-claim')
  if (nonInfoRules.length === 0) {
    adjustedEvidence = evidence.filter((e) => e.id !== 'impersonation-claim')
  }

  const legitSignals = checkLegitimateTransactionSignals(cleanText)
  let rawScore = adjustedEvidence.reduce((sum, item) => sum + item.contribution, 0)

  // If message has only strong bank alert cues and zero phishing/credential signals, keep score clearly low
  if (nonInfoRules.length === 0 && (legitSignals.hasDebitCredit || legitSignals.hasSafeAdvice)) {
    rawScore = Math.min(rawScore, 10)
  }

  const riskScore = Math.min(100, Math.max(0, rawScore))
  const riskLevel = getRiskLevel(riskScore)

  // Determine primary scam category
  let scamCategory = 'Potentially legitimate communication'
  if (riskScore >= 20 && Object.keys(categoryWeights).length > 0) {
    scamCategory = Object.entries(categoryWeights).sort((a, b) => b[1] - a[1])[0][0]
  } else if (riskScore >= 30) {
    scamCategory = 'Social engineering'
  }

  // Determine evidence sufficiency
  let evidenceSufficiency = 'Limited'
  if (adjustedEvidence.length >= 3 || (riskScore >= 60 && adjustedEvidence.length >= 2)) {
    evidenceSufficiency = 'Strong'
  } else if (adjustedEvidence.length >= 1) {
    evidenceSufficiency = 'Moderate'
  }

  // Build negative findings list
  const negativeFindings = NEGATIVE_CHECK_CATALOG
    .filter((item) => !triggeredRuleIds.has(item.id))
    .map((item) => item.label)

  // Highlights (keep only rules present in adjustedEvidence or riskiest URL)
  const validHighlightIds = new Set(adjustedEvidence.map((e) => e.id))
  const highlights = findNonOverlappingHighlights(
    rawSpans.filter((span) => validHighlightIds.has(span.ruleId) || (span.ruleId === 'suspicious-url' && riskiestUrl))
  )

  // Build explanation & recommendations
  let explanation
  if (riskScore >= 60) {
    explanation = `Multiple high-risk indicators (${adjustedEvidence.length}) were identified by ScamSentry's local rule engine, strongly aligning with ${scamCategory.toLowerCase()} patterns. Do not act on instructions inside this message.`
  } else if (riskScore >= 30) {
    explanation = `This message exhibits ${adjustedEvidence.length} suspicious indicator(s) associated with ${scamCategory.toLowerCase()}. Treat it cautiously and independently verify the sender before taking any action.`
  } else {
    explanation = 'No major scam indicators were triggered by local rule-based checks. However, the absence of indicators does not guarantee complete safety — always verify unexpected financial requests independently.'
  }

  const recommendations = []
  if (riskScore >= 60) {
    recommendations.push('Do not click any links, scan QR codes, or reply to this message.')
    recommendations.push('Never share OTPs, UPI PINs, CVV numbers, or install remote-access / APK files.')
    recommendations.push('Verify your account status only through your bank\'s official app or printed helpline.')
    recommendations.push('If money was lost or credentials shared, call India\'s Cybercrime Helpline 1930 or report at cybercrime.gov.in immediately.')
  } else if (riskScore >= 30) {
    recommendations.push('Pause before responding — contact the claimed organisation via an official, independently searched channel.')
    recommendations.push('Inspect any URL root domain carefully and avoid entering login details from message links.')
    recommendations.push('Keep screenshots and message details as evidence if suspicious requests continue.')
  } else {
    recommendations.push('Continue exercising normal caution with unexpected financial communications.')
    recommendations.push('Never assume sender display names are verified — double-check directly inside official apps if anything feels unusual.')
  }

  const identityContext = {
    claimedIdentity: claimed ? claimed.brand.name : 'None explicitly claimed',
    senderInfo: cleanSender,
    observedDomain,
    requestedAction,
    mismatchDetected: brandMismatch,
    reason: mismatchReason,
    verificationNote: 'Sender identity is not cryptographically verified by this frontend prototype.',
  }

  return {
    id: `inv_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    source,
    sender: cleanSender === 'Not provided / unavailable in preview' ? '' : cleanSender,
    originalMessage: cleanText,
    preview: cleanText.length > 110 ? `${cleanText.slice(0, 110)}…` : cleanText,
    riskScore,
    riskLevel,
    scamCategory,
    evidenceSufficiency,
    status: riskScore >= 60 ? 'Flagged' : riskScore >= 30 ? 'Under Review' : 'Cleared',
    evidence: adjustedEvidence.sort((a, b) => b.contribution - a.contribution),
    negativeFindings,
    highlights,
    identityContext,
    urlAnalyses,
    explanation,
    recommendations,
    engineType: 'Rule-based local demo engine (not an AI probability)',
  }
}
