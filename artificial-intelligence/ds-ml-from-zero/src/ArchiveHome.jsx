import React, {useEffect, useRef, useState} from 'react'
import {Icon} from './visuals'
import ChapterArt from './ChapterArt'
import {readingSequence} from './ChapterNavigator'

const summaries = {
  introduccion: 'El comienzo de una transición. Qué aprender, por qué y en qué orden.',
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
  return <div className="new-home">
    <section className="home-greeting">
      <h1>Bienvenido a tus apuntes.</h1>
      <p>Ponte cómodo. Elige un capítulo y sigue aprendiendo a tu ritmo.</p>
    </section>
    <section className="chapter-carousel" aria-labelledby="chapters-heading">
      <div className="carousel-heading"><h2 id="chapters-heading">Los capítulos</h2>
        <div className="carousel-controls"><button onClick={()=>move(-1)} disabled={edges.start} aria-label="Ver capítulos anteriores" aria-controls="chapter-track">Anterior</button><button onClick={()=>move(1)} disabled={edges.end} aria-label="Ver capítulos siguientes" aria-controls="chapter-track">Siguiente</button></div>
      </div>
      <div className="chapter-track" id="chapter-track" ref={track} role="region" aria-roledescription="carrusel" aria-label="Capítulos del libro" tabIndex={0}>
        {readingSequence.map(c=><a className={'chapter-tile tile-'+c.id} key={c.id} href={'#/'+c.id}>
          <span className="tile-meta">{c.number?'Capítulo '+c.number:'Referencia'}{c.sections&&<span>{c.sections.length} apartados</span>}</span>
          <ChapterArt id={c.id}/>
          <h3>{c.short}</h3><p>{summaries[c.id]}</p><span className="tile-read">{c.number?'Leer capítulo':'Consultar'}</span>
        </a>)}
      </div>
    </section>
    <section className="home-reference">
      <div className="reference-heading"><p className="soft-label">A mano, cuando lo necesites</p><h2>Un lugar al que volver.</h2><p>Para esa función que siempre consultas<br/>o ese término que acabas de escuchar.</p></div>
      <a className="reference-card glossary-card" href="#/glosario"><Icon name="shelves" size={27}/><h3>El lenguaje de los datos</h3><p>Dataset, experimento, inferencia…<br/>Un glosario para orientarte.</p><span>Consultar el glosario</span></a>
      <a className="reference-card extras-card" href="#/extra"><Icon name="layers" size={27}/><h3>Más allá del notebook</h3><p>Arquitectura, APIs y código limpio.<br/>Los apuntes que conectan disciplinas.</p><span>Abrir los extras</span></a>
    </section>
    <section className="book-note"><p>Sobre este libro</p><h2>Aprender también es<br/><em>dejar un camino escrito.</em></h2><p>Nace de mi transición de full stack engineer a Data Science y ML.<br/>Una forma de ordenar lo aprendido y compartirlo con quienes<br className="desktop-break"/> estén dando el mismo paso.</p><a className="quiet-link" href="#/introduccion/por-que">Leer la historia</a></section>
  </div>
}
