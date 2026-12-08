import type {
  BriefAnalysis,
  BriefSection,
  ChecklistItem,
  ClientQuestion,
  MandatoryAxis,
  QuoteSpan,
  RequirementCategory,
  RequirementItem,
  VagueTermFlag,
} from '../types/brief'

interface VaguePattern {
  regex: RegExp
  label: string
  risk: string
  options: string[]
  question: string
  priority: 'P0' | 'P1'
  axis: string
}

const VAGUE_PATTERNS: VaguePattern[] = [
  {
    regex: /\b(modern|sleek|clean|minimal|aesthetic|cool|nice|professional|premium)\b/gi,
    label: 'Subjective Visual Direction',
    risk: 'Visual style is subjective — client and builder often picture completely different layouts, colors, and typography.',
    options: ['Share 2–3 reference websites you like', 'Use existing brand guidelines / colors', 'Approve 1 wireframe before visual build'],
    question: 'Could you share 2 reference websites or brand colors so we align on what "{term}" means visually?',
    priority: 'P1',
    axis: 'Visual Style',
  },
  {
    regex: /\b(quickly|asap|soon|fast|super fast|urgent|urgently|right away)\b/gi,
    label: 'Unbounded Timeline',
    risk: 'No calendar date or review buffer is defined — "quickly" could mean 48 hours to the client and 2 weeks to the builder.',
    options: ['Target exact launch date (DD/MM)', 'Confirm review & feedback turnaround window', 'Define v1 vs. post-launch date'],
    question: 'What exact calendar date do you need the site live (to replace "{term}"), and how quickly can you review drafts?',
    priority: 'P0',
    axis: 'Deadline',
  },
  {
    regex: /\b(by friday|by monday|by tomorrow|this week|next week|this month|end of week)\b/gi,
    label: 'Relative Date Without Cutoff',
    risk: 'Relative dates create timezone, exact date, and deliverable-readiness ambiguity (draft preview vs. live on domain).',
    options: ['Confirm exact DD/MM date & time', 'Clarify if that date is first preview or final live launch'],
    question: 'For "{term}", please confirm the exact calendar date and whether that is for a staging preview or final live launch.',
    priority: 'P0',
    axis: 'Deadline',
  },
  {
    regex: /\b(simple|basic|easy|lightweight)\b/gi,
    label: 'Unbounded Scope Complexity',
    risk: '"Simple" hides major architecture differences (static 1-page site vs. multi-page CMS vs. interactive web app).',
    options: ['Single scrolling landing page', '3–5 static pages', 'Editable CMS / admin panel'],
    question: 'When you say "{term}", are you expecting a single-page site, a 3–5 page site, or self-editable pages?',
    priority: 'P0',
    axis: 'Scope & Pages',
  },
  {
    regex: /\b(affordable|cheap|reasonable|budget-friendly|low cost)\b/gi,
    label: 'Unstated Budget Band',
    risk: 'Without a numeric budget range, feature recommendations and effort estimates cannot be calibrated accurately.',
    options: ['Under ₹15k / $200', '₹15k–₹40k / $200–$600', '₹40k+ / custom scope'],
    question: 'What approximate budget range did you have in mind for "{term}" so we can tailor the scope realistically?',
    priority: 'P0',
    axis: 'Budget',
  },
  {
    regex: /\b(like apple|like uber|like airbnb|like amazon|like stripe)\b/gi,
    label: 'Unscoped Brand Comparison',
    risk: 'Comparing to a billion-dollar product leaves unclear whether you mean visual aesthetic or full feature parity.',
    options: ['Match typography/layout vibe only', 'List exact 2–3 must-have interactions'],
    question: 'For "{term}", are you referring strictly to the visual look and feel, or specific interactive features?',
    priority: 'P1',
    axis: 'Visual Style',
  },
  {
    regex: /\b(etc\.?|and more|and stuff|things like that|later)\b/gi,
    label: 'Open-Ended Scope Tail',
    risk: 'Open-ended phrasing ("etc." / "later") is the #1 source of mid-project scope creep if boundaries are not explicitly frozen.',
    options: ['Explicitly defer to Phase 2 (out of v1)', 'List exact items required for v1'],
    question: 'Should items mentioned around "{term}" be formally excluded from v1 and scoped separately as Phase 2?',
    priority: 'P1',
    axis: 'Scope Boundaries',
  },
]

interface ExtractionRule {
  category: RequirementCategory
  regex: RegExp
  titleFromMatch: (m: RegExpExecArray) => string
  detailFromMatch: (m: RegExpExecArray) => string
  axis?: MandatoryAxis
}

