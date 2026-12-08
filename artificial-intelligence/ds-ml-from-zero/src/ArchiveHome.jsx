import React, {useEffect, useRef, useState} from 'react'
import {Icon} from './visuals'
import ChapterArt from './ChapterArt'
import {readingSequence} from './ChapterNavigator'
import {bookTitle} from './brand'

const summaries = {
  introduccion: 'Cómo usar el libro para aprender el oficio y la web para practicarlo.',
  python: 'El lenguaje con el que dar forma a tus datos. De los tipos a pandas.',
  estadistica: 'Estadística descriptiva, inferencia y matemáticas para entender los modelos.',
  eda: 'Explora distribuciones y relaciones, investiga atípicos y prepara la evaluación.',
  'regresion-lineal': 'De la recta a varias variables. Coeficientes, errores y evaluación.',
  'regresion-logistica': 'Probabilidades, clases y umbrales. Interpretar y evaluar un clasificador.',
  glosario: 'Los términos que aparecen en el estudio y en el trabajo con datos.',
  extra: 'Arquitectura, APIs y código limpio para llevar lo aprendido a una aplicación.'
}

export default function ArchiveHome() {
  const track = useRef(null)
  const drag = useRef(null)
  const [edges, setEdges] = useState({start:true, end:false})
  useEffect(() => {
    const element = track.current
    const measure = () => setEdges({
      start:element.scrollLeft <= 3,
      end:element.scrollLeft + element.clientWidth >= element.scrollWidth - 3
    })
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    element.addEventListener('scroll', measure, {passive:true})
    measure()
    return () => {observer.disconnect(); element.removeEventListener('scroll', measure)}
  }, [])
  function move(direction) {
    const element = track.current
    const first = element.firstElementChild
    const distance = first.getBoundingClientRect().width + parseFloat(getComputedStyle(element).gap)
    element.scrollBy({left:direction * distance, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  }
  function startDrag(event) {
    if (event.pointerType !== 'mouse' || event.button !== 0) return
    drag.current = {pointer: event.pointerId, x: event.clientX, scroll: event.currentTarget.scrollLeft, active: false}
  }
  function dragChapters(event) {
    const gesture = drag.current
    if (!gesture || gesture.pointer !== event.pointerId || !(event.buttons & 1)) return
    const distance = event.clientX - gesture.x
    if (!gesture.active && Math.abs(distance) < 6) return
    const element = event.currentTarget
    if (!gesture.active) {
      gesture.active = true
      element.setPointerCapture(event.pointerId)
      element.classList.add('is-dragging')
    }
    element.scrollLeft = gesture.scroll - distance
  }
  function finishDrag(event) {
    if (drag.current?.pointer !== event.pointerId) return
    event.currentTarget.classList.remove('is-dragging')
    drag.current = null
  }
  return <div className="new-home">
    <section className="home-greeting">
      <h1>{bookTitle}</h1>
      <p>Escribí este libro al pasar de la ingeniería de software a la ciencia de datos y el machine learning. En su web puedes seguir el recorrido capítulo a capítulo, experimentar con los gráficos y ejecutar el código. Cuando solo necesites recordar una fórmula o un comando, abre la hoja de consulta.</p>
      <div className="home-actions">
        <a className="editorial-action" href="#/introduccion/por-que">Empezar a leer <span aria-hidden="true">→</span></a>
        <a className="home-quick-link" href="#/consulta">Hoja de consulta <span aria-hidden="true">↗</span></a>
      </div>
    </section>
    <section className="chapter-carousel" aria-labelledby="chapters-heading">
      <div className="carousel-heading"><h2 id="chapters-heading">Los capítulos</h2>
        <div className="carousel-controls">
          <button onClick={()=>move(-1)} disabled={edges.start} aria-label="Ver capítulos anteriores" aria-controls="chapter-track">‹</button>
          <span className="carousel-drag-hint" aria-hidden="true">Arrastra</span>
          <button onClick={()=>move(1)} disabled={edges.end} aria-label="Ver capítulos siguientes" aria-controls="chapter-track">›</button>
        </div>
      </div>
      <div className="chapter-track" id="chapter-track" ref={track} role="region" aria-roledescription="carrusel" aria-label="Capítulos del libro" tabIndex={0}
        onPointerDown={startDrag} onPointerMove={dragChapters} onPointerUp={finishDrag} onPointerCancel={finishDrag}
        onLostPointerCapture={finishDrag} onDragStart={event => event.preventDefault()}>
        {readingSequence.map(c=><a className={'chapter-tile tile-'+c.id} key={c.id} href={'#/'+c.id}>
          <span className="tile-meta">{c.number?'Capítulo '+c.number:'Referencia'}{c.sections&&<span>{c.sections.length} apartados</span>}</span>
          <ChapterArt id={c.id}/>
          <h3>{c.short}</h3><p>{summaries[c.id]}</p><span className="tile-read">{c.number?'Leer capítulo':'Consultar'}</span>
        </a>)}
      </div>
    </section>
    <section className="home-reference">
      <div className="reference-heading"><h2>Herramientas de consulta</h2><p>Abre el glosario para recordar un término o el apéndice para preparar una API.</p></div>
      <a className="reference-card glossary-card" href="#/glosario"><Icon name="shelves" size={27}/><h3>El lenguaje de los datos</h3><p>Dataset, experimento, inferencia…<br/>Un glosario para orientarte.</p><span>Consultar el glosario</span></a>
      <a className="reference-card extras-card" href="#/extra"><Icon name="layers" size={27}/><h3>Más allá del notebook</h3><p>Arquitectura, APIs y código limpio.<br/>Los apuntes que conectan disciplinas.</p><span>Abrir los extras</span></a>
    </section>
    <section className="book-note">
      <img className="book-note-cover" src="/illustrations/portada-libro.webp" width="520" height="754" alt="Portada de Del software a los datos, de Óscar Fraile" loading="lazy"/>
      <div>
        <h2>Por qué escribí el libro</h2>
        <p>Soy Óscar Fraile. Empecé a escribir durante mi cambio de carrera para entender cómo se trabaja con datos de principio a fin. Si te pica la curiosidad, puedes empezar con una tabla de cinco viviendas. Cuando ya estés trabajando en ello, puedes volver al capítulo que necesites.</p>
        <a className="quiet-link" href="#/introduccion/por-que">Leer la introducción</a>
      </div>
    </section>
  </div>
}
