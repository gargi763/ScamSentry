import { useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  ShieldCheck,
  LayoutDashboard,
  BellRing,
  MessageSquareWarning,
  Link2,
  QrCode,
  BotMessageSquare,
  History,
  BookOpen,
  Lock,
  Menu,
  X,
  ScanSearch,
  FlaskConical,
  PhoneCall,
} from 'lucide-react'
import { useScamSentry } from '../context/ScamSentryContext'
import InvestigationDrawer from './InvestigationDrawer'
import { APP_NAME, APP_TAGLINE, INDIA_HELPLINE } from '../utils/constants'

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/notifications', label: 'Notification Protection', icon: BellRing, badgeKey: 'notif' },
  { to: '/analyzer', label: 'Message Analyzer', icon: MessageSquareWarning },
  { to: '/url-checker', label: 'URL Checker', icon: Link2 },
  { to: '/qr-scanner', label: 'QR Scanner', icon: QrCode },
  { to: '/assistant', label: 'ScamSentry Assistant', icon: BotMessageSquare },
  { to: '/history', label: 'Investigation History', icon: History, badgeKey: 'history' },
  { to: '/awareness', label: 'Security Awareness', icon: BookOpen },
  { to: '/privacy', label: 'Privacy & Settings', icon: Lock },
]

const PAGE_TITLES = {
  '/': 'Security Dashboard',
  '/notifications': 'Android Notification Protection',
  '/analyzer': 'Message Scam Analyzer',
  '/url-checker': 'URL Safety Checker',
  '/qr-scanner': 'QR Code Safety Analyzer',
  '/assistant': 'ScamSentry Assistant',
  '/history': 'Investigation History',
  '/awareness': 'Security Awareness Centre',
  '/privacy': 'Privacy & Permissions',
}

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const { settings, notifications, history, toast } = useScamSentry()

  const unanalysedCount = notifications.filter((n) => !n.analysed && n.previewAvailable).length
  const pageTitle = PAGE_TITLES[location.pathname] || 'Security Dashboard'
  const isProtected = settings.androidPermissionGranted && settings.monitoringEnabled

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="px-5 py-5 border-b border-slate-800/80 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            navigate('/')
            setSidebarOpen(false)
          }}
          className="flex items-center gap-3 text-left group"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500/20 via-blue-500/20 to-violet-500/20 border border-cyan-500/35 flex items-center justify-center shadow-[0_0_20px_-6px_rgba(6,182,212,0.6)]">
            <ShieldCheck className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <div className="text-base font-bold tracking-tight text-slate-50 leading-none">
              {APP_NAME}
            </div>
            <div className="text-[10px] font-medium text-cyan-400/90 mt-1 tracking-wide">
              Financial Scam Shield
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Primary navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const badgeValue =
            item.badgeKey === 'notif'
              ? unanalysedCount
              : item.badgeKey === 'history'
                ? history.length
                : 0
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-500/18 to-blue-500/10 text-cyan-200 border border-cyan-500/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/55 border border-transparent'
                }`
              }
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {badgeValue > 0 && (
                <span
                  className={`font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded-md ${
                    item.badgeKey === 'notif'
                      ? 'bg-cyan-500/20 text-cyan-300'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {badgeValue}
                </span>
              )}
            </NavLink>
          )
        })}
      </nav>

      {/* Bottom India Helpline + Tagline */}
      <div className="p-3.5 border-t border-slate-800/80 space-y-2.5">
        <button
          type="button"
          onClick={() => {
            navigate('/assistant')
            setSidebarOpen(false)
          }}
          className="w-full rounded-xl bg-rose-500/[0.08] border border-rose-500/25 hover:bg-rose-500/[0.14] transition-colors p-3 text-left"
        >
          <div className="flex items-center gap-2 text-rose-300 text-xs font-semibold">
            <PhoneCall className="w-3.5 h-3.5" />
            <span>Emergency Helpline: {INDIA_HELPLINE.number}</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1 leading-snug">
            Report fraud at {INDIA_HELPLINE.portalDisplay}
          </p>
        </button>

        <p className="text-[10px] text-slate-500 text-center tracking-wide">
          {APP_TAGLINE}
        </p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen flex bg-[#070B14] text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 bg-[#0A101F]/95 border-r border-slate-800/80 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="absolute inset-0 bg-slate-950/75 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-full bg-[#0A101F] border-r border-slate-800 shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Topbar */}
        <header className="sticky top-0 z-20 h-16 px-4 sm:px-6 lg:px-8 border-b border-slate-800/80 bg-[#070B14]/85 backdrop-blur-md flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-300 hover:bg-slate-800 transition-colors"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="text-sm sm:text-base font-semibold text-slate-100 truncate">
                {pageTitle}
              </div>
              <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-slate-500">
                <FlaskConical className="w-3 h-3 text-cyan-400" />
                <span>Frontend Prototype · Local Rule-Based Engine & Simulated Feeds</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/notifications')}
              className={`hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                isProtected
                  ? 'bg-emerald-500/12 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/20'
                  : 'bg-amber-500/10 text-amber-300 border-amber-500/25 hover:bg-amber-500/18'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isProtected ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
              <span>{isProtected ? 'Demo Monitor Active' : 'Demo Monitor Off'}</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/analyzer')}
              className="ss-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm"
            >
              <ScanSearch className="w-4 h-4" />
              <span className="hidden sm:inline">Quick Analyse</span>
              <span className="sm:hidden">Analyse</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>

        {/* Footer */}
        <footer className="px-4 sm:px-6 lg:px-8 py-4 border-t border-slate-800/60 text-[11px] text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            {APP_NAME} Prototype — {APP_TAGLINE}
          </span>
          <span>
            Local rule-based demo · No live Android permissions, WhatsApp DB access, DNS lookup, or external LLM connected.
          </span>
        </footer>
      </div>

      {/* Global Investigation Slide-Over Drawer */}
      <InvestigationDrawer />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl border text-xs font-medium shadow-xl backdrop-blur-md animate-fade-in ${
            toast.tone === 'success'
              ? 'bg-emerald-950/90 border-emerald-500/40 text-emerald-200'
              : toast.tone === 'warning'
                ? 'bg-amber-950/90 border-amber-500/40 text-amber-200'
                : 'bg-slate-900/95 border-cyan-500/35 text-cyan-100'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  )
}
