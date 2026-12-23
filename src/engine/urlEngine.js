import { getRiskLevel } from '../utils/constants'

export const OFFICIAL_BRAND_DOMAINS = [
  { name: 'SBI (State Bank of India)', aliases: ['sbi', 'state bank of india', 'onlinesbi', 'yono sbi', 'yonosbi'], domains: ['sbi.co.in', 'onlinesbi.sbi', 'onlinesbi.com', 'sbicard.com'] },
  { name: 'HDFC Bank', aliases: ['hdfc', 'hdfc bank', 'hdfcbank'], domains: ['hdfcbank.com', 'hdfcbank.net', 'hdfc.com'] },
  { name: 'ICICI Bank', aliases: ['icici', 'icici bank', 'imobile'], domains: ['icicibank.com'] },
  { name: 'Axis Bank', aliases: ['axis bank', 'axisbank', 'axis'], domains: ['axisbank.com', 'axisbank.co.in'] },
  { name: 'Punjab National Bank (PNB)', aliases: ['pnb', 'punjab national bank'], domains: ['pnbindia.in'] },
  { name: 'Bank of Baroda', aliases: ['bank of baroda', 'bob world', 'bobworld'], domains: ['bankofbaroda.in', 'bobibanking.com'] },
  { name: 'Kotak Mahindra Bank', aliases: ['kotak', 'kotak bank', 'kotak mahindra'], domains: ['kotak.com', 'kotakbank.com'] },
  { name: 'Paytm', aliases: ['paytm', 'paytm bank'], domains: ['paytm.com', 'paytmbank.com'] },
  { name: 'PhonePe', aliases: ['phonepe', 'phone pe'], domains: ['phonepe.com'] },
  { name: 'Google Pay', aliases: ['google pay', 'gpay', 'googlepay'], domains: ['pay.google.com', 'google.com', 'google.co.in'] },
  { name: 'NPCI / BHIM', aliases: ['npci', 'bhim', 'bhim upi'], domains: ['npci.org.in', 'bhimupi.org.in'] },
  { name: 'RBI (Reserve Bank of India)', aliases: ['rbi', 'reserve bank'], domains: ['rbi.org.in'] },
  { name: 'Income Tax India', aliases: ['income tax', 'incometax', 'e-filing', 'pan card'], domains: ['incometax.gov.in', 'incometaxindia.gov.in', 'onlineservices.nsdl.com'] },
  { name: 'India Post', aliases: ['india post', 'indiapost', 'speed post'], domains: ['indiapost.gov.in', 'indiapost.in'] },
  { name: 'UIDAI / Aadhaar', aliases: ['aadhaar', 'aadhar', 'uidai'], domains: ['uidai.gov.in', 'myaadhaar.uidai.gov.in'] },
  { name: 'Cybercrime Portal', aliases: ['cybercrime', 'cyber crime'], domains: ['cybercrime.gov.in'] },
  { name: 'EPFO', aliases: ['epfo', 'provident fund'], domains: ['epfindia.gov.in'] },
  { name: 'Amazon India', aliases: ['amazon'], domains: ['amazon.in', 'amazon.com'] },
  { name: 'Flipkart', aliases: ['flipkart'], domains: ['flipkart.com'] },
]

const SUSPICIOUS_TLDS = [
  '.xyz', '.top', '.tk', '.ml', '.ga', '.cf', '.gq', '.click', '.loan',
  '.zip', '.buzz', '.support', '.live', '.rest', '.icu', '.work', '.info',
  '.vip', '.site', '.online', '.club', '.shop', '.sbs', '.cfd', '.cyou',
]

const URL_SHORTENERS = [
  'bit.ly', 'tinyurl.com', 't.co', 'rb.gy', 'is.gd', 'cutt.ly', 'shorturl.at',
  'ow.ly', 'tiny.cc', 'rebrand.ly', 'lnkd.in', 'wa.me', 'goo.gl', 'buff.ly',
]

const SUSPICIOUS_URL_KEYWORDS = [
  'kyc', 'verify', 'verification', 'update', 'reactivate', 'unlock', 'unblock',
  'suspend', 'blocked', 'otp', 'pin', 'cvv', 'password', 'refund', 'cashback',
  'reward', 'bonus', 'claim', 'winner', 'prize', 'login', 'signin', 'secure',
  'pan-update', 'aadhaar', 'ekyc', 'apk', 'download', 'support', 'helpline',
  'collect', 'pay-now', 'tax-refund',
]

export function isOfficialDomain(hostname, officialDomains) {
  const host = hostname.toLowerCase().replace(/^www\./, '')
  return officialDomains.some((domain) => host === domain || host.endsWith(`.${domain}`))
}

