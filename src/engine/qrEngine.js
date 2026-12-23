import jsQR from 'jsqr'
import { getRiskLevel } from '../utils/constants'
import { analyzeUrl } from './urlEngine'

export function decodeQrFromImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')
        const maxDim = 900
        let { width, height } = img
        if (width > maxDim || height > maxDim) {
          const scale = maxDim / Math.max(width, height)
          width = Math.round(width * scale)
          height = Math.round(height * scale)
        }
        canvas.width = width
        canvas.height = height
        ctx.drawImage(img, 0, 0, width, height)
        const imageData = ctx.getImageData(0, 0, width, height)
        const code = jsQR(imageData.data, width, height, { inversionAttempts: 'attemptBoth' })
        if (code && code.data) {
          resolve({
            data: code.data,
            decodedBy: 'jsQR (client-side browser decoding)',
            isDemo: false,
            imagePreview: reader.result,
          })
        } else {
          reject(new Error('No readable QR code was detected in the uploaded image. Try a clearer, higher-contrast QR image or use a labelled demonstration sample below.'))
        }
      }
      img.onerror = () => reject(new Error('Could not read the selected image file.'))
      img.src = reader.result
    }
    reader.onerror = () => reject(new Error('Failed to load image file from disk.'))
    reader.readAsDataURL(file)
  })
}

