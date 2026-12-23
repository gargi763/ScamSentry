# ScamSentry — AI-Powered Context-Aware Digital Financial Scam Prevention

**Tagline:** *Detect. Investigate. Explain. Protect.*

ScamSentry is a premium frontend prototype for a digital financial scam detection and prevention platform. It demonstrates how suspicious financial communications (SMS, WhatsApp notification previews, emails, URLs, and QR codes) can be inspected, scored deterministically, explained with transparent evidence, and followed up with actionable safety guidance.

> **Important Prototype Disclosure:** This repository is a **frontend demonstration prototype**. It uses a modular client-side JavaScript rule-based engine, browser `LocalStorage`, client-side `jsQR` decoding, and simulated notification feeds. It does **not** connect to real Android OS notification permissions, WhatsApp's encrypted database, live DNS/WHOIS/VirusTotal APIs, backend databases, or an external LLM.

---

## Core Architecture (Planned System)

1. **React-based ScamSentry Web Dashboard** *(implemented as this prototype)*
2. **Android Application using `NotificationListenerService` (Kotlin / Android Studio)** *(simulated in the frontend; planned for future implementation)*
3. **Shared Scam Detection & Evidence Analysis Engine** *(rule-based JS implementation included)*

### What This Prototype Explicitly Avoids
- No Chrome extension
- No WhatsApp Web DOM scraping
- No decryption or access to private WhatsApp chat databases
- No fabricated accuracy claims or random scores
- No heavy backend/ML stack (PyTorch, FastAPI, Docker, PostgreSQL, Neo4j, Hugging Face, Playwright)

---

## Implemented Pages (9)

1. **Dashboard (`/`)** — Dynamic KPI stats, Recharts analytics (weekly trends, scam category distribution, safe vs suspicious split), recent investigations table, protection overview, and safety tips.
2. **Notification Protection (`/notifications`)** — Android `NotificationListenerService` workflow, simulated permission consent modal, supported app filters (WhatsApp, SMS, Email, Other), simulated notification feed (including a preview-disabled example showing ScamSentry never fabricates hidden content), live detection demo, and privacy controls.
3. **Message Analyzer (`/analyzer`)** — Paste SMS, WhatsApp, email, or alert text; 8 predefined scam & legitimate presets; sample notification import; phrase highlighting; evidence cards; negative findings; context-aware identity mismatch check; and Assistant handoff.
4. **URL Checker (`/url-checker`)** — Offline structural URL inspection (HTTPS check, root domain & subdomain extraction, IP hosts, shorteners, suspicious TLDs, punycode, `@` trick, `.apk` downloads, and brand impersonation). Never opens submitted URLs automatically.
5. **QR Scanner (`/qr-scanner`)** — Drag-and-drop image upload decoded client-side via `jsQR`, plus labelled demonstration QR payloads (UPI refund scams, phishing links, APK droppers, safe merchant UPI, official portal, and plain-text ticket).
6. **ScamSentry Assistant (`/assistant`)** — Multilingual (**English**, **Hindi**, **Hinglish**) local safety companion with investigation context transfer, 8 capability chips, emergency action playbooks (fraud transfer, OTP disclosure, credentials shared, unauthorized transaction, unknown APK install), India helpline **1930** / **cybercrime.gov.in**, and interactive reporting checklist.
7. **Investigation History (`/history`)** — Persistent `LocalStorage` record table with search, risk & source filters, sorting, slide-over detail drawer, Assistant handoff, single delete, and clear history modal.
8. **Security Awareness (`/awareness`)** — 8 educational scam guides (Fake KYC, Phishing, UPI fraud, QR scams, Investment scams, Fake customer care, OTP theft, Social engineering) with examples, red flags, and prevention tips.
9. **Privacy & Settings (`/privacy`)** — Explicit consent & minimum-data commitments, simulated Android permission controls, supported apps filter, retention preference, JSON export, clear history, and reset demo data.

---

## Tech Stack

- **React 19** + **Vite**
- **JavaScript** (modular ESM)
- **Tailwind CSS v4**
- **React Router DOM**
- **Lucide React**
- **Recharts**
- **jsQR** (lightweight browser-side QR decoding)
- **Browser LocalStorage**

---

## Project Structure

```text
scamsentry/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── AnalysisReport.jsx
│   │   ├── ConfirmModal.jsx
│   │   ├── EvidenceCard.jsx
│   │   ├── HighlightedMessage.jsx
│   │   ├── IdentityContextCard.jsx
│   │   ├── InvestigationDrawer.jsx
│   │   ├── Layout.jsx
│   │   ├── RiskBadge.jsx
│   │   ├── RiskGauge.jsx
│   │   └── SimulationBanner.jsx
│   ├── context/
│   │   └── ScamSentryContext.jsx
│   ├── data/
│   │   ├── assistantResponses.js
│   │   ├── awarenessData.js
│   │   ├── initialHistory.js
│   │   ├── sampleMessages.js
│   │   ├── sampleNotifications.js
│   │   ├── sampleQrs.js
│   │   └── sampleUrls.js
│   ├── engine/
│   │   ├── detectionEngine.js
│   │   ├── qrEngine.js
│   │   └── urlEngine.js
│   ├── pages/
│   │   ├── Assistant.jsx
│   │   ├── Awareness.jsx
│   │   ├── Dashboard.jsx
│   │   ├── History.jsx
│   │   ├── MessageAnalyzer.jsx
│   │   ├── NotificationProtection.jsx
│   │   ├── PrivacySettings.jsx
│   │   ├── QrScanner.jsx
│   │   └── UrlChecker.jsx
│   ├── utils/
│   │   └── constants.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
├── vercel.json
└── vite.config.js
```

---

## Local Installation & Development

```bash
# 1. Navigate to the project folder
cd scamsentry

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev

# 4. Run production build
npm run build

# 5. Preview production build locally
npm run preview
```

---

## Deploying to Vercel

1. Push the `scamsentry/` project folder to a GitHub, GitLab, or Bitbucket repository.
2. Sign in to [Vercel](https://vercel.com) and click **Add New → Project**.
3. Import your repository.
4. Confirm the build settings (auto-detected by Vite):
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
5. Click **Deploy**.
6. Client-side SPA routing (refreshing `/notifications`, `/analyzer`, `/assistant`, etc.) is handled automatically by `vercel.json`.

---

## Risk Scoring Thresholds (Deterministic Rule-Based Engine)

| Risk Level | Score Range | Meaning |
| --- | --- | --- |
| **Safe** | `0 – 29` | Few or no local indicators triggered (absence of indicators does not guarantee safety) |
| **Suspicious** | `30 – 59` | Notable warning signs — verify independently via official channels |
| **High Risk** | `60 – 100` | Multiple strong scam indicators detected — do not click links or share sensitive info |

Each rule group contributes at most once to prevent duplicate scoring. Rule-based scores are **not** validated AI probabilities.
