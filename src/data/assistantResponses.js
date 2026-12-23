export const ASSISTANT_CAPABILITIES = [
  { id: 'detect', label: 'Suspicious activity check', promptKey: 'check' },
  { id: 'explain', label: 'Explain scam tactics', promptKey: 'explain' },
  { id: 'safety', label: 'Safety guidance', promptKey: 'safety' },
  { id: 'recovery', label: 'Post-scam recovery', promptKey: 'recovery' },
  { id: 'emergency', label: 'Emergency action', promptKey: 'emergency' },
  { id: 'report', label: 'Fraud reporting help', promptKey: 'report' },
  { id: 'evidence', label: 'Preserve evidence', promptKey: 'evidence' },
  { id: 'multilingual', label: 'EN / हिंदी / Hinglish', promptKey: 'greeting' },
]

export const EMERGENCY_SCENARIOS = [
  {
    id: 'fraud_transfer',
    label: 'Recent Fraudulent Transfer',
    shortLabel: 'Fraudulent Transfer',
    color: 'rose',
  },
  {
    id: 'otp_shared',
    label: 'I Shared an OTP',
    shortLabel: 'OTP Disclosed',
    color: 'rose',
  },
  {
    id: 'credentials_shared',
    label: 'Shared Banking Credentials',
    shortLabel: 'Credentials Shared',
    color: 'amber',
  },
  {
    id: 'unauthorized_txn',
    label: 'Unauthorised Transaction',
    shortLabel: 'Unauthorised Txn',
    color: 'rose',
  },
  {
    id: 'apk_installed',
    label: 'Installed Unknown APK / App',
    shortLabel: 'Unknown App Installed',
    color: 'amber',
  },
]

export const LANGUAGE_META = {
  en: { code: 'en', label: 'English', native: 'English' },
  hi: { code: 'hi', label: 'Hindi', native: 'हिंदी' },
  hinglish: { code: 'hinglish', label: 'Hinglish', native: 'Hinglish' },
}

export const REPORTING_CHECKLIST = {
  en: [
    'Call India\'s National Cybercrime Helpline: 1930 immediately (golden-hour window helps banks attempt account freezes — recovery is never guaranteed).',
    'Call your bank\'s official toll-free fraud desk to freeze cards, UPI, and netbanking.',
    'Save screenshots of the message, sender number/VPA, transaction ID (UTR/RRN), amount, and exact timestamp.',
    'File an online complaint at cybercrime.gov.in under "Financial Fraud" with your bank statement & UTR.',
    'Do NOT delete chat notifications or call logs until your complaint acknowledgement number is issued.',
  ],
  hi: [
    'तुरंत भारत की राष्ट्रीय साइबर क्राइम हेल्पलाइन 1930 पर कॉल करें (जल्दी शिकायत से बैंक फंड रोकने की कोशिश कर सकते हैं, लेकिन पैसे की वापसी की गारंटी नहीं होती)।',
    'अपने बैंक के आधिकारिक कस्टमर केयर नंबर पर कॉल करके कार्ड, UPI और नेटबैंकिंग तुरंत ब्लॉक करवाएं।',
    'मैसेज, भेजने वाले का नंबर/UPI ID, ट्रांज़ैक्शन ID (UTR/RRN), राशि और समय के स्क्रीनशॉट सुरक्षित रखें।',
    'cybercrime.gov.in पर "Financial Fraud" के तहत ऑनलाइन शिकायत दर्ज करें।',
    'शिकायत संख्या (acknowledgement number) मिलने तक कोई भी चैट नोटिफिकेशन या कॉल लॉग डिलीट न करें।',
  ],
  hinglish: [
    'Turant India ki Cybercrime Helpline 1930 par call karein (early report se bank freeze attempt kar sakte hain, par recovery guarantee nahi hoti).',
    'Apne bank ke official helpline number par call karke card, UPI aur netbanking block karwayein.',
    'Message, sender number/VPA, transaction ID (UTR/RRN), amount aur time ke screenshots save rakhein.',
    'cybercrime.gov.in par "Financial Fraud" category me online complaint register karein.',
    'Acknowledgement number milne tak koi bhi chat, notification ya call log delete mat karein.',
  ],
}