export function analyzeQrPayload(rawPayload, meta = {}) {
  const payload = (rawPayload || '').trim()
  if (!payload) return null

  const lower = payload.toLowerCase()
  const evidence = []
  const negativeFindings = []

  // Case 1: UPI Payment URI
  if (lower.startsWith('upi://')) {
    let params
    try {
      const parsed = new URL(payload)
      params = parsed.searchParams
    } catch {
      const queryPart = payload.split('?')[1] || ''
      params = new URLSearchParams(queryPart)
    }

    const pa = params.get('pa') || 'Unknown VPA'
    const pn = params.get('pn') || 'Not specified'
    const am = params.get('am') || ''
    const tn = params.get('tn') || ''
    const mc = params.get('mc') || ''
    const numericAmount = parseFloat(am)

    const suspiciousNote = /(refund|cashback|prize|lottery|reward|receive|kyc|claim|verify|unblock|bonus)/i.test(tn)
    const suspiciousName = /(refund|cashback|rbi|sbi|hdfc|icici|kyc|support|helpline|customer\s*care)/i.test(pn)
    const suspiciousVpa = /(refund|cashback|kyc|verify|support|help|prize|winner|claim|official|bank)/i.test(pa)

    if (suspiciousNote) {
      evidence.push({
        id: 'qr-upi-note',
        indicator: 'Misleading Refund / Reward Note',
        phrase: tn,
        explanation: 'Scammers embed notes like "refund" or "cashback" inside payment QR codes. Remember: scanning a UPI QR code and entering your PIN always SENDS money, never receives it.',
        severity: 'Critical',
        contribution: 40,
        highlightType: 'critical',
      })
    } else {
      negativeFindings.push('No deceptive refund/cashback wording detected in payment note.')
    }

    if (suspiciousName || suspiciousVpa) {
      evidence.push({
        id: 'qr-upi-impersonation',
        indicator: 'Suspicious Payee Name / VPA',
        phrase: `${pn} (${pa})`,
        explanation: 'The payee handle or display name imitates a bank, support desk, or reward service, which is uncommon for verified merchant accounts.',
        severity: 'High',
        contribution: 28,
        highlightType: 'impersonation',
      })
    } else {
      negativeFindings.push('No obvious bank/support impersonation keywords in payee handle.')
    }

    if (Number.isFinite(numericAmount) && numericAmount > 0) {
      evidence.push({
        id: 'qr-upi-preset-amount',
        indicator: 'Pre-Filled Payment Amount',
        phrase: `₹${numericAmount.toLocaleString('en-IN')}`,
        explanation: 'This QR code automatically locks in a payment amount. Always verify the exact amount inside your UPI app before entering your PIN.',
        severity: numericAmount >= 5000 ? 'High' : 'Low',
        contribution: numericAmount >= 5000 ? 20 : 8,
        highlightType: 'payment',
      })
    } else {
      negativeFindings.push('No forced high pre-filled payment amount embedded.')
    }

    if (!mc && evidence.length > 0) {
      evidence.push({
        id: 'qr-upi-no-merchant',
        indicator: 'No Merchant Category Code (MCC)',
        phrase: 'mc=missing',
        explanation: 'A missing merchant category code alongside suspicious cues suggests a personal account rather than an officially registered business.',
        severity: 'Medium',
        contribution: 10,
        highlightType: 'urgency',
      })
    }

    const riskScore = Math.min(100, evidence.reduce((acc, item) => acc + item.contribution, 0))
    const riskLevel = getRiskLevel(riskScore)

    return {
      payload,
      type: 'UPI Payment QR',
      isDemo: Boolean(meta.isDemo),
      decodedBy: meta.decodedBy || (meta.isDemo ? 'Labelled demonstration payload' : 'jsQR client-side decoder'),
      details: {
        'Payee Address (VPA)': pa,
        'Payee Name': pn,
        'Pre-filled Amount': am ? `₹${am}` : 'Not pre-filled',
        'Transaction Note': tn || 'None',
        'Merchant Code (MCC)': mc || 'Not present',
      },
      riskScore,
      riskLevel,
      classification: riskScore >= 60 ? 'Suspected UPI QR payment scam' : riskScore >= 30 ? 'Verify UPI payee before paying' : 'Standard UPI payment QR',
      evidence,
      negativeFindings,
      recommendations:
        riskScore >= 60
          ? [
              'Do NOT scan this QR code or enter your UPI PIN.',
              'You NEVER enter a UPI PIN or scan a QR code to receive money or refunds.',
              'If you already paid, contact your bank and call 1930 / cybercrime.gov.in immediately.',
            ]
          : riskScore >= 30
            ? [
                'Confirm the recipient\'s verified name on your UPI app screen before paying.',
                'Double-check the pre-filled amount matches what you agreed to pay.',
              ]
            : [
                'This QR uses standard UPI payment formatting with no deceptive keywords detected.',
                'Still confirm the payee name and amount inside your UPI app before approving.',
              ],
    }
  }

  // Case 2: Web URL QR
  if (/^https?:\/\//i.test(payload) || /^www\./i.test(payload)) {
    const urlResult = analyzeUrl(payload)
    return {
      payload,
      type: 'Web URL QR',
      isDemo: Boolean(meta.isDemo),
      decodedBy: meta.decodedBy || (meta.isDemo ? 'Labelled demonstration payload' : 'jsQR client-side decoder'),
      details: {
        'Destination Domain': urlResult.hostname || 'Unknown',
        Protocol: urlResult.protocol || 'Unknown',
        'HTTPS Enabled': urlResult.isHttps ? 'Yes' : 'No',
        Path: urlResult.path || '/',
      },
      urlAnalysis: urlResult,
      riskScore: urlResult.riskScore,
      riskLevel: urlResult.riskLevel,
      classification: urlResult.classification,
      evidence: urlResult.evidence,
      negativeFindings: urlResult.negativeFindings,
      recommendations: urlResult.recommendations,
    }
  }

  // Case 3: Telephone / SMS QR
  if (lower.startsWith('tel:') || lower.startsWith('smsto:')) {
    return {
      payload,
      type: lower.startsWith('tel:') ? 'Phone Call QR' : 'SMS Action QR',
      isDemo: Boolean(meta.isDemo),
      decodedBy: meta.decodedBy || (meta.isDemo ? 'Labelled demonstration payload' : 'jsQR client-side decoder'),
      details: {
        Action: lower.startsWith('tel:') ? 'Initiates a phone call' : 'Drafts an SMS message',
        Target: payload.replace(/^(tel:|smsto:)/i, ''),
      },
      riskScore: 30,
      riskLevel: getRiskLevel(30),
      classification: 'Action-triggering QR code',
      evidence: [
        {
          id: 'qr-action-uri',
          indicator: 'Triggers Phone / SMS Action',
          phrase: payload,
          explanation: 'Scanning can open your dialer or SMS composer with a pre-filled destination. Verify the number belongs to a genuine organisation.',
          severity: 'Medium',
          contribution: 30,
          highlightType: 'urgency',
        },
      ],
      negativeFindings: ['No embedded web URL or UPI payment instruction detected.'],
      recommendations: [
        'Verify the target number independently before dialing or sending an SMS.',
        'Do not call unknown customer-care numbers found on flyers or social media.',
      ],
    }
  }

  // Case 4: Plain text QR (e.g., Wi-Fi, vCard, note)
  return {
    payload,
    type: 'Plain Text / Non-Financial QR',
    isDemo: Boolean(meta.isDemo),
    decodedBy: meta.decodedBy || (meta.isDemo ? 'Labelled demonstration payload' : 'jsQR client-side decoder'),
    details: {
      Format: 'Plain text / data payload',
      Length: `${payload.length} characters`,
    },
    riskScore: 8,
    riskLevel: getRiskLevel(8),
    classification: 'Low-risk informational QR',
    evidence: [],
    negativeFindings: [
      'No web URL or redirect destination embedded.',
      'No UPI payment request detected.',
      'No direct APK or executable link detected.',
    ],
    recommendations: [
      'This QR appears to contain plain text only — not every QR code is malicious.',
      'Still avoid following unverified phone numbers or instructions contained within unknown text.',
    ],
  }
}

export function buildQrInvestigationRecord(analysis) {
  return {
    id: `qr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    source: 'QR Code',
    sender: analysis.type,
    originalMessage: analysis.payload,
    preview: analysis.payload.length > 96 ? `${analysis.payload.slice(0, 96)}…` : analysis.payload,
    riskScore: analysis.riskScore,
    riskLevel: analysis.riskLevel,
    scamCategory: analysis.classification,
    evidenceSufficiency: analysis.evidence.length >= 2 ? 'Strong' : analysis.evidence.length === 1 ? 'Moderate' : 'Limited',
    status: analysis.riskScore >= 60 ? 'Flagged' : analysis.riskScore >= 30 ? 'Under Review' : 'Cleared',
    evidence: analysis.evidence,
    negativeFindings: analysis.negativeFindings,
    highlights: [],
    recommendations: analysis.recommendations,
    explanation: `Decoded via ${analysis.decodedBy}.`,
  }
}

