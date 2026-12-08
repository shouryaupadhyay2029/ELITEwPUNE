# BriefReady — DESIGN.md

## 1. Concept & Physical Metaphor
**World:** Swiss Architectural Proofreading Desk × Braun/Teenage Engineering Precision Evidence Bench.
**Core Identity:** BriefReady is not a playful chatbot—it is a **Pre-Kickoff Scope Firewall** where freelancers and small studios dissect messy client messages with surgical clarity. Every claim must earn its place through a verbatim quote from the original request, or be transparently stamped **`To be confirmed`**.

**Signature Centerpiece ("Interactive Product-as-Hero"):**
Zero marketing fluff, zero login walls, zero dead empty boxes. The moment a judge opens the page, the split-pane evidence bench is **already alive** with a real client request dissected side-by-side:
- **Left Pane:** Locked verbatim source request with clickable emerald (`Confirmed`) & ochre (`Unclear`) span highlights + Vague-Term Ambiguity Radar.
- **Right Pane:** Machined `layoutId` spring-tabbed workspace (Evidence Audit · Editable Draft Brief · Confirmed-Only Checklist · Client Questions & Copy Kit) + live `@number-flow/react` Scope Readiness odometer & 4-Layer Guardrail Telemetry Strip.
- **Bi-Directional Trace:** Clicking or hovering any requirement or vague-term flag immediately highlights and scrolls to its exact character span `[start..end]` in the original message.

---

## 2. Polarity & Color Architecture
**Polarity:** Luminous Warm Drafting Paper (Light) paired with Machined Obsidian Instrument Telemetry Bars (High-Contrast Dark Accents).

| Token | Hex | Role |
| :--- | :--- | :--- |
| `--bg-paper` | `#F4F1EA` | Primary warm drafting vellum canvas |
| `--bg-sheet` | `#FCFBF8` | Elevated editorial sheet & workspace cards |
| `--bg-recessed` | `#EAE6DC` | Recessed input wells, tab tracks, sample docks |
| `--bg-obsidian` | `#121419` | Machined guardrail telemetry bar & primary mechanical CTA |
| `--ink` | `#121419` | Primary deep architectural ink |
| `--ink-2` | `#3F4550` | Secondary body prose |
| `--ink-3` | `#6E7480` | Mono metadata, offsets, secondary captions |
| `--border` | `rgba(18, 20, 25, 0.10)` | Whisper-thin structural hairlines |
| `--border-strong` | `rgba(18, 20, 25, 0.18)` | Active cards & input frames |
| `--confirmed` | `#0B6E4F` | Verified verbatim facts (`#E6F4EE` tint / `#9FD7C0` edge) |
| `--unclear` | `#B45309` | Vague subjective terms (`#FDF3DF` tint / `#EFC578` edge) |
| `--missing` | `#BE123C` | Unsettled decisions / `To be confirmed` (`#FCEBEF` tint / `#F0A5B6` edge) |
| `--cobalt` | `#1D4ED8` | Active trace focus & selection ring (`#EBF2FE` tint) |

---

## 3. Typography Architecture
Zero default `Inter` display. Loaded via Google Fonts:
- **Editorial Accent Serif:** `Instrument Serif` (italic/regular editorial accent in hero headline & brief title)
- **Display & UI Grotesk:** `Bricolage Grotesque` (`tracking-[-0.03em]`, `leading-[1.02]`)
- **Interface Body:** `Plus Jakarta Sans` (`leading-[1.58]`, clean reading density)
- **Telemetry / Citations / Offsets:** `JetBrains Mono` (`tabular-nums`, `[start..end]` span chips, `11px` uppercase `tracking-[0.12em]` labels)

---

## 4. Tactile Materiality & Motion Rules
- **4-Layer Physical Craft:**
  1. Subtle drafting-paper grain (`3.5%` SVG noise overlay across canvas).
  2. Top directional specular bevels on elevated buttons & sheets (`inset 0 1px 0 rgba(255,255,255,0.7)`).
  3. Recessed wells (`inset 0 1px 3px rgba(18,20,25,0.09)`) for paste textarea, tab tracks, and quote blocks.
  4. Physical mechanical press feedback (`active:translate-y-[1px] active:scale-[0.985]`).
- **Motion Physics (`motion/react`):**
  - Critically-damped springs (`stiffness: 420, damping: 34, mass: 0.8`) for `layoutId` segmented tab pills and status filter transitions.
  - Smooth odometer digits via `@number-flow/react` for Scope Readiness %, verified quotes, vague flags, and checklist completion.
  - Strictly GPU-composited (`transform`, `opacity`) and `prefers-reduced-motion` compliant.

---

## 5. Copywriting & Anti-Slop Mandate
- Zero banned AI buzzwords (*Unleash, Elevate, Seamless, Cutting-edge, Supercharge, Next-generation*).
- Zero fake testimonials or invented metrics.
- Concrete, direct action copy: *"Audit Request"*, *"Copy for WhatsApp"*, *"Mark Confirmed"*, *"Reset to Verified"*.