const WELCOME_TEXT = {
  en: 'Hello! I am ScamSentry Assistant — your local financial safety companion. This prototype uses predefined multilingual guidance (no live LLM connected). You can ask about a suspicious message, get step-by-step post-scam recovery steps, or tap Emergency Assistance if you believe you were targeted. I will never ask for your OTP, PIN, or password.',
  hi: 'नमस्ते! मैं ScamSentry Assistant हूँ — आपका वित्तीय सुरक्षा साथी। यह प्रोटोटाइप पूर्व-निर्धारित बहुभाषी मार्गदर्शन का उपयोग करता है (कोई लाइव LLM जुड़ा नहीं है)। आप किसी भी संदिग्ध मैसेज के बारे में पूछ सकते हैं या आपातकालीन सहायता चुन सकते हैं। मैं कभी भी आपसे OTP, PIN या पासवर्ड नहीं माँगूँगा।',
  hinglish: 'Namaste! Main ScamSentry Assistant hoon — aapka financial safety companion. Ye prototype local predefined multilingual guidance use karta hai (koi live LLM connected nahi hai). Aap kisi suspicious message ke baare me pooch sakte hain ya Emergency Assistance use kar sakte hain. Main kabhi bhi aapse OTP, PIN ya password nahi maangunga.',
}

export function getWelcomeMessage(lang = 'en') {
  return {
    id: `welcome_${Date.now()}`,
    role: 'assistant',
    timestamp: new Date().toISOString(),
    text: WELCOME_TEXT[lang] || WELCOME_TEXT.en,
    language: lang,
  }
}

export function buildContextSummaryReply(context, lang = 'en') {
  const { scamCategory, riskScore, riskLevel, evidence = [], recommendations = [] } = context
  const topReasons = evidence.slice(0, 3).map((e) => `${e.indicator} ("${e.phrase}")`)

  if (lang === 'hi') {
    return [
      `मैंने आपके भेजे गए विश्लेषण की समीक्षा की है:`,
      `• जोखिम स्तर: ${riskLevel} (${riskScore}/100) — श्रेणी: ${scamCategory}`,
      topReasons.length ? `• मुख्य संकेत: ${topReasons.join(', ')}` : '• कोई बड़ा जोखिम संकेत नहीं मिला।',
      '',
      `आपको अब क्या करना चाहिए:`,
      ...(recommendations.length ? recommendations.map((r, i) => `${i + 1}. ${r}`) : ['1. किसी अनजान लिंक पर क्लिक न करें और न ही OTP साझा करें।']),
      '',
      'नोट: यह स्थानीय नियम-आधारित विश्लेषण है। यदि पैसे कट गए हैं, तो तुरंत 1930 पर कॉल करें और cybercrime.gov.in पर रिपोर्ट करें।',
    ].join('\n')
  }

  if (lang === 'hinglish') {
    return [
      `Maine aapki shared investigation context review kar li hai:`,
      `• Risk Level: ${riskLevel} (${riskScore}/100) — Category: ${scamCategory}`,
      topReasons.length ? `• Key Signals: ${topReasons.join(', ')}` : '• Koi major scam signal trigger nahi hua.',
      '',
      `Next recommended steps:`,
      ...(recommendations.length ? recommendations.map((r, i) => `${i + 1}. ${r}`) : ['1. Kisi unknown link par tap na karein aur OTP share mat karein.']),
      '',
      'Reminder: Ye rule-based demo score hai. Agar koi fraud hua ho to turant 1930 call karein aur cybercrime.gov.in par report karein.',
    ].join('\n')
  }

  return [
    `I reviewed the attached investigation context:`,
    `• Risk Score: ${riskScore}/100 (${riskLevel}) — Category: ${scamCategory}`,
    topReasons.length ? `• Triggered Indicators: ${topReasons.join('; ')}` : '• No major rule indicators were triggered.',
    '',
    `Recommended next actions:`,
    ...(recommendations.length ? recommendations.map((r, i) => `${i + 1}. ${r}`) : ['1. Verify the message independently before taking action.']),
    '',
    'Ask me to explain any indicator in simple terms, help preserve evidence, or generate an emergency reporting checklist.',
  ].join('\n')
}

