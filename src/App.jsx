import { lazy, Suspense, useEffect, useState } from 'react'
import { load, save } from './lib'
import Create from './pages/Create'
import Workspace from './pages/Workspace'
import Scope from './pages/Scope'
import About from './pages/About'
const Home = lazy(() => import('./pages/Home')) // Three.js and GSAP load only here
const links = [['', 'Home'], ['create', 'Create Brief'], ['workspace', 'Workspace'], ['scope', 'Scope Guard'], ['about', 'About']]
const route = () => location.hash.replace('#', '')

export default function App() {
  const [page, setPage] = useState(route)
  const [data, setData] = useState(load)
  useEffect(() => {
    const change = () => { setPage(route()); scrollTo(0, 0) }
    addEventListener('hashchange', change)
    return () => removeEventListener('hashchange', change)
  }, [])
  useEffect(() => save(data), [data])
  const Page = { create: Create, workspace: Workspace, scope: Scope, about: About }[page] || Home
  return (
    <>
      <nav className="sticky top-0 z-10 flex flex-wrap items-center gap-1 border-b border-white/10 bg-[#0b0d1f]/90 px-4 py-3 backdrop-blur">
        <a href="#" className="mr-auto text-lg font-bold">Brief<span className="text-cyan-300">Ready</span></a>
        {links.map(([id, name]) => (
          <a key={id} href={'#' + id} aria-current={page === id ? 'page' : undefined}
            className={`rounded-full px-3 py-1.5 text-sm ${page === id ? 'bg-white/15' : 'text-slate-300'}`}>{name}</a>
        ))}
      </nav>
      <main className="mx-auto max-w-5xl px-4 py-10">
        <Suspense fallback={<p>Loading…</p>}><Page data={data} setData={setData} /></Suspense>
      </main>
    </>
  )
}
