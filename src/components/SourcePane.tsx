import { useEffect, useRef } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  Lock,
  PencilLine,
  Radar,
  Sparkles,
} from 'lucide-react'
import { SAMPLE_REQUESTS, type SampleRequest } from '../data/samples'
import type { BriefAnalysis } from '../types/brief'
import { buildHighlightedSegments } from '../utils/formatters'

interface SourcePaneProps {
  draftInput: string
  onDraftInputChange: (val: string) => void
  isEditingSource: boolean
  onToggleEditingSource: (editing: boolean) => void
  analysis: BriefAnalysis
  isAnalyzing: boolean
  activeHighlightId: string | null
  onSelectHighlight: (id: string | null, quoteText?: string) => void
  onAnalyze: (textOverride?: string) => void
  onLoadSample: (sample: SampleRequest) => void
}

const SAMPLE_COLORS = ['#ef4a23', '#8fc6e8', '#ffd46e', '#b9c48a']

export function SourcePane({
  draftInput,
  onDraftInputChange,
  isEditingSource,
  onToggleEditingSource,
  analysis,
  isAnalyzing,
  activeHighlightId,
  onSelectHighlight,
  onAnalyze,
  onLoadSample,
}: SourcePaneProps) {
  const markRefs = useRef<Record<string, HTMLElement | null>>({})

  const segments = buildHighlightedSegments(
    analysis.originalText,
    analysis.items,
    analysis.vagueTerms,
  )

  useEffect(() => {
    if (!activeHighlightId || isEditingSource) return
    const target = markRefs.current[activeHighlightId]
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }, [activeHighlightId, isEditingSource])

  const wordCount = draftInput.trim() ? draftInput.trim().split(/\s+/).length : 0

  return (
    <div className="flex flex-col gap-5">
      {/* Main Source Request Kolibrie Editorial Sheet */}
      <section className="kolibrie-panel overflow-hidden">
        {/* Bold Editorial Top Band */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#141110] bg-[#8fc6e8] px-4 py-3 text-[#141110]">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] bg-[#141110] font-mono text-[11px] font-bold text-[#faf3e4]">
              01
            </span>
            <div className="min-w-0">
              <h3 className="font-display text-sm font-extrabold tracking-[-0.01em] uppercase">
                Original Client Request
              </h3>
              <p className="truncate font-mono text-[9.5px] font-semibold tracking-[0.06em] uppercase opacity-75">
                {isEditingSource
                  ? 'Paste raw message · Never altered'
                  : 'Locked verbatim · Click highlights'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {!isEditingSource ? (
              <button
                type="button"
                onClick={() => onToggleEditingSource(true)}
                className="kolibrie-btn-cream inline-flex cursor-pointer items-center gap-1.5 px-2.5 py-1.5 font-mono text-[11px] font-bold"
              >
                <PencilLine className="h-3.5 w-3.5" />
                <span>Edit / Paste</span>
              </button>
            ) : (
              analysis.originalText && (
                <button
                  type="button"
                  onClick={() => onToggleEditingSource(false)}
                  className="kolibrie-btn-cream inline-flex cursor-pointer items-center gap-1.5 px-2.5 py-1.5 font-mono text-[11px] font-bold"
                >
                  <Lock className="h-3.5 w-3.5 text-confirmed" />
                  <span>View Evidence</span>
                </button>
              )
            )}
          </div>
        </div>

        <div className="p-4 sm:p-5">
          {/* Sample Preset Strip */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold tracking-[0.1em] text-ink-3 uppercase">
                Quick Sample Requests
              </span>
              <span className="font-mono text-[10px] font-bold text-[#ef4a23] uppercase">
                1-Click Live Audit
              </span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {SAMPLE_REQUESTS.map((sample, idx) => {
                const isCurrent =
                  analysis.originalText.trim() === sample.text.trim() && !isEditingSource
                const swatch = SAMPLE_COLORS[idx % SAMPLE_COLORS.length]
                return (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => onLoadSample(sample)}
                    className={`group flex cursor-pointer flex-col items-start rounded-[5px] border-2 px-2.5 py-2 text-left transition-all ${
                      isCurrent
                        ? 'border-[#141110] bg-[#141110] text-[#faf3e4] shadow-[3px_3px_0px_#ef4a23]'
                        : 'border-[#141110]/20 bg-[#faf3e4] text-[#141110] hover:border-[#141110] hover:shadow-[2px_2px_0px_#141110]'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-1">
                      <span className="flex items-center gap-1.5 truncate text-[12px] font-bold">
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: swatch }}
                        />
                        <span className="truncate">{sample.label}</span>
                      </span>
                      <span
                        className={`shrink-0 rounded-[3px] px-1.5 py-0.5 font-mono text-[8.5px] font-bold uppercase ${
                          isCurrent
                            ? 'bg-[#ef4a23] text-[#faf3e4]'
                            : 'bg-[#141110]/8 text-[#141110]/70'
                        }`}
                      >
                        {sample.channel}
                      </span>
                    </div>
                    <span
                      className={`mt-0.5 pl-3.5 font-mono text-[9.5px] ${
                        isCurrent ? 'text-[#ffd46e]' : 'text-ink-3'
                      }`}
                    >
                      {sample.tag}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Either Edit Textarea OR Locked Evidence Viewer */}
          {isEditingSource ? (
            <div className="mt-4">
              <label htmlFor="client-request-input" className="sr-only">
                Paste client project request
              </label>
              <textarea
                id="client-request-input"
                value={draftInput}
                onChange={(e) => onDraftInputChange(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && draftInput.trim()) {
                    e.preventDefault()
                    onAnalyze()
                  }
                }}
                rows={6}
                placeholder="Paste a messy WhatsApp message, Slack DM, or email here — e.g. 'Build a modern website quickly for my bakery with menu and WhatsApp button, keep it affordable...'"
                className="w-full resize-y rounded-[5px] border-2 border-[#141110] bg-[#faf3e4] p-3.5 font-sans text-[14px] leading-relaxed text-[#141110] placeholder:text-ink-3/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#ef4a23]/25"
              />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 font-mono text-[10.5px] font-semibold text-ink-3 tabular-nums">
                  <span>{wordCount} words</span>
                  <span>·</span>
                  <span>{draftInput.length} chars</span>
                  <span className="hidden sm:inline">· ⌘/Ctrl + Enter</span>
                </div>

                <button
                  type="button"
                  disabled={!draftInput.trim() || isAnalyzing}
                  onClick={() => onAnalyze()}
                  className="kolibrie-btn-tomato inline-flex cursor-pointer items-center gap-2 px-4 py-2 font-display text-xs font-extrabold tracking-[0.02em] uppercase disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{isAnalyzing ? 'Auditing Spans...' : 'Run Scope Audit'}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-4">
              {/* Evidence Legend */}
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3 font-mono text-[10px] font-bold uppercase">
                  <span className="inline-flex items-center gap-1.5 text-confirmed">
                    <span className="h-2.5 w-2.5 rounded-[2px] border border-[#141110] bg-[#b9c48a]" />
                    Confirmed Quote
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-unclear">
                    <span className="h-2.5 w-2.5 rounded-[2px] border border-[#141110] bg-[#ffd46e]" />
                    Unclear / Vague
                  </span>
                </div>
                {activeHighlightId && (
                  <button
                    type="button"
                    onClick={() => onSelectHighlight(null)}
                    className="cursor-pointer font-mono text-[10px] font-bold text-[#ef4a23] uppercase hover:underline"
                  >
                    Clear spotlight ×
                  </button>
                )}
              </div>

              {/* Verbatim Locked Evidence Bay */}
              <div className="rounded-[5px] border-2 border-[#141110] bg-[#faf3e4] p-4">
                <div className="mb-2.5 flex items-center justify-between border-b border-[#141110]/15 pb-2 font-mono text-[10px] font-bold text-ink-2">
                  <span className="inline-flex items-center gap-1.5 uppercase">
                    <Lock className="h-3 w-3 text-[#ef4a23]" />
                    LOCKED VERBATIM INPUT
                  </span>
                  <span className="tabular-nums opacity-70">
                    {analysis.originalText.length} chars · 0 edits
                  </span>
                </div>

                <p className="font-sans text-[15px] leading-[1.85] text-[#141110] whitespace-pre-wrap break-words">
                  {segments.map((seg, idx) => {
                    if (seg.kind === 'plain') {
                      return <span key={idx}>{seg.text}</span>
                    }
                    const isActive = Boolean(
                      activeHighlightId &&
                        (seg.refId === activeHighlightId ||
                          activeHighlightId === `span:${seg.start}:${seg.end}`),
                    )
                    const spanKey = `span:${seg.start}:${seg.end}`
                    return (
                      <mark
                        key={`${seg.start}-${seg.end}-${idx}`}
                        ref={(el) => {
                          if (seg.refId) markRefs.current[seg.refId] = el
                          markRefs.current[spanKey] = el
                        }}
                        onClick={() =>
                          onSelectHighlight(
                            isActive ? null : (seg.refId ?? spanKey),
                            seg.text,
                          )
                        }
                        title={`${seg.label ?? seg.kind} · offset [${seg.start}..${seg.end}]`}
                        className={`evidence-mark ${
                          seg.kind === 'confirmed'
                            ? 'evidence-mark-confirmed'
                            : 'evidence-mark-unclear'
                        } ${isActive ? 'is-active' : ''}`}
                      >
                        {seg.text}
                      </mark>
                    )
                  })}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Vague-Term Ambiguity Radar (Kolibrie Butter Header!) */}
      <section data-ws-radar className="kolibrie-panel overflow-hidden">
        <div className="flex items-center justify-between gap-2 border-b-2 border-[#141110] bg-[#ffd46e] px-4 py-3 text-[#141110]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-[4px] bg-[#141110] text-[#ffd46e]">
              <Radar className="h-4 w-4" />
            </span>
            <div>
              <h3 className="font-display text-sm font-extrabold uppercase">
                Vague-Term Ambiguity Radar
              </h3>
              <p className="font-mono text-[9.5px] font-semibold tracking-[0.06em] uppercase opacity-75">
                Subjective buzzwords that trigger scope creep
              </p>
            </div>
          </div>
          <span className="rounded-[4px] border-2 border-[#141110] bg-[#faf3e4] px-2 py-0.5 font-mono text-[10.5px] font-bold text-[#141110] tabular-nums">
            {analysis.vagueTerms.length} Flagged
          </span>
        </div>

        <div className="p-4">
          {analysis.vagueTerms.length === 0 ? (
            <div className="rounded-[5px] border-2 border-[#141110] bg-[#b9c48a]/40 p-3.5 text-xs font-medium text-[#141110]">
              No common subjective buzzwords detected. Still review Missing decisions on the right before quoting.
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {analysis.vagueTerms.map((vt) => {
                const spanKey = `span:${vt.quote.start}:${vt.quote.end}`
                const isSelected =
                  activeHighlightId === vt.id || activeHighlightId === spanKey
                return (
                  <button
                    key={vt.id}
                    type="button"
                    onClick={() => {
                      if (isEditingSource) onToggleEditingSource(false)
                      onSelectHighlight(isSelected ? null : spanKey, vt.term)
                    }}
                    className={`w-full cursor-pointer rounded-[5px] border-2 p-3 text-left transition-all ${
                      isSelected
                        ? 'border-[#141110] bg-[#ffd46e]/65 shadow-[3px_3px_0px_#141110]'
                        : 'border-[#141110]/20 bg-[#faf3e4]/80 hover:border-[#141110] hover:bg-[#ffd46e]/35'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-display text-xs font-extrabold text-[#141110] uppercase">
                        <AlertTriangle className="h-3.5 w-3.5 text-[#ef4a23]" />
                        <span>&ldquo;{vt.term}&rdquo;</span>
                      </span>
                      <span className="rounded-[3px] border border-[#141110]/25 bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#141110] tabular-nums">
                        span [{vt.quote.start}..{vt.quote.end}]
                      </span>
                    </div>
                    <p className="mt-1.5 text-[12px] leading-relaxed text-ink-2">
                      {vt.risk}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {vt.suggestedOptions.map((opt) => (
                        <span
                          key={opt}
                          className="rounded-[3px] border border-[#141110]/20 bg-white px-2 py-0.5 font-mono text-[10px] font-medium text-[#141110]"
                        >
                          → {opt}
                        </span>
                      ))}
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
