import { useState } from 'react'
import { briefText, clientText, draftScope, sure } from './lib'
import { loadTimeline, logEvent } from './events'

const heads = [['objectives', 'Objectives'], ['deliverables', 'Deliverables'], ['inclusions', 'Inclusions'],
  ['exclusions', 'Exclusions (stated by the client)'], ['suggested_exclusions', 'Suggested exclusions (confirm with client)'], ['missing', 'Missing information']]
const list = (rows) => (rows.length ? rows.map((r) => `- ${r}`).join('\n') : '- None stated')

export default function ScopeDraft({ data, setData }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const value = (field) => { const i = data.items.find((x) => x.field === field); return i && sure(i) ? i.value : '' }
  const date = loadTimeline().deadline || value('Deadline')
  const enough = Boolean(date && (value('Pages') || value('Features')))
  const project = { text: clientText(data), brief: briefText(data.items), deadline: enough ? date : '' }
  const basis = JSON.stringify(project)
  const doc = data.scope
  async function run() {
    if (doc?.edited && !confirm('Replace your edited document with a new draft?')) return
    setBusy(true); setError('')
    try {
      const out = await draftScope(project)
      const parts = heads.map(([key, head]) => `${head}\n${list(out[key])}`)
      parts.push(`Timeline\n${out.timeline.length ? `Deadline: ${date}\n${list(out.timeline)}` : 'Not generated: a deadline and confirmed pages or features are needed.'}`)
      logEvent('Scope document drafted')
      // ignore the reply if a different request has been analysed meanwhile
      setData((d) => (d.original === data.original ? { ...d, scope: { basis, text: `PROJECT SCOPE (draft)\n\n${parts.join('\n\n')}` } } : d))
    } catch (e) { setError(e.message) }
    setBusy(false)
  }
  function download() {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([doc.text], { type: 'text/plain;charset=utf-8' }))
    a.download = 'briefready-scope.txt'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  return (
    <section className="card mt-4">
      <h2 className="font-semibold">Scope Drafter</h2>
      <button className="btn my-3" disabled={busy || !project.text.trim()} onClick={run}>{busy ? 'Drafting…' : doc ? 'Draft again' : 'Draft scope document'}</button>
      {error && <p role="alert" className="text-rose-300">{error}</p>}
      {doc && <>
        {doc.basis !== basis && <p className="mb-2 text-sm text-amber-300">The brief or deadline has changed since this draft. Draft again or edit it below.</p>}
        <textarea aria-label="Scope document" className="field" rows="16" value={doc.text} onChange={(e) => setData({ ...data, scope: { ...doc, text: e.target.value, edited: true } })} />
        <button className="btn2 mt-3" onClick={download}>Download scope</button>
      </>}
    </section>
  )
}
