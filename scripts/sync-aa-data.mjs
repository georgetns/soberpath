/**
 * Syncs real AA România data into the app:
 *  - meetings: https://alcooliciianonimi.ro/intalniri  (all groups, incl. online Zoom meetings)
 *  - daily meditations: https://alcooliciianonimi.ro/meditations.json (366 entries, one per day)
 *
 * Run:  node scripts/sync-aa-data.mjs
 * Writes: src/data/aa-meetings.json, src/data/meditations.json
 *
 * Data source: Alcoolicii Anonimi România (alcooliciianonimi.ro).
 * Contact for data use: help@alcooliciianonimi.ro — ask before shipping commercially.
 */
import { writeFile } from 'node:fs/promises'
import path from 'node:path'

const BASE = 'https://alcooliciianonimi.ro'
const OUT = path.resolve(import.meta.dirname, '../src/data')

const fetchText = async (url) => {
  const res = await fetch(url, { headers: { 'user-agent': 'alcoholycs-app-sync/0.1' } })
  if (!res.ok) throw new Error(`${url} → HTTP ${res.status}`)
  return res.text()
}

// ---------- meetings ----------
async function syncMeetings() {
  const html = await fetchText(`${BASE}/intalniri`)
  const chunks = [...new Set(html.match(/\/_next\/static\/chunks\/[a-z0-9_.-]+\.js/g) ?? [])]
  for (const c of chunks) {
    const js = await fetchText(`${BASE}${c}`)
    const i = js.indexOf('[{region:')
    if (i === -1) continue
    let depth = 0, j = i
    for (; j < js.length; j++) {
      const ch = js[j]
      if (ch === '[') depth++
      else if (ch === ']') { depth--; if (depth === 0) break }
    }
    const groups = eval(js.slice(i, j + 1)) // minified literal object array — no code execution beyond literals
    if (!Array.isArray(groups) || groups.length < 10) continue
    await writeFile(path.join(OUT, 'aa-meetings.json'), JSON.stringify(groups, null, 1) + '\n')
    console.log(`meetings: ${groups.length} groups written (${groups.filter(g => g.online).length} online)`)
    return
  }
  throw new Error('meetings array not found in any chunk — site structure changed?')
}

// ---------- meditations ----------
async function syncMeditations() {
  const json = await fetchText(`${BASE}/meditations.json`)
  const list = JSON.parse(json)
  await writeFile(path.join(OUT, 'meditations.json'), JSON.stringify(list, null, 0) + '\n')
  console.log(`meditations: ${list.length} entries written`)
}

await syncMeetings()
await syncMeditations()
console.log('done — data is in src/data/*.json')
