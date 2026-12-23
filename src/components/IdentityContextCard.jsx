import { Fingerprint, AlertTriangle, CheckCircle2, Info } from 'lucide-react'

export default function IdentityContextCard({ identityContext }) {
  if (!identityContext) return null
  const {
    claimedIdentity,
    senderInfo,
    observedDomain,
    requestedAction,
    mismatchDetected,
    reason,
    verificationNote,
  } = identityContext

  return (
    <div className="rounded-xl bg-slate-900/60 border border-slate-700/50 p-4 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Fingerprint className="w-4 h-4 text-violet-400" />
          <h4 className="text-sm font-semibold text-slate-100">Context-Aware Identity Analysis</h4>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
            mismatchDetected
              ? 'bg-rose-500/15 text-rose-300 border-rose-500/35'
              : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
          }`}
        >
          {mismatchDetected ? (
            <>
              <AlertTriangle className="w-3 h-3" />
              Mismatch Detected: Yes
            </>
          ) : (
            <>
              <CheckCircle2 className="w-3 h-3" />
              Mismatch Detected: No
            </>
          )}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
        <div className="rounded-lg bg-[#070B14]/70 border border-slate-800 p-2.5">
          <div className="text-slate-500 mb-0.5">Claimed Identity</div>
          <div className="text-slate-200 font-medium break-words">{claimedIdentity}</div>
        </div>
        <div className="rounded-lg bg-[#070B14]/70 border border-slate-800 p-2.5">
          <div className="text-slate-500 mb-0.5">Domain Observed</div>
          <div className={`font-mono break-all ${mismatchDetected ? 'text-rose-300' : 'text-slate-200'}`}>
            {observedDomain}
          </div>
        </div>
        <div className="rounded-lg bg-[#070B14]/70 border border-slate-800 p-2.5">
          <div className="text-slate-500 mb-0.5">Available Sender Info</div>
          <div className="text-slate-200 font-mono break-all">{senderInfo}</div>
        </div>
        <div className="rounded-lg bg-[#070B14]/70 border border-slate-800 p-2.5">
          <div className="text-slate-500 mb-0.5">Requested Financial Action</div>
          <div className="text-slate-200 font-medium">{requestedAction}</div>
        </div>
      </div>

      <p className="text-xs text-slate-300 leading-relaxed">
        <span className="font-semibold text-slate-100">Reason: </span>
        {reason}
      </p>

      <div className="flex items-start gap-2 text-[11px] text-slate-400 pt-2 border-t border-slate-800">
        <Info className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
        <span>{verificationNote || 'Sender identity cannot be verified without a trusted identity-verification source.'}</span>
      </div>
    </div>
  )
}
