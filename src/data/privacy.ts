// Politica de confidențialitate — text folosit și în aplicație (modal) și
// pe pagina publică privacy.html.
// ⚠️ Înlocuiește George T. / contact@soberpath.app cu datele tale reale înainte de creștere!

export const PRIVACY_UPDATED = '16 decembrie 2026'

export const PRIVACY_RO: string[] = [
  'Aplicația Sober Path („Drumul Abstinenței”) este un instrument de sprijin pentru sobrietate. Operatorul tău de date este: George T., contact: contact@soberpath.app.',
  'Ce date colectăm: (1) la crearea contului — adresa ta de e-mail și o parolă (stocată criptat de sistemul de autentificare, noi nu o vedem niciodată în clar) și pseudonimul ales; (2) dacă ai cont — intrările din jurnal, data sobrietății, check-in-urile și centrele/cercurile la care participi; (3) fără cont — absolut totul rămâne exclusiv pe dispozitivul tău.',
  'Scopul: păstrarea jurnalului tău și funcționarea cercurilor private. Nu folosim datele tale pentru publicitate, nu instalăm cookie-uri de tracking și nu vindem datele tale. Facem doar măsurători agregate de vizite, fără cookie-uri și fără colectare de date personale (Cloudflare Web Analytics).',
  'Unde se stochează: pe serverele Supabase din Uniunea Europeană, criptate în tranzit și la stocare. Fiecare utilizator vede doar propriile date — protecția e asigurată prin reguli de securitate la nivel de rând (RLS).',
  'Cât timp păstrăm datele: până când ceri ștergerea. Dacă îți ștergi contul, toate datele asociate (profil, jurnal, apartenențele la cercuri) se șterg automat și definitiv.',
  'Drepturile tale conform GDPR: acces la date, rectificare, ștergere, portabilitate (descarcă totul ca JSON din Profil → „Descarcă datele mele”), restricționare și opoziție. Pentru orice cerere legată de datele tale, scrie-ne la contact@soberpath.app — răspundem în maximum 30 de zile.',
  'Această aplicație nu oferă sfaturi medicale și nu înlocuiește un medic sau un tratament. În urgență, sună 112.',
]

export const PRIVACY_EN: string[] = [
  'Sober Path is a sobriety support tool. Your data controller is: George T., contact: contact@soberpath.app.',
  'What we collect: (1) at sign-up — your email address and a password (stored encrypted by the authentication system, we never see it in plain text) and your chosen nickname; (2) if you have an account — journal entries, sobriety date, check-ins and your circle memberships; (3) without an account — absolutely everything stays exclusively on your device.',
  'Purpose: keeping your journal and making private circles work. We do not use your data for advertising, we install no tracking cookies and we never sell your data. We only run aggregate visit measurements — cookie-free, with no personal data (Cloudflare Web Analytics).',
  'Where it’s stored: on Supabase servers in the European Union, encrypted in transit and at rest. Every user can only access their own data — enforced by row-level security rules.',
  'Retention: until you ask for deletion. Deleting your account automatically and permanently deletes all associated data (profile, journal, circle memberships).',
  'Your rights under GDPR: access, rectification, erasure, portability (download everything as JSON from Profile → „Download my data”), restriction and objection. For any request about your data, write to contact@soberpath.app — we answer within 30 days.',
  'This app offers no medical advice and does not replace a doctor or treatment. In an emergency, call your local emergency number.',
]
