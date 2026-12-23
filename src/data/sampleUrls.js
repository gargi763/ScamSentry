export const SAMPLE_URLS = [
  {
    label: 'Spoofed SBI KYC',
    url: 'http://sbi-kyc-update-login.xyz/verify?acct=4821',
    tag: 'High Risk',
  },
  {
    label: 'IP-based Bank Phish',
    url: 'http://192.168.14.88:8080/hdfc/otp-login',
    tag: 'High Risk',
  },
  {
    label: 'Direct APK Dropper',
    url: 'https://customer-support-desk.click/downloads/HDFC-Support.apk',
    tag: 'High Risk',
  },
  {
    label: 'Nested Subdomain Trick',
    url: 'https://paytm.cashback.claim-bonus.top/reward',
    tag: 'High Risk',
  },
  {
    label: 'Shortened URL',
    url: 'https://bit.ly/3xFakeOffer',
    tag: 'Suspicious',
  },
  {
    label: 'Official SBI Domain',
    url: 'https://onlinesbi.sbi/',
    tag: 'Safe',
  },
  {
    label: 'Official Cybercrime Portal',
    url: 'https://cybercrime.gov.in/',
    tag: 'Safe',
  },
]
