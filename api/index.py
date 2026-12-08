from __future__ import annotations

import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from api.guardrail import run_guardrail_pipeline
from api.models import AnalyzeRequest, BriefAnalysis

# Load local .env if present (never overrides existing Vercel/system env vars)
_ROOT_ENV = Path(__file__).resolve().parent.parent / ".env"
if _ROOT_ENV.exists():
    load_dotenv(_ROOT_ENV, override=False)

app = FastAPI(
    title="BriefReady Scope Proofreader API",
    description="4-Layer Anti-Assumption Guardrail separating Confirmed facts, Unclear wording, and Missing decisions.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health() -> dict[str, object]:
    gemini_configured = bool(os.getenv("GEMINI_API_KEY", "").strip())
    return {
        "status": "ok",
        "service": "briefready-api",
        "guardrailLayers": 4,
        "geminiConfigured": gemini_configured,
        "model": os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite") if gemini_configured else "deterministic-fallback",
    }


@app.post("/api/analyze", response_model=BriefAnalysis)
def analyze_brief(payload: AnalyzeRequest) -> BriefAnalysis:
    cleaned = payload.request_text.strip()
    if not cleaned:
        raise HTTPException(status_code=422, detail="request_text cannot be empty or whitespace only.")
    return run_guardrail_pipeline(cleaned)
