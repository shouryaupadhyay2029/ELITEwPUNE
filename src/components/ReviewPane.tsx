import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import NumberFlow from '@number-flow/react'
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  CheckSquare,
  ClipboardCheck,
  Copy,
  FileText,
  HelpCircle,
  ListChecks,
  Mail,
  MessageSquare,
  Plus,
  Quote,
  RotateCcw,
  ShieldCheck,
  Trash2,
} from 'lucide-react'
import type {
  ActiveTab,
  BriefAnalysis,
  MessageTone,
  RequirementStatus,
} from '../types/brief'
import {
  formatBriefMarkdown,
  formatChecklistText,
  formatClientQuestions,
} from '../utils/formatters'

interface ReviewPaneProps {
  analysis: BriefAnalysis
  activeTab: ActiveTab
  onTabChange: (tab: ActiveTab) => void
  activeHighlightId: string | null
  onSelectHighlight: (id: string | null, quoteText?: string) => void
  onUpdateBriefTitle: (title: string) => void
  onUpdateBriefSection: (sectionId: string, value: string, markConfirmed?: boolean) => void
  onResolveItem: (itemId: string, resolutionText: string) => void
  onToggleChecklist: (itemId: string) => void
  onEditChecklistText: (itemId: string, text: string) => void
  onAddChecklistItem: (text: string) => void
  onDeleteChecklistItem: (itemId: string) => void
  onToggleQuestion: (qId: string) => void
  onEditQuestion: (qId: string, text: string) => void
  onResetToVerified: () => void
  onCopySuccess: (label: string) => void
}

const SPRING = { type: 'spring' as const, stiffness: 420, damping: 34, mass: 0.8 }

const CATEGORY_LABEL: Record<string, string> = {
  deliverable: 'Deliverable',
  feature: 'Feature',
  constraint: 'Constraint',
  timeline: 'Timeline',
  responsibility: 'Responsibility',
  scope_decision: 'Scope Decision',
}

