from __future__ import annotations

import logging
import os
import sys
import time
from collections import defaultdict, deque
from pathlib import Path

# Ensure repository root is importable on both Vercel Python Serverless and local uvicorn
_ROOT_DIR = Path(__file__).resolve().parent.parent
if str(_ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(_ROOT_DIR))

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from backend.guardrail import run_guardrail_pipeline
from backend.models import AnalyzeRequest, BriefAnalysis

# Load local .env if present (never overrides existing Vercel/system env vars)
_ROOT_ENV = _ROOT_DIR / ".env"
if _ROOT_ENV.exists():
    load_dotenv(_ROOT_ENV, override=False)

logger = logging.getLogger("briefready.api")

_IS_PRODUCTION = os.getenv("VERCEL", "") == "1" or os.getenv("ENV", "").lower() == "production"

# Strict CORS allowlist (never wildcard '*' on a Gemini-backed endpoint)
_DEFAULT_ORIGINS = [
    "https://elit-ew-pune.vercel.app",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]
_EXTRA_ORIGINS = [
    o.strip()
    for o in os.getenv("ALLOWED_ORIGINS", "").split(",")
    if o.strip()
]
ALLOWED_ORIGINS = list(dict.fromkeys(_DEFAULT_ORIGINS + _EXTRA_ORIGINS))
ALLOWED_ORIGIN_REGEX = r"^https://elit-ew-pune(-[a-z0-9-]+)?\.vercel\.app$"

# Sliding-window per-IP rate limiter for POST /api/analyze (protects Gemini quota)
RATE_LIMIT_MAX_REQUESTS = int(os.getenv("RATE_LIMIT_MAX_REQUESTS", "15"))
RATE_LIMIT_WINDOW_SECONDS = int(os.getenv("RATE_LIMIT_WINDOW_SECONDS", "60"))
MAX_BODY_BYTES = 32 * 1024  # 32 KB ceiling (well above 12k-char brief limit)

_ip_buckets: dict[str, deque[float]] = defaultdict(deque)


def reset_rate_limiter() -> None:
    """Reset in-memory rate-limit buckets (used by automated tests)."""
    _ip_buckets.clear()


def _client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for", "")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


app = FastAPI(
    title="BriefReady Scope Proofreader API",
    description="4-Layer Anti-Assumption Guardrail separating Confirmed facts, Unclear wording, and Missing decisions.",
    version="1.0.0",
    # Disable interactive OpenAPI docs in production to reduce surface exposure
    docs_url=None if _IS_PRODUCTION else "/docs",
    redoc_url=None if _IS_PRODUCTION else "/redoc",
    openapi_url=None if _IS_PRODUCTION else "/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_origin_regex=ALLOWED_ORIGIN_REGEX,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)


@app.middleware("http")
async def security_and_rate_limit_middleware(request: Request, call_next):
    # 1. Enforce raw payload ceiling before JSON parsing
    content_length = request.headers.get("content-length")
    if content_length and content_length.isdigit() and int(content_length) > MAX_BODY_BYTES:
        return JSONResponse(
            status_code=413,
            content={"detail": "Request payload too large (max 32 KB)."},
            headers={"Cache-Control": "no-store", "X-Content-Type-Options": "nosniff"},
        )

    # 2. Enforce per-IP sliding-window rate limit on /api/analyze
    rate_remaining: int | None = None
    if request.method == "POST" and request.url.path == "/api/analyze":
        now = time.monotonic()
        ip = _client_ip(request)
        bucket = _ip_buckets[ip]
        cutoff = now - RATE_LIMIT_WINDOW_SECONDS
        while bucket and bucket[0] < cutoff:
            bucket.popleft()

        if len(bucket) >= RATE_LIMIT_MAX_REQUESTS:
            retry_after = max(1, int(RATE_LIMIT_WINDOW_SECONDS - (now - bucket[0])))
            return JSONResponse(
                status_code=429,
                content={"detail": "Rate limit exceeded. Please wait a moment before submitting another brief."},
                headers={
                    "Retry-After": str(retry_after),
                    "X-RateLimit-Limit": str(RATE_LIMIT_MAX_REQUESTS),
                    "X-RateLimit-Remaining": "0",
                    "Cache-Control": "no-store",
                    "X-Content-Type-Options": "nosniff",
                },
            )
        bucket.append(now)
        rate_remaining = max(0, RATE_LIMIT_MAX_REQUESTS - len(bucket))

    try:
        response = await call_next(request)
    except Exception:
        logger.exception("Unhandled server error on %s", request.url.path)
        return JSONResponse(
            status_code=500,
            content={"detail": "Internal server error while processing brief."},
            headers={"Cache-Control": "no-store", "X-Content-Type-Options": "nosniff"},
        )

    # 3. Never cache client project briefs on shared proxies/CDNs + harden API response headers
    response.headers["Cache-Control"] = "no-store, max-age=0"
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    if rate_remaining is not None:
        response.headers["X-RateLimit-Limit"] = str(RATE_LIMIT_MAX_REQUESTS)
        response.headers["X-RateLimit-Remaining"] = str(rate_remaining)
    return response


@app.get("/api/health")
def health() -> dict[str, object]:
    gemini_configured = bool(os.getenv("GEMINI_API_KEY", "").strip())
    return {
        "status": "ok",
        "service": "briefready-api",
        "guardrailLayers": 4,
        "engineReady": True,
        "llmEnabled": gemini_configured,
    }


@app.post("/api/analyze", response_model=BriefAnalysis)
def analyze_brief(payload: AnalyzeRequest) -> BriefAnalysis:
    cleaned = payload.request_text.strip()
    if not cleaned:
        raise HTTPException(status_code=422, detail="request_text cannot be empty or whitespace only.")
    return run_guardrail_pipeline(cleaned)
