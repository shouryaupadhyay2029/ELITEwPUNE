import NumberFlow from '@number-flow/react'
import { AlertTriangle, CheckCircle2, HelpCircle, ShieldAlert } from 'lucide-react'
import type { BriefAnalysis } from '../types/brief'

interface TelemetryStripProps {
  analysis: BriefAnalysis
  isAnalyzing: boolean
}

export function TelemetryStrip({ analysis, isAnalyzing }: TelemetryStripProps) {
  const confirmedCount = analysis.items.filter((i) => i.status === 'confirmed').length
  const unclearCount = analysis.items.filter((i) => i.status === 'unclear').length
  const missingCount = analysis.items.filter((i) => i.status === 'missing').length
  const readiness = analysis.telemetry.readinessScore

  const verdict =
    readiness >= 75
      ? { label: 'READY FOR CLIENT SIGN-OFF', color: 'text-[#b9c48a]', dot: 'bg-[#b9c48a]' }
      : readiness >= 45
        ? { label: 'CLARIFY OPEN GAPS FIRST', color: 'text-[#ffd46e]', dot: 'bg-[#ffd46e]' }
        : { label: 'HIGH RISK · DO NOT START CODING', color: 'text-[#f6a9c2]', dot: 'bg-[#ef4a23]' }

  return (
    <section
      aria-label="Scope Readiness and Verification Telemetry"
      className="kolibrie-panel-dark overflow-hidden px-4 py-4 sm:px-6"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Left: Oversized Condensed Readiness Odometer + Bold Editorial Gauge */}
        <div className="flex min-w-0 flex-1 flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-6">
          <div className="flex items-baseline gap-3">
            <div className="kolibrie-heading text-4xl text-[#faf3e4] tabular-nums sm:text-5xl">
              <NumberFlow value={readiness} suffix="%" />
            </div>
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="font-mono text-[10px] font-bold tracking-[0.14em] text-[#faf3e4]/60 uppercase">
                Scope Readiness
              </span>
              <span
                className={`inline-flex items-center gap-1.5 font-mono text-[10.5px] font-bold ${verdict.color}`}
              >
                <span className={`h-2 w-2 shrink-0 rounded-full ${verdict.dot}`} />
                <span className="truncate">
                  {isAnalyzing ? 'AUDITING QUOTE SPANS...' : verdict.label}
                </span>
              </span>
            </div>
          </div>

          {/* Bold Kolibrie Progress Bar */}
          <div className="min-w-0 max-w-md flex-1">
            <div className="h-3 w-full overflow-hidden rounded-[3px] border border-[#faf3e4]/20 bg-[#faf3e4]/10 p-0.5">
              <div
                className="h-full rounded-[2px] transition-all duration-500 ease-out"
                style={{
                  width: `${Math.max(7, readiness)}%`,
                  backgroundColor:
                    readiness >= 75 ? '#b9c48a' : readiness >= 45 ? '#ffd46e' : '#ef4a23',
                }}
              />
            </div>
            <div className="mt-1.5 flex justify-between gap-2 font-mono text-[9.5px] font-semibold tracking-[0.06em] text-[#faf3e4]/55 uppercase">
              <span>0% Vague</span>
              <span className="hidden sm:inline">
                Layer 2 Verified: {analysis.telemetry.verifiedQuotes} Spans
              </span>
              <span>100% Locked</span>
            </div>
          </div>
        </div>

        {/* Right: 4 Bold Kolibrie Pigment Counter Blocks */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:gap-2.5">
          <div data-ws-metric className="rounded-[4px] bg-[#b9c48a] px-3 py-2 text-[#141110] transition-transform duration-200 hover:-translate-y-0.5">
            <div className="flex items-center gap-1 font-mono text-[9.5px] font-bold tracking-[0.08em] uppercase">
              <CheckCircle2 className="h-3 w-3" />
              <span>Confirmed</span>
            </div>
            <div className="mt-0.5 font-display text-xl font-extrabold tabular-nums">
              <NumberFlow value={confirmedCount} />
            </div>
          </div>

          <div data-ws-metric className="rounded-[4px] bg-[#ffd46e] px-3 py-2 text-[#141110] transition-transform duration-200 hover:-translate-y-0.5">
            <div className="flex items-center gap-1 font-mono text-[9.5px] font-bold tracking-[0.08em] uppercase">
              <AlertTriangle className="h-3 w-3" />
              <span>Unclear</span>
            </div>
            <div className="mt-0.5 font-display text-xl font-extrabold tabular-nums">
              <NumberFlow value={unclearCount} />
            </div>
          </div>

          <div data-ws-metric className="rounded-[4px] bg-[#f6a9c2] px-3 py-2 text-[#141110] transition-transform duration-200 hover:-translate-y-0.5">
            <div className="flex items-center gap-1 font-mono text-[9.5px] font-bold tracking-[0.08em] uppercase">
              <HelpCircle className="h-3 w-3" />
              <span>Missing TBC</span>
            </div>
            <div className="mt-0.5 font-display text-xl font-extrabold tabular-nums">
              <NumberFlow value={missingCount} />
            </div>
          </div>

          <div data-ws-metric className="rounded-[4px] bg-[#ef4a23] px-3 py-2 text-[#faf3e4] transition-transform duration-200 hover:-translate-y-0.5">
            <div className="flex items-center gap-1 font-mono text-[9.5px] font-bold tracking-[0.08em] uppercase">
              <ShieldAlert className="h-3 w-3" />
              <span>Invented</span>
            </div>
            <div className="mt-0.5 flex items-baseline gap-1.5 font-display text-xl font-extrabold tabular-nums">
              <span>0</span>
              <span className="font-mono text-[9px] font-bold uppercase opacity-85">STRICT</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