export function ReviewPane({
  analysis,
  activeTab,
  onTabChange,
  activeHighlightId,
  onSelectHighlight,
  onUpdateBriefTitle,
  onUpdateBriefSection,
  onResolveItem,
  onToggleChecklist,
  onEditChecklistText,
  onAddChecklistItem,
  onDeleteChecklistItem,
  onToggleQuestion,
  onEditQuestion,
  onResetToVerified,
  onCopySuccess,
}: ReviewPaneProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | RequirementStatus>('all')
  const [resolvingId, setResolvingId] = useState<string | null>(null)
  const [resolutionDraft, setResolutionDraft] = useState('')
  const [newDeliverable, setNewDeliverable] = useState('')
  const [tone, setTone] = useState<MessageTone>('whatsapp')
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const confirmedCount = analysis.items.filter((i) => i.status === 'confirmed').length
  const unclearCount = analysis.items.filter((i) => i.status === 'unclear').length
  const missingCount = analysis.items.filter((i) => i.status === 'missing').length
  const completedChecks = analysis.checklist.filter((c) => c.checked).length
  const activeQuestionsCount = analysis.questions.filter((q) => q.included).length

  const filteredItems =
    statusFilter === 'all'
      ? analysis.items
      : analysis.items.filter((i) => i.status === statusFilter)

  async function handleCopy(key: string, text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = text
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
    setCopiedKey(key)
    onCopySuccess(label)
    setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2000)
  }

  const tabs: { id: ActiveTab; label: string; count: number; icon: typeof ShieldCheck }[] = [
    { id: 'audit', label: 'Evidence Audit', count: analysis.items.length, icon: ShieldCheck },
    { id: 'brief', label: 'Editable Brief', count: analysis.briefSections.length, icon: FileText },
    { id: 'checklist', label: 'Checklist', count: analysis.checklist.length, icon: ListChecks },
    { id: 'questions', label: 'Questions', count: activeQuestionsCount, icon: MessageSquare },
  ]

  return (
    <section className="kolibrie-panel flex flex-col overflow-hidden">
      {/* Bold Kolibrie Espresso-Ink Tab Header Bar */}
      <div className="grid grid-cols-2 gap-1.5 border-b-2 border-[#141110] bg-[#141110] p-2 sm:flex sm:items-center">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`relative flex min-w-0 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[4px] px-2 py-2 font-display text-xs font-bold uppercase tracking-[0.02em] transition-colors sm:px-2.5 ${
                isActive ? 'text-[#faf3e4]' : 'text-[#faf3e4]/65 hover:text-[#faf3e4]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="reviewTabPill"
                  transition={SPRING}
                  className="absolute inset-0 rounded-[4px] bg-[#ef4a23]"
                />
              )}
              <Icon className="relative z-10 h-3.5 w-3.5 shrink-0" />
              <span className="relative z-10 truncate">{tab.label}</span>
              <span
                className={`relative z-10 rounded-[3px] px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                  isActive
                    ? 'bg-[#141110] text-[#ffd46e]'
                    : 'bg-white/10 text-[#faf3e4]/80'
                }`}
              >
                {tab.count}
              </span>
            </button>
          )
        })}
      </div>

      {/* Tab Content Body */}
      <div className="flex-1 p-4 sm:p-5">
        <AnimatePresence mode="wait">
          {/* ================================================================
              TAB 1: EVIDENCE AUDIT (Confirmed / Unclear / Missing)
          ================================================================= */}
          {activeTab === 'audit' && (
            <motion.div
              key="audit"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col gap-3.5"
            >
              {/* Status Filter Pills */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: 'all', label: 'All Points', count: analysis.items.length },
                      { id: 'confirmed', label: 'Confirmed', count: confirmedCount },
                      { id: 'unclear', label: 'Unclear', count: unclearCount },
                      { id: 'missing', label: 'Missing', count: missingCount },
                    ] as const
                  ).map((f) => {
                    const active = statusFilter === f.id
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setStatusFilter(f.id)}
                        className={`cursor-pointer rounded-[4px] border-2 px-2.5 py-1 font-mono text-[11px] font-bold uppercase transition-all ${
                          active
                            ? 'border-[#141110] bg-[#141110] text-[#faf3e4] shadow-[2px_2px_0px_#ef4a23]'
                            : 'border-[#141110]/20 bg-[#faf3e4] text-[#141110] hover:border-[#141110]'
                        }`}
                      >
                        {f.label}{' '}
                        <span className="ml-0.5 opacity-80 tabular-nums">({f.count})</span>
                      </button>
                    )
                  })}
                </div>

                <span className="font-mono text-[10px] font-semibold text-ink-3 uppercase">
                  Click quote → Spotlights left
                </span>
              </div>

              {/* Requirement Cards with Staggered Classy Entrance & Tactile Hover Lift */}
              <div className="flex flex-col gap-2.5">
                {filteredItems.map((item, idx) => {
                  const spanKey = item.quote
                    ? `span:${item.quote.start}:${item.quote.end}`
                    : null
                  const isHighlighted = Boolean(
                    activeHighlightId &&
                      (activeHighlightId === item.id || activeHighlightId === spanKey),
                  )

                  const styleMap = {
                    confirmed: {
                      border: isHighlighted
                        ? 'border-[#141110] bg-[#b9c48a]/55 shadow-[4px_4px_0px_#141110]'
                        : 'border-[#141110]/25 bg-[#b9c48a]/25 hover:border-[#141110]',
                      badge: 'bg-[#b9c48a] text-[#141110] border-[#141110]',
                      icon: CheckCircle2,
                      label: 'Confirmed',
                    },
                    unclear: {
                      border: isHighlighted
                        ? 'border-[#141110] bg-[#ffd46e]/65 shadow-[4px_4px_0px_#141110]'
                        : 'border-[#141110]/25 bg-[#ffd46e]/25 hover:border-[#141110]',
                      badge: 'bg-[#ffd46e] text-[#141110] border-[#141110]',
                      icon: AlertTriangle,
                      label: 'Unclear',
                    },
                    missing: {
                      border: 'border-[#141110]/25 bg-[#f6a9c2]/28 hover:border-[#141110]',
                      badge: 'bg-[#f6a9c2] text-[#141110] border-[#141110]',
                      icon: HelpCircle,
                      label: 'Missing · TBC',
                    },
                  }[item.status]

                  const StatusIcon = styleMap.icon

                  return (
                    <motion.article
                      key={item.id}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.32,
                        delay: Math.min(idx * 0.035, 0.28),
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className={`rounded-[5px] border-2 p-3.5 transition-all duration-200 hover:-translate-y-[2px] ${styleMap.border}`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-[3px] border px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${styleMap.badge}`}
                          >
                            <StatusIcon className="h-3 w-3" />
                            {styleMap.label}
                          </span>
                          <span className="rounded-[3px] border border-[#141110]/20 bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-[#141110]/75 uppercase">
                            {CATEGORY_LABEL[item.category] ?? item.category}
                          </span>
                          {item.userResolved && (
                            <span className="rounded-[3px] bg-[#141110] px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-[#ffd46e] uppercase">
                              Confirmed by User
                            </span>
                          )}
                        </div>

                        {item.status !== 'confirmed' && resolvingId !== item.id && (
                          <button
                            type="button"
                            onClick={() => {
                              setResolvingId(item.id)
                              setResolutionDraft('')
                            }}
                            className="cursor-pointer rounded-[3px] border border-[#141110] bg-white px-2 py-0.5 font-mono text-[10px] font-bold text-[#141110] transition-colors hover:bg-[#141110] hover:text-[#faf3e4]"
                          >
                            + Resolve Manually
                          </button>
                        )}
                      </div>

                      <h4 className="mt-2 font-display text-[15px] font-extrabold text-[#141110]">
                        {item.title}
                      </h4>
                      <p className="mt-1 text-[12.5px] leading-relaxed text-ink-2">
                        {item.detail}
                      </p>

                      {item.quote && (
                        <button
                          type="button"
                          onClick={() =>
                            onSelectHighlight(
                              isHighlighted ? null : (spanKey ?? item.id),
                              item.quote?.text,
                            )
                          }
                          className="mt-2.5 inline-flex max-w-full cursor-pointer items-center gap-1.5 rounded-[4px] border border-[#141110]/30 bg-white px-2.5 py-1 text-left font-mono text-[11px] font-semibold text-[#141110] transition-all hover:border-[#ef4a23] hover:text-[#ef4a23]"
                        >
                          <Quote className="h-3 w-3 shrink-0 text-[#ef4a23]" />
                          <span className="truncate">&ldquo;{item.quote.text}&rdquo;</span>
                          <span className="shrink-0 text-[9.5px] opacity-60 tabular-nums">
                            [{item.quote.start}..{item.quote.end}]
                          </span>
                        </button>
                      )}

                      {resolvingId === item.id && (
                        <div className="mt-3 flex flex-col gap-2 rounded-[5px] border-2 border-[#141110] bg-white p-2.5 sm:flex-row">
                          <input
                            type="text"
                            value={resolutionDraft}
                            onChange={(e) => setResolutionDraft(e.target.value)}
                            placeholder="Enter confirmed decision (e.g. '4 pages, live by Dec 18')..."
                            className="flex-1 rounded-[4px] border border-[#141110]/30 bg-[#faf3e4] px-2.5 py-1.5 text-xs text-[#141110] focus:border-[#ef4a23] focus:bg-white focus:outline-none"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && resolutionDraft.trim()) {
                                onResolveItem(item.id, resolutionDraft.trim())
                                setResolvingId(null)
                              }
                            }}
                          />
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={!resolutionDraft.trim()}
                              onClick={() => {
                                onResolveItem(item.id, resolutionDraft.trim())
                                setResolvingId(null)
                              }}
                              className="kolibrie-btn-tomato cursor-pointer px-3 py-1.5 font-mono text-[11px] font-bold uppercase disabled:opacity-40"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setResolvingId(null)}
                              className="cursor-pointer rounded-[4px] border border-[#141110]/25 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-ink-3 hover:text-ink"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </motion.article>
                  )
                })}
              </div>
            </motion.div>
          )}

          {/* ================================================================
              TAB 2: EDITABLE DRAFT BRIEF
          ================================================================= */}
          {activeTab === 'brief' && (
            <motion.div
              key="brief"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col gap-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-[5px] border-2 border-[#141110] bg-[#faf3e4] px-3.5 py-2.5">
                <p className="text-xs text-[#141110]">
                  <strong>Confirmed-Only Brief:</strong> Unresolved slots stay stamped{' '}
                  <span className="rounded-[3px] bg-[#f6a9c2] px-1.5 py-0.5 font-mono text-[10.5px] font-bold text-[#141110]">
                    To be confirmed
                  </span>{' '}
                  until you edit them.
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onResetToVerified}
                    className="kolibrie-btn-cream inline-flex cursor-pointer items-center gap-1.5 px-2.5 py-1.5 font-mono text-[11px] font-bold"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleCopy('brief', formatBriefMarkdown(analysis), 'Editable Brief')
                    }
                    className="kolibrie-btn-tomato inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase"
                  >
                    {copiedKey === 'brief' ? (
                      <>
                        <ClipboardCheck className="h-3.5 w-3.5" />
                        <span>Copied Brief</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy Brief</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="rounded-[5px] border-2 border-[#141110] bg-white p-3.5">
                <label
                  htmlFor="brief-title-input"
                  className="font-mono text-[10px] font-bold tracking-[0.1em] text-[#ef4a23] uppercase"
                >
                  Brief Title (Click to Edit)
                </label>
                <input
                  id="brief-title-input"
                  type="text"
                  value={analysis.title}
                  onChange={(e) => onUpdateBriefTitle(e.target.value)}
                  className="mt-1 w-full bg-transparent font-display text-xl font-extrabold tracking-[-0.02em] text-[#141110] focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-2.5">
                {analysis.briefSections.map((sec) => {
                  const isTbc = sec.status === 'tbc'
                  return (
                    <div
                      key={sec.id}
                      className={`rounded-[5px] border-2 p-3.5 transition-colors ${
                        isTbc
                          ? 'border-[#141110]/25 bg-[#f6a9c2]/22'
                          : 'border-[#141110]/25 bg-[#b9c48a]/25'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label
                          htmlFor={`sec-${sec.id}`}
                          className="font-mono text-[10.5px] font-bold tracking-[0.08em] text-[#141110] uppercase"
                        >
                          {sec.label}
                        </label>
                        <span
                          className={`rounded-[3px] border border-[#141110] px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                            isTbc
                              ? 'bg-[#f6a9c2] text-[#141110]'
                              : 'bg-[#b9c48a] text-[#141110]'
                          }`}
                        >
                          {isTbc ? 'To be confirmed' : 'Confirmed'}
                        </span>
                      </div>

                      <textarea
                        id={`sec-${sec.id}`}
                        rows={2}
                        value={sec.value}
                        onChange={(e) => {
                          const val = e.target.value
                          const stillTbc =
                            val.trim() === '' ||
                            val.trim().toLowerCase() === 'to be confirmed'
                          onUpdateBriefSection(sec.id, val, !stillTbc)
                        }}
                        className="mt-2 w-full resize-y rounded-[4px] border border-[#141110]/25 bg-white px-3 py-2 text-[13px] leading-relaxed text-[#141110] focus:border-[#ef4a23] focus:outline-none"
                      />
                    </div>
                  )
                })}
              </div>
            </motion.div>
          )}

          {/* ================================================================
              TAB 3: CONFIRMED-ONLY DELIVERABLES CHECKLIST
          ================================================================= */}
          {activeTab === 'checklist' && (
            <motion.div
              key="checklist"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col gap-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-[5px] border-2 border-[#141110] bg-[#b9c48a]/55 px-3.5 py-2.5 text-[#141110]">
                <div className="flex items-center gap-2 text-xs font-medium">
                  <CheckSquare className="h-4 w-4 shrink-0" />
                  <span>
                    <strong>Confirmed-Only Scope:</strong>{' '}
                    <span className="font-mono font-bold tabular-nums">
                      <NumberFlow value={completedChecks} />/{analysis.checklist.length}
                    </span>{' '}
                    checked · Unconfirmed guesses stay blocked.
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      'checklist',
                      formatChecklistText(analysis),
                      'Deliverables Checklist',
                    )
                  }
                  className="kolibrie-btn-ink inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase"
                >
                  {copiedKey === 'checklist' ? (
                    <>
                      <ClipboardCheck className="h-3.5 w-3.5 text-[#ffd46e]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Checklist</span>
                    </>
                  )}
                </button>
              </div>

              {analysis.checklist.length === 0 ? (
                <div className="rounded-[5px] border-2 border-dashed border-[#141110]/30 bg-[#faf3e4] p-6 text-center">
                  <p className="font-display text-sm font-extrabold text-[#141110] uppercase">
                    No confirmed deliverables yet
                  </p>
                  <p className="mt-1 text-xs text-ink-3">
                    Send the prioritized client questions first, or add a manually confirmed item below.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {analysis.checklist.map((item) => (
                    <div
                      key={item.id}
                      className={`group flex items-start gap-3 rounded-[5px] border-2 p-3 transition-colors ${
                        item.checked
                          ? 'border-[#141110]/15 bg-[#faf3e4]/70 opacity-65'
                          : 'border-[#141110]/25 bg-white hover:border-[#141110]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onToggleChecklist(item.id)}
                        aria-label={`Toggle ${item.text}`}
                        className={`mt-0.5 flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-[3px] border-2 transition-colors ${
                          item.checked
                            ? 'border-[#141110] bg-[#141110] text-[#b9c48a]'
                            : 'border-[#141110] bg-[#faf3e4] hover:bg-[#b9c48a]'
                        }`}
                      >
                        {item.checked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                      </button>

                      <div className="min-w-0 flex-1">
                        <input
                          type="text"
                          value={item.text}
                          onChange={(e) => onEditChecklistText(item.id, e.target.value)}
                          className={`w-full bg-transparent text-[13.5px] font-bold text-[#141110] focus:outline-none ${
                            item.checked ? 'line-through opacity-60' : ''
                          }`}
                        />
                        <div className="mt-1 flex flex-wrap items-center gap-2 font-mono text-[10px] text-ink-3">
                          <span className="rounded-[3px] bg-[#faf3e4] px-1.5 py-0.5 font-bold uppercase text-[#141110]">
                            {CATEGORY_LABEL[item.category] ?? item.category}
                          </span>
                          {item.quote ? (
                            <span className="truncate font-semibold text-confirmed">
                              Quote: &ldquo;{item.quote}&rdquo;
                            </span>
                          ) : (
                            <span>Added manually by builder</span>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onDeleteChecklistItem(item.id)}
                        aria-label="Remove deliverable"
                        className="cursor-pointer rounded-[3px] p-1.5 text-ink-3 transition-colors hover:bg-[#f6a9c2] hover:text-[#141110]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  if (!newDeliverable.trim()) return
                  onAddChecklistItem(newDeliverable.trim())
                  setNewDeliverable('')
                }}
                className="flex gap-2 pt-1"
              >
                <input
                  type="text"
                  value={newDeliverable}
                  onChange={(e) => setNewDeliverable(e.target.value)}
                  placeholder="Add a confirmed deliverable after talking to the client..."
                  className="flex-1 rounded-[5px] border-2 border-[#141110]/30 bg-[#faf3e4] px-3.5 py-2 text-xs text-[#141110] placeholder:text-ink-3 focus:border-[#141110] focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!newDeliverable.trim()}
                  className="kolibrie-btn-cream inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 font-mono text-xs font-bold uppercase disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add</span>
                </button>
              </form>
            </motion.div>
          )}

          {/* ================================================================
              TAB 4: PRIORITIZED CLIENT QUESTIONS & READY-TO-SEND COPY KIT
          ================================================================= */}
          {activeTab === 'questions' && (
            <motion.div
              key="questions"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col gap-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1 rounded-[5px] border-2 border-[#141110] bg-[#faf3e4] p-1">
                  {(
                    [
                      { id: 'whatsapp', label: 'WhatsApp', icon: MessageSquare },
                      { id: 'email', label: 'Email', icon: Mail },
                    ] as const
                  ).map((opt) => {
                    const Icon = opt.icon
                    const active = tone === opt.id
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setTone(opt.id)}
                        className={`relative inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] px-3 py-1 font-mono text-[11px] font-bold uppercase transition-colors ${
                          active ? 'text-[#faf3e4]' : 'text-[#141110] hover:opacity-75'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="toneSwitchPill"
                            transition={SPRING}
                            className="absolute inset-0 rounded-[3px] bg-[#141110]"
                          />
                        )}
                        <Icon className="relative z-10 h-3 w-3" />
                        <span className="relative z-10">{opt.label}</span>
                      </button>
                    )
                  })}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      'questions',
                      formatClientQuestions(analysis, tone),
                      tone === 'whatsapp' ? 'WhatsApp Follow-Up' : 'Email Follow-Up',
                    )
                  }
                  className="kolibrie-btn-tomato inline-flex cursor-pointer items-center gap-1.5 px-4 py-2 font-mono text-[11px] font-bold uppercase"
                >
                  {copiedKey === 'questions' ? (
                    <>
                      <ClipboardCheck className="h-3.5 w-3.5" />
                      <span>Copied for {tone}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy for {tone}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex flex-col gap-2">
                {analysis.questions.map((q) => (
                  <div
                    key={q.id}
                    className={`rounded-[5px] border-2 p-3 transition-all ${
                      q.included
                        ? 'border-[#141110]/25 bg-white'
                        : 'border-[#141110]/10 bg-[#faf3e4]/60 opacity-50'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <button
                        type="button"
                        onClick={() => onToggleQuestion(q.id)}
                        aria-label={`Include question: ${q.axis}`}
                        className={`mt-0.5 flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-[3px] border-2 transition-colors ${
                          q.included
                            ? 'border-[#141110] bg-[#141110] text-[#ffd46e]'
                            : 'border-[#141110]/40 bg-[#faf3e4]'
                        }`}
                      >
                        {q.included && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-[3px] border border-[#141110] px-1.5 py-0.5 font-mono text-[9.5px] font-bold uppercase ${
                              q.priority === 'P0'
                                ? 'bg-[#ef4a23] text-[#faf3e4]'
                                : 'bg-[#8fc6e8] text-[#141110]'
                            }`}
                          >
                            {q.priority} · {q.priority === 'P0' ? 'Blocker' : 'Clarifier'}
                          </span>
                          <span className="font-mono text-[10px] font-bold text-ink-3 uppercase">
                            {q.axis}
                          </span>
                        </div>

                        <textarea
                          rows={2}
                          value={q.question}
                          onChange={(e) => onEditQuestion(q.id, e.target.value)}
                          className="mt-1.5 w-full resize-none rounded-[3px] bg-transparent text-[13px] font-semibold leading-snug text-[#141110] focus:bg-[#faf3e4] focus:px-2 focus:py-1 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-[5px] border-2 border-[#141110] bg-[#faf3e4] p-3.5">
                <div className="mb-2 flex items-center justify-between border-b border-[#141110]/15 pb-1.5 font-mono text-[10px] font-bold text-[#141110] uppercase">
                  <span>Ready-to-Send Preview ({tone})</span>
                  <span className="tabular-nums text-[#ef4a23]">
                    {activeQuestionsCount} selected
                  </span>
                </div>
                <pre className="whitespace-pre-wrap font-sans text-[12.5px] leading-relaxed text-[#141110]">
                  {formatClientQuestions(analysis, tone)}
                </pre>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
