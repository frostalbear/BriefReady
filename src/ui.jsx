import { useState } from 'react'
export const Title = ({ children, sub }) => (
  <header className="mb-6"><h1 className="text-3xl font-bold">{children}</h1><p className="mt-2 text-slate-300">{sub}</p></header>
)
export const tone = { Confirmed: 'text-emerald-300', Unclear: 'text-amber-300', Missing: 'text-rose-300' }
export function Copy({ text }) {
  const [label, setLabel] = useState('Copy')
  const copy = () => navigator.clipboard.writeText(text).then(() => setLabel('Copied'), () => setLabel('Copy failed'))
  return <button className="btn2" onClick={copy}>{label}</button>
}

export function Score({ done, total }) {
  const pct = Math.round((done / total) * 100)
  return (
    <div className="card mb-4 flex items-center gap-5">
      <div className="grid h-24 w-24 shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(#67e8f9 ${pct}%, #ffffff18 0)` }}>
        <span className="grid h-20 w-20 place-items-center rounded-full bg-[#0e1130] text-2xl font-bold">{pct}%</span>
      </div>
      <div><h2 className="text-xl font-bold">Brief readiness</h2><p className="text-slate-300">{done} of {total} points confirmed. {done === total ? 'All points are filled in.' : `${total - done} still need an answer.`}</p></div>
    </div>
  )
}

const marks = { Confirmed: 'bg-emerald-400/25', Unclear: 'bg-amber-400/30' }
export function Highlight({ text, items }) {
  const found = items.flatMap((i) => (i.evidence ? i.evidence.split(', ').map((p) => [p.toLowerCase(), i]) : []))
  const escape = (p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const parts = found.length ? text.split(new RegExp(`(${found.map(([p]) => escape(p)).join('|')})`, 'gi')) : [text]
  return (
    <blockquote className="card mb-4 whitespace-pre-wrap text-lg leading-loose">
      {parts.map((p, n) => {
        const item = found.find(([f]) => f === p.toLowerCase())?.[1]
        return item ? <mark key={n} title={item.field} className={`rounded px-1 text-white ${marks[item.status] || 'bg-rose-400/30'}`}>{p}</mark> : p
      })}
    </blockquote>
  )
}