const EXTRACTION_RULES: ExtractionRule[] = [
  // Deliverables
  {
    category: 'deliverable',
    regex: /\b((?:portfolio|bakery|e-?commerce|business|company|coaching)?\s*(?:website|web\s*app|landing\s*page|site|mobile\s*app|dashboard)(?:\s+for\s+(?:my|our)\s+(?!asap|quickly|soon|fast)[a-z]+(?:\s+(?!asap|quickly|soon|fast|by|in|with|that|and)[a-z]+)?)?)\b/gi,
    titleFromMatch: (m) => `Deliverable: ${capitalize(m[1].trim())}`,
    detailFromMatch: (m) => `Explicitly requested primary deliverable ("${m[1].trim()}").`,
    axis: 'scope_pages',
  },
  // Explicit numeric page/section counts
  {
    category: 'deliverable',
    regex: /\b(\d+\s*(?:pages?|screens?|project\s*case\s*studies|projects?|sections?))\b/gi,
    titleFromMatch: (m) => `Explicit Count: ${capitalize(m[1].trim())}`,
    detailFromMatch: () => `Concrete structural quantity stated directly in request.`,
    axis: 'scope_pages',
  },
  // Features
  {
    category: 'feature',
    regex: /\b(view\s+(?:our|the)?\s*menu|menu\s+(?:page|display|section))\b/gi,
    titleFromMatch: () => 'Menu Display for Customers',
    detailFromMatch: (m) => `Customers must be able to ${m[1].trim().toLowerCase()}.`,
    axis: 'core_features',
  },
  {
    category: 'feature',
    regex: /\b(message\s+us\s+on\s+whatsapp|whatsapp\s+(?:button|contact|chat|cta|integration))\b/gi,
    titleFromMatch: () => 'WhatsApp Contact Action',
    detailFromMatch: () => 'Direct WhatsApp messaging CTA for customer inquiries.',
    axis: 'core_features',
  },
  {
    category: 'feature',
    regex: /\b(contact\s+form|inquiry\s+form|lead\s+form|signup\s+form)\b/gi,
    titleFromMatch: (m) => capitalize(m[1].trim()),
    detailFromMatch: (m) => `Interactive ${m[1].trim().toLowerCase()} explicitly requested.`,
    axis: 'core_features',
  },
  {
    category: 'feature',
    regex: /\b(class\s+booking|booking\s+system|appointment\s+booking|calendar\s+booking)\b/gi,
    titleFromMatch: (m) => capitalize(m[1].trim()),
    detailFromMatch: () => 'Booking workflow explicitly named in the request.',
    axis: 'core_features',
  },
  {
    category: 'feature',
    regex: /\b(trainer\s+profiles?|team\s+profiles?|user\s+profiles?|admin\s+dashboard|blog)\b/gi,
    titleFromMatch: (m) => capitalize(m[1].trim()),
    detailFromMatch: (m) => `Named content/functional module (${m[1].trim()}).`,
    axis: 'core_features',
  },
  {
    category: 'feature',
    regex: /\b(stripe\s+payments?|razorpay|payment\s+gateway|checkout|online\s+payments?)\b/gi,
    titleFromMatch: (m) => `Payment Flow (${capitalize(m[1].trim())})`,
    detailFromMatch: () => 'Online payment processing explicitly requested.',
    axis: 'core_features',
  },
  // Constraints (theme, mobile, budget)
  {
    category: 'constraint',
    regex: /\b(dark\s+theme|light\s+theme|dark\s+mode|works?\s+(?:nicely\s+)?on\s+phones?|mobile[- ]friendly|mobile\s+responsive)\b/gi,
    titleFromMatch: (m) => `Design/Device Constraint: ${capitalize(m[1].trim())}`,
    detailFromMatch: (m) => `Explicit UI/device requirement cited verbatim ("${m[1].trim()}").`,
    axis: 'budget_constraints',
  },
  {
    category: 'constraint',
    regex: /((?:budget\s+(?:is\s+)?(?:around|under|max)?\s*)?(?:₹|rs\.?|inr|\$|usd)\s*[\d,]+(?:\s*k)?)/gi,
    titleFromMatch: (m) => `Stated Budget: ${m[1].trim()}`,
    detailFromMatch: () => `Numeric budget figure explicitly stated in request.`,
    axis: 'budget_constraints',
  },
  // Explicit Dates
  {
    category: 'timeline',
    regex: /\b((?:by|before|on)\s+(?:\d{1,2}(?:st|nd|rd|th)?\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*|\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?))\b/gi,
    titleFromMatch: (m) => `Exact Deadline: ${m[1].trim()}`,
    detailFromMatch: () => 'Concrete calendar date explicitly specified by client.',
    axis: 'deadline',
  },
  // Responsibilities
  {
    category: 'responsibility',
    regex: /\b((?:i'll|i will|we'll|we will|our\s+[a-z\s]{2,20}\s+will)\s+(?:send|share|provide|supply|upload)\s+[^.!?,;]{3,50})/gi,
    titleFromMatch: () => 'Client Asset / Copy Commitment',
    detailFromMatch: (m) => `Client explicitly accepted ownership: "${m[1].trim()}".`,
    axis: 'content_owner',
  },
]

