# Rehab Kit Factory: API for the frontend

Base URL locally: `http://localhost:3240`. Everything is JSON unless noted.
Run it with `npm run dev -- -p 3240`. No keys are needed to develop: it falls back to the built-in exercise library and placeholder art.

## Status flow
`queued → planning → illustrating → designing → checking → awaiting_approval → published`
Side state: `needs_fix` (the safety checker failed it, or a step crashed).
**Poll `GET /api/kits/:id` every 1–2 s while status isn't `awaiting_approval`, `published` or `needs_fix`.**

## Endpoints

| Method | Path | Body | Returns |
|---|---|---|---|
| GET | `/api/health` | – | `{ board: "local"\|"team", planner: "droid"\|"gateway"\|"library", gateway, factory, textModel, imageModel }`: show these as "powered by" badges |
| GET | `/api/presets` | – | 8 use cases: `[{ id, title, emoji, who, therapy, messy, prescription }]` |
| POST | `/api/parse` | `{ text }` | `{ prescription, parser: "ai"\|"rules" }`: show it for the therapist to confirm or edit |
| POST | `/api/kits` | `{ prescription }` or `{ preset: "stroke" }` | `201 { id }`: the factory starts in the background |
| GET | `/api/kits` | – | `[{ id, patient, condition, language, therapist, exercises, status, updatedAt }]` newest first |
| GET | `/api/kits/:id` | – | the full kit (below) |
| POST | `/api/kits/:id/approve` | `{ by }` | `{ ok, status: "published" }`. 409 if it's not awaiting approval |
| POST | `/api/kits/:id/edit` | `{ exercise: 0, field: "reps"\|"sets"\|"holdSeconds"\|"minutes"\|"frequency", value }` | `{ ok }`: re-runs design + check only, **the art stays** |
| POST | `/api/kits/:id/simulate-mistake` | – | `{ ok }`: DEMO. Injects a wrong number; watch the checker fail, the planner fix it, and the check pass |
| POST | `/api/kits/:id/checkin` | `{ exerciseId, date? }` | `{ ok }`: the patient ticked an exercise (date = YYYY-MM-DD, default today) |
| POST | `/api/kits/:id/run` | – | `{ ran: [...] }`: runs ready steps and waits (use if a kit looks stuck) |
| GET | `/api/kits/:id/ics` | – | calendar file download (reminders) |
| GET | `/api/art/:attachmentId` | – | the picture (PNG from the AI, or an SVG placeholder) |
| POST | `/api/factory/run` | – | runs every kit with work ready |
| GET | `/api/cron/weekly` | – | Vercel Cron, Mondays: posts a progression proposal for each published kit |

## `GET /api/kits/:id`
```jsonc
{
  "id": "127",
  "status": "awaiting_approval",
  "languageName": "Español",
  "prescription": { "patient": { "firstName", "age", "condition", "language" }, "therapist": { "name", "clinic" }, "exercises": [...], "weeks": 4 },
  "greeting": "Hi Maria! Here is your home exercise plan from Dr. Lee, OT.",
  "greetingLocal": "¡Hola Maria! ...",           // null for English
  "exercises": [{
    "id": "hand-squeeze-1", "name": "Hand squeeze", "plainName": "Hand squeeze",
    "sets": 3, "reps": 10, "holdSeconds": null, "minutes": null, "words": null,
    "frequency": "daily", "side": "right",
    "dose": "3 × 10 reps · daily · right side",   // show this big
    "steps": ["Hold a soft ball in your hand.", "..."], "safety": "Stop if you feel sharp pain.",
    "local": { "plainName": "Apretar la mano", "steps": [...], "safety": "..." },   // patient's language, or null
    "artUrl": "/api/art/abc", "artKind": "image" | "placeholder",
    "doneDates": ["2026-12-13"]
  }],
  "design": { "pages": ["print","phone","checklist","calendar"], "schedule": [{ "day": "Mon", "exerciseIds": [...] }], "version": 2 },
  "check": { "pass": true, "checkedAt": "...", "rows": [{ "id", "exercise", "name", "pass", "detail" }] },
  "approval": { "by": "Dr. Lee", "at": "..." } | null,
  "kitUrl": "/kit/127",          // build this page: the patient's phone kit
  "icsUrl": "/api/kits/127/ics",
  "timeline": [{ "at", "who": "planner"|"illustrator"|"designer"|"safety-checker"|"therapist", "kind", "text" }],
  "tasks":    [{ "id", "step": "plan"|"illustrate"|"design"|"check"|"approve", "round", "state": "waiting"|"ready"|"claimed"|"blocked"|"completed"|"failed"|"canceled", "text", "result", "reason" }]
}
```

## Pages to build
1. **Intake**: the 8 preset tiles, plus a "paste a note" box (`/api/parse` → editable form → `POST /api/kits`).
2. **Factory view**: the 5 agents as characters; `tasks` move left to right; `timeline` as a live feed.
3. **Review**: side by side, prescription vs. kit, with the `check.rows` table (✅/❌), the Approve button, "Change a number" (edit) and "Simulate a mistake" (demo).
4. **Patient kit** `/kit/[id]`: greeting, an exercise card per exercise (art, dose, steps, a language toggle, read-aloud via the browser's `speechSynthesis`), a tick box (checkin), the calendar button, and a QR code of the page URL.
5. **Dashboard**: `GET /api/kits` list with status chips.

## What each sponsor does (for the submission)
- **Vercel Board**: every step is a Board task (`rehab/work`), linked with `needs`; each agent claims it as its own profile, posts its work in the kit's thread (`rehab/kits`), and completes it. The approval task is blocked `awaiting_approval` until the therapist approves. Pictures are stored as Board attachments.
- **Factory**: the Droid SDK writes the plan (structured JSON output) when `FACTORY_API_KEY` is set. A separate, code-only safety checker validates it, and on failure sends the reasons back to the Droid (up to 2 fixes).
- **Vercel AI Gateway**: illustrations, the parser, and the planner fallback. **Vercel Cron**: the weekly progression. **Vercel Functions** with `after()` for the background runs.
