import { useState } from 'react'
import { radar } from './lib'
import { Copy } from './ui'

const risk = { high: 'text-rose-300', medium: 'text-amber-300', low: 'text-emerald-300' }
const label = { vague: 'Vague', missing: 'Incomplete', conflict: 'Conflict', creep: 'Scope creep' }

// saved = last result for this view; it is shown only while its inputs are unchanged
export default function Radar({ title, project, saved, onSave, fallback = [] }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const basis = JSON.stringify(project)
  const current = saved?.basis === basis ? saved : null
  async function run() {
    setBusy(true); setError('')
    try { onSave({ basis, findings: (await radar(project)).findings }) } catch (e) { setError(e.message) }
    setBusy(false)
  }
  const findings = current ? current.findings : error ? fallback : []
  return (
    <section className="card mt-4">
      <h2 className="font-semibold">{title}</h2>
      <button className="btn my-3" disabled={busy || !project.text.trim()} onClick={run}>{busy ? 'Scanning…' : current ? 'Scan again' : 'Run Scope Radar'}</button>
      {error && <p role="alert" className="text-rose-300">{error}{!current && fallback.length > 0 && ' Showing the basic rule check instead.'}</p>}
      {saved && !current && !busy && <p className="text-sm text-amber-300">Details have changed since the last scan. Run it again.</p>}
      {current && !findings.length && <p className="text-slate-300">No issues were flagged. Still read the request yourself.</p>}
      <ul className="space-y-3">
        {findings.map((f, n) => (
          <li key={n} className="border-l border-cyan-300/40 pl-3">
            <p className={`text-sm font-medium ${risk[f.risk]}`}>{label[f.type]} · {f.risk} risk</p>
            {f.quote && <p className="text-sm text-slate-400">“{f.quote}”</p>}
            <p>{f.why}</p>
            <p className="text-cyan-300">Ask: {f.question}</p>
          </li>
        ))}
      </ul>
      {findings.length > 0 && <div className="mt-3"><Copy key={findings.map((f) => f.question).join()} text={findings.map((f, n) => `${n + 1}. ${f.question}`).join('\n')} /></div>}
    </section>
  )
}
