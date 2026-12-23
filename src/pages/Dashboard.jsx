import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts'
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Activity,
  BellRing,
  ScanSearch,
  ArrowRight,
  Eye,
  Smartphone,
  MessageSquare,
  Mail,
  Lightbulb,
  Clock,
  CheckCircle2,
  XCircle,
} from 'lucide-react'
import { useScamSentry } from '../context/ScamSentryContext'
import RiskBadge from '../components/RiskBadge'
import SimulationBanner from '../components/SimulationBanner'
import { DASHBOARD_SAFETY_TIPS } from '../data/awarenessData'
import { APP_TAGLINE, formatRelativeTime } from '../utils/constants'

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null
  return (
    <div className="rounded-xl bg-[#0D1424]/95 border border-slate-700 px-3 py-2 shadow-xl text-xs">
      {label && <div className="font-semibold text-slate-200 mb-1">{label}</div>}
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center justify-between gap-4 py-0.5">
          <span className="flex items-center gap-1.5 text-slate-400">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: entry.color || entry.fill }}
            />
            {entry.name}
          </span>
          <span className="font-mono font-semibold text-slate-100">{entry.value}</span>
        </div>
      ))}
    </div>
  )
}

export default function Dashboard() {
  const navigate = useNavigate()
  const { history, stats, settings, setDrawerInvestigation } = useScamSentry()

  const isProtected = settings.androidPermissionGranted && settings.monitoringEnabled

  // Weekly trend data dynamically derived from history
  const weeklyTrends = useMemo(() => {
    const days = []
    const now = new Date()
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date(now)
      d.setHours(0, 0, 0, 0)
      d.setDate(now.getDate() - i)
      const label = d.toLocaleDateString('en-IN', { weekday: 'short' })
      days.push({
        key: d.toDateString(),
        day: label,
        Threats: 0,
        Suspicious: 0,
        Safe: 0,
      })
    }
    const dayMap = Object.fromEntries(days.map((d) => [d.key, d]))
    for (const item of history) {
      const d = new Date(item.timestamp)
      d.setHours(0, 0, 0, 0)
      const bucket = dayMap[d.toDateString()]
      if (!bucket) continue
      if (item.riskScore >= 60) bucket.Threats += 1
      else if (item.riskScore >= 30) bucket.Suspicious += 1
      else bucket.Safe += 1
    }
    return days
  }, [history])

  // Category distribution dynamically derived from history
  const categoryData = useMemo(() => {
    const counts = {}
    for (const item of history) {
      const cat = item.scamCategory || item.classification || 'Other'
      const short = cat === 'Potentially legitimate communication' ? 'Legitimate' : cat
      counts[short] = (counts[short] || 0) + 1
    }
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6)
  }, [history])

  // Safe vs Suspicious vs High Risk pie
  const pieData = useMemo(() => [
    { name: 'High Risk', value: stats.threats, color: '#F43F5E' },
    { name: 'Suspicious', value: stats.suspicious, color: '#F59E0B' },
    { name: 'Safe', value: stats.safe, color: '#10B981' },
  ].filter((d) => d.value > 0), [stats])

  const recentInvestigations = history.slice(0, 6)

  const kpiCards = [
    {
      label: 'Notifications Analysed',
      value: stats.total,
      sub: 'Persisted in local session',
      icon: Activity,
      accent: 'text-cyan-400',
      iconBg: 'bg-cyan-500/12 border-cyan-500/25',
    },
    {
      label: 'Threats Detected',
      value: stats.threats,
      sub: 'Risk score ≥ 60 / 100',
      icon: ShieldAlert,
      accent: 'text-rose-400',
      iconBg: 'bg-rose-500/12 border-rose-500/25',
    },
    {
      label: 'Suspicious Messages',
      value: stats.suspicious,
      sub: 'Risk score 30 – 59',
      icon: AlertTriangle,
      accent: 'text-amber-400',
      iconBg: 'bg-amber-500/12 border-amber-500/25',
    },
    {
      label: 'Safe Messages',
      value: stats.safe,
      sub: 'Risk score < 30',
      icon: ShieldCheck,
      accent: 'text-emerald-400',
      iconBg: 'bg-emerald-500/12 border-emerald-500/25',
    },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Hero */}
      <section className="ss-card relative overflow-hidden p-6 sm:p-7">
        <div
          className="pointer-events-none absolute -right-24 -top-24 w-72 h-72 rounded-full opacity-20 blur-3xl"
          style={{ background: 'radial-gradient(circle, #06B6D4 0%, #3B82F6 55%, transparent 75%)' }}
        />
        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold border ${
                  isProtected
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                    : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${isProtected ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                {isProtected ? 'Notification Monitor Active (Demo)' : 'Notification Monitor Disconnected (Demo)'}
              </span>
              <span className="text-xs font-mono text-cyan-400/90 tracking-wide">
                {APP_TAGLINE}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-50">
              ScamSentry Financial Protection Hub
            </h1>
            <p className="text-sm sm:text-[15px] text-slate-300 leading-relaxed">
              Context-aware financial scam prevention designed around Android{' '}
              <code className="font-mono text-xs text-cyan-300 bg-cyan-500/10 px-1.5 py-0.5 rounded">
                NotificationListenerService
              </code>
              . Inspect suspicious messages, uncover domain mismatches, understand exact risk evidence, and take safe actions quickly.
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/analyzer')}
              className="ss-btn-primary inline-flex items-center justify-center gap-2 px-5 py-3 text-sm w-full sm:w-auto"
            >
              <ScanSearch className="w-4 h-4" />
              Quick Analyse
            </button>
            <button
              type="button"
              onClick={() => navigate('/notifications')}
              className="ss-btn-secondary inline-flex items-center justify-center gap-2 px-5 py-3 text-sm w-full sm:w-auto"
            >
              <BellRing className="w-4 h-4 text-cyan-400" />
              Notification Protection
            </button>
          </div>
        </div>
      </section>

      <SimulationBanner label="Demo Data Active">
        Metrics, notification feeds, and scores below run locally in your browser via ScamSentry&apos;s rule-based demonstration engine. Future releases will connect to Kotlin Android <code className="font-mono text-[11px]">NotificationListenerService</code> and backend AI models.
      </SimulationBanner>

      {/* KPI Stat Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon
          return (
            <div key={card.label} className="ss-card p-5 flex items-start justify-between gap-4">
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-slate-400">{card.label}</p>
                <div className="font-mono text-3xl font-bold text-slate-50 tracking-tight">
                  {card.value}
                </div>
                <p className="text-[11px] text-slate-500">{card.sub}</p>
              </div>
              <div className={`p-2.5 rounded-xl border ${card.iconBg}`}>
                <Icon className={`w-5 h-5 ${card.accent}`} />
              </div>
            </div>
          )
        })}
      </section>

      {/* Analytics Charts */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Weekly Threat Trends */}
        <div className="xl:col-span-5 ss-card p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">Weekly Detection Trends</h2>
              <p className="text-xs text-slate-400 mt-0.5">Last 7 days from local history</p>
            </div>
            <span className="font-mono text-xs text-cyan-300">Avg {stats.avgScore}/100</span>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyTrends} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="threatGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F43F5E" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#F43F5E" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="safeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(148,163,184,0.08)" vertical={false} />
                <XAxis dataKey="day" tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="Threats" stroke="#F43F5E" strokeWidth={2} fill="url(#threatGrad)" />
                <Area type="monotone" dataKey="Suspicious" stroke="#F59E0B" strokeWidth={2} fillOpacity={0} />
                <Area type="monotone" dataKey="Safe" stroke="#06B6D4" strokeWidth={2} fill="url(#safeGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Distribution */}
        <div className="xl:col-span-4 ss-card p-5 flex flex-col gap-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">Scam Category Distribution</h2>
            <p className="text-xs text-slate-400 mt-0.5">Grouped by primary rule classification</p>
          </div>
          <div className="h-60 w-full">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData} layout="vertical" margin={{ top: 4, right: 16, left: 6, bottom: 0 }}>
                  <CartesianGrid stroke="rgba(148,163,184,0.08)" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={110}
                    tick={{ fill: '#CBD5E1', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="count" name="Cases" fill="#3B82F6" radius={[0, 6, 6, 0]} barSize={18} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">
                Analyse messages to populate category distribution.
              </div>
            )}
          </div>
        </div>

        {/* Safe vs Suspicious Pie */}
        <div className="xl:col-span-3 ss-card p-5 flex flex-col gap-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">Safe vs Suspicious</h2>
            <p className="text-xs text-slate-400 mt-0.5">Overall risk split</p>
          </div>
          <div className="h-44 w-full">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={72}
                    paddingAngle={4}
                    stroke="none"
                  >
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">
                No analysis records yet.
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs">
            <span className="flex items-center gap-1.5 text-slate-300">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              High ({stats.threats})
            </span>
            <span className="flex items-center gap-1.5 text-slate-300">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              Suspicious ({stats.suspicious})
            </span>
            <span className="flex items-center gap-1.5 text-slate-300">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              Safe ({stats.safe})
            </span>
          </div>
        </div>
      </section>

      {/* Recent Investigations + Protection Overview */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Recent Investigations Table */}
        <div className="xl:col-span-8 ss-card overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-800/80 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">Recent Investigations</h2>
              <p className="text-xs text-slate-400 mt-0.5">Latest analysed messages, URLs, and QR payloads</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/history')}
              className="inline-flex items-center gap-1 text-xs font-medium text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              View all
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800/80 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3 font-medium">Source</th>
                  <th className="px-3 py-3 font-medium">Message & Category</th>
                  <th className="px-3 py-3 font-medium">Risk</th>
                  <th className="px-3 py-3 font-medium">Time</th>
                  <th className="px-4 py-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs">
                {recentInvestigations.length > 0 ? (
                  recentInvestigations.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-800/35 transition-colors"
                    >
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="font-mono text-[11px] px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-slate-200">
                          {item.source}
                        </span>
                      </td>
                      <td className="px-3 py-3.5 max-w-[230px] 2xl:max-w-[300px]">
                        <p className="text-slate-200 truncate">{item.preview || item.originalMessage}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                          <span className="text-slate-400">
                            {item.scamCategory === 'Potentially legitimate communication'
                              ? 'Legitimate'
                              : item.scamCategory}
                          </span>
                          {' · '}
                          {item.status || (item.riskScore >= 60 ? 'Flagged' : item.riskScore >= 30 ? 'Under Review' : 'Cleared')}
                        </p>
                      </td>
                      <td className="px-3 py-3.5 whitespace-nowrap">
                        <RiskBadge score={item.riskScore} level={item.riskLevel} showScore size="xs" />
                      </td>
                      <td className="px-3 py-3.5 text-slate-400 font-mono text-[11px] whitespace-nowrap">
                        {formatRelativeTime(item.timestamp)}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setDrawerInvestigation(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-cyan-500/20 border border-slate-700 hover:border-cyan-500/40 text-slate-200 hover:text-cyan-200 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-center text-slate-500">
                      No investigations recorded yet. Run a Quick Analyse to see results here.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Protection Overview + Safety Tips */}
        <div className="xl:col-span-4 space-y-4">
          <div className="ss-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-cyan-400" />
                <h2 className="text-sm font-semibold text-slate-100">Protection Overview</h2>
              </div>
              <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                Simulated
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#070B14]/70 border border-slate-800">
                <span className="text-slate-300">Notification Monitoring</span>
                <span className={`font-semibold ${isProtected ? 'text-emerald-300' : 'text-amber-300'}`}>
                  {isProtected ? 'Active' : 'Paused'}
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#070B14]/70 border border-slate-800">
                <span className="flex items-center gap-2 text-slate-300">
                  <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                  WhatsApp Demo Filter
                </span>
                {settings.supportedApps.whatsapp.enabled ? (
                  <span className="inline-flex items-center gap-1 text-emerald-300">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Enabled
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-slate-500">
                    <XCircle className="w-3.5 h-3.5" /> Off
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#070B14]/70 border border-slate-800">
                <span className="flex items-center gap-2 text-slate-300">
                  <Mail className="w-3.5 h-3.5 text-cyan-400" />
                  SMS Demo Filter
                </span>
                {settings.supportedApps.sms.enabled ? (
                  <span className="inline-flex items-center gap-1 text-emerald-300">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Enabled
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-slate-500">
                    <XCircle className="w-3.5 h-3.5" /> Off
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#070B14]/70 border border-slate-800">
                <span className="flex items-center gap-2 text-slate-300">
                  <Clock className="w-3.5 h-3.5 text-violet-400" />
                  Last Analysed
                </span>
                <span className="font-mono text-slate-200">
                  {formatRelativeTime(settings.lastNotificationAnalysedAt || history[0]?.timestamp)}
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#070B14]/70 border border-slate-800">
                <span className="text-slate-300">Android Access Status</span>
                <span className={`font-semibold ${settings.androidPermissionGranted ? 'text-cyan-300' : 'text-slate-400'}`}>
                  {settings.androidPermissionGranted ? 'Simulated Connected' : 'Not Connected'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/notifications')}
              className="ss-btn-secondary w-full py-2 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
            >
              Manage Notification Protection
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="ss-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-amber-400" />
                <h2 className="text-sm font-semibold text-slate-100">Security Awareness Tips</h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/awareness')}
                className="text-xs text-cyan-400 hover:text-cyan-300"
              >
                Explore all
              </button>
            </div>
            <ul className="space-y-2.5">
              {DASHBOARD_SAFETY_TIPS.map((tip, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-300 leading-relaxed">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-1.5 shrink-0" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  )
}
