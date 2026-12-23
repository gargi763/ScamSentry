export const SAMPLE_QR_SCENARIOS = [
  {
    id: 'qr-fake-refund',
    label: 'Fake UPI Refund QR',
    tag: 'High Risk',
    description: 'Pretends to send a ₹5,000 refund while actually encoding a payment to a personal handle.',
    payload: 'upi://pay?pa=sbi-refund-desk@ybl&pn=SBI%20Cashback%20Refund&am=5000&tn=Scan%20to%20receive%20refund',
  },
  {
    id: 'qr-phishing-kyc',
    label: 'Fake KYC Phishing Link',
    tag: 'High Risk',
    description: 'Redirects to a spoofed banking KYC domain using a high-risk TLD.',
    payload: 'http://hdfc-pan-kyc-update.xyz/ekyc/login',
  },
  {
    id: 'qr-apk-drop',
    label: 'Malicious Support APK',
    tag: 'High Risk',
    description: 'QR code pointing directly to an unofficial Android APK download.',
    payload: 'https://fast-help-support.online/apps/AnySupport.apk',
  },
  {
    id: 'qr-safe-merchant',
    label: 'Verified-Style Merchant UPI',
    tag: 'Safe',
    description: 'Standard merchant UPI payment QR with a Merchant Category Code and no deceptive note.',
    payload: 'upi://pay?pa=freshbrew.cafe@icici&pn=FreshBrew%20Cafe&mc=5812&cu=INR',
  },
  {
    id: 'qr-safe-portal',
    label: 'Official RBI Website',
    tag: 'Safe',
    description: 'Official informational website link encoded in a QR code.',
    payload: 'https://rbi.org.in/',
  },
  {
    id: 'qr-plain-text',
    label: 'Event Check-in Ticket',
    tag: 'Safe',
    description: 'Simple plain-text QR code demonstrating that not every QR code is malicious.',
    payload: 'PASS-ID: FINSEC-2026-0418 | Seat B14 | Main Auditorium',
  },
]
