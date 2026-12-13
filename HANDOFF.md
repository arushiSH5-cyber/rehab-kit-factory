# Handoff: Rehab Kit Factory

Status as of **Dec 13, 2026, ~1:05 PM PT**. Submissions close **5:45 PM PT** (build time ends 5 PM).

## What works now (tested in the browser, offline mode)

- **Main page `/`:** a 3D glass hero you can drag to spin, 8 patient presets plus a paste-a-note box, the factory as a draggable node canvas (click a node to inspect it, approve from the inspector), proof stats, review cards with `+`/`−` dose editing, the safety check, a "who did what" timeline, the Board trace table, and the "Try it live" and "Factory did / Vercel did" sections.
- **Deck `/deck`:** 9 slides with the 3D glass moving between slides. Use ← → or click to move, F for fullscreen.
- **Patient page `/kit/[id]`:** mobile layout, language toggle, read-aloud, "done today", calendar file, print.
- **Flows checked:** create kit → all checks pass → awaiting approval; simulate a mistake → check fails → planner fixes → passes; edit a dose keeps the pictures; approve → published; QR → patient page.
- `npm run build` passes. The repo is public at github.com/arushiSH5-cyber/rehab-kit-factory.

## Not done yet, in order

1. **Keys** in `.env.local` (never commit it):
   - `AI_GATEWAY_API_KEY`: redeem `FACTORY-BUILD` at credits.vercel.sh, then AI Gateway → API Keys.
   - `FACTORY_API_KEY`: Factory credits Google form (link on the guide page) → app.factory.ai → Settings → API Keys. Needs SDK access; ask a Factory mentor if it's missing.
2. **Check the model IDs** in `src/lib/llm.ts` (`TEXT_MODEL`, `IMAGE_MODEL`) against the AI Gateway model list. They have not been checked.
3. **Run all 8 presets with the real Droid**, especially Hindi, Chinese, Vietnamese and Tagalog: the offline library only translates to Spanish, so those fail the translation check offline (expected).
4. **Deploy:** `npx vercel login`, then `npx vercel --prod`. On Vercel the app uses the team's real Board (OIDC), not the local one. Add `FACTORY_API_KEY` in the Vercel project settings.
5. **Test signed out** on the live URL, on a phone too. Have another team try it (~4:30).
6. **Put the live URL and video link in README.md.**
7. **Record the video** (≤ 3 min, YouTube Public or Unlisted). Suggested order:
   - 0:00 The problem and who it helps (deck slides 1–3)
   - 0:30 Pick the stroke preset, watch the canvas light up
   - 1:00 **Board challenge:** open the Board trace and click nodes in the inspector (intake → claim → handoff → checked result → blocked approval)
   - 1:40 **Factory challenge:** simulate a mistake; show the Droid's fixed plan and the code checker validating it
   - 2:20 Approve, scan the QR, show the patient's phone page in Spanish with read-aloud
   - 2:45 "A person still decides"
8. **Submit on community.vercel.com** by 5:45: roster, what it does and who it helps, what Factory and Vercel each did, the live URL, a sample input with steps and expected result (copy "Try it (judges)" from the README), the video link, challenge names with timestamps.

## Gotchas

- `tasks.list` needs `state: "all"`, or finished tasks disappear from the trace.
- `@factory/droid-sdk` and `@vercel/board` must stay in `serverExternalPackages` (next.config.ts), or Turbopack fails.
- The local board lives in `.board/` (gitignored). Delete it for a clean slate.
- `design/inspo/` holds other people's Pinterest images: gitignored, never commit it.
- Node positions on the canvas are saved in localStorage; the **Reset layout** button restores them.
- Commits go out as `arushiSH5-cyber` with no AI co-author lines. Push only when Arushi says so.

## Where things are

See the code map in README.md. API routes are documented in API.md. Dev server: `npm run dev -- -p 3240`.