export function generateEmergencyReply(scenarioId, lang = 'en') {
  const playbooks = {
    fraud_transfer: {
      en: [
        'IMMEDIATE ACTION — Recent Fraudulent Transfer:',
        '1. Call 1930 (India National Cybercrime Helpline) RIGHT NOW. Reporting immediately gives banks a better chance to trace and freeze funds (recovery is never guaranteed).',
        '2. Contact your bank\'s official 24x7 fraud line to freeze your account/UPI and log an unauthorized dispute.',
        '3. File a report on cybercrime.gov.in with the UTR/RRN transaction number, date, time, amount, and beneficiary details.',
        '4. Save screenshots of the payment receipt, SMS alert, caller number, and chat thread.',
        '5. Never pay anyone offering "guaranteed fund recovery" — those are secondary recovery scams.',
      ],
      hi: [
        'तत्काल कार्रवाई — धोखाधड़ी से पैसा ट्रांसफर:',
        '1. तुरंत 1930 (राष्ट्रीय साइबर क्राइम हेल्पलाइन) पर कॉल करें। जल्दी रिपोर्ट करने से बैंक खाते को फ्रीज़ करने की कोशिश कर सकते हैं (वापसी की गारंटी नहीं है)।',
        '2. अपने बैंक की आधिकारिक 24x7 फ्रॉड हेल्पलाइन पर कॉल करके UPI/खाता सुरक्षित करें।',
        '3. UTR/RRN नंबर, राशि, समय और स्क्रीनशॉट के साथ cybercrime.gov.in पर शिकायत दर्ज करें।',
        '4. किसी को भी "पैसे वापस दिलाने" के लिए फीस न दें — ये दूसरे तरह के स्कैम होते हैं।',
      ],
      hinglish: [
        'TURANT ACTION — Fraudulent Transfer Hua Hai:',
        '1. Abhi turant 1930 (India Cybercrime Helpline) par call karein. Jaldi report karne se bank freeze attempt kar sakte hain (recovery guarantee nahi hoti).',
        '2. Apne bank ki official 24x7 fraud desk par call karke UPI / account temporarily freeze karwayein.',
        '3. UTR/RRN number, amount, date/time aur screenshots ke saath cybercrime.gov.in par complaint file karein.',
        '4. Kisi "recovery agent" ko paise mat bhejna — ye secondary scam hote hain.',
      ],
    },
    otp_shared: {
      en: [
        'IMMEDIATE ACTION — OTP Disclosed:',
        '1. Open your official bank/UPI app and check recent transactions immediately.',
        '2. Call your bank\'s official helpline to temporarily block netbanking, debit/credit cards, and UPI.',
        '3. Change your netbanking password and email password from a trusted device.',
        '4. If any unauthorized debit occurred, call 1930 and file on cybercrime.gov.in immediately.',
        '5. Do NOT share any further OTPs — even if someone calls claiming they are reversing the error.',
      ],
      hi: [
        'तत्काल कार्रवाई — OTP साझा हो गया है:',
        '1. तुरंत अपने आधिकारिक बैंक/UPI ऐप में हाल के ट्रांज़ैक्शन जांचें।',
        '2. बैंक हेल्पलाइन पर कॉल करके कार्ड, UPI और नेटबैंकिंग अस्थायी रूप से ब्लॉक करवाएं।',
        '3. सुरक्षित डिवाइस से अपना नेटबैंकिंग और ईमेल पासवर्ड बदलें।',
        '4. यदि कोई पैसा कटा है, तो तुरंत 1930 पर कॉल करें और cybercrime.gov.in पर रिपोर्ट करें।',
      ],
      hinglish: [
        'TURANT ACTION — OTP Share Ho Gaya:',
        '1. Turant apna official bank/UPI app khol kar recent transactions check karein.',
        '2. Bank ke official helpline par call karke cards, UPI aur netbanking block karwayein.',
        '3. Trusted device se netbanking aur email password change karein.',
        '4. Agar koi unauthorized debit hua hai to 1930 call karein aur cybercrime.gov.in par report file karein.',
      ],
    },
    credentials_shared: {
      en: [
        'IMMEDIATE ACTION — Banking Credentials Disclosed:',
        '1. Immediately change your netbanking login password, profile password, and UPI PIN on an official app.',
        '2. Contact your bank to disable online access / cards temporarily and review active beneficiaries.',
        '3. Check for unknown devices or linked phone numbers in your bank and email security settings.',
        '4. Save the phishing link/SMS as evidence and report financial losses to 1930 / cybercrime.gov.in.',
      ],
      hi: [
        'तत्काल कार्रवाई — बैंकिंग क्रेडेंशियल साझा हुए:',
        '1. तुरंत आधिकारिक ऐप से नेटबैंकिंग पासवर्ड और UPI PIN बदलें।',
        '2. बैंक से संपर्क करके ऑनलाइन एक्सेस/कार्ड अस्थायी रूप से लॉक करें।',
        '3. ईमेल और बैंक सिक्योरिटी सेटिंग में अनजान डिवाइस की जांच करें।',
        '4. किसी नुकसान की स्थिति में 1930 और cybercrime.gov.in पर रिपोर्ट करें।',
      ],
      hinglish: [
        'TURANT ACTION — Banking Credentials Share Hue:',
        '1. Official app se turant netbanking password aur UPI PIN reset karein.',
        '2. Bank ko call karke online access / card temporarily lock karwayein aur unknown beneficiaries check karein.',
        '3. Email aur bank security settings me unknown logins check karein.',
        '4. Loss hone par 1930 call karein aur cybercrime.gov.in par report karein.',
      ],
    },
    unauthorized_txn: {
      en: [
        'IMMEDIATE ACTION — Unauthorised Transaction:',
        '1. Freeze the affected card/UPI handle immediately inside your official banking app.',
        '2. Call 1930 and report the exact UTR/RRN, timestamp, and debited amount.',
        '3. Lodge a formal unauthorized transaction dispute with your bank (keep the complaint reference number).',
        '4. Submit full details at cybercrime.gov.in with bank SMS alerts and account statements.',
        '5. Remember: ScamSentry cannot reverse transactions or guarantee recovery, but fast reporting strengthens dispute handling.',
      ],
      hi: [
        'तत्काल कार्रवाई — अनधिकृत ट्रांज़ैक्शन:',
        '1. तुरंत बैंक ऐप में संबंधित कार्ड/UPI को फ्रीज़ करें।',
        '2. 1930 पर कॉल करके सटीक UTR/RRN, समय और राशि की जानकारी दें।',
        '3. बैंक में औपचारिक विवाद (unauthorized dispute) दर्ज कर संदर्भ संख्या सुरक्षित रखें।',
        '4. SMS अलर्ट और स्टेटमेंट के साथ cybercrime.gov.in पर शिकायत दर्ज करें।',
      ],
      hinglish: [
        'TURANT ACTION — Unauthorised Transaction:',
        '1. Apne bank app me card ya UPI handle turant freeze karein.',
        '2. 1930 par call karke UTR/RRN, time aur debited amount batayein.',
        '3. Bank me formal unauthorized transaction dispute raise karein aur reference number save rakhein.',
        '4. cybercrime.gov.in par SMS alerts aur statement screenshots ke saath complaint file karein.',
      ],
    },
    apk_installed: {
      en: [
        'IMMEDIATE ACTION — Unknown APK / Remote-Access App Installed:',
        '1. Turn OFF Wi-Fi and mobile data (enable Airplane Mode) immediately to break remote control.',
        '2. Uninstall the suspicious APK or remote-access app (AnyDesk, TeamViewer, QuickSupport, etc.) in Android Settings → Apps.',
        '3. From a DIFFERENT safe phone, call your bank to freeze banking access and notify 1930 if money was debited.',
        '4. Revoke Accessibility / Notification Access permissions granted to unknown apps.',
        '5. Change banking & email passwords only after removing the app or performing a clean device reset.',
      ],
      hi: [
        'तत्काल कार्रवाई — अनजान APK / रिमोट ऐप इंस्टॉल हुआ:',
        '1. रिमोट कंट्रोल रोकने के लिए तुरंत मोबाइल डेटा और Wi-Fi बंद करें (Airplane Mode चालू करें)।',
        '2. Settings → Apps में जाकर उस संदिग्ध APK या AnyDesk/TeamViewer जैसे ऐप को तुरंत अनइंस्टॉल करें।',
        '3. किसी दूसरे सुरक्षित फोन से बैंक को कॉल करके अकाउंट सुरक्षित करें और जरूरत हो तो 1930 पर कॉल करें।',
        '4. अनजान ऐप्स को दी गई Accessibility / Notification अनुमति तुरंत हटा दें।',
      ],
      hinglish: [
        'TURANT ACTION — Unknown APK / Remote App Install Hua:',
        '1. Remote access todne ke liye turant Airplane Mode ON karein (Wi-Fi + mobile data band).',
        '2. Settings → Apps me jakar suspicious APK ya AnyDesk/TeamViewer turant uninstall karein.',
        '3. Kisi doosre safe phone se bank ko call karke account freeze karwayein aur loss ho to 1930 call karein.',
        '4. Unknown apps ke Accessibility / Notification permissions revoke karein aur passwords safe device se reset karein.',
      ],
    },
  }

  const chosen = playbooks[scenarioId] || playbooks.fraud_transfer
  return (chosen[lang] || chosen.en).join('\n')
}

