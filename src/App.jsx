import { HashRouter, Route, Routes } from 'react-router-dom'
import { ScamSentryProvider } from './context/ScamSentryContext'
import Layout from './components/Layout'
import ErrorBoundary from './components/ErrorBoundary'
import Dashboard from './pages/Dashboard'
import NotificationProtection from './pages/NotificationProtection'
import MessageAnalyzer from './pages/MessageAnalyzer'
import UrlChecker from './pages/UrlChecker'
import QrScanner from './pages/QrScanner'
import Assistant from './pages/Assistant'
import History from './pages/History'
import Awareness from './pages/Awareness'
import PrivacySettings from './pages/PrivacySettings'

export default function App() {
  return (
    <ScamSentryProvider>
      <HashRouter>
        <Layout>
          <ErrorBoundary>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/notifications" element={<NotificationProtection />} />
              <Route path="/analyzer" element={<MessageAnalyzer />} />
              <Route path="/url-checker" element={<UrlChecker />} />
              <Route path="/qr-scanner" element={<QrScanner />} />
              <Route path="/assistant" element={<Assistant />} />
              <Route path="/history" element={<History />} />
              <Route path="/awareness" element={<Awareness />} />
              <Route path="/privacy" element={<PrivacySettings />} />
              <Route path="*" element={<Dashboard />} />
            </Routes>
          </ErrorBoundary>
        </Layout>
      </HashRouter>
    </ScamSentryProvider>
  )
}
