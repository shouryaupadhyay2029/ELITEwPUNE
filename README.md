# BriefReady — Pre-Kickoff Project Brief Proofreader

> **Team `To Be Confirmed`** · Built solo by **Shourya Upadhyay** (USAR, GGSIPU) for **Code Elite Pune Hackathon — Round 2**  
> *"One solo dev. Zero silent assumptions."*

**BriefReady** is a zero-login, zero-integration web application where freelancers and small teams paste one raw, unstructured client request (WhatsApp DM, Slack chat, or email) and immediately receive an editable draft brief that strictly separates **Confirmed** facts (with exact verbatim quotes), **Unclear** wording, and **Missing** decisions (`To be confirmed`) — without ever presenting assumptions as facts.

---

## 4-Layer Anti-Assumption Guardrail Architecture

```text
Raw Client Request (POST /api/analyze)
        │
        ▼
┌──────────────────────────────────────────────────────────┐
│ Layer 1 — Structured Extraction                          │
│ Gemini 3.5 Flash-Lite (temp=0.1, Pydantic JSON schema)   │
│ with automatic deterministic Python fallback             │
└──────────────────────────┬───────────────────────────────┘
                           ▼
┌──────────────────────────────────────────────────────────┐
│ Layer 2 — Deterministic Quote-Span Verifier              │
│ Computes exact [start..end] offsets in raw text.         │
│ Any confirmed claim lacking a verbatim span OR appearing │
│ in tentative/deferred clauses ("later", "maybe") is      │
│ auto-demoted to Unclear (demotedClaims++).               │
└──────────────────────────┬───────────────────────────────┘
                           ▼
┌──────────────────────────────────────────────────────────┐
│ Layer 3 — Ambiguity Radar & 6-Axis Mandatory Auditor     │
│ Flags subjective buzzwords ("modern", "ASAP", "simple",  │
│ "affordable", Hinglish traps) & audits 6 mandatory axes: │
│ Pages/Scope · Core Features · Content Owner ·            │
│ Exact Deadline · Budget/Constraints · Definition of Done │
└──────────────────────────┬───────────────────────────────┘
                           ▼
┌──────────────────────────────────────────────────────────┐
│ Layer 4 — Confirmed-Only Brief & Checklist Compiler      │
│ Pure deterministic Python compiles the editable brief    │
│ (stamping "To be confirmed" on unresolved slots), a      │
│ strictly confirmed-only deliverables checklist, and      │
│ top 6 prioritized P0/P1 client clarification questions.  │
└──────────────────────────────────────────────────────────┘
```

---

## Key Features

- **Zero Login, Zero Integrations:** Paste any messy request immediately — drafts auto-save locally in `localStorage`.
- **Bi-Directional Verbatim Highlighting:** Click any Confirmed or Unclear card on the right to spotlight its exact `[start..end]` source span inside the locked original client request on the left.
- **Vague-Term Ambiguity Radar:** Catches subjective buzzwords, relative dates (`by Friday`), and open-ended scope tails (`etc later`) with concrete resolution options.
- **Inline Resolution & Editing:** Resolve unclear/missing items inline (auto-syncing to Brief + Checklist + Readiness Score), edit brief sections, manage confirmed-only checklist items, and reset back to verified output anytime.
- **1-Click Copy Exports:** Copy Markdown Brief, Confirmed-Only Checklist, or WhatsApp / Email Client Questions in one click.

---

## Tech Stack

- **Frontend:** React 19, TypeScript 5.8, Vite 6, Tailwind CSS v4, GSAP ScrollTrigger + Lenis, Motion (`motion/react`), `@number-flow/react`
- **Backend:** Python 3.13, FastAPI, Pydantic v2, Google GenAI SDK (`gemini-3.5-flash-lite` structured JSON output)
- **Testing:** Pytest + FastAPI `TestClient` (13 adversarial guardrail & API contract tests)
- **Deployment:** Unified single-project Vercel deployment (Vite static frontend + Python FastAPI Serverless Function on Fluid Compute via `vercel.json`)

---

## Local Development

### 1. Frontend (Vite on `http://localhost:5173`)
```bash
npm install
npm run dev
```

### 2. Backend (FastAPI on `http://127.0.0.1:8000`)
```bash
python -m venv .venv
# Windows:
.\.venv\Scripts\pip.exe install -r requirements.txt pytest httpx
# Optional: copy .env.example to .env and add GEMINI_API_KEY
.\.venv\Scripts\uvicorn.exe api.index:app --host 127.0.0.1 --port 8000 --reload
```

### 3. Run Adversarial Guardrail Tests
```bash
.\.venv\Scripts\python.exe -m pytest -v
```
