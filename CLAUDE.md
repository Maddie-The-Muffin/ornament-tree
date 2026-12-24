# Ornament Tree

A public Christmas webpage: a tree showing 10 random visitor-drawn ornaments. Visitors draw their own ornament (128×128 canvas) and submit it; it swaps onto *their* tree locally (display only) and goes into a moderation queue. Target launch: **December 25, 2026**. Keep scope small.

## Working with the user

- **This is a learning project.** The user writes the core app logic (especially the drawing canvas in `OrnamentEditor.jsx`) and wants Claude to explain concepts, give hints, and review their code, not write it for them. Show small illustrative fragments rather than complete solutions unless asked.
- Claude handles plumbing and security-sensitive code (config, deployment, `api/submit.js`, the database schema) and explains what it did.
- The user is comfortable with React and new to Supabase and Vercel. Explain anything specific to those two.
- The user makes their own commits. Don't commit or push unless asked.

## Stack and commands

React 19 + Vite (plain JS, no TypeScript) · Supabase (Postgres) · Vercel (hosting + one serverless function + Web Analytics)

```powershell
npm run dev      # Vite dev server on :5173. Does NOT run /api, so submitting needs demo mode or `npx vercel dev`
npm run build
npm run lint     # oxlint
npx vercel dev   # full local stack including /api/submit (needs `vercel link` + env vars)
npx vite moderation   # local-only moderation tool on 127.0.0.1:5180 (uses the real database)
```

With no `VITE_SUPABASE_*` env vars, the app runs in **demo mode**: plain baubles, and submits are faked (`isDemoMode` in `src/lib/ornaments.js`).

## Architecture

