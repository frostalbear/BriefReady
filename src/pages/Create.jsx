import { useEffect, useRef, useState } from 'react'
import { API, analyze, translate } from '../lib'
import { Title } from '../ui'
import { logEvent } from '../events'

const names = { en: 'English', hi: 'Hindi', bn: 'Bengali' }
const DRAFT = 'briefready-draft'
const readDraft = () => { try { return localStorage.getItem(DRAFT) || '' } catch { return '' } }
const writeDraft = (t) => { try { t ? localStorage.setItem(DRAFT, t) : localStorage.removeItem(DRAFT) } catch { /* storage blocked */ } }

export default function Create({ data, setData }) {
  const [lang, setLang] = useState(API ? 'auto' : data.lang || 'en')
  const latest = useRef()
  const [text, setText] = useState(() => readDraft() || data.original || '')
  const [detected, setDetected] = useState(API && names[data.lang] && text === data.original ? data.lang : '')
  const [english, setEnglish] = useState(() => (text === (data.original || '') ? data.english || '' : ''))
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  latest.current = text
  useEffect(() => writeDraft(text === data.original ? '' : text), [text, data.original])
  function erase() {
    if (!confirm('Delete your request, brief, scope document and timeline from this browser?')) return
    try { ['briefready', 'briefready-timeline', DRAFT].forEach((k) => localStorage.removeItem(k)) } catch { /* storage blocked */ }
    setData({}); setText(''); setEnglish(''); setDetected(''); setNote('')
  }
  const found = lang === 'auto' ? detected || (english.trim() ? 'auto-manual' : 'auto') : lang
  const source = found === 'en' ? text : english
  async function run() {
    setBusy(true); setNote('')
    try {
      const result = await translate(text)
      if (latest.current === text) { // ignore a reply for text that has since changed
        setDetected(result.language); setLang(result.language); setEnglish(result.translation)
        if (result.language !== 'en') logEvent('Translation completed')
      }
    } catch (e) { setNote(e.message) }
    setBusy(false)
  }
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition
  const [listening, setListening] = useState(false)
  function speak() {
    const r = new Speech()
    r.lang = { hi: 'hi-IN', bn: 'bn-IN' }[lang] || 'en-IN'
    r.onresult = (e) => { setText((t) => `${t} ${e.results[0][0].transcript}`.trim().slice(0, 5000)); setEnglish(''); setDetected('') }
    r.onerror = (e) => setNote('Voice input failed: ' + e.error)
    r.onend = () => setListening(false)
    setNote(''); setListening(true); r.start()
  }
  function submit() {
    if (!data.items) logEvent('Project created')
    logEvent('Client request submitted')
    setData({ lang: found, original: text, english: found === 'en' ? '' : english, items: analyze(source) })
    location.hash = 'workspace'
  }
  return (
    <>
      <Title sub="Paste one client request. Your original wording is kept.">Create Brief</Title>
      <div className="card space-y-4">
        <label className="block">Language
          <select className="field mt-1" value={lang} onChange={(e) => { setLang(e.target.value); setEnglish(''); setDetected('') }}>
            <option value="auto">Auto-detect</option><option value="en">English</option><option value="hi">हिन्दी (Hindi)</option><option value="bn">বাংলা (Bengali)</option>
          </select>
        </label>
        <label className="block">Client request
          <textarea className="field mt-1" rows="6" maxLength={5000} value={text} onChange={(e) => { setText(e.target.value); setEnglish(''); setDetected('') }} placeholder="Build a modern 5-page website by 30 June. Client will provide text." />
        </label>
        {Speech && <button className="btn2" disabled={listening} onClick={speak}>{listening ? 'Listening…' : '🎤 Speak the request'}</button>}
        {lang !== 'en' && <>
          <button className="btn2" disabled={!API || !text.trim() || busy} onClick={run}>{busy ? 'Translating…' : lang === 'auto' ? 'Detect and translate' : 'Translate to English'}</button>
          {detected && <p className="text-sm text-cyan-300">Detected language: {names[detected]}</p>}
          {text.trim() && english && <div><p className="text-sm text-slate-400">Original request</p><p className="whitespace-pre-wrap">{text}</p></div>}
          {!API && <p className="text-sm text-cyan-300">Automatic translation needs the backend. For now, type the English version below.</p>}
          <label className="block">English version (check before analysing)
            <textarea className="field mt-1" rows="4" maxLength={5000} value={english} onChange={(e) => setEnglish(e.target.value)} />
          </label>
        </>}
        {note && <p role="alert" className="text-rose-300">{note}</p>}
        <button className="btn" disabled={!text.trim() || !source.trim() || found === 'auto'} onClick={submit}>Analyse request</button>
        <p className="text-sm text-slate-400">Analysing replaces your current draft and approved brief.</p>
        <p className="text-sm text-slate-400">Your work is saved in this browser. Translation, Scope Radar and Scope Drafter send your text to Google Gemini, so leave out sensitive details.</p>
        <button className="btn2" onClick={erase}>Delete my data</button>
      </div>
    </>
  )
}
