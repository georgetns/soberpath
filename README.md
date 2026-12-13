# Alcoholycs Anonymous 🌙

**Comunitatea sobrietății — mobile-first. România mai întâi, apoi toată lumea.**
**The sobriety community — mobile-first. Romania first, then the whole world.**

A free, privacy-first Progressive Web App (PWA) for people quitting or cutting back on alcohol:
sobriety counter, money saved, milestones & badges, a cravings SOS toolkit, AA-style meeting
finder for Romania, a community feed and support chat — bilingual **Română / English** from day one.

## Quick start

```bash
npm install
npm run dev      # http://localhost:5173 — open on your phone via the LAN URL it prints
npm run build    # production build into dist/
npm run preview  # serve the production build locally
```

Install it on a phone: open the URL → "Add to Home Screen" (iOS) or the install prompt (Android/Chrome).
It works **offline** after the first load.

## What's inside (v0.2)

| Feature | Status |
| --- | --- |
| Sobriety day counter + best streak | ✅ works offline |
| Milestones & badges (1, 3, 7, 14, 30, 90, 180, 365 days…) | ✅ |
| SOS cravings toolkit: 4-7-8 breathing, 5-4-3-2-1 grounding, reasons, helplines | ✅ |
| Anonymous account (random nickname, no email, data on device) | ✅ |
| **Real AA România meetings** — 64 groups, ~105 slots/week, incl. Zoom online meetings with links & passwords | ✅ synced from alcooliciianonimi.ro |
| **Journaling** with mood + **Meditația zilei** (366 daily meditations, RO) | ✅ synced from alcooliciianonimi.ro |
| Community feed (post + "solidarity" reactions) | ✅ device-local for now |
| 12 Steps & resources, RO + EN | ✅ |
| RO / EN language toggle (auto-detects device language) | ✅ |
| PWA install + offline service worker | ✅ |

### Refreshing the AA România data

```bash
node scripts/sync-aa-data.mjs
```

Pulls the current meeting list (from alcooliciianonimi.ro/intalniri) and the daily
meditations (alcooliciianonimi.ro/meditations.json) into `src/data/*.json`, then rebuild.
Re-run it before each release so the schedule stays current.

**Attribution & permission:** the meetings and meditations belong to
Alcoolicii Anonimi România (source is credited in the UI). Before any commercial or
large-scale use, email **help@alcooliciianonimi.ro** and ask for their blessing —
it's the AA way, and they may prefer to host a JSON feed for you.

## Privacy by design

- No account, no email, no analytics. Everything lives in **IndexedDB on the device**.
- Export your data as JSON anytime (Profile → Export).
- The community feed and chat are **device-local in v0.1** — seeded with sample content.
- Sharing/community sync is intentionally behind a clean interface (see `src/lib/backend.ts`).

## Connecting a real backend (next step)

`src/lib/backend.ts` defines a small `Backend` interface (`getFeed`, `postToFeed`, `getChat`,
`sendChat`, `getMeetings`). To go from device-local to a real shared community:

1. Create a free [Supabase](https://supabase.com) project and run `supabase/migrations/001_init.sql`
   in the SQL editor (full guide: **[docs/deploy.md](docs/deploy.md)**).
2. Drop in `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` (public keys are safe to ship in a PWA).
3. Anonymous auth: `supabase.auth.signInAnonymously()` — matches our no-email model.

## Deploying to the world

`npm run build` produces a static `dist/` folder. For the full launch guide —
Supabase setup, SMTP for account emails, domain + DNS records, and hosting
(Netlify/Vercel free tier or your own VPS) — see **[docs/deploy.md](docs/deploy.md)**.

Database schema lives in numbered migrations under `supabase/migrations/` —
never edit an applied migration, add a new numbered file instead
(see `supabase/migrations/README.md`).

## ⚠️ Before you promote this publicly

- The meeting list and meditations are synced **live from the official AA România site** —
  keep them in sync with `node scripts/sync-aa-data.mjs` and link back to the source.
- Helplines in `src/data/helplines.ts` should be verified (112 is correct for RO emergencies).
- This app is a peer-support tool, **not medical care**. Add a disclaimer screen + medical
  warning for dangerous withdrawal (delirium tremens) — included in Resources; keep it prominent.

## Legal

Not affiliated with Alcoholics Anonymous World Services. If you grow into a real organization,
respect the AA traditions on anonymity and non-affiliation in how you name and market it.
