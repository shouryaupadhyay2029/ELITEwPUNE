export type RequirementStatus = 'confirmed' | 'unclear' | 'missing'

export type RequirementCategory =
  | 'deliverable'
  | 'feature'
  | 'constraint'
  | 'timeline'
  | 'responsibility'
  | 'scope_decision'

export type MandatoryAxis =
  | 'scope_pages'
  | 'core_features'
  | 'content_owner'
  | 'deadline'
  | 'budget_constraints'
  | 'definition_of_done'

export interface QuoteSpan {
  text: string
  start: number
  end: number
  verified: boolean
}

export interface RequirementItem {
  id: string
  category: RequirementCategory
  title: string
  detail: string
  status: RequirementStatus
  quote: QuoteSpan | null
  reason?: string
  axis?: MandatoryAxis
  userResolved?: boolean
}

export interface VagueTermFlag {
  id: string
  term: string
  quote: QuoteSpan
  risk: string
  suggestedOptions: string[]
  resolved?: boolean
}

export interface BriefSection {
  id: string
  label: string
  axis?: MandatoryAxis
  value: string
  status: 'confirmed' | 'tbc'
  sourceQuotes: string[]
}

export interface ChecklistItem {
  id: string
  text: string
  category: RequirementCategory
  quote: string | null
  checked: boolean
  source: 'verified' | 'manual'
}

export interface ClientQuestion {
  id: string
  priority: 'P0' | 'P1'
  axis: string
  question: string
  whyItMatters: string
  included: boolean
}

export interface GuardrailTelemetry {
  engineMode: 'fastapi-gemini' | 'fastapi-deterministic' | 'local-deterministic'
  verifiedQuotes: number
  demotedClaims: number
  vagueTermsCaught: number
  missingAxesCount: number
  readinessScore: number
  latencyMs: number
}

export interface BriefAnalysis {
  id: string
  title: string
  createdAt: string
  originalText: string
  items: RequirementItem[]
  vagueTerms: VagueTermFlag[]
  briefSections: BriefSection[]
  checklist: ChecklistItem[]
  questions: ClientQuestion[]
  telemetry: GuardrailTelemetry
}

export interface SavedDraft {
  id: string
  title: string
  savedAt: string
  readinessScore: number
  analysis: BriefAnalysis
}

export type ActiveTab = 'audit' | 'brief' | 'checklist' | 'questions'
export type MessageTone = 'whatsapp' | 'email'
