import { AnimatePresence, motion } from 'motion/react'
import { Clock, Trash2, X } from 'lucide-react'
import type { SavedDraft } from '../types/brief'

interface DraftHistoryDrawerProps {
  open: boolean
  drafts: SavedDraft[]
  currentId: string
  onClose: () => void
  onSelectDraft: (draft: SavedDraft) => void
  onDeleteDraft: (id: string) => void
}

export function DraftHistoryDrawer({
  open,
  drafts,
  currentId,
  onClose,
  onSelectDraft,
  onDeleteDraft,
}: DraftHistoryDrawerProps) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-obsidian/45 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="fixed top-0 right-0 bottom-0 z-50 flex w-full max-w-md flex-col border-l border-ink/15 bg-paper shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-ink/10 bg-sheet px-5 py-4">
              <div>
                <h2 className="font-display text-base font-bold text-ink">
                  Local Draft History
                </h2>
                <p className="font-mono text-[10px] tracking-[0.06em] text-ink-3 uppercase">
                  Auto-saved in browser localStorage · Zero login needed
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close drafts drawer"
                className="keycap-secondary cursor-pointer rounded-lg p-2 text-ink-2"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {drafts.length === 0 ? (
                <div className="rounded-xl border border-dashed border-ink/20 bg-sheet p-6 text-center text-xs text-ink-3">
                  Your audited briefs auto-save here automatically as you edit them.
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {drafts.map((d) => {
                    const isCurrent = d.id === currentId
                    return (
                      <div
                        key={d.id}
                        className={`rounded-xl border p-3.5 transition-all ${
                          isCurrent
                            ? 'border-obsidian bg-sheet ring-2 ring-obsidian/10'
                            : 'border-ink/12 bg-sheet/80 hover:border-ink/30'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onSelectDraft(d)
                              onClose()
                            }}
                            className="flex-1 cursor-pointer text-left"
                          >
                            <div className="flex items-center gap-2">
                              <span className="font-display text-sm font-bold text-ink">
                                {d.title}
                              </span>
                              {isCurrent && (
                                <span className="rounded bg-confirmed-bg px-1.5 py-0.5 font-mono text-[9px] font-bold text-confirmed uppercase">
                                  Active
                                </span>
                              )}
                            </div>
                            <p className="mt-1 line-clamp-2 text-xs text-ink-3">
                              &ldquo;{d.analysis.originalText}&rdquo;
                            </p>
                            <div className="mt-2 flex items-center gap-3 font-mono text-[10px] text-ink-3 tabular-nums">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {new Date(d.savedAt).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                              <span className="font-semibold text-ink-2">
                                Readiness: {d.readinessScore}%
                              </span>
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => onDeleteDraft(d.id)}
                            aria-label={`Delete draft ${d.title}`}
                            className="cursor-pointer rounded-md p-1.5 text-ink-3 hover:bg-missing-bg hover:text-missing"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