- `src/App.jsx`: page state. Loads ornaments, opens the editor and the enlarged view, and swaps a submitted ornament onto the tree (prefers replacing a plain bauble). Also holds the snow on/off choice and renders Vercel's `<Analytics />`. There's no router: every "screen" is a modal toggled by state.
- `src/components/Tree.jsx`: SVG tree (viewBox `0 0 100 120`) and the `SLOTS` hanging positions, in viewBox units.
- `src/components/Ornament.jsx`: one bauble. The base color comes from CSS var `--ornament-color`; the drawing is an `<img>` on top, shown with `image-rendering: pixelated`.
- `src/components/Modal.jsx`: shared wrapper for every pop-up, built on the native `<dialog>` and `showModal()` (keeps focus inside, returns it on close). Handles Escape in both `onKeyDown` and `onCancel`, because browsers can ignore `preventDefault()` on repeated cancel events. Pass `closeOnBackdrop` to close on a background click, and an `aria-label` or `aria-labelledby`. Don't use `autoFocus` inside it; that breaks returning focus. In `App.jsx`, `CloseModal` must stay above `OrnamentEditor` for the same reason.
- `src/components/OrnamentModal.jsx`: enlarged view (Escape, ×, or a background click closes it).
- `src/components/OrnamentEditor.jsx`: drawing panel. Pen, pen sizes, eraser, pen color, undo, clear, ornament color, submit.
- `src/components/CloseModal.jsx`: "are you sure?" prompt when closing the editor, shown only if something has been drawn.
- `src/components/ThankYouModal.jsx`: shown after a successful submit.
- `src/components/PrivacyModal.jsx`: the privacy policy, opened from the footer (see "Privacy policy" below).
- `src/components/Footer.jsx`: snowy ground, portfolio link, and the Privacy Policy button.
- `src/components/OrnamentButton.jsx`: the ornament-shaped main buttons (design an ornament, see more ornaments).
- `src/components/Snow.jsx`: decorative CSS snowfall. On by default unless the device asks for reduced motion; the toggle's choice is saved in `localStorage` (`snow-enabled`).
- `public/404.html`: static "Page not found" page, separate from the React app (see "Known gotchas").
- `src/lib/ornaments.js`: `fetchRandomOrnaments()` (RPC `random_ornaments`, topped up to 10 with plain baubles) and `submitOrnament()` (POST `/api/submit`).
- `api/submit.js`: Vercel serverless function. Validates the color (hex) and the image (a PNG data URL of at most 100,000 chars, with the PNG header bytes and 128×128 size checked), rate limits to 5 submissions per 10 minutes per salted IP hash (counted in the DB, since in-memory counters don't survive serverless instances), then inserts with `approved = false`.
- `supabase/schema.sql`: `ornaments` table, RLS, and the `random_ornaments(n)` security-definer function.
- `moderation/`: local-only tool for reviewing pending ornaments (gitignored, never deployed). A small React page plus an API that runs inside its Vite dev server. Approve sets `approved = true`; reject permanently deletes the row.

### Data model

An ornament is `{ color: '#rrggbb', image: 'data:image/png;base64,...' }`. The drawing is a **transparent PNG**, and the ornament color is stored separately and rendered underneath. That's why the eraser uses `globalCompositeOperation = 'destination-out'` rather than painting in the ornament color.

## Security model (don't weaken it)

- RLS is on with **no policies**, so the public key can't read or write the table directly. The only public read path is `random_ornaments()`, which returns `id, color, image` for **approved** rows only, so `ip_hash` and unapproved drawings never reach the browser.
- Writes happen only through `api/submit.js`, using `SUPABASE_SERVICE_ROLE_KEY` (bypasses RLS). This key must never get a `VITE_` prefix or be imported into `src/`: Vite sends every `VITE_*` variable to the browser.
- Moderation is manual: the user approves or rejects in the `moderation/` tool, or ticks `approved` in the Supabase Table Editor. The tool uses the service role key, so keep it bound to `127.0.0.1` and the key in its Node code only. Pre-approval doesn't hurt the submitter's experience, because their ornament appears on their own tree immediately.
- Never store raw IPs. Only the salted hash (`IP_HASH_SALT`).

## Privacy policy

The text lives in `src/components/PrivacyModal.jsx` and must match what the site really does. Update it, and its `LAST_UPDATED` date, whenever a change affects:

- what's stored with an ornament (now: drawing, color, submission time, salted IP hash)
- how long ornaments are kept (now: approved ones indefinitely, rejected ones deleted)
- what's saved in the browser (now: only the snow setting)
- third-party services (now: Vercel hosting and Web Analytics, Supabase, Google Fonts)

## Environment variables

See `.env.example`. `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are for the browser (the publishable/anon key). `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (the secret/service_role key) and `IP_HASH_SALT` are server-only. In Vercel, set them for both Production and Preview; changing them needs a **redeploy** to take effect. Don't use the Vercel Supabase integration: its variable names lack the `VITE_` prefix.

## Deployment

- Vercel deploys from GitHub. `main` is production (public, at `*.vercel.app`). `development` is where work happens, and its preview deployments are private behind Vercel Authentication. Launching means merging into the production branch.
- Debug `/api/submit` failures in **Vercel → Logs**. The endpoint deliberately returns a generic "Something went wrong" and logs the real Supabase error server-side.

## Known gotchas

- Vercel serves `public/404.html` (copied to `dist/` by the build) for unknown URLs. `npm run dev` shows the homepage for them instead, so preview the page at `/404.html` and test the real behavior on a deployment. Its styles, tree and footer are copies: when the homepage's look changes, update them there too. Don't add a catch-all rewrite to `index.html`; it would stop unknown URLs from returning a 404.
- Newer Supabase projects don't grant table access to roles automatically. Without `grant all on public.ornaments to service_role;` (now in `schema.sql`), inserts fail with "permission denied for table ornaments".
- The canvas is 128×128 internally but displayed larger. Convert pointer positions with `getCanvasPoint()`.
- The canvas needs `touch-action: none` (in `App.css`), or finger drags scroll the page on phones.
- `canvasRef.current` is `null` during the first render. Call `getContext('2d')` inside event handlers, not in the component body.
- Must work well on phones: test drawing on a real device.
