import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { AnimatePresence, motion } from 'motion/react'
import { CheckCircle2, FilePlus2, History, ShieldCheck } from 'lucide-react'
import { DraftHistoryDrawer } from './components/DraftHistoryDrawer'
import { KolibrieCaseStack } from './components/KolibrieCaseStack'
import { KolibrieDarkShowcase } from './components/KolibrieDarkShowcase'
import { KolibrieIconMarquee } from './components/KolibrieIconMarquee'
import { ReviewPane } from './components/ReviewPane'
import { RuntimeHero } from './components/RuntimeHero'
import { SourcePane } from './components/SourcePane'
import { TelemetryStrip } from './components/TelemetryStrip'
import { TidewellManifesto } from './components/TidewellManifesto'
import { TidewellPixelIcon } from './components/TidewellPixelIcons'
import { TidewellSkyPortal } from './components/TidewellSkyPortal'
import { SAMPLE_REQUESTS, type SampleRequest } from './data/samples'
import {
  analyzeProjectRequest,
  runLocalDeterministicAnalysis,
} from './services/analyzeBrief'
import type { ActiveTab, BriefAnalysis, SavedDraft } from './types/brief'

gsap.registerPlugin(ScrollTrigger)

const STORAGE_KEY = 'briefready_drafts_v1'

function isValidSavedDraft(value: unknown): value is SavedDraft {
  if (!value || typeof value !== 'object') return false
  const d = value as Record<string, unknown>
  if (
    typeof d.id !== 'string' ||
    typeof d.title !== 'string' ||
    typeof d.savedAt !== 'string' ||
    typeof d.readinessScore !== 'number' ||
    !d.analysis ||
    typeof d.analysis !== 'object'
  ) {
    return false
  }
  const a = d.analysis as Record<string, unknown>
  return (
    typeof a.id === 'string' &&
    typeof a.originalText === 'string' &&
    Array.isArray(a.items) &&
    Array.isArray(a.vagueTerms) &&
    Array.isArray(a.briefSections) &&
    Array.isArray(a.checklist) &&
    Array.isArray(a.questions) &&
    Boolean(a.telemetry && typeof a.telemetry === 'object')
  )
}

function loadSavedDrafts(): SavedDraft[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isValidSavedDraft).slice(0, 12)
  } catch {
    return []
  }
}

function recomputeReadiness(analysis: BriefAnalysis): BriefAnalysis {
  const missingCount = analysis.items.filter((i) => i.status === 'missing').length
  const unclearCount = analysis.items.filter((i) => i.status === 'unclear').length
  const confirmedCount = analysis.items.filter((i) => i.status === 'confirmed').length
  const tbcSections = analysis.briefSections.filter((s) => s.status === 'tbc').length

  const resolvedSectionsRatio =
    (analysis.briefSections.length - tbcSections) /
    Math.max(1, analysis.briefSections.length)
  const penalty = Math.min(20, unclearCount * 4)
  const score = Math.max(
    8,
    Math.min(
      100,
      Math.round(resolvedSectionsRatio * 100) - penalty + (confirmedCount > 0 ? 6 : 0),
    ),
  )

  return {
    ...analysis,
    telemetry: {
      ...analysis.telemetry,
      missingAxesCount: missingCount,
      readinessScore: tbcSections === 0 && unclearCount === 0 ? 100 : score,
    },
  }
}

