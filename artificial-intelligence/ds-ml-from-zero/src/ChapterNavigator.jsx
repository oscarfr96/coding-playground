import React, {useEffect, useRef} from 'react'
import {chapters} from './book'

export const readingSequence = [
  ...chapters.filter(chapter=>chapter.number),
  {id:'glosario', short:'Glosario',title:'Glosario'},
  ...chapters.filter(chapter=>!chapter.number)
]

export default function ChapterNavigator({active}) {
  const container = useRef(null)
  useEffect(() => {
    const nav = container.current
    const link = nav.querySelector('[aria-current]')
    if (!link) return
    const reveal = () => {
      const left = link.offsetLeft
      if (left < nav.scrollLeft || left + link.offsetWidth > nav.scrollLeft + nav.clientWidth) {
        nav.scrollLeft = left - (nav.clientWidth - link.offsetWidth) / 2
      }
    }
    const observer = new ResizeObserver(reveal)
    observer.observe(nav)
    observer.observe(link)
    reveal()
    return () => observer.disconnect()
  }, [active])
  return <nav className="chapter-switcher" aria-label="Navegar entre capítulos">
    <div className="chapter-switcher-links" ref={container}>
      {readingSequence.map(chapter=><a key={chapter.id} href={'#/'+chapter.id} aria-current={active===chapter.id?'page':undefined}>
        {chapter.number && <small>{chapter.number}</small>}{chapter.short}
      </a>)}
    </div>
  </nav>
}
