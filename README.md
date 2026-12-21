# Ornament Tree 🎄

A Christmas tree decorated with ornaments drawn by visitors. Draw one, submit it, and it joins the tree.

**Stack:** React (Vite) · Supabase (Postgres) · Vercel (hosting + one serverless function)

## How it fits together

```
Browser (React)
  ├─ reads   → Supabase RPC random_ornaments(10)   (public anon key, approved only)
  └─ submits → /api/submit (Vercel function)
                 ├─ validates color + PNG size
                 ├─ rate limits by hashed IP
                 └─ inserts into Supabase           (secret service_role key)
                                       ↓
                 You approve it in the Supabase Table Editor → it can appear on the tree
```

The browser can never write to the database directly, and it never sees unapproved ornaments.

| Path | What it is |
|---|---|
| `src/App.jsx` | Page state: loads ornaments, opens panels, swaps in your new ornament |
| `src/components/Tree.jsx` | SVG tree + the 10 hanging positions |
| `src/components/Ornament.jsx` | One bauble (color + drawing + shine) |
| `src/components/OrnamentModal.jsx` | Enlarged view |
| `src/components/OrnamentEditor.jsx` | The drawing panel. **The drawing logic is yours to write (see the TODOs).** |
| `src/lib/ornaments.js` | Fetch/submit helpers; falls back to demo mode without env vars |
| `api/submit.js` | Serverless endpoint that saves a submission |
| `supabase/schema.sql` | Table, security rules, and the random-pick function |

## Run it locally

```powershell
npm install
npm run dev
```

With no `.env.local`, the app runs in **demo mode**: plain baubles, and submitting doesn't save anything. That's enough to build the drawing canvas.

## Set up Supabase (~15 min)

1. Create a free project at supabase.com.
2. **SQL Editor → New query**, paste `supabase/schema.sql`, **Run**.
3. **Project Settings → API**: copy the Project URL, the `anon` public key, and the `service_role` secret key.
4. Copy `.env.example` to `.env.local` and fill it in.

To test the full flow including `/api/submit` locally, use the Vercel CLI instead of `npm run dev` (Vite alone doesn't run `/api`):

```powershell
npx vercel dev
```

## Deploy to Vercel

1. Push this folder to a GitHub repo.
2. In Vercel: **Add New → Project**, import the repo (it detects Vite automatically).
3. Add the five variables from `.env.example` under **Settings → Environment Variables**.
4. Deploy. Your site is at `https://<project-name>.vercel.app`.

## Moderating

New ornaments arrive with `approved = false`. In Supabase, **Table Editor → ornaments**, click an image cell to check it, then tick `approved`. To remove something later, untick it or delete the row.

## Your TODO list

- [ ] Drawing: pen, eraser, pen color, undo (`OrnamentEditor.jsx`)
- [ ] Pick a pen size (maybe a small/medium/large toggle)
- [ ] Test drawing on a real phone
- [ ] Set up Supabase + deploy
- [ ] Stretch: a "Clear" button, falling snow, a nicer tree
