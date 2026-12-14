# Rehab Kit Factory

**Prescriptions in. Home rehab kits out.**

A therapist writes one quick note. Five agents on **Vercel Board** turn it into a picture-by-picture home exercise kit in the patient's own language. A **Factory Droid** writes the plan, a code checker verifies every number against the prescription, and a human therapist approves it before the patient sees anything.

Built for **Sleigh the Backlog** (Vercel × Factory × Orion), Dec 13, 2026.

![Hero](docs/screenshots/hero.png)

| | |
|---|---|
| **Live demo** | https://rehab-kit-factory.vercel.app |
| **Pitch deck** | [rehab-kit-factory.vercel.app/deck](https://rehab-kit-factory.vercel.app/deck) (← → to move, F for fullscreen) |
| **Video** | _add YouTube link_ |
| **Challenges** | Best use of Vercel Board · Best use of Factory Primitives |

---

## Who it helps

Up to 70% of patients don't do their prescribed home exercises (overview of systematic reviews, 2024), and the WHO estimates 2.4 billion people live with a condition that could benefit from rehab. Most patients go home with a generic sheet, often only in English.

| Before | After |
|---|---|
| The therapist builds each handout by hand | One shorthand note: `Maria 64 stroke R hand, squeezes 3x10 daily, Spanish` |
| Generic pictures, one language | Pictures and steps in the patient's language (en, es, zh, vi, hi, tl) |
| No reminders, no check-ins | Phone page with read-aloud, "done today", calendar reminders, QR |
| A dose typo can go home unnoticed | Every number is checked by code before the therapist approves |

Eight use cases across PT, OT and speech therapy: stroke (hand and arm), knee replacement, sprained ankle, back and neck pain, fall prevention, Parkinson's, cerebral palsy (games for parents), speech after stroke.

## How it works

![Factory canvas](docs/screenshots/factory.png)

```
Prescription ─► Planner ─► Illustrator ─► Designer ─► Safety Checker ─► Therapist ─► Patient kit
                (Factory     (AI Gateway    (print, phone,  (code, not AI)    (blocked task,
                 Droid)       images)        calendar)          │               human unblocks)
                   ▲                                            │
                   └──────── rejected: exact reasons sent back ─┘  (up to 2 retries)
```

Every step is a **Vercel Board task** linked with `needs`. Each agent claims its task as its own Board profile (`planner`, `illustrator`, `designer`, `safety-checker`), posts its work as a reply in the kit's thread, and completes the task, which makes the next one ready. Approval is a task the Board holds as `blocked` (`awaiting_approval`) until the therapist unblocks it.

On the page, the factory is a live canvas: drag the agents around, watch packets flow along the wires, and click any agent to inspect its real output and Board tasks.

### What Factory did
- A **Factory Droid** (Droid SDK, JSON-schema output) writes each plan: plain-language steps, safety notes and translations.
- When the checker rejects a plan, the Droid gets the exact failed rows and fixes it, up to 2 tries.
- **The Droid runs inside Vercel Functions.** The SDK installs `droid` into `/tmp` on first use and works in a `/tmp` folder, because the rest of a function's disk is read-only (`src/lib/llm.ts`).
- **Fallback chain:** Factory Droid → AI Gateway (Claude Sonnet 4.5) → built-in exercise library. A planner outage slows the factory down; it never stops it, and every plan still goes through the same checker.
- **Validation:** a separate code checker (`src/lib/checker.ts`) compares every plan to the prescription. The model never grades itself.

### What Vercel did
- **Vercel Board:** tasks with `needs`, claims as agent profiles, replies in a per-kit thread, pictures as attachments, a blocked approval task, owner inspection.
- **AI Gateway:** illustrations (`bfl/flux-2-klein-9b`), parsing messy therapist notes (`anthropic/claude-sonnet-4.5`), and the planner fallback. On Vercel it authenticates with OIDC, so no key is stored.
- **Functions + `after()`:** the factory runs in the background after each request. **Cron:** a weekly progression proposal the therapist approves.

## Safety: how we verified

![Review](docs/screenshots/review.png)

The safety checker is plain TypeScript. For every exercise it checks:

1. The prescribed exercise is in the kit.
2. Sets, reps, hold, minutes, frequency and side match exactly.
3. The steps contain no numbers that weren't prescribed (also checked in the translation).
4. A translation exists when the patient's language isn't English.
5. Nothing was added that wasn't prescribed.

**Try it:** press **Simulate a mistake**. A wrong dose (reps +5) and an extra "Do it 20 times." are injected. The checker fails the kit, sends the reasons to the planner, the planner fixes it, and only the fixed version reaches approval. The Board trace shows both rounds.

**Change one number:** press `+` on any dose. Only planning numbers, design and the check run again; the pictures are kept.

## Try it (judges)

1. Open the live demo, signed out.
2. On the **New kit** screen, click **Stroke: hand & arm** under *Or start from a patient* (or press **Use an example** → **Read note** → **Start the factory**) (sample input: Maria, 64, Spanish, `hand squeezes 3×10 daily`).
3. **Expected:** in about 20 seconds every node on the canvas turns green up to **Therapist**, the status reads *Waiting for therapist*, the safety check shows all rows passing, and the Board trace lists 5 tasks.
4. Press **Simulate a mistake** → a red retry loop appears on the canvas, the "Mistake caught, then fixed" card lists the failed rows, then the check passes again.
5. Press **Approve & publish** → open the **Patient view** tab: the phone preview switches to the live kit in Spanish, with read-aloud. Every kit stays in the sidebar; the other tabs show the edits, safety check, Board trace and activity.

Any kit can be opened directly with `/?kit=<id>`.

### Tested on the live site (Dec 13, 2026)

All 8 presets were run end to end on https://rehab-kit-factory.vercel.app with the Factory Droid planner, AI pictures and the team's Vercel Board:

| Preset | Language | Plan by | Pictures | Safety check |
|---|---|---|---|---|
| Stroke: hand & arm | Spanish | Factory Droid | 3 AI | 10/10 first try |
| Knee replacement | English | Factory Droid | 3 AI | 7/7 first try |
| Sprained ankle | English | Factory Droid | 3 AI | 7/7 first try |
| Back & neck pain | Vietnamese | Factory Droid | 3 AI | 10/10 first try |
| Fall prevention | Tagalog | Factory Droid | 3 AI | 10/10 first try |
| Parkinson's | Chinese | Factory Droid | 2 AI | 7/7 first try |
| Kids: cerebral palsy | English | Factory Droid | 2 AI | 5/5 first try |
| Speech after stroke | Hindi | Factory Droid | 1 AI | 4/4 first try |

Also checked live: a pasted note is parsed into an editable prescription; **Simulate a mistake** fails the check, the Droid fixes the plan, and the re-check passes; `+` on a dose keeps the picture and re-checks; approve publishes; the patient page and calendar file load signed out on a phone-sized screen.

![Patient page](docs/screenshots/patient.png) ![Deck](docs/screenshots/deck.png)

## Run it locally

```bash
npm install
npm run dev        # http://localhost:3000
```

No keys are needed: without them the app uses a local SQLite board in `.board/`, the built-in exercise library, and placeholder pictures. To turn on the real agents, copy `.env.example` to `.env.local` and add:

| Variable | Turns on |
|---|---|
| `FACTORY_API_KEY` | The Factory Droid planner |
| `AI_GATEWAY_API_KEY` | AI pictures, note parsing (on Vercel, OIDC is used instead) |

The status chips in the top right show which board and planner are live.

End-to-end test (offline): `npx tsx scripts/test-factory.mts`

## Code map

| Path | What it does |
|---|---|
| `src/lib/factory.ts` | Creates the Board tasks, runs ready tasks, retry loop, approve, edit, simulate mistake |
| `src/lib/agents.ts` | Planner, illustrator, designer agents |
| `src/lib/checker.ts` | The code-only safety checker |
| `src/lib/board.ts` | Vercel Board client (team board on Vercel, local board otherwise) |
| `src/lib/store.ts` | Rebuilds a kit's state from its Board thread |
| `src/components/FlowCanvas.tsx` | The draggable agent canvas and inspector |
| `src/components/GlassHero.tsx` | The three.js glass hero |
| `src/app/deck/page.tsx` | The pitch deck |
| `API.md` | Every API route |

## Stack

Next.js 16 · React 19 · TypeScript · Zod · Vercel Board · Factory Droid SDK · Vercel AI SDK + AI Gateway · three.js

## A person still decides

This is a tool for licensed therapists, not a replacement for them. Nothing reaches a patient until a therapist approves it, and the kit only contains what the therapist prescribed.

## Team

Arushi Nirmal ([@arushiSH5-cyber](https://github.com/arushiSH5-cyber))