const AXIS_LABELS: Record<MandatoryAxis, { label: string; missingTitle: string; missingDetail: string; question: string; priority: 'P0' | 'P1' }> = {
  scope_pages: {
    label: 'Pages & Sitemap',
    missingTitle: 'Exact Page Count & Sitemap',
    missingDetail: 'The request does not specify how many pages or sections are included in v1.',
    question: 'How many pages/sections do you need for v1 (for example, a single scrolling landing page vs. 4–5 separate pages)?',
    priority: 'P0',
  },
  core_features: {
    label: 'Functional Features',
    missingTitle: 'Core Functional Requirements',
    missingDetail: 'No specific interactive features (forms, CMS, booking, auth, payments) are confirmed yet.',
    question: 'What exact actions should visitors be able to take on the site (e.g., view info only, contact form, booking, payments)?',
    priority: 'P0',
  },
  content_owner: {
    label: 'Content & Assets',
    missingTitle: 'Content, Copy & Media Ownership',
    missingDetail: 'Not stated who will supply final copy, photos, logo files, and brand assets.',
    question: 'Will you provide the final text, photos, and logo assets before build starts, or should placeholder/copywriting be scoped?',
    priority: 'P1',
  },
  deadline: {
    label: 'Exact Deadline',
    missingTitle: 'Confirmed Launch Date & Milestones',
    missingDetail: 'No concrete calendar deadline or review turnaround date is locked.',
    question: 'What exact calendar date do you need the final launch live, and when can you review an intermediate preview?',
    priority: 'P0',
  },
  budget_constraints: {
    label: 'Budget & Tech Constraints',
    missingTitle: 'Budget Range & Technical Constraints',
    missingDetail: 'No numeric budget band, preferred platform, or compliance/browser constraint is stated.',
    question: 'Do you have a target budget range or any required platform/tech stack constraints (e.g., custom React vs. CMS)?',
    priority: 'P1',
  },
  definition_of_done: {
    label: 'Definition of Done & Hosting',
    missingTitle: 'Definition of Done, Domain & Hosting',
    missingDetail: 'Unclear whether handoff means source code only or live deployment on a client-owned domain + revision cap.',
    question: 'Do you already own a domain and hosting, and what marks final sign-off (e.g., live deployment + 2 revision rounds)?',
    priority: 'P1',
  },
}

function capitalize(str: string): string {
  if (!str) return str
  return str.charAt(0).toUpperCase() + str.slice(1)
}

/**
 * LAYER 2 — Deterministic Quote-Span Verifier
 * Verifies exact substring existence & computes [start, end] offsets.
 */
export function verifyQuoteSpan(originalText: string, candidateQuote: string): QuoteSpan | null {
  const clean = candidateQuote.trim()
  if (!clean) return null

  const exactIdx = originalText.indexOf(clean)
  if (exactIdx !== -1) {
    return {
      text: originalText.slice(exactIdx, exactIdx + clean.length),
      start: exactIdx,
      end: exactIdx + clean.length,
      verified: true,
    }
  }

  const lowerIdx = originalText.toLowerCase().indexOf(clean.toLowerCase())
  if (lowerIdx !== -1) {
    return {
      text: originalText.slice(lowerIdx, lowerIdx + clean.length),
      start: lowerIdx,
      end: lowerIdx + clean.length,
      verified: true,
    }
  }

  return null
}

/**
 * Local 4-Layer Deterministic Engine (Runs immediately on frontend AND acts as
 * zero-downtime fallback if FastAPI backend is offline/rate-limited).
 */
