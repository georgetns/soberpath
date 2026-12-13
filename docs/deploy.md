# 🚀 Ghid de lansare — Supabase + Hosting + Domeniu + DNS

Ghidul complet, pas cu pas, în ordinea în care trebuie făcute. Durează ~45 de minute
prima dată. Tot ce costă bani e **domeniul** (~10 €/an) — restul se poate face pe planuri gratuite.

---

## Pasul 1 — Domeniul (cumperi primul)

1. Alege și cumpără domeniul (ex. `alcoholycs.ro`):
   - **Hostico.ro** / **Romarg** (registrare .ro, plătești în lei)
   - **Cloudflare Registrar** (preț minim, fără markup — recomandat dacă vrei DNS simplu)
   - **Namecheap** (internațional)
2. Nu e nevoie de nimic altceva de la registrar acum — DNS-ul îl configurăm la pasul 4.

> **Nota .ro:** domeniile .ro se înregistrează prin un registrar autorizat (lista pe rotld.ro).
> Activarea poate dura câteva ore.

---

## Pasul 2 — Proiectul Supabase (0 €)

1. **Cont** pe [supabase.com](https://supabase.com) → **New project**.
2. Setări:
   - **Name:** `alcoholycs`
   - **Database Password:** generează una și **păstreaz-o** (nu o folosim în aplicație, dar e a ta)
   - **Region:** `West EU (London)` sau oricare `eu-central/eu-west` — vrem latență mică pentru România
3. Așteaptă ~2 minute până se provisionează.

### 2a. Creează schema

1. În panoul stâng: **SQL Editor** → **New query**.
2. Deschide `supabase/migrations/001_init.sql` din proiect, copiază tot, lipește, **Run**.
3. Verifică: **Table Editor** — trebuie să vezi `profiles`, `journal_entries`, `circles`,
   `circle_members`, `circle_posts`, `circle_reactions`.

### 2b. Cerește cheile pentru aplicație

**Project Settings → API:**
- `Project URL` → asta e `VITE_SUPABASE_URL`
- `anon public` key → asta e `VITE_SUPABASE_ANON_KEY`

> Cheia `anon` e sigură de pus în aplicație (se vede oricum în orice browser) —
> protecția datelor se face prin regulile RLS din schema, nu prin ascunderea cheii.

### 2c. URL-urile de autentificare

**Authentication → URL Configuration:**
- **Site URL:** `https://alcoholycs.ro` (adresa finală a aplicației — pui domeniul tău real)
- **Redirect URLs:** adaugă `https://alcoholycs.ro/**` și `http://localhost:5173/**` (pentru dezvoltare)

---

## Pasul 3 — SMTP: mailurile de confirmare (0 € la început)

Fără SMTP, Supabase trimite mailurile de confirmare cu limita proprie (scăzută, branduită „via Supabase").
Setăm un furnizor propriu ca mailurile să ajungă în Inbox.

1. **Cont pe [Brevo](https://www.brevo.com)** (fost Sendinblue) — planul gratuit: **300 mailuri/zi**.
2. Brevo: **Senders → Add sender** — de ex. `noreply@alcoholycs.ro` (după ce domeniul e configurat, Brevo îți cere să-l verifyci).
3. Brevo: **SMTP & API → SMTP** — notează:
   - `HOST`: ex. `smtp-relay.brevo.com`
   - `PORT`: `587`
   - `LOGIN` / `SMTP key`
4. **Supabase → Authentication → SMTP Settings → Enable Custom SMTP:**
   - Host, Port, Username, Password (de la Brevo)
   - Sender email: `noreply@alcoholycs.ro`

### 3a. Înregistrările DNS pentru mail (le configurezi la pasul 4)

Brevo îți arată exact valorile la **Senders → Domains → al domeniului tău**. Structura:

| Tip | Nume | Valoare | Rol |
|-----|------|---------|-----|
| TXT | `alcoholycs.ro` | `v=spf1 include:spf.sendinblue.com ~all` | **SPF** — cine poate trimite |
| CNAME | `mail._domainkey` | (valoarea din Brevo) | **DKIM** — semnătura mailurilor |
| TXT | `_dmarc` | `v=DMARC1; p=quarantine; rua=mailto:contact@alcoholycs.ro` | **DMARC** — ce fac cu mailurile false |

> Fără SPF+DKIM, mailurile de confirmare ajung în Spam. Nu sări peste ele.

---

## Pasul 4 — DNS-ul domeniului

Intri în panoul registrarului (Cloudflare/Hostico etc.) → **DNS**. Ce înregistrări pui:

| Tip | Nume | Țintă | Rol |
|-----|------|-------|-----|
| A sau CNAME | `@` sau `app` | → hostingul site-ului (pasul 6) | adresa aplicației |
| TXT | `@` | SPF (mai sus) | mail |
| CNAME | `mail._domainkey` | DKIM (mai sus) | mail |
| TXT | `_dmarc` | DMARC (mai sus) | mail |

Propagarea DNS: de la 10 minute la câteva ore.

---

## Pasul 5 — Google OAuth (opțional acum, recomandat)

1. [console.cloud.google.com](https://console.cloud.google.com) → New Project (ex. `alcoholycs`).
2. **APIs & Services → OAuth consent screen**:
   - User type: **External** → fill: app name „Alcoholycs", email de suport
   - Scopes: `email`, `profile`, `openid`
   - Test users: adaugă-te pe tine (atâta timp cât aplicația e în „Testing")
3. **Credentials → Create credentials → OAuth client ID**:
   - Application type: **Web application**
   - **Authorized redirect URIs:** `https://<ref-ul-tau>.supabase.co/auth/v1/callback`
     (găsești ref-ul exact în Supabase: Authentication → Providers → Google → il arată)
4. Copie `Client ID` + `Client Secret`.
5. **Supabase → Authentication → Providers → Google → Enable**, lipește ID-ul și Secret-ul.

---

## Pasul 6 — Hosting pentru aplicație (partea vizibilă)

Aplicația e statică (`dist/`). Două variante — **ambele gratuite la început**:

### Varianta A — Netlify / Vercel / Cloudflare Pages (recomandat)

1. Împinge proiectul pe GitHub (dacă nu e deja).
2. Pe [netlify.com](https://netlify.com) (sau Vercel/Cloudflare Pages): **Add new site → Import from Git**.
3. Setări de build:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
4. **Environment variables** (Site settings → Env): adaugă
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Deploy → primești `alcoholycs.netlify.app` (etc.).
6. **Custom domain:** Netlify → Domain settings → Add domain `alcoholycs.ro` → îți dă instrucțiunile exacte de DNS
   (de obicei un `CNAME` către `alcoholycs.netlify.app` sau `A` către IP-ul lor). HTTPS vine automat.

### Varianta B — VPS-ul tău (Caddy, ~15 minute)

```bash
# pe server (Ubuntu):
apt install -y caddy
# upload: rsync -avz --delete dist/ root@IP:/var/www/alcoholycs/
```

`/etc/caddy/Caddyfile`:

```
alcoholycs.ro {
    root * /var/www/alcoholycs
    file_server
    try_files {path} /index.html   # nevoie pentru SPA
}
```

`systemctl reload caddy` — HTTPS-ul se emite automat. DNS: `A` record → IP-ul VPS-ului.

> **Spa** (Single Page App): `try_files` / redirect-ul spre `index.html` e obligatoriu, altfel
> refresh-ul pe un URL intern dă 404. Pe Netlify/Vercel e deja configurat pentru Vite.

---

## Pasul 7 — Build final + verificare

```bash
cp .env.example .env        # completează URL + anon key
npm run build               # verifică că nu dă erori
npm run preview             # test local cu cheile reale
```

Checklist de lansare:

- [ ] `Creează cont` cu un e-mail real → primești mailul de confirmare (nu în Spam!)
- [ ] Autentificare funcționează
- [ ] Profilul apare în Supabase → Table Editor → `profiles`
- [ ] Jurnalul se sincronizează (salvezi o intrare → apare în `journal_entries`)
- [ ] Instalezi PWA-ul de pe telefon (Add to Home Screen) — arată corect cu tema aleasă
- [ ] SOS-ul funcționează offline (aviation mode)

---

## Pasul 8 — Mentenanță (după lansare)

| Ce | Cum | Frecvență |
|----|-----|-----------|
| Actualizare aplicație | `npm run build` → upload `dist/` (Netlify face automat la `git push`) | oricând |
| Date AA (întâlniri + meditații) | `node scripts/sync-aa-data.mjs` → commit → deploy | înainte de fiecare lansare |
| Schimbare de bază de date | fișier nou în `supabase/migrations/` → SQL Editor → Run → deploy cod | rar |
| Backup | Supabase → Database → Backups (planul gratuit: 7 zile) | automat |

**Regula de aur:** orice modificare se testează mai întâi local (`npm run dev` cu același proiect
Supabase sau unul de test), apoi merge pe producție. Frontend-ul se poate oricând rula local cu
date reale — baza e aceeași.