export function findBrandByDomain(hostname) {
  const host = hostname.toLowerCase().replace(/^www\./, '')
  return OFFICIAL_BRAND_DOMAINS.find((brand) => isOfficialDomain(host, brand.domains)) || null
}

export function findImpersonatedBrandInHost(hostname) {
  const host = hostname.toLowerCase().replace(/^www\./, '')
  for (const brand of OFFICIAL_BRAND_DOMAINS) {
    const matchedOfficial = isOfficialDomain(host, brand.domains)
    if (matchedOfficial) continue
    const tokenHits = brand.aliases.some((alias) => {
      const compact = alias.replace(/\s+/g, '')
      return compact.length >= 3 && (host.includes(compact) || host.replace(/0/g, 'o').replace(/1/g, 'l').includes(compact))
    })
    if (tokenHits) return brand
  }
  return null
}

function getRootDomain(hostname) {
  const parts = hostname.split('.').filter(Boolean)
  if (parts.length <= 2) return hostname
  const secondLevel = parts[parts.length - 2]
  const tld = parts[parts.length - 1]
  if (['co', 'gov', 'org', 'net', 'ac', 'nic'].includes(secondLevel) && tld.length === 2 && parts.length >= 3) {
    return parts.slice(-3).join('.')
  }
  return parts.slice(-2).join('.')
}

