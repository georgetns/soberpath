/**
 * Imports daily meditations from Programul Sf. Dimitrie into the app.
 *
 * Usage:
 *   node scripts/import-sfdimitrie.mjs <file.(json|csv)>
 *
 * Accepted formats:
 *  1. JSON — array of: { "m": 1, "d": 1, "title": "...", "quote": "...", "source": "...", "text": "..." }
 *     (same shape as AA România's meditations.json; m = month 1-12, d = day 1-31)
 *  2. CSV with header: m,d,title,quote,source,text
 *
 * Writes: src/data/sfdimitrie-meditations.json
 * The Journal then shows a "AA România / Sf. Dimitrie" switcher automatically.
 */
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const OUT = path.resolve(import.meta.dirname, '../src/data/sfdimitrie-meditations.json')
const file = process.argv[2]
if (!file) {
  console.error('usage: node scripts/import-sfdimitrie.mjs <file.(json|csv)>')
  process.exit(1)
}

const raw = await readFile(file, 'utf8')
let entries

if (file.endsWith('.json')) {
  entries = JSON.parse(raw)
} else {
  // minimal CSV parse (quotes with "" escapes)
  const rows = []
  let row = [], field = '', inQ = false
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i]
    if (inQ) {
      if (c === '"') {
        if (raw[i + 1] === '"') { field += '"'; i++ }
        else inQ = false
      } else field += c
    } else if (c === '"') inQ = true
    else if (c === ',') { row.push(field); field = '' }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && raw[i + 1] === '\n') i++
      row.push(field); field = ''
      if (row.some((x) => x.trim() !== '')) rows.push(row)
      row = []
    } else field += c
  }
  if (field || row.length) { row.push(field); rows.push(row) }

  const header = rows[0].map((h) => h.trim().toLowerCase())
  entries = rows.slice(1).map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ''])))
}

const clean = (v) => String(v ?? '').trim()
const items = entries
  .map((e) => ({
    m: Math.max(1, Math.min(12, Math.round(Number(e.m)) || 1)),
    d: Math.max(1, Math.min(31, Math.round(Number(e.d)) || 1)),
    title: clean(e.title),
    quote: clean(e.quote),
    source: clean(e.source) || 'Programul Sf. Dimitrie',
    text: clean(e.text),
  }))
  .filter((e) => e.title || e.quote || e.text)

if (items.length === 0) {
  console.error('no usable entries found — expected fields m, d, title, quote, source, text')
  process.exit(1)
}

await writeFile(OUT, JSON.stringify(items, null, 1) + '\n')
console.log(`sfdimitrie-meditations.json: ${items.length} entries written`)
console.log('next: npm run build')
