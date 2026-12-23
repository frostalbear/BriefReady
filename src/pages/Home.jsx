import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import gsap from 'gsap'

export default function Home() {
  const box = useRef(), root = useRef()
  useEffect(() => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const ctx = gsap.context(() => {
      if (!still) gsap.from('.rise', { y: 30, opacity: 0, stagger: 0.12, duration: 0.8 })
    }, root)
    let renderer
    try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true }) } catch { return () => ctx.revert() }
    const el = box.current, scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100)
    camera.position.z = 6
    const geo = new THREE.IcosahedronGeometry(2, 1)
    const mat = new THREE.MeshBasicMaterial({ color: 0x8b8cff, wireframe: true })
    const dotsGeo = new THREE.IcosahedronGeometry(2.8, 6)
    const dotsMat = new THREE.PointsMaterial({ color: 0xfcd34d, size: 0.025 })
    const group = new THREE.Group()
    group.add(new THREE.Mesh(geo, mat), new THREE.Points(dotsGeo, dotsMat))
    scene.add(group)
    el.appendChild(renderer.domElement)
    const resize = () => {
      renderer.setSize(el.clientWidth, el.clientHeight)
      camera.aspect = el.clientWidth / el.clientHeight
      camera.updateProjectionMatrix()
      renderer.render(scene, camera)
    }
    resize()
    addEventListener('resize', resize)
    if (!still) renderer.setAnimationLoop((t) => {
      group.rotation.set(t * 0.0001, t * 0.0002, 0)
      renderer.render(scene, camera)
    })
    return () => {
      ctx.revert(); renderer.setAnimationLoop(null); removeEventListener('resize', resize)
      ;[geo, mat, dotsGeo, dotsMat, renderer].forEach((x) => x.dispose())
      renderer.domElement.remove()
    }
  }, [])
  return (
    <div ref={root}>
      <section className="grid items-center gap-6 md:grid-cols-2">
        <div>
          <h1 className="rise text-4xl font-extrabold leading-tight sm:text-6xl">Turn a vague request into a <span className="text-cyan-300">clear brief</span>.</h1>
          <p className="rise my-6 text-lg text-slate-300">See what is confirmed, unclear and still missing before work begins.</p>
          <div className="rise flex flex-wrap gap-3"><a className="btn" href="#create">Create a brief</a><a className="btn2" href="#about">How it works</a></div>
        </div>
        <div ref={box} aria-hidden="true" className="h-72 min-w-0 overflow-hidden md:h-[28rem]" />
      </section>
      <section className="mt-12 grid gap-4 sm:grid-cols-3">
        {[['Paste', 'Add the client’s message in English, Hindi or Bengali.'], ['Review', 'Check each point and edit the brief.'], ['Guard', 'Compare later messages with what was approved.']].map(([h, p]) => (
          <div key={h} className="card rise"><h2 className="text-xl font-semibold">{h}</h2><p className="mt-2 text-slate-300">{p}</p></div>
        ))}
      </section>
    </div>
  )
}