export function analyzeUrl(rawInput) {
  const trimmed = (rawInput || '').trim()
  if (!trimmed) {
    return null
  }

  let candidate = trimmed
  let missingProtocol = false
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(candidate)) {
    candidate = `http://${candidate}`
    missingProtocol = true
  }

  let parsed
  try {
    parsed = new URL(candidate)
  } catch {
    return {
      input: trimmed,
      valid: false,
      error: 'Unable to parse URL structure. Check for spaces or malformed characters.',
      riskScore: 45,
      riskLevel: getRiskLevel(45),
      classification: 'Malformed URL',
      evidence: [
        {
          id: 'malformed-url',
          indicator: 'Malformed URL Format',
          phrase: trimmed.slice(0, 80),
          explanation: 'The submitted link does not conform to standard URL formatting, which is sometimes used to obfuscate destinations.',
          severity: 'Medium',
          contribution: 45,
          highlightType: 'link',
        },
      ],
      negativeFindings: [],
      recommendations: [
        'Do not open malformed or suspiciously encoded links.',
        'Verify the official website manually through your browser bookmark or official app.',
      ],
    }
  }

  const protocol = missingProtocol ? 'not specified' : parsed.protocol.replace(':', '')
  const hostname = parsed.hostname.toLowerCase()
  const rootDomain = getRootDomain(hostname)
  const subdomainPart = hostname.endsWith(rootDomain) && hostname !== rootDomain
    ? hostname.slice(0, hostname.length - rootDomain.length - 1)
    : ''
  const subdomains = subdomainPart ? subdomainPart.split('.').filter(Boolean) : []
  const pathAndQuery = `${parsed.pathname}${parsed.search}${parsed.hash}`
  const isHttps = !missingProtocol && parsed.protocol === 'https:'
  const isIpAddress = /^(?:\d{1,3}\.){3}\d{1,3}$/.test(hostname) || /^\[.*\]$/.test(hostname)
  const hasAtTrick = trimmed.includes('@')
  const hasPunycode = hostname.includes('xn--')
  const matchedOfficialBrand = findBrandByDomain(hostname)
  const impersonatedBrand = !matchedOfficialBrand ? findImpersonatedBrandInHost(hostname) : null
  const isShortener = URL_SHORTENERS.some((s) => hostname === s || hostname.endsWith(`.${s}`))
  const matchedTld = SUSPICIOUS_TLDS.find((tld) => hostname.endsWith(tld))
  const lowerFull = `${hostname}${pathAndQuery}`.toLowerCase()
  const matchedKeywords = SUSPICIOUS_URL_KEYWORDS.filter((kw) => lowerFull.includes(kw))
  const isApkDownload = /\.apk($|[?#])/i.test(pathAndQuery)
  const hyphenCount = (hostname.match(/-/g) || []).length
  const digitSubstitutions = /[a-z][01345][a-z]/i.test(rootDomain.split('.')[0])

  const evidence = []
  const negativeFindings = []
  const usedGroups = new Set()

  const addEvidence = (group, item) => {
    if (usedGroups.has(group)) return
    usedGroups.add(group)
    evidence.push({ id: group, ...item })
  }

  if (isApkDownload) {
    addEvidence('apk-download', {
      indicator: 'Direct APK Installer Link',
      phrase: parsed.pathname.split('/').pop() || '.apk',
      explanation: 'Link points directly to an Android APK file. Scam campaigns often distribute malicious apps outside the Play Store to intercept OTPs or screen-share.',
      severity: 'Critical',
      contribution: 40,
      highlightType: 'critical',
    })
  } else {
    negativeFindings.push('No direct APK installation file detected in URL path.')
  }

  if (isIpAddress) {
    addEvidence('ip-host', {
      indicator: 'IP-Address Host',
      phrase: hostname,
      explanation: 'Legitimate banks and financial platforms almost never direct customers to raw numeric IP addresses instead of registered domains.',
      severity: 'High',
      contribution: 30,
      highlightType: 'link',
    })
  } else {
    negativeFindings.push('URL uses a domain name rather than a raw IP address.')
  }

  if (hasAtTrick) {
    addEvidence('at-trick', {
      indicator: 'Credential/Redirect @ Symbol Trick',
      phrase: trimmed.slice(0, 64),
      explanation: 'The "@" symbol in a URL can hide the real destination domain by making everything before "@" appear like a trusted website.',
      severity: 'High',
      contribution: 28,
      highlightType: 'critical',
    })
  }

  if (hasPunycode) {
    addEvidence('punycode', {
      indicator: 'Punycode / Lookalike Characters',
      phrase: hostname,
      explanation: 'Domain contains "xn--" punycode encoding, commonly used for homoglyph attacks that visually mimic legitimate domains.',
      severity: 'High',
      contribution: 28,
      highlightType: 'impersonation',
    })
  }

  if (impersonatedBrand) {
    addEvidence('brand-impersonation', {
      indicator: 'Possible Brand Impersonation',
      phrase: hostname,
      explanation: `Domain references "${impersonatedBrand.name}" but does not belong to its known official domains (${impersonatedBrand.domains.join(', ')}).`,
      severity: 'High',
      contribution: 32,
      highlightType: 'impersonation',
    })
  } else {
    negativeFindings.push('No obvious mismatch against ScamSentry\'s local bank/brand domain list.')
  }

  if (matchedTld) {
    addEvidence('suspicious-tld', {
      indicator: 'Uncommon / High-Risk TLD',
      phrase: matchedTld,
      explanation: `The top-level domain "${matchedTld}" is frequently abused for disposable phishing pages because it is inexpensive and easy to register.`,
      severity: 'Medium',
      contribution: 18,
      highlightType: 'link',
    })
  }

  if (isShortener) {
    addEvidence('url-shortener', {
      indicator: 'Shortened / Masked Destination',
      phrase: rootDomain,
      explanation: 'URL shorteners conceal the final website address, preventing you from verifying the destination before tapping.',
      severity: 'Medium',
      contribution: 20,
      highlightType: 'link',
    })
  } else {
    negativeFindings.push('No URL shortening service detected.')
  }

  if (!isHttps && !isShortener) {
    addEvidence('no-https', {
      indicator: missingProtocol ? 'Missing HTTPS Protocol' : 'Unencrypted HTTP Connection',
      phrase: missingProtocol ? trimmed.slice(0, 40) : 'http://',
      explanation: 'Connection does not use HTTPS encryption. Never enter credentials, OTPs, or payment details on non-HTTPS websites.',
      severity: 'Medium',
      contribution: 14,
      highlightType: 'urgency',
    })
  } else if (isHttps) {
    negativeFindings.push('Uses HTTPS scheme (note: phishing sites can also use HTTPS).')
  }

  if (subdomains.length >= 2) {
    addEvidence('excessive-subdomains', {
      indicator: 'Nested / Suspicious Subdomains',
      phrase: subdomainPart,
      explanation: 'Multiple nested subdomains are often used to make a deceptive word appear first while hiding the true root domain at the end.',
      severity: 'Medium',
      contribution: 16,
      highlightType: 'link',
    })
  } else {
    negativeFindings.push('No excessive nested subdomains observed.')
  }

  if (hyphenCount >= 2) {
    addEvidence('hyphen-pattern', {
      indicator: 'Multiple Hyphens in Hostname',
      phrase: hostname,
      explanation: 'Repeated hyphens (e.g., sbi-kyc-update-login) are a common structural pattern in spoofed banking portals.',
      severity: 'Low',
      contribution: 10,
      highlightType: 'link',
    })
  }

  if (digitSubstitutions && !matchedOfficialBrand) {
    addEvidence('digit-substitution', {
      indicator: 'Possible Character Substitution',
      phrase: rootDomain,
      explanation: 'Domain mixes digits inside letters (like "0" for "o" or "1" for "l"), which can indicate visual lookalike spoofing.',
      severity: 'Medium',
      contribution: 15,
      highlightType: 'impersonation',
    })
  }

  if (matchedKeywords.length > 0 && !matchedOfficialBrand) {
    const sampleKeywords = matchedKeywords.slice(0, 4).join(', ')
    addEvidence('suspicious-keywords', {
      indicator: 'Sensitive Action Keywords in URL',
      phrase: sampleKeywords,
      explanation: 'URL includes financial/account-action keywords (such as KYC, verify, OTP, or refund) on an unverified domain.',
      severity: matchedKeywords.some((k) => ['kyc', 'otp', 'cvv', 'pin', 'password', 'ekyc'].includes(k)) ? 'High' : 'Medium',
      contribution: matchedKeywords.length >= 2 ? 18 : 12,
      highlightType: 'urgency',
    })
  }

  if (parsed.port && !['80', '443'].includes(parsed.port)) {
    addEvidence('unusual-port', {
      indicator: 'Non-Standard Network Port',
      phrase: `:${parsed.port}`,
      explanation: 'Standard financial portals operate on default ports (443 for HTTPS). Unusual port numbers can point to temporary or unauthorized servers.',
      severity: 'Medium',
      contribution: 14,
      highlightType: 'link',
    })
  }

  // Lower baseline warning if matched an official brand domain with HTTPS and no red flags
  const rawScore = evidence.reduce((acc, item) => acc + item.contribution, 0)
  const riskScore = Math.min(100, Math.max(0, rawScore))
  const riskLevel = getRiskLevel(riskScore)

  let classification = 'Potentially legitimate URL'
  if (isApkDownload) classification = 'High-risk APK download link'
  else if (impersonatedBrand) classification = 'Suspected brand impersonation / Phishing'
  else if (riskScore >= 60) classification = 'High-risk phishing URL'
  else if (riskScore >= 30) classification = 'Suspicious URL pattern'

  const recommendations = []
  if (riskScore >= 60) {
    recommendations.push('Do not open this link or enter any personal, banking, or OTP details.')
    recommendations.push('Verify the notice directly through your bank\'s official mobile app or printed helpline number.')
    recommendations.push('If you already tapped or shared details, contact your bank and call 1930 (cybercrime.gov.in) immediately.')
  } else if (riskScore >= 30) {
    recommendations.push('Treat this link with caution — inspect the root domain carefully before proceeding.')
    recommendations.push('Avoid logging in via shortened or unexpected links; navigate directly to the official site.')
  } else if (matchedOfficialBrand) {
    recommendations.push(`Domain structure matches the local known domain list for ${matchedOfficialBrand.name}.`)
    recommendations.push('Always confirm there are no typos or hidden redirects, as local rules cannot perform live DNS/reputation checks.')
  } else {
    recommendations.push('No major structural red flags triggered in local rule checks.')
    recommendations.push('Absence of local indicators does not guarantee safety — live DNS, WHOIS, and reputation verification are not performed in this prototype.')
  }

  return {
    input: trimmed,
    valid: true,
    protocol,
    hostname,
    rootDomain,
    subdomains,
    path: pathAndQuery === '/' ? '/' : pathAndQuery,
    port: parsed.port || 'default',
    isHttps,
    isIpAddress,
    isShortener,
    hasPunycode,
    hasAtTrick,
    matchedOfficialBrand: matchedOfficialBrand ? matchedOfficialBrand.name : null,
    impersonatedBrand: impersonatedBrand ? impersonatedBrand.name : null,
    matchedKeywords,
    riskScore,
    riskLevel,
    classification,
    evidence,
    negativeFindings,
    recommendations,
    disclaimer: 'Local heuristic check only — no live DNS, WHOIS, SSL certificate, VirusTotal, or Google Safe Browsing lookup is performed. URLs are never opened automatically.',
  }
}

export function extractUrlsFromText(text) {
  if (!text) return []
  const regex = /(?:https?:\/\/[^\s"'<>]+|\b(?:www\.|[a-zA-Z0-9-]+\.(?:com|in|co\.in|org|net|xyz|top|tk|ml|click|live|online|site|support|info|vip|ly|me|cc|icu|work|shop|app|apk|gov\.in))(?:\/[^\s"'<>]*)?)/gi
  const matches = text.match(regex) || []
  const cleaned = matches
    .map((m) => m.replace(/[.,;:!?)]+$/, ''))
    .filter((m) => !m.includes('@') || m.startsWith('http'))
  return [...new Set(cleaned)]
}
