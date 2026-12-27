const KEY = 'briefready'
export const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} } }
export const save = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)) } catch { /* storage blocked */ } }

// Set VITE_API_URL in .env once your FastAPI backend has POST /api/translate
export const API = import.meta.env.VITE_API_URL
async function post(path, payload) {
  if (!API) throw new Error('No backend is connected.')
  let res
  try {
    res = await fetch(`${API.replace(/\/$/, '')}${path}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload), signal: AbortSignal.timeout(70000),
    })
  } catch { throw new Error('Could not reach the backend. Wait a few seconds and try again.') }
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(typeof body.detail === 'string' ? body.detail : 'Request failed: ' + res.status)
  return body
}
export const translate = (text) => post('/api/translate', { text }) // { language, translation }
export const radar = (project) => post('/api/radar', project)
export const draftScope = (project) => post('/api/scope', project)

export const sure = (i) => i.status === 'Confirmed' && i.value.trim()
export const briefText = (items) => items.map((i) => `${i.field}: ${sure(i) ? i.value : `To be confirmed (${i.status})`}`).join('\n')
export const clientText = (data) => (data.lang === 'en' ? data.original : data.english)

// Keyword rules (English only). Replace with Gemini later.
const rules = [
  ['Pages', /\b(\d+|one|two|three|four|five|six)[- ]pages?\b/i, /\bpages\b|website/i, 'How many pages do you need, and which ones?'],
  ['Features', /\b(contact form|log ?in|payments?|gallery|blog|booking|search|chat|admin panel)\b/i, /features?|functional/i, 'Which features must the site have?'],
  ['Deadline', /\b(by \d{1,2}(st|nd|rd|th)? \w+|by (monday|friday|\w+ \d{1,2})|(in|within) \d+ (days?|weeks?|months?))\b/i, /asap|quick(ly)?|soon|urgent/i, 'What exact date do you need it by?'],
  ['Content', /\b(client|we|i) will (provide|send|write)[^.!?\n]*/i, /content|text|images?|photos?/i, 'Who will provide the text and images, and when?'],
  ['Design', /\b(brand colou?rs?|logo|figma)\b[^.!?\n]*/i, /modern|simple|clean|nice|premium/i, 'Can you share example designs you like?'],
  ['Budget', /(₹|\$|\brs\.? ?)\s?\d[\d,]*/i, /budget|cheap|affordable/i, 'What is your budget?'],
]
export const analyze = (text) => rules.map(([field, sure, vague, question]) => {
  const all = [...text.matchAll(new RegExp(sure.source, 'gi'))].map((m) => m[0])
  if (all.length) return { field, status: 'Confirmed', value: all.join(', '), evidence: all.join(', '), question }
  const v = text.match(vague)?.[0]
  return { field, status: v ? 'Unclear' : 'Missing', value: '', evidence: v || '', question }
})

export const compare = (message, items) => message.split(/(?<=[.!?।])\s+|\n+/).filter(Boolean).map((line) => {
  if (/\b(remove|drop|skip|don't|do not|no longer|instead)\b/i.test(line)) return { line, flag: 'Possible change or removal' }
  for (const now of analyze(line)) {
    if (now.status !== 'Confirmed') continue
    const old = items.find((i) => i.field === now.field)
    if (old.status !== 'Confirmed') return { line, flag: `New detail: ${now.field}` }
    if (!old.value.toLowerCase().includes(now.value.toLowerCase())) return { line, flag: `${now.field} differs from “${old.value}”` }
    return { line, flag: 'Matches the approved brief' }
  }
  return { line, flag: 'Unclear: review manually' }
})