export function App() {
  const lenisRef = useRef<Lenis | null>(null)
  const workspaceRef = useRef<HTMLElement | null>(null)
  const workspaceSquiggleRef = useRef<SVGPathElement | null>(null)
  const [savedDrafts, setSavedDrafts] = useState<SavedDraft[]>(() => loadSavedDrafts())
  const [analysis, setAnalysis] = useState<BriefAnalysis>(() => {
    const existing = loadSavedDrafts()
    if (existing.length > 0) return existing[0].analysis
    return runLocalDeterministicAnalysis(SAMPLE_REQUESTS[0].text)
  })

  const [draftInput, setDraftInput] = useState<string>(analysis.originalText)
  const [isEditingSource, setIsEditingSource] = useState<boolean>(false)
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false)
  const [activeTab, setActiveTab] = useState<ActiveTab>('audit')
  const [activeHighlightId, setActiveHighlightId] = useState<string | null>(null)
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false)
  const [toast, setToast] = useState<string | null>(null)

  // Golden Pattern: Lenis + GSAP ScrollTrigger Single Scroll Authority
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const lenis = new Lenis({
      lerp: 0.12,
      smoothWheel: true,
      wheelMultiplier: 1.05,
    })
    lenisRef.current = lenis

    lenis.on('scroll', ScrollTrigger.update)

    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [])

  // Studio-grade choreographed scroll entrances for the Live Brief Bench (#workspace)
  useEffect(() => {
    const ws = workspaceRef.current
    if (!ws) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      // 1. Tidewell blur-unblur eyebrow words + Kolibrie masked editorial headline rise
      const blurWords = ws.querySelectorAll('[data-ws-blur-word]')
      const mastLines = ws.querySelectorAll('[data-ws-line]')
      const introTl = gsap.timeline({
        scrollTrigger: {
          trigger: ws,
          start: 'top 80%',
          once: true,
        },
      })

      if (blurWords.length > 0) {
        introTl.fromTo(
          blurWords,
          { y: 12, opacity: 0, filter: 'blur(6px)' },
          {
            y: 0,
            opacity: 1,
            filter: 'blur(0px)',
            duration: 0.62,
            stagger: 0.048,
            ease: 'power3.out',
            clearProps: 'filter',
          },
          0,
        )
      }

      introTl.from(
        mastLines,
        {
          yPercent: 118,
          opacity: 0,
          duration: 0.92,
          stagger: 0.09,
          ease: 'expo.out',
        },
        0.06,
      )

      // 2. Hand-drawn Tomato SVG squiggle draws itself across
      if (workspaceSquiggleRef.current) {
        const len = workspaceSquiggleRef.current.getTotalLength()
        gsap.set(workspaceSquiggleRef.current, {
          strokeDasharray: len,
          strokeDashoffset: len,
        })
        introTl.to(
          workspaceSquiggleRef.current,
          {
            strokeDashoffset: 0,
            duration: 0.9,
            ease: 'power3.inOut',
          },
          0.22,
        )
      }

      // 3. Right callout note glides in
      introTl.from(
        '[data-ws-note]',
        {
          y: 22,
          opacity: 0,
          duration: 0.72,
          ease: 'expo.out',
        },
        0.24,
      )

      // 4. Espresso-Ink Telemetry Bar + 4 staggered Kolibrie pigment counter blocks
      introTl.from(
        '[data-ws-telemetry]',
        {
          y: 28,
          opacity: 0,
          scale: 0.985,
          duration: 0.78,
          ease: 'expo.out',
        },
        0.3,
      )

      introTl.from(
        '[data-ws-telemetry] [data-ws-metric]',
        {
          y: 16,
          opacity: 0,
          duration: 0.55,
          stagger: 0.055,
          ease: 'power3.out',
        },
        0.42,
      )

      // 5. Asymmetric split-pane rise (Source Pane -> Review Pane)
      gsap.from('[data-ws-pane]', {
        y: 36,
        opacity: 0,
        duration: 0.85,
        stagger: 0.12,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: '[data-ws-grid]',
          start: 'top 86%',
          once: true,
        },
      })

      // 6. Vague-Term Radar panel scroll-reveal as you continue down the bench
      gsap.from('[data-ws-radar]', {
        y: 34,
        opacity: 0,
        duration: 0.82,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: '[data-ws-radar]',
          start: 'top 90%',
          once: true,
        },
      })
    }, ws)

    return () => ctx.revert()
  }, [])

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id)
    if (!el) return
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { duration: 1.15 })
    } else {
      el.scrollIntoView({ behavior: 'smooth' })
    }
  }, [])

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev))
    }, 2400)
  }, [])

  // Persist current brief into localStorage draft list
  useEffect(() => {
    if (!analysis.originalText.trim()) return
    setSavedDrafts((prev) => {
      const entry: SavedDraft = {
        id: analysis.id,
        title: analysis.title,
        savedAt: new Date().toISOString(),
        readinessScore: analysis.telemetry.readinessScore,
        analysis,
      }
      const next = [entry, ...prev.filter((d) => d.id !== analysis.id)].slice(0, 12)
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch {
        // Ignore storage quota errors
      }
      return next
    })
  }, [analysis])

  async function handleAnalyze(textOverride?: string) {
    const targetText = (textOverride ?? draftInput).trim()
    if (!targetText) return

    setIsAnalyzing(true)
    setActiveHighlightId(null)
    try {
      const result = await analyzeProjectRequest(targetText)
      setAnalysis(result)
      setDraftInput(result.originalText)
      setIsEditingSource(false)
      setActiveTab('audit')
      showToast(`Scope audit complete · ${result.telemetry.verifiedQuotes} quotes verified`)
    } finally {
      setIsAnalyzing(false)
    }
  }

  function handleLoadSample(sample: SampleRequest) {
    setDraftInput(sample.text)
    void handleAnalyze(sample.text)
  }

  function handleLoadSampleAndJump(sample: SampleRequest) {
    handleLoadSample(sample)
    scrollToSection('workspace')
  }

  function handleQuickTryClassic() {
    const classic = SAMPLE_REQUESTS.find((s) => s.id === 'ps-classic') ?? SAMPLE_REQUESTS[0]
    handleLoadSampleAndJump(classic)
  }

  function handleNewBlank() {
    setDraftInput('')
    setIsEditingSource(true)
    setActiveHighlightId(null)
    setActiveTab('audit')
    scrollToSection('workspace')
  }

  function handleUpdateBriefTitle(title: string) {
    setAnalysis((prev) => ({ ...prev, title }))
  }

  function handleUpdateBriefSection(
    sectionId: string,
    value: string,
    markConfirmed?: boolean,
  ) {
    setAnalysis((prev) => {
      const updated: BriefAnalysis = {
        ...prev,
        briefSections: prev.briefSections.map((s) =>
          s.id === sectionId
            ? { ...s, value, status: markConfirmed ? 'confirmed' : 'tbc' }
            : s,
        ),
      }
      return recomputeReadiness(updated)
    })
  }

  function handleResolveItem(itemId: string, resolutionText: string) {
    setAnalysis((prev) => {
      const target = prev.items.find((i) => i.id === itemId)
      if (!target) return prev

      const nextItems = prev.items.map((item) =>
        item.id === itemId
          ? {
              ...item,
              status: 'confirmed' as const,
              detail: resolutionText,
              userResolved: true,
            }
          : item,
      )

      const nextSections = prev.briefSections.map((sec) => {
        if (target.axis && sec.axis === target.axis) {
          return {
            ...sec,
            value:
              sec.status === 'tbc' || sec.value === 'To be confirmed'
                ? resolutionText
                : `${sec.value} · ${resolutionText}`,
            status: 'confirmed' as const,
          }
        }
        return sec
      })

      const nextChecklist = [
        ...prev.checklist,
        {
          id: `chk-res-${Date.now()}`,
          text: `${target.title.replace(/^Unclear Wording:\s*/i, '')}: ${resolutionText}`,
          category: target.category,
          quote: target.quote?.text ?? null,
          checked: false,
          source: 'manual' as const,
        },
      ]

      return recomputeReadiness({
        ...prev,
        items: nextItems,
        briefSections: nextSections,
        checklist: nextChecklist,
      })
    })
    showToast('Marked confirmed & synced to Brief + Checklist')
  }

  function handleToggleChecklist(itemId: string) {
    setAnalysis((prev) => ({
      ...prev,
      checklist: prev.checklist.map((c) =>
        c.id === itemId ? { ...c, checked: !c.checked } : c,
      ),
    }))
  }

  function handleEditChecklistText(itemId: string, text: string) {
    setAnalysis((prev) => ({
      ...prev,
      checklist: prev.checklist.map((c) => (c.id === itemId ? { ...c, text } : c)),
    }))
  }

  function handleAddChecklistItem(text: string) {
    setAnalysis((prev) => ({
      ...prev,
      checklist: [
        ...prev.checklist,
        {
          id: `chk-manual-${Date.now()}`,
          text,
          category: 'deliverable',
          quote: null,
          checked: false,
          source: 'manual',
        },
      ],
    }))
    showToast('Confirmed deliverable added')
  }

  function handleDeleteChecklistItem(itemId: string) {
    setAnalysis((prev) => ({
      ...prev,
      checklist: prev.checklist.filter((c) => c.id !== itemId),
    }))
  }

  function handleToggleQuestion(qId: string) {
    setAnalysis((prev) => ({
      ...prev,
      questions: prev.questions.map((q) =>
        q.id === qId ? { ...q, included: !q.included } : q,
      ),
    }))
  }

  function handleEditQuestion(qId: string, text: string) {
    setAnalysis((prev) => ({
      ...prev,
      questions: prev.questions.map((q) =>
        q.id === qId ? { ...q, question: text } : q,
      ),
    }))
  }

  function handleResetToVerified() {
    void handleAnalyze(analysis.originalText)
  }

  function handleSelectDraft(draft: SavedDraft) {
    setAnalysis(draft.analysis)
    setDraftInput(draft.analysis.originalText)
    setIsEditingSource(false)
    setActiveHighlightId(null)
    scrollToSection('workspace')
    showToast(`Loaded "${draft.title}"`)
  }

  function handleDeleteDraft(id: string) {
    setSavedDrafts((prev) => {
      const next = prev.filter((d) => d.id !== id)
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch {
        // Ignore storage error
      }
      return next
    })
  }

  return (
    <div className="relative flex min-h-screen flex-col">
      <div className="paper-grain" aria-hidden="true" />

      {/* SECTION 1: #3 AI Runtime Full-Viewport Video + Square-Glow Hero + Smoked-Glass Dock */}
      <RuntimeHero
        savedCount={savedDrafts.length}
        onScrollTo={scrollToSection}
        onOpenHistory={() => setDrawerOpen(true)}
        onQuickTryClassic={handleQuickTryClassic}
      />

      {/* UNIFIED #5 KOLIBRIE SURFACE (Smoothly crossfades Cream #FAF3E4 <-> Night #141110!) */}
      <div className="kolibrie-surface">
        {/* SECTION 2: Live Interactive BriefReady Proofreading Bench */}
        <section
          id="workspace"
          ref={workspaceRef}
          className="kolibrie-workspace relative border-t border-ink/10"
        >
          {/* Exact #5 Kolibrie Sticky Sub-Nav (Yellowtail Tomato Script Wordmark + Crisp Controls) */}
          <div className="sticky top-0 z-20 border-b-2 border-[#141110]/15 bg-[#faf3e4]/95 text-[#141110] backdrop-blur-md">
            <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
              <div className="flex min-w-0 items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => scrollToSection('hero')}
                  className="-rotate-6 cursor-pointer font-script text-[26px] leading-none text-[#ef4a23] transition-transform hover:-rotate-3 sm:text-[30px]"
                >
                  BriefReady
                </button>
                <span className="hidden items-center gap-1.5 rounded-[4px] border-2 border-[#141110] bg-white px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#141110] uppercase md:inline-flex">
                  <span className="led-live h-2 w-2 rounded-full bg-emerald-500" />
                  <ShieldCheck className="h-3 w-3 text-confirmed" />
                  {analysis.telemetry.engineMode === 'fastapi-gemini'
                    ? 'FastAPI + Gemini Live'
                    : analysis.telemetry.engineMode === 'fastapi-deterministic'
                      ? 'FastAPI 4-Layer Live'
                      : '4-Layer Guardrail Active'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollToSection('cases')}
                  className="kolibrie-btn-cream hidden cursor-pointer px-3 py-1.5 font-mono text-[11px] font-bold uppercase sm:inline-flex"
                >
                  Case Deck ↓
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  className="kolibrie-btn-cream inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 font-mono text-[11px] font-bold uppercase"
                >
                  <History className="h-3.5 w-3.5" />
                  <span>Drafts</span>
                  <span className="rounded-[3px] bg-[#141110] px-1.5 py-0.5 text-[10px] text-[#ffd46e] tabular-nums">
                    {savedDrafts.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleNewBlank}
                  className="kolibrie-btn-tomato inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase"
                >
                  <FilePlus2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Paste New</span>
                  <span className="sm:hidden">New</span>
                </button>
              </div>
            </div>
          </div>

          <main className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-4 pt-10 pb-16 sm:px-6 lg:px-8">
            {/* Exact #5 Kolibrie Monumental Editorial Masthead (Archivo 700 + Upright Playfair 300 + Tomato Squiggle) */}
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div className="min-w-0">
                <p className="flex flex-wrap gap-x-[0.26em] font-serif text-xl tracking-[-0.02em] text-[#141110]/80 sm:text-2xl">
                  {[
                    'One',
                    'pasted',
                    'request',
                    'in.',
                    'Zero',
                    'silent',
                    'assumptions',
                    'out.',
                  ].map((word) => (
                    <span
                      key={word}
                      data-ws-blur-word
                      className="inline-block will-change-transform"
                    >
                      {word}
                    </span>
                  ))}
                </p>
                <h2 className="kolibrie-heading mt-2 text-5xl text-[#141110] sm:text-6xl lg:text-[74px]">
                  <span className="block overflow-hidden pb-1">
                    <span data-ws-line className="block">
                      REQUESTS THAT
                    </span>
                  </span>
                  <span className="block overflow-hidden pb-1">
                    <span data-ws-line className="inline-flex flex-wrap items-center gap-x-[0.18em]">
                      <span>GET</span>
                      {/* Tidewell-inspired Inline Tactile Visual Micro-Chip */}
                      <span
                        aria-hidden="true"
                        className="inline-flex h-[0.76em] w-[0.94em] -translate-y-[0.04em] -rotate-3 items-center justify-center rounded-[0.16em] border-2 border-[#141110] bg-[#ffd46e] shadow-[3px_3px_0px_#141110] transition-transform duration-300 hover:rotate-3 hover:scale-105"
                      >
                        <TidewellPixelIcon name="check" className="h-[0.52em] w-[0.52em]" />
                      </span>
                      <span className="kolibrie-serif-alt font-normal">
                        CLARIFIED
                      </span>
                    </span>
                  </span>
                </h2>
                <div className="mt-2 flex items-center gap-2.5">
                  <svg
                    viewBox="0 0 310 40"
                    preserveAspectRatio="none"
                    className="h-3.5 w-44 text-[#ef4a23] sm:w-56"
                    aria-hidden="true"
                  >
                    <path
                      ref={workspaceSquiggleRef}
                      d="M5 24.2592C26.233 20.2879 47.7083 16.9968 69.135 13.8421C98.0469 9.5853 128.407 4.02322 158.059 5.14674C172.583 5.69708 187.686 8.66104 201.598 11.9696C207.232 13.3093 215.437 14.9471 220.137 18.3619C224.401 21.4596 220.737 25.6575 217.184 27.6168C208.309 32.5097 197.199 34.281 186.698 34.8486C183.159 35.0399 147.197 36.2657 155.105 26.5837C158.11 22.9053 162.993 20.6229 167.764 18.7924C178.386 14.7164 190.115 12.1115 201.624 10.3984C218.367 7.90626 235.528 7.06127 252.521 7.49276C258.455 7.64343 264.389 7.92791 270.295 8.41825C280.321 9.25056 296 10.8932 305 13.0242"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="9"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="font-mono text-[10px] font-bold tracking-[0.1em] text-[#ef4a23] uppercase">
                    Live Interactive Proofreader Bench
                  </span>
                </div>
              </div>

              <div
                data-ws-note
                className="max-w-md rounded-[5px] border-2 border-[#141110] bg-[#fffdf8] p-3.5 text-xs leading-relaxed text-[#141110] shadow-[4px_4px_0px_#141110] sm:text-[13px]"
              >
                Paste any client chat or email on the left. Every confirmed requirement cites its
                exact source span; every unresolved decision stays strictly{' '}
                <span className="rounded-[3px] border border-[#141110] bg-[#f6a9c2] px-1.5 py-0.5 font-mono text-[10.5px] font-bold text-[#141110]">
                  To be confirmed
                </span>
                .
              </div>
            </div>

            {/* Machined Obsidian Telemetry Bay */}
            <div data-ws-telemetry>
              <TelemetryStrip analysis={analysis} isAnalyzing={isAnalyzing} />
            </div>

            {/* Core Interactive Split-Pane Evidence Bench */}
            <div
              data-ws-grid
              className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12"
            >
              <div data-ws-pane className="min-w-0 lg:col-span-5">
                <SourcePane
                  draftInput={draftInput}
                  onDraftInputChange={setDraftInput}
                  isEditingSource={isEditingSource}
                  onToggleEditingSource={setIsEditingSource}
                  analysis={analysis}
                  isAnalyzing={isAnalyzing}
                  activeHighlightId={activeHighlightId}
                  onSelectHighlight={(id) => {
                    setActiveHighlightId(id)
                    if (id && activeTab !== 'audit') setActiveTab('audit')
                  }}
                  onAnalyze={handleAnalyze}
                  onLoadSample={handleLoadSample}
                />
              </div>

              <div data-ws-pane className="min-w-0 lg:col-span-7">
                <ReviewPane
                  analysis={analysis}
                  activeTab={activeTab}
                  onTabChange={setActiveTab}
                  activeHighlightId={activeHighlightId}
                  onSelectHighlight={(id) => {
                    setActiveHighlightId(id)
                    if (id && isEditingSource) setIsEditingSource(false)
                  }}
                  onUpdateBriefTitle={handleUpdateBriefTitle}
                  onUpdateBriefSection={handleUpdateBriefSection}
                  onResolveItem={handleResolveItem}
                  onToggleChecklist={handleToggleChecklist}
                  onEditChecklistText={handleEditChecklistText}
                  onAddChecklistItem={handleAddChecklistItem}
                  onDeleteChecklistItem={handleDeleteChecklistItem}
                  onToggleQuestion={handleToggleQuestion}
                  onEditQuestion={handleEditQuestion}
                  onResetToVerified={handleResetToVerified}
                  onCopySuccess={(label) => showToast(`${label} copied to clipboard`)}
                />
              </div>
            </div>
          </main>
        </section>

        {/* Exact #5 Kolibrie 8 Tomato Abstract Geometric SVG Marks Marquee */}
        <KolibrieIconMarquee />

        {/* SECTION 3: #5 Kolibrie Pinned 3D Peeling Case Stack (Tomato/Sky/Butter/Sage/Pink!) */}
        <KolibrieCaseStack
          onSelectSample={handleLoadSampleAndJump}
          onStartBlank={handleNewBlank}
        />

        {/* SECTION 3.5: Tidewell Expanding Dawn-Sky Portal + Floating 3D Camera -> Lens Blackout */}
        <TidewellSkyPortal />

        {/* SECTION 4: #5 Kolibrie Smooth Dark-Fade Sticky Title + Oval Stamp + Rising Parallax Cards */}
        <KolibrieDarkShowcase />

        {/* SECTION 5: Tidewell Horizontal Kinetic Manifesto Ribbon (Character Drop + Spring Stickers) */}
        <TidewellManifesto onBackToBench={() => scrollToSection('workspace')} />
      </div>

      {/* Architectural Footer */}
      <footer
        id="team-footer"
        className="border-t border-white/10 bg-[#0d0b0a] text-[#b9afa2]"
      >
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-3 px-4 py-7 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-dot text-lg tracking-[-0.03em] text-white">
              BriefReady
            </span>
            <span className="text-white/20">|</span>
            <span className="font-mono text-[11px]">
              Team <strong className="text-white">To Be Confirmed</strong> · &ldquo;One solo dev. Zero silent assumptions.&rdquo;
            </span>
          </div>

          <div className="font-mono text-[10.5px] tracking-[0.06em] text-[#8f867b] uppercase">
            Built by Shourya Upadhyay · Code Elite Pune · Round 2
          </div>
        </div>
      </footer>

      {/* Draft History Drawer */}
      <DraftHistoryDrawer
        open={drawerOpen}
        drafts={savedDrafts}
        currentId={analysis.id}
        onClose={() => setDrawerOpen(false)}
        onSelectDraft={handleSelectDraft}
        onDeleteDraft={handleDeleteDraft}
      />

      {/* Tactile Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 450, damping: 32 }}
            className="obsidian-bay fixed right-5 bottom-5 z-50 flex items-center gap-2 rounded-xl px-4 py-2.5 font-mono text-xs font-medium text-sheet"
            role="status"
            aria-live="polite"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
export default App
