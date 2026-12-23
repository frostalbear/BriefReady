import { Title } from '../ui'
export default function About({ setData }) {
  const cards = [
    ['Workflow', 'Paste a request, analyse it, edit the results, approve the brief, then check later messages.'],
    ['Privacy', 'Your draft is stored in this browser. If translation is connected, the text is sent to your backend and its AI provider. Voice input uses your browser’s speech service, which may send audio online.'],
    ['Product', 'BriefReady helps freelancers and small teams agree on scope. You stay in control: nothing is sent to a client automatically.'],
  ]
  return (
    <>
      <Title sub="Clear requests, confident project starts.">About BriefReady</Title>
      <div className="grid gap-4 md:grid-cols-3">{cards.map(([h, p]) => <div className="card" key={h}><h2 className="font-semibold">{h}</h2><p className="mt-2 text-slate-300">{p}</p></div>)}</div>
      <button className="btn2 mt-6" onClick={() => { setData({}); location.hash = 'create' }}>Delete my saved data</button>
    </>
  )
}
