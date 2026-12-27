import { Copy, Highlight, Score, Title, tone } from '../ui'
import Timeline from '../Timeline'
import { logEvent } from '../events'
import Radar from '../Radar'
import ScopeDraft from '../ScopeDraft'
import { briefText, clientText } from '../lib'

export default function Workspace({ data, setData }) {
  const { items } = data
  if (!items) return <><Title sub="Analyse a request first.">Brief Workspace</Title><a className="btn" href="#create">Create Brief</a></>
  const edit = (n, change) => {
    logEvent(`Brief edited: ${items[n].field} ${'status' in change ? 'status' : 'value'}`)
    setData({ ...data, approved: null, items: items.map((x, i) => (i === n ? { ...x, ...change } : x)) })
  }
  const sure = (i) => i.status === 'Confirmed' && i.value.trim()
  const brief = items.map((i) => `${i.field}: ${sure(i) ? i.value : 'To be confirmed'}`).join('\n')
  const questions = items.filter((i) => !sure(i)).map((i, n) => `${n + 1}. ${i.question}`).join('\n')
  function download() {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([`${brief}\n\nQuestions\n${questions || 'None'}`], { type: 'text/plain' }))
    a.download = 'briefready-brief.txt'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  return (
    <>
      <Title sub="Rule-based draft. Check every item before approving.">Brief Workspace</Title>
      <Score done={items.filter(sure).length} total={items.length} />
      {data.lang !== 'en' && <><h2 className="mb-1 text-sm text-slate-400">Original request</h2><p className="card mb-4 whitespace-pre-wrap">{data.original}</p><h2 className="mb-1 text-sm text-slate-400">English translation</h2></>}
      <Highlight text={data.lang === 'en' ? data.original : data.english} items={items} />
      <div className="grid gap-4 md:grid-cols-2">
        {items.map((i, n) => (
          <div className="card space-y-2" key={i.field}>
            <div className="flex items-center justify-between gap-2">
              <h2 className={`font-semibold ${tone[i.status]}`}>{i.field}</h2>
              <select aria-label={`${i.field} status`} className="field !w-auto" value={i.status} onChange={(e) => edit(n, { status: e.target.value })}>
                {Object.keys(tone).map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <input aria-label={`${i.field} value`} className="field" value={i.value} placeholder="To be confirmed" onChange={(e) => edit(n, { value: e.target.value })} />
            {i.evidence && <p className="text-sm text-slate-400">From request: “{i.evidence}”</p>}
          </div>
        ))}
      </div>
      {[['Brief', brief], ['Questions for the client', questions || 'No open questions.']].map(([h, t]) => (
        <section className="card mt-4" key={h}><h2 className="font-semibold">{h}</h2><pre className="my-3 whitespace-pre-wrap font-sans">{t}</pre><Copy key={t} text={t} /></section>
      ))}
      <section className="card mt-4"><h2 className="mb-2 font-semibold">Deliverables checklist</h2>
        {!items.some(sure) && <p className="text-slate-400">Confirm a point above to add it here.</p>}
        {items.filter(sure).map((i) => { const id = `${i.field}:${i.value}`; return <label className="block" key={i.field}><input type="checkbox" className="mr-2" checked={!!data.checked?.[id]} onChange={(e) => setData({ ...data, checked: { ...data.checked, [id]: e.target.checked } })} />{i.field}: {i.value}</label> })}
      </section>
      <Radar key={data.original} title="Scope Radar" project={{ text: clientText(data), brief: briefText(items) }} saved={data.radar}
        onSave={(r) => setData((d) => (d.original === data.original ? { ...d, radar: r } : d))}
        fallback={items.filter((i) => !sure(i)).map((i) => ({ type: i.status === 'Unclear' ? 'vague' : 'missing', risk: 'medium', quote: i.evidence, why: `${i.field} is not confirmed.`, question: i.question }))} />
      <ScopeDraft key={`draft-${data.original}`} data={data} setData={setData} />
      <Timeline onChange={() => setData((d) => ({ ...d }))} />
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button className="btn2" onClick={download}>Download brief</button>
        <button className="btn" onClick={() => setData({ ...data, approved: items })}>Approve brief</button>
        {data.approved && <a className="btn2" href="#scope">Approved. Open Scope Guard</a>}
      </div>
    </>
  )
}
