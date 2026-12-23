import { analyzeMessage } from '../engine/detectionEngine'

function makeSeed(text, source, sender, hoursAgo, overrides = {}) {
  const result = analyzeMessage({ text, source, sender })
  const timestamp = new Date(Date.now() - hoursAgo * 60 * 60 * 1000).toISOString()
  return {
    ...result,
    timestamp,
    ...overrides,
  }
}

export const INITIAL_HISTORY = [
  makeSeed(
    'Dear SBI customer, your bank account will be BLOCKED TODAY. Complete KYC immediately at http://sbi-kyc-update-login.xyz/verify and share your OTP.',
    'WhatsApp',
    '+91 98210 33419',
    2.5
  ),
  makeSeed(
    'Rs. 1,850.00 debited from HDFC Bank A/c XX4821 on 21-Dec-26 to SWIGGY via UPI Ref No 635412980123. Avl Bal: Rs. 31,420.50. Never share your OTP or PIN.',
    'SMS',
    'VM-HDFCBK',
    5
  ),
  makeSeed(
    'Congratulations! You won Rs 3,500 Paytm cashback. Approve the UPI collect request and enter your 6-digit PIN to receive your refund immediately!',
    'WhatsApp',
    '+91 70912 44812',
    18
  ),
  makeSeed(
    'Join our VIP trading group on Telegram! Guaranteed returns of Rs 6,000 daily with risk-free profit. Join now: https://bit.ly/vip-daily-ipo',
    'WhatsApp',
    'Alpha Equity Desk',
    30
  ),
  makeSeed(
    'Dear customer, your refund request is pending. Call our helpline officer at +91 91234 77880 for instant support.',
    'SMS',
    'AX-REFUND',
    44
  ),
  makeSeed(
    'Urgent: Rs 24,000 transfer initiated on your ICICI Bank account. Share the OTP right now to cancel. Do not tell anyone.',
    'WhatsApp',
    'ICICI Help Desk',
    68
  ),
  makeSeed(
    'Income Tax Department: Your refund of Rs 14,820 is approved. Verify your debit card number within 24 hours at https://incometax-refund-portal.top/claim',
    'Email',
    'refunds@incometax-claim.top',
    92
  ),
  makeSeed(
    'Your A/c XX7320 is credited with Rs. 62,500.00 via NEFT Ref No 9820112456. Avl Bal: Rs. 89,410.22. Do not share OTP, CVV, or PIN with anyone.',
    'SMS',
    'VM-SBIBNK',
    116
  ),
  makeSeed(
    'FINAL NOTICE: Electricity will be disconnected tonight. Immediately download Bill-Update.apk or call +91 81023 44901.',
    'SMS',
    '+91 81023 44901',
    138
  ),
]
