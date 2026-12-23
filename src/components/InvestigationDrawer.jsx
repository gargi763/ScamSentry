import { X, Trash2 } from 'lucide-react'
import { useScamSentry } from '../context/ScamSentryContext'
import AnalysisReport from './AnalysisReport'

export default function InvestigationDrawer() {
  const { drawerInvestigation, setDrawerInvestigation, deleteInvestigation } = useScamSentry()

  if (!drawerInvestigation) return null

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm"
        onClick={() => setDrawerInvestigation(null)}
      />
      <aside className="relative w-full max-w-2xl h-full bg-[#090F1D] border-l border-slate-700/60 shadow-2xl flex flex-col animate-fade-in">
        <div className="shrink-0 px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-3 bg-[#0D1424]/95">
          <div className="min-w-0">
            <p className="text-[11px] font-mono uppercase tracking-wider text-cyan-400">
              Investigation Record
            </p>
            <h2 className="text-base font-semibold text-slate-100 truncate">
              {drawerInvestigation.scamCategory || drawerInvestigation.classification || 'Investigation Details'}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => deleteInvestigation(drawerInvestigation.id)}
              className="p-2 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors"
              title="Delete investigation"
              aria-label="Delete investigation"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setDrawerInvestigation(null)}
              className="p-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
              aria-label="Close investigation details"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <AnalysisReport
            report={drawerInvestigation}
            compact
            onAskAssistant={() => setDrawerInvestigation(null)}
          />
        </div>
      </aside>
    </div>
  )
}