export function generateAssistantReply({ userText, lang = 'en', context = null }) {
  const lower = (userText || '').toLowerCase()

  if (/(otp|pin|password|cvv)\s*(shared|gave|told|disclosed|diya|bhej|de diya)/i.test(lower)) {
    return generateEmergencyReply('otp_shared', lang)
  }
  if (/(apk|anydesk|teamviewer|quicksupport|remote|install)/i.test(lower)) {
    return generateEmergencyReply('apk_installed', lang)
  }
  if (/(transfer|lost money|paisa|paise|money debited|scammed|cut gaye|deducted|fraud hua)/i.test(lower)) {
    return generateEmergencyReply('fraud_transfer', lang)
  }
  if (/(unauthorized|unauthorised|unknown transaction)/i.test(lower)) {
    return generateEmergencyReply('unauthorized_txn', lang)
  }
  if (/(credential|card number|login)/i.test(lower) && /(shared|gave|entered|daal|diya)/i.test(lower)) {
    return generateEmergencyReply('credentials_shared', lang)
  }

  if (/(report|1930|cybercrime|complaint|police|shikayat)/i.test(lower)) {
    const steps = REPORTING_CHECKLIST[lang] || REPORTING_CHECKLIST.en
    const header =
      lang === 'hi'
        ? 'भारत में साइबर धोखाधड़ी की रिपोर्टिंग चेकलिस्ट:'
        : lang === 'hinglish'
          ? 'India me financial fraud reporting checklist:'
          : 'India Financial Fraud Reporting Checklist:'
    return [header, ...steps.map((s, i) => `${i + 1}. ${s}`)].join('\n')
  }

  if (/(evidence|screenshot|proof|save|preserve|saboot)/i.test(lower)) {
    if (lang === 'hi') {
      return [
        'सबूत सुरक्षित रखने के लिए ये चीज़ें सेव करें:',
        '1. पूरे मैसेज और भेजने वाले के नंबर/हेडर के स्पष्ट स्क्रीनशॉट।',
        '2. संदिग्ध लिंक (URL) या QR कोड की कॉपी — इसे दोबारा न खोलें।',
        '3. बैंक ट्रांज़ैक्शन रसीद, UTR/RRN नंबर, तारीख, समय और प्राप्तकर्ता UPI ID।',
        '4. कॉल लॉग और स्कैमर के साथ हुई बातचीत (acknowledgement मिलने तक डिलीट न करें)।',
      ].join('\n')
    }
    if (lang === 'hinglish') {
      return [
        'Evidence preserve karne ke liye ye cheezein zaroor save rakhein:',
        '1. Full message aur sender number/header ke clear screenshots.',
        '2. Suspicious URL ya QR code image — par link dobara mat kholna.',
        '3. Bank transaction receipt, UTR/RRN number, date/time aur receiver UPI ID.',
        '4. Call logs aur SMS/WhatsApp history (complaint ack milne tak delete mat karein).',
      ].join('\n')
    }
    return [
      'Preserve the following evidence before blocking or deleting chats:',
      '1. Clear screenshots of the full message, sender phone number/VPA, and notification banner.',
      '2. Copy of the suspicious URL or QR image (do NOT open the link again).',
      '3. Bank receipt showing UTR/RRN number, exact amount, timestamp, and recipient details.',
      '4. Call logs, email headers, and SMS alerts related to the incident.',
    ].join('\n')
  }

  if (/(explain|why|risk|kyc|upi|phish|qr|samjhao|kyu)/i.test(lower) && context) {
    return buildContextSummaryReply(context, lang)
  }

  if (/(hello|hi|hey|namaste|help|madad)/i.test(lower)) {
    return WELCOME_TEXT[lang] || WELCOME_TEXT.en
  }

  if (/(safe|tip|prevent|protect|bachav|bachna)/i.test(lower)) {
    if (lang === 'hi') {
      return [
        'महत्वपूर्ण वित्तीय सुरक्षा नियम:',
        '• पैसे प्राप्त करने के लिए कभी भी UPI PIN न डालें और न ही QR कोड स्कैन करें।',
        '• बैंक कभी भी WhatsApp/SMS लिंक पर KYC अपडेट करने के लिए OTP नहीं मांगते।',
        '• किसी भी लिंक पर क्लिक करने से पहले उसका मुख्य डोमेन ध्यान से पढ़ें।',
        '• संदेह होने पर तुरंत ScamSentry Message Analyzer या URL Checker का उपयोग करें।',
      ].join('\n')
    }
    if (lang === 'hinglish') {
      return [
        'Zaroori Financial Safety Rules:',
        '• Paise receive karne ke liye kabhi UPI PIN enter mat karo ya QR scan mat karo.',
        '• Banks kabhi WhatsApp/SMS link se OTP ya CVV nahi maangte.',
        '• Kisi link par tap karne se pehle root domain dhyan se check karo.',
        '• Doubt ho to message ko ScamSentry Message Analyzer me paste karke check karo.',
      ].join('\n')
    }
    return [
      'Key Financial Safety Practices:',
      '• You never enter a UPI PIN or scan a QR code to receive money or refunds.',
      '• Legitimate banks never request OTPs, CVVs, or remote-access apps over messages.',
      '• Always verify the root domain carefully before logging into any financial portal.',
      '• Contact organisations only through official apps or printed helpline numbers.',
    ].join('\n')
  }

  // Fallback contextual guidance
  if (context) {
    return buildContextSummaryReply(context, lang)
  }

  if (lang === 'hi') {
    return 'यह एक स्थानीय डेमो सहायक है। आप मुझसे पूछ सकते हैं: "OTP साझा हो गया", "पैसे कट गए", "रिपोर्टिंग चेकलिस्ट", "सबूत कैसे सेव करें", या मैसेज एनालाइज़र से कोई जांच यहाँ भेज सकते हैं। आपातकाल में तुरंत 1930 पर कॉल करें।'
  }
  if (lang === 'hinglish') {
    return 'Ye local demo assistant hai (koi live LLM connected nahi). Aap pooch sakte hain: "OTP share ho gaya", "fraud transfer hua", "reporting checklist", "evidence kaise save karein", ya Message Analyzer se investigation context bhej sakte hain. Emergency me 1930 call karein.'
  }
  return 'As a local demo assistant (no live LLM connected), I can help with: explaining flagged scam evidence, emergency action steps (OTP shared, fraud transfer, unknown APK), India reporting checklists (1930 / cybercrime.gov.in), and evidence preservation. Try typing a scenario or click a quick action below.'
}
