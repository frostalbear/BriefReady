// Project timeline, kept in its own localStorage key. Only real user actions are recorded.
const KEY = 'briefready-timeline'

export function loadTimeline() {
  try {
    const t = JSON.parse(localStorage.getItem(KEY))
    return { events: Array.isArray(t?.events) ? t.events : [], deadline: t?.deadline || '' }
  } catch { return { events: [], deadline: '' } }
}
const store = (t) => { try { localStorage.setItem(KEY, JSON.stringify(t)) } catch { /* storage blocked */ } }

export function logEvent(label) {
  const t = loadTimeline()
  const at = Date.now()
  const last = t.events[t.events.length - 1]
  // Typing in one brief field counts as one edit, not one per keystroke
  if (last && last.label === label && label.startsWith('Brief edited') && at - last.at < 60000) last.at = at
  else t.events.push({ label, at })
  store(t)
}

export function setDeadline(date) {
  const old = loadTimeline().deadline
  if (date === old) return
  store({ ...loadTimeline(), deadline: date })
  logEvent(!date ? `Deadline removed (was ${old})` : old ? `Deadline changed from ${old} to ${date}` : `Deadline set to ${date}`)
}
