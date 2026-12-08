from __future__ import annotations

from typing import Literal, Optional
from pydantic import BaseModel, Field

RequirementStatus = Literal["confirmed", "unclear", "missing"]
RequirementCategory = Literal[
    "deliverable",
    "feature",
    "constraint",
    "timeline",
    "responsibility",
    "scope_decision",
]
MandatoryAxis = Literal[
    "scope_pages",
    "core_features",
    "content_owner",
    "deadline",
    "budget_constraints",
    "definition_of_done",
]


class AnalyzeRequest(BaseModel):
    request_text: str = Field(
        ...,
        min_length=1,
        max_length=12000,
        description="Raw unstructured client request text (chat, email, or DM).",
    )


class QuoteSpan(BaseModel):
    text: str
    start: int
    end: int
    verified: bool = True


class RequirementItem(BaseModel):
    id: str
    category: RequirementCategory
    title: str
    detail: str
    status: RequirementStatus
    quote: Optional[QuoteSpan] = None
    reason: Optional[str] = None
    axis: Optional[MandatoryAxis] = None
    userResolved: Optional[bool] = None


class VagueTermFlag(BaseModel):
    id: str
    term: str
    quote: QuoteSpan
    risk: str
    suggestedOptions: list[str]
    resolved: Optional[bool] = None


class BriefSection(BaseModel):
    id: str
    label: str
    axis: Optional[MandatoryAxis] = None
    value: str
    status: Literal["confirmed", "tbc"]
    sourceQuotes: list[str]


class ChecklistItem(BaseModel):
    id: str
    text: str
    category: RequirementCategory
    quote: Optional[str] = None
    checked: bool = False
    source: Literal["verified", "manual"] = "verified"


class ClientQuestion(BaseModel):
    id: str
    priority: Literal["P0", "P1"]
    axis: str
    question: str
    whyItMatters: str
    included: bool = True


class GuardrailTelemetry(BaseModel):
    engineMode: Literal["fastapi-gemini", "fastapi-deterministic", "local-deterministic"]
    verifiedQuotes: int
    demotedClaims: int
    vagueTermsCaught: int
    missingAxesCount: int
    readinessScore: int
    latencyMs: int


class BriefAnalysis(BaseModel):
    id: str
    title: str
    createdAt: str
    originalText: str
    items: list[RequirementItem]
    vagueTerms: list[VagueTermFlag]
    briefSections: list[BriefSection]
    checklist: list[ChecklistItem]
    questions: list[ClientQuestion]
    telemetry: GuardrailTelemetry


# --- Layer 1 Structured LLM Extraction Schema (Strict JSON output from Gemini 2.5 Flash) ---


class LLMCandidateClaim(BaseModel):
    category: RequirementCategory
    title: str
    detail: str
    status: Literal["confirmed", "unclear"]
    verbatim_quote: str = Field(
        ...,
        description="Exact verbatim substring copied character-for-character from the input text.",
    )
    axis: Optional[MandatoryAxis] = None
    reason: Optional[str] = None


class LLMVagueFlag(BaseModel):
    term: str
    risk: str
    suggested_options: list[str]
    clarification_question: str
    priority: Literal["P0", "P1"] = "P1"
    axis_label: str = "Scope & Clarity"


class LLMExtractionPayload(BaseModel):
    project_title: str
    claims: list[LLMCandidateClaim] = Field(default_factory=list)
    vague_terms: list[LLMVagueFlag] = Field(default_factory=list)
    explicit_page_count_stated: bool = False
    explicit_definition_of_done_stated: bool = False
