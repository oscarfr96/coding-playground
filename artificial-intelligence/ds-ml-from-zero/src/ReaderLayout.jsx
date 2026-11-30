import React, {useEffect, useRef, useState} from 'react'
import {Icon} from './visuals'

const preference = 'apuntes.indice-lateral'
const smallScreen = '(max-width: 800px)'

export default function ReaderLayout({id, title, sections, children}) {
  const locations = sections.flatMap(section=>[section,...(section.theory?.filter(block=>block.kind==='heading')||[])])
  const article = useRef(null), links = useRef(null), toggle = useRef(null)
  const [active, setActive] = useState(sections[0].id)
  const [narrow, setNarrow] = useState(() => matchMedia(smallScreen).matches)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [expanded, setExpanded] = useState(() => {
    try {return localStorage.getItem(preference) !== 'hidden'} catch {return true}
  })
  const open = narrow ? mobileOpen : expanded
  const current = locations.find(s => s.id === active) ?? sections[0]

  useEffect(() => {
    const media = matchMedia(smallScreen)
    const resize = () => {setNarrow(media.matches); setMobileOpen(false)}
    media.addEventListener('change', resize)
    return () => media.removeEventListener('change', resize)
  }, [])
  useEffect(() => {
    const elements = [...article.current.querySelectorAll('.lesson[id], [data-reader-anchor]')]
    let frame
    const measure = () => {
      const threshold = (narrow ? toggle.current : document.querySelector('header')).getBoundingClientRect().bottom + 36
      let selected = elements[0]
      for (const element of elements) {
        if (element.getBoundingClientRect().top > threshold) break
        selected = element
      }
      if (window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) selected = elements.at(-1)
      if (selected) setActive(selected.id)
    }
    const update = () => {cancelAnimationFrame(frame); frame = requestAnimationFrame(measure)}
    const observer = new ResizeObserver(update)
    observer.observe(article.current)
    window.addEventListener('scroll', update, {passive:true})
    window.addEventListener('resize', update)
    update()
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [id, narrow])
  useEffect(() => {
    const nav = links.current
    const link = nav?.querySelector('[aria-current]')
    if (!open || !link) return
    const {top, bottom} = link.getBoundingClientRect()
    const bounds = nav.getBoundingClientRect()
    if (top < bounds.top) nav.scrollTop += top - bounds.top
    else if (bottom > bounds.bottom) nav.scrollTop += bottom - bounds.bottom
  }, [active, open])
  function changeVisibility() {
    if (narrow) {setMobileOpen(!mobileOpen); return}
    setExpanded(!expanded)
    try {localStorage.setItem(preference, expanded ? 'hidden' : 'visible')} catch { /* Storage is optional. */ }
  }
  function jump(event, sectionId) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    if (narrow) setMobileOpen(false)
    const target = document.getElementById(sectionId)
    // A second click on the same fragment does not trigger hashchange.
    if (event.currentTarget.hash === location.hash) {event.preventDefault(); target?.scrollIntoView()}
    target?.focus({preventScroll:true})
  }
  return <div className={'reader-layout chapter-'+id+(open?' expanded':' folded')}>
    <aside className="reader-side" onKeyDown={e=>{
      if (e.key==='Escape' && open) {changeVisibility(); toggle.current.focus()}
    }}>
      <button type="button" ref={toggle} className="reader-toggle" onClick={changeVisibility}
        aria-expanded={open} aria-controls="reader-sections" aria-label={open?'Ocultar índice del capítulo':'Mostrar índice del capítulo'}>
        <Icon name="list" size={17}/><span>En este capítulo</span><b aria-hidden="true">{open?'−':'+'}</b>
      </button>
      <span className="mobile-location">{current.title}</span>
      <nav ref={links} id="reader-sections" aria-label={'Apartados de '+title} hidden={!open}>
        <ol>{sections.map((s,i)=><li key={s.id}><a href={'#/'+id+'/'+s.id} aria-current={active===s.id?'location':undefined} onClick={event=>jump(event,s.id)}>
          <small>{String(i+1).padStart(2,'0')}</small><span>{s.title}</span>
        </a>
          {s.theory?.some(block=>block.kind==='heading')&&<ol className="reader-subsections">{s.theory.filter(block=>block.kind==='heading').map(block=><li key={block.id}><a href={'#/'+id+'/'+block.id} aria-current={active===block.id?'location':undefined} onClick={event=>jump(event,block.id)}>{block.title}</a></li>)}</ol>}
        </li>)}</ol>
      </nav>
    </aside>
    <div className="reader-body" ref={article}>{children}</div>
  </div>
}
