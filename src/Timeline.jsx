import { useState } from 'react'
import { loadTimeline, setDeadline } from './events'

export default function Timeline({ onChange }) {
  const { events, deadline } = loadTimeline()
  const [date, setDate] = useState(deadline)
  const [, refresh] = useState(0)
  const update = (value) => { setDate(value); setDeadline(value); refresh((n) => n + 1); onChange?.() }
  return (
    <section className="card mt-4">
      <h2 className="font-semibold">Project timeline</h2>
      <p className="mt-2 text-slate-300">Deadline: {deadline || 'Not set'}</p>
      <form className="my-3 flex flex-wrap items-center gap-3" onSubmit={(e) => { e.preventDefault(); update(date) }}>
        <input type="date" aria-label="Project deadline" className="field !w-auto" style={{ colorScheme: 'dark' }} value={date} onChange={(e) => setDate(e.target.value)} />
        <button className="btn2" disabled={!date || date === deadline}>{deadline ? 'Update deadline' : 'Set deadline'}</button>
        {deadline && <button type="button" className="btn2" onClick={() => update('')}>Remove</button>}
      </form>
      {events.length ? (
        <ol className="space-y-2 border-l border-cyan-300/40 pl-4">
          {events.map((e, n) => (
            <li key={n}><p>{e.label}</p><time className="text-sm text-slate-400" dateTime={new Date(e.at).toISOString()}>{new Date(e.at).toLocaleString()}</time></li>
          ))}
        </ol>
      ) : <p className="text-sm text-slate-400">No events recorded yet.</p>}
    </section>
  )
}
