import type { BriefAnalysis, MessageTone, RequirementItem, VagueTermFlag } from '../types/brief'

export interface HighlightSegment {
  text: string
  start: number
  end: number
  kind: 'plain' | 'confirmed' | 'unclear'
  refId?: string
  label?: string
}

/**
 * Splits originalText into non-overlapping verbatim segments so every
 * verified quote can be highlighted inline without mutating a single character.
 */
export function buildHighlightedSegments(
  originalText: string,
  items: RequirementItem[],
  vagueTerms: VagueTermFlag[],
): HighlightSegment[] {
  if (!originalText) return []

  type RawSpan = { start: number; end: number; kind: 'confirmed' | 'unclear'; refId: string; label: string; priority: number }
  const spans: RawSpan[] = []

  for (const item of items) {
    if (item.quote && item.quote.verified && (item.status === 'confirmed' || item.status === 'unclear')) {
      spans.push({
        start: item.quote.start,
        end: item.quote.end,
        kind: item.status,
        refId: item.id,
        label: item.title,
        priority: item.status === 'unclear' ? 2 : 1,
      })
    }
  }

  for (const vt of vagueTerms) {
    if (vt.quote && vt.quote.verified) {
      spans.push({
        start: vt.quote.start,
        end: vt.quote.end,
        kind: 'unclear',
        refId: vt.id,
        label: `Vague term: "${vt.term}"`,
        priority: 3,
      })
    }
  }

  // Sort by start offset, then higher priority / shorter span first
  spans.sort((a, b) => a.start - b.start || b.priority - a.priority || a.end - b.end)

  // Keep non-overlapping spans
  const accepted: RawSpan[] = []
  let cursor = 0
  for (const sp of spans) {
    if (sp.start < 0 || sp.end > originalText.length || sp.start >= sp.end) continue
    if (sp.start >= cursor) {
      accepted.push(sp)
      cursor = sp.end
    }
  }

  const segments: HighlightSegment[] = []
  let pos = 0
  for (const sp of accepted) {
    if (sp.start > pos) {
      segments.push({
        text: originalText.slice(pos, sp.start),
        start: pos,
        end: sp.start,
        kind: 'plain',
      })
    }
    segments.push({
      text: originalText.slice(sp.start, sp.end),
      start: sp.start,
      end: sp.end,
      kind: sp.kind,
      refId: sp.refId,
      label: sp.label,
    })
    pos = sp.end
  }

  if (pos < originalText.length) {
    segments.push({
      text: originalText.slice(pos),
      start: pos,
      end: originalText.length,
      kind: 'plain',
    })
  }

  return segments
}

export function formatBriefMarkdown(analysis: BriefAnalysis): string {
  const confirmed = analysis.items.filter((i) => i.status === 'confirmed')
  const unclear = analysis.items.filter((i) => i.status === 'unclear')
  const missing = analysis.items.filter((i) => i.status === 'missing')

  const lines: string[] = [
    `# Project Brief: ${analysis.title}`,
    `Generated with BriefReady · Readiness: ${analysis.telemetry.readinessScore}%`,
    ``,
    `## Original Client Request (Verbatim)`,
    `> "${analysis.originalText}"`,
    ``,
    `## Structured Draft Brief (Confirmed Facts Only)`,
    ...analysis.briefSections.map(
      (s) => `- **${s.label}:** ${s.status === 'tbc' ? `[To be confirmed] ${s.value === 'To be confirmed' ? '' : s.value}`.trim() : s.value}`,
    ),
    ``,
    `## Confirmed Requirements (${confirmed.length})`,
    ...(confirmed.length > 0
      ? confirmed.map((c) => `- ${c.title}${c.quote ? ` — Quote: "${c.quote.text}"` : ''}`)
      : [`- None confirmed yet.`]),
    ``,
    `## Unclear Wording Flagged (${unclear.length})`,
    ...(unclear.length > 0
      ? unclear.map((u) => `- ${u.title}${u.quote ? ` — Quote: "${u.quote.text}"` : ''} (${u.detail})`)
      : [`- None.`]),
    ``,
    `## Missing Decisions (${missing.length})`,
    ...(missing.length > 0
      ? missing.map((m) => `- ${m.title}: To be confirmed`)
      : [`- None.`]),
    ``,
    `## Confirmed Deliverables Checklist`,
    ...(analysis.checklist.length > 0
      ? analysis.checklist.map((c) => `- [${c.checked ? 'x' : ' '}] ${c.text}${c.quote ? ` ("${c.quote}")` : ''}`)
      : [`- [ ] To be confirmed once scope is clarified`]),
  ]

  return lines.join('\n')
}

export function formatChecklistText(analysis: BriefAnalysis): string {
  const lines = [
    `DELIVERABLES CHECKLIST — ${analysis.title.toUpperCase()}`,
    `(Strictly Confirmed Scope Only — Unresolved items remain To be confirmed)`,
    ``,
    ...(analysis.checklist.length > 0
      ? analysis.checklist.map((c) => `[${c.checked ? 'x' : ' '}] ${c.text}${c.quote ? `  — Source: "${c.quote}"` : ''}`)
      : [`[ ] No confirmed deliverables yet — clarify client questions first.`]),
  ]
  return lines.join('\n')
}

export function formatClientQuestions(analysis: BriefAnalysis, tone: MessageTone): string {
  const active = analysis.questions.filter((q) => q.included)
  const confirmedSummary = analysis.checklist
    .slice(0, 3)
    .map((c) => c.text)
    .join(', ')

  if (tone === 'whatsapp') {
    const qLines = active.map((q, idx) => `${idx + 1}. ${q.question}`).join('\n')
    return [
      `Hi! Thanks for sharing the project details${confirmedSummary ? ` (${confirmedSummary})` : ''}.`,
      `Before I lock the timeline & quote, could you quickly confirm ${active.length === 1 ? 'this 1 detail' : `these ${active.length} quick details`}?`,
      ``,
      qLines || '1. Could you share the exact deliverables and target launch date?',
      ``,
      `Once you reply, I'll finalize the exact scope and get started right away!`,
    ].join('\n')
  }

  const qLines = active
    .map((q, idx) => `${idx + 1}. [${q.priority} · ${q.axis}] ${q.question}`)
    .join('\n')

  return [
    `Subject: Quick clarifications before we kick off — ${analysis.title}`,
    ``,
    `Hi,`,
    ``,
    `Thank you for sending over your project request. Based on your message, I have noted the confirmed requirements${confirmedSummary ? ` (${confirmedSummary})` : ''}.`,
    ``,
    `To make sure we avoid assumptions and deliver exactly what you expect, could you please confirm the following before we finalize the brief and timeline?`,
    ``,
    qLines || '1. Could you confirm the core deliverables, page count, and target launch date?',
    ``,
    `As soon as these are confirmed, I will send back the locked project brief and deliverables checklist.`,
    ``,
    `Best regards,`,
  ].join('\n')
}
