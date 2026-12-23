import { useState } from 'react'
import { compare } from '../lib'
import { Title } from '../ui'

export default function Scope({ data }) {
  const [message, setMessage] = useState('')
  const [results, setResults] = useState([])
  if (!data.approved) return <><Title sub="Approve a brief in the Workspace first.">Scope Guard</Title><a className="btn" href="#workspace">Go to Workspace</a></>
  return (
    <>
      <Title sub="A basic English keyword check. It can miss changes, so read each line.">Scope Guard</Title>
      <textarea aria-label="New client message" className="field" rows="5" value={message} onChange={(e) => { setMessage(e.target.value); setResults([]) }} placeholder="Also add payments. Make it 8 pages." />
      <button className="btn my-4" disabled={!message.trim()} onClick={() => setResults(compare(message, data.approved))}>Compare with approved brief</button>
      <ul className="space-y-3">
        {results.map((r, n) => <li className="card" key={n}><p>{r.line}</p><p className="mt-1 text-sm text-cyan-300">{r.flag}</p></li>)}
      </ul>
    </>
  )
}