export function runLocalDeterministicAnalysis(rawText: string): BriefAnalysis {
  const t0 = performance.now()
  const text = rawText.trim()

  const items: RequirementItem[] = []
  const vagueTerms: VagueTermFlag[] = []
  const usedQuoteSpans = new Set<string>()
  let demotedClaims = 0

  // --- LAYER 1 + LAYER 2: Explicit Fact Extraction + Verbatim Quote Verification ---
  for (const rule of EXTRACTION_RULES) {
    rule.regex.lastIndex = 0
    let match: RegExpExecArray | null
    while ((match = rule.regex.exec(text)) !== null) {
      const rawPhrase = match[1] || match[0]
      const span = verifyQuoteSpan(text, rawPhrase)
      if (!span) {
        demotedClaims += 1
        continue
      }

      const spanKey = `${span.start}:${span.end}:${rule.category}`
      if (usedQuoteSpans.has(spanKey)) continue
      usedQuoteSpans.add(spanKey)

      // Guardrail: if the matched phrase itself is explicitly deferred ("etc later"), demote to unclear!
      const surrounding = text.slice(Math.max(0, span.start - 20), Math.min(text.length, span.end + 25)).toLowerCase()
      const isDeferred = /\b(later|phase 2|maybe|possibly|if possible)\b/.test(surrounding)

      if (isDeferred) {
        demotedClaims += 1
        items.push({
          id: `item-${items.length + 1}`,
          category: rule.category,
          title: `${rule.titleFromMatch(match)} (Deferred / Unclear)`,
          detail: `Mentioned with tentative/deferred wording — must confirm whether inside v1 or out of scope.`,
          status: 'unclear',
          quote: span,
          reason: 'Tentative phrasing ("later" / "maybe") prevents locking this into v1 confirmed deliverables.',
          axis: rule.axis,
        })
      } else {
        items.push({
          id: `item-${items.length + 1}`,
          category: rule.category,
          title: rule.titleFromMatch(match),
          detail: rule.detailFromMatch(match),
          status: 'confirmed',
          quote: span,
          axis: rule.axis,
        })
      }
    }
  }

  // Fallback clause extractor for custom requests outside the common lexicon
  // so arbitrary pasted requests (e.g., "Build a Python CLI tool for invoice parsing") still extract real confirmed facts!
  if (items.filter((i) => i.status === 'confirmed').length === 0 && text.length > 0) {
    const firstSentence = text.split(/[.!?\n]/)[0].trim()
    if (firstSentence.length >= 4) {
      const span = verifyQuoteSpan(text, firstSentence.slice(0, 72))
      if (span) {
        items.push({
          id: `item-${items.length + 1}`,
          category: 'deliverable',
          title: 'Primary Stated Intent',
          detail: 'Core request wording extracted verbatim; concrete scope boundaries still require clarification.',
          status: 'confirmed',
          quote: span,
          axis: 'scope_pages',
        })
      }
    }
  }

  // --- LAYER 3A: Vague-Term Ambiguity Radar ---
  const seenVagueSpans = new Set<string>()
  for (const vp of VAGUE_PATTERNS) {
    vp.regex.lastIndex = 0
    let m: RegExpExecArray | null
    while ((m = vp.regex.exec(text)) !== null) {
      const phrase = m[0]
      const span = verifyQuoteSpan(text, phrase)
      if (!span) continue
      const key = `${span.start}:${span.end}`
      if (seenVagueSpans.has(key)) continue
      seenVagueSpans.add(key)

      vagueTerms.push({
        id: `vague-${vagueTerms.length + 1}`,
        term: span.text,
        quote: span,
        risk: vp.risk,
        suggestedOptions: vp.options,
      })

      items.push({
        id: `item-${items.length + 1}`,
        category: vp.axis === 'Deadline' ? 'timeline' : 'scope_decision',
        title: `Unclear Wording: "${span.text}"`,
        detail: vp.risk,
        status: 'unclear',
        quote: span,
        reason: vp.label,
      })
    }
  }

  // --- LAYER 3B: 6-Axis Mandatory Decision Auditor ---
  const confirmedItems = items.filter((i) => i.status === 'confirmed')

  const hasExplicitPageCount = /\b(\d+\s*(?:pages?|screens?|sections?|case\s*studies)|single[- ]page|one[- ]page|multi[- ]page)\b/i.test(text)
  const hasConfirmedFeatures = confirmedItems.some((i) => i.category === 'feature')
  const hasContentOwner = confirmedItems.some((i) => i.category === 'responsibility')
  const hasExactDeadline = confirmedItems.some((i) => i.category === 'timeline')
  const hasExplicitBudget = confirmedItems.some((i) => i.title.startsWith('Stated Budget'))
  const hasDefinitionOfDone = /\b(domain|hosting|vercel|netlify|revisions?|sign[- ]?off|source\s*code|handoff|deploy)\b/i.test(text)

  const axisResolvedMap: Record<MandatoryAxis, boolean> = {
    scope_pages: hasExplicitPageCount,
    core_features: hasConfirmedFeatures,
    content_owner: hasContentOwner,
    deadline: hasExactDeadline,
    budget_constraints: hasExplicitBudget,
    definition_of_done: hasDefinitionOfDone,
  }

  const missingAxes: MandatoryAxis[] = []
  ;(Object.keys(axisResolvedMap) as MandatoryAxis[]).forEach((axis) => {
    if (!axisResolvedMap[axis]) {
      missingAxes.push(axis)
      const meta = AXIS_LABELS[axis]
      items.push({
        id: `missing-${axis}`,
        category: 'scope_decision',
        title: meta.missingTitle,
        detail: meta.missingDetail,
        status: 'missing',
        quote: null,
        axis,
      })
    }
  })

  // --- LAYER 4: Programmatic Confirmed-Only Brief Compiler (Zero-Trust Code) ---
  const deliverables = confirmedItems.filter((i) => i.category === 'deliverable')
  const features = confirmedItems.filter((i) => i.category === 'feature')
  const constraints = confirmedItems.filter((i) => i.category === 'constraint')
  const timelines = confirmedItems.filter((i) => i.category === 'timeline')
  const responsibilities = confirmedItems.filter((i) => i.category === 'responsibility')

  const briefSections: BriefSection[] = [
    {
      id: 'sec-deliverable',
      label: 'Primary Deliverable & Scope',
      axis: 'scope_pages',
      value:
        deliverables.length > 0
          ? deliverables.map((d) => `${d.title.replace(/^Deliverable:\s*/i, '')} ("${d.quote?.text}")`).join('; ') +
            (!hasExplicitPageCount ? ' — Page count / sitemap: To be confirmed' : '')
          : 'To be confirmed',
      status: deliverables.length > 0 && hasExplicitPageCount ? 'confirmed' : 'tbc',
      sourceQuotes: deliverables.map((d) => d.quote?.text || '').filter(Boolean),
    },
    {
      id: 'sec-features',
      label: 'Confirmed Functional Features',
      axis: 'core_features',
      value:
        features.length > 0
          ? features.map((f) => `${f.title} ("${f.quote?.text}")`).join(' · ')
          : 'To be confirmed',
      status: features.length > 0 ? 'confirmed' : 'tbc',
      sourceQuotes: features.map((f) => f.quote?.text || '').filter(Boolean),
    },
    {
      id: 'sec-timeline',
      label: 'Confirmed Deadline & Milestones',
      axis: 'deadline',
      value:
        timelines.length > 0
          ? timelines.map((t) => t.title).join('; ')
          : 'To be confirmed',
      status: timelines.length > 0 ? 'confirmed' : 'tbc',
      sourceQuotes: timelines.map((t) => t.quote?.text || '').filter(Boolean),
    },
    {
      id: 'sec-content',
      label: 'Content, Assets & Responsibilities',
      axis: 'content_owner',
      value:
        responsibilities.length > 0
          ? responsibilities.map((r) => r.detail).join(' ')
          : 'To be confirmed',
      status: responsibilities.length > 0 ? 'confirmed' : 'tbc',
      sourceQuotes: responsibilities.map((r) => r.quote?.text || '').filter(Boolean),
    },
    {
      id: 'sec-constraints',
      label: 'Confirmed Budget & Constraints',
      axis: 'budget_constraints',
      value:
        constraints.length > 0
          ? constraints.map((c) => c.title).join(' · ')
          : 'To be confirmed',
      status: constraints.length > 0 && hasExplicitBudget ? 'confirmed' : 'tbc',
      sourceQuotes: constraints.map((c) => c.quote?.text || '').filter(Boolean),
    },
    {
      id: 'sec-dod',
      label: 'Definition of Done, Domain & Hosting',
      axis: 'definition_of_done',
      value: hasDefinitionOfDone ? 'Mentioned in request — verify exact handoff checklist' : 'To be confirmed',
      status: hasDefinitionOfDone ? 'confirmed' : 'tbc',
      sourceQuotes: [],
    },
  ]

  // Strictly Confirmed-Only Deliverables Checklist
  const checklist: ChecklistItem[] = confirmedItems.map((item, idx) => ({
    id: `chk-${idx + 1}`,
    text: item.title.replace(/^(Deliverable|Explicit Count|Design\/Device Constraint):\s*/i, ''),
    category: item.category,
    quote: item.quote?.text ?? null,
    checked: false,
    source: 'verified',
  }))

  // Synthesize 3–6 Crisp Prioritized P0 / P1 Client Questions (Deduplicated by axis)
  const questions: ClientQuestion[] = []
  const coveredAxes = new Set<string>()

  // First add vague-term targeted questions (highest specificity!)
  for (const vt of vagueTerms) {
    const matchedPattern = VAGUE_PATTERNS.find((p) => p.risk === vt.risk)
    if (!matchedPattern) continue
    if (coveredAxes.has(matchedPattern.axis)) continue
    coveredAxes.add(matchedPattern.axis)
    questions.push({
      id: `q-${questions.length + 1}`,
      priority: matchedPattern.priority,
      axis: matchedPattern.axis,
      question: matchedPattern.question.replace('{term}', vt.term),
      whyItMatters: vt.risk,
      included: true,
    })
  }

  // Then add missing mandatory axis questions
  const axisQuestionKey: Record<MandatoryAxis, string> = {
    scope_pages: 'Scope & Pages',
    core_features: 'Core Features',
    content_owner: 'Content & Assets',
    deadline: 'Deadline',
    budget_constraints: 'Budget',
    definition_of_done: 'Definition of Done',
  }

  for (const axis of missingAxes) {
    const qAxis = axisQuestionKey[axis]
    if (coveredAxes.has(qAxis)) continue
    coveredAxes.add(qAxis)
    const meta = AXIS_LABELS[axis]
    questions.push({
      id: `q-${questions.length + 1}`,
      priority: meta.priority,
      axis: qAxis,
      question: meta.question,
      whyItMatters: meta.missingDetail,
      included: true,
    })
  }

  // Sort P0 before P1 and cap to top 6 concise questions
  questions.sort((a, b) => (a.priority === b.priority ? 0 : a.priority === 'P0' ? -1 : 1))
  const finalQuestions = questions.slice(0, 6)

  // Compute realistic Scope Readiness % (based on 6 mandatory axes + vague penalty)
  const resolvedAxesCount = 6 - missingAxes.length
  const baseReadiness = Math.round((resolvedAxesCount / 6) * 100)
  const vaguePenalty = Math.min(24, vagueTerms.length * 6)
  const readinessScore = Math.max(8, Math.min(100, baseReadiness - vaguePenalty + (confirmedItems.length > 0 ? 8 : 0)))

  const derivedTitle =
    deliverables[0]?.title.replace(/^Deliverable:\s*/i, '') ||
    text.split(/[.!?\n]/)[0].slice(0, 42).trim() ||
    'Untitled Project Brief'

  const latencyMs = Math.max(12, Math.round(performance.now() - t0))

  return {
    id: `brief-${Date.now()}`,
    title: capitalize(derivedTitle),
    createdAt: new Date().toISOString(),
    originalText: text,
    items,
    vagueTerms,
    briefSections,
    checklist,
    questions: finalQuestions,
    telemetry: {
      engineMode: 'local-deterministic',
      verifiedQuotes: items.filter((i) => i.quote?.verified).length,
      demotedClaims,
      vagueTermsCaught: vagueTerms.length,
      missingAxesCount: missingAxes.length,
      readinessScore,
      latencyMs,
    },
  }
}

/**
 * Primary Entry Point: Calls FastAPI `/api/analyze` when available,
 * seamlessly falling back to the 4-layer deterministic local verifier
 * so frontend works 100% standalone AND stays backend-plug-and-play.
 */
export async function analyzeProjectRequest(rawText: string): Promise<BriefAnalysis> {
  const apiBase = import.meta.env.VITE_API_URL || ''
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 45000)

  try {
    const res = await fetch(`${apiBase}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ request_text: rawText }),
      signal: controller.signal,
    })
    clearTimeout(timeout)
    if (res.ok) {
      const data = (await res.json()) as BriefAnalysis
      return data
    }
  } catch {
    clearTimeout(timeout)
  }

  // Smooth tactile micro-delay (220ms) so state transitions feel intentional and verifiable
  await new Promise((r) => setTimeout(r, 220))
  return runLocalDeterministicAnalysis(rawText)
}
