import React, {useEffect, useRef, useState} from 'react'
import {createRoot} from 'react-dom/client'
import '@fontsource/dm-sans/latin-400.css'
import '@fontsource/dm-sans/latin-500.css'
import '@fontsource/dm-sans/latin-600.css'
import '@fontsource/dm-sans/latin-700.css'
import {chapters} from './book'
import {bookMark, bookSubtitle, bookTitle} from './brand'
import {glossary} from './glossary'
import {Icon} from './visuals'
import ArchiveHome from './ArchiveHome'
import {Theory,searchableTheory} from './Theory'
import ReaderLayout from './ReaderLayout'
import ChapterNavigator, {readingSequence} from './ChapterNavigator'
import ChapterArt from './ChapterArt'
import QuickReference from './QuickReference'
import './style.css'
import './redesign.css'

const path = (...parts) => '#/'+parts.join('/')
const getRoute = () => location.hash.replace(/^#\/?/,'').split('/')
const normalize = s => s.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
const label = c => c.number ? 'Capítulo '+c.number : 'Apéndice'
const CodeCell = React.lazy(() => import('./CodeCell'))
const searchItems = [
  {title:'Hoja de consulta',context:'Referencia',body:'cheatsheet fórmulas comandos métricas pandas estadística modelos',href:path('consulta')},
  ...chapters.flatMap(c=>[
    {title:c.title,context:label(c),body:c.description,href:path(c.id)},
    ...c.sections.map(s=>({title:s.title,context:c.title,body:[searchableTheory(s.theory),s.caption,s.code,s.explanation,...(s.choice?.options.flatMap(option=>[option.code,option.explanation])||[]),...(s.table?.rows.flat()||[])].filter(Boolean).join(' '),href:path(c.id,s.id)}))
  ]),
  ...glossary.flatMap(([id,group,entries])=>entries.map(([title,body],i)=>({title,context:'Glosario · '+group,body,href:path('glosario',id+'-'+i)})))
]
function Contents({close,active}) {
  return <nav className="contents" aria-label="Capítulos y subcapítulos">
    {readingSequence.map(c=>c.id==='glosario'?{...c,sections:glossary.map(([id,title])=>({id,title}))}:c).map(c=><div key={c.id}>
      <a href={path(c.id)} onClick={close} className={active===c.id?'selected':''}><span>{c.number || <Icon name={c.id==='extra'?'layers':'shelves'} size={16}/>}</span>{c.title}</a>
      <ul>{c.sections.map(s=><li key={s.id}><a onClick={close} href={path(c.id,s.id)}>{s.title}</a></li>)}</ul>
    </div>)}</nav>
}
function Modal({type,close,active}) {
  const ref=useRef(null)
  const [query,set]=useState('')
  useEffect(()=>{const modal=ref.current;const previous=document.activeElement;modal.showModal();document.body.classList.add('locked')
    return ()=>{modal.close();document.body.classList.remove('locked');previous?.focus()}},[])
  const words=normalize(query.trim()).split(/\s+/).filter(Boolean)
  const matches=words.length?searchItems.map(item=>{
    const title=normalize(item.title), haystack=normalize(item.title+' '+item.body+' '+item.context)
    return {item,score:words.every(w=>haystack.includes(w))?1+words.filter(w=>title.includes(w)).length:0}
  }).filter(x=>x.score).sort((a,b)=>b.score-a.score).map(x=>x.item):[searchItems.find(i=>i.title==='Las ocho filas de df.describe()'),searchItems.find(i=>i.title==='Experimento'),searchItems.find(i=>i.title==='Tablas y filtros con pandas')]
  return <dialog ref={ref} className={type==='menu'?'drawer':'search-modal'} aria-labelledby="dialog-title" onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===ref.current){const r=ref.current.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}}}>
    <div className="dialog-head"><h2 id="dialog-title">{type==='menu'?'Índice del libro':'Buscar en el libro'}</h2><button onClick={close} className="icon-button" aria-label="Cerrar"><Icon name="close"/></button></div>
    {type==='menu'?<>
      <a className="editorial-action drawer-reference" href={path('consulta')} onClick={close} aria-current={active==='consulta'?'page':undefined}>Hoja de consulta <span aria-hidden="true">→</span></a>
      <Contents active={active} close={close}/>
    </>:<>
      <label className="search-field"><Icon name="search"/><input autoFocus type="search" aria-label="Palabras de búsqueda" placeholder="Busca un concepto, función o término…" value={query} onChange={e=>set(e.target.value)}/></label>
      <p className="eyebrow result-label" aria-live="polite">{words.length?matches.length+(matches.length===1?' resultado':' resultados'):'Consultas de ejemplo'}</p>
      <ul className="results">{matches.map(i=><li key={i.href}><a href={i.href} onClick={close}><strong>{i.title}</strong><small>{i.context}</small></a></li>)}</ul>
      {words.length>0&&!matches.length&&<p>Prueba con «cuartiles», «pandas» o «experimento».</p>}
    </>}
  </dialog>
}
function IndexPage() {
  return <div className="reading"><div className="eyebrow"><Icon name="list" size={16}/> {bookTitle}</div><h1>Índice del libro</h1><p className="lead">Sigue los capítulos en orden o abre directamente el concepto que quieras repasar.</p><a className="editorial-action" href={path('consulta')}>Hoja de consulta <span aria-hidden="true">↗</span></a><Contents/></div>
}
function Glossary() {
  return <article className="reading"><div className="chapter-opening"><div><div className="eyebrow"><Icon name="shelves" size={16}/> Referencia</div><h1>Glosario</h1><p className="lead">¿Qué diferencia hay entre precisión y sensibilidad? ¿Qué significa α en esta fórmula? Busca el término o salta a su grupo desde el índice.</p></div><ChapterArt id="glosario"/></div>

    {glossary.map(([id,title,entries])=><section key={id} id={id} tabIndex={-1} className="lesson"><h2>{title}</h2><dl className="gloss">{entries.map(([name,description],i)=><div key={name} id={id+'-'+i}><dt>{name}</dt><dd>{description}</dd></div>)}</dl></section>)}
    <aside className="note"><strong>Paso, episodio y época</strong><p>Moverse una casilla en un laberinto es un paso. Recorrerlo hasta salir es un episodio. Si después entrenas con una tabla de recorridos guardados, una vuelta completa a esa tabla es una época.</p></aside>
    <ChapterPagination id="glosario"/>
  </article>
}
function ChapterPagination({id}) {
  const i=readingSequence.findIndex(chapter=>chapter.id===id)
  const next=readingSequence[i+1], prev=readingSequence[i-1]
  return <nav className="pagination" aria-label="Avanzar en el libro">
    <a href={path(prev?.id||'indice')}><small>Anterior</small>{prev?.title||'Índice del libro'}</a>
    <a href={path(next?.id||'')}><small>{next?'Siguiente':'Volver a'}</small>{next?.title||'Portada'}</a>
  </nav>
}
function Chapter({chapter:c}) {
  return <article className={'reading chapter chapter-'+c.id}><div className="chapter-opening"><div><div className="eyebrow">{label(c)}</div><h1>{c.title}</h1><p className="lead">{c.description}</p></div><ChapterArt id={c.id}/></div>
    {c.sections.map((s,i)=><section tabIndex={-1} className="lesson" key={s.id} id={s.id}><div className="eyebrow">{c.number||'Extra'} / {String(i+1).padStart(2,'0')}</div><h2>{s.title}</h2>
      <Theory blocks={s.theory}/>
      {s.table&&<div className="data-table" tabIndex={0} role="region" aria-label={s.table.caption}><table>
        <caption>{s.table.caption}</caption>
        <thead><tr>{s.table.columns.map(col=><th key={col} scope="col">{col}</th>)}</tr></thead>
        <tbody>{s.table.rows.map(([key,...cells])=><tr key={key}><th scope="row">{key}</th>{cells.map((cell,j)=><td key={j}>{cell}</td>)}</tr>)}</tbody>
      </table></div>}
      {s.code&&(s.language?<div className="code-block"><div>{s.language}</div><pre tabIndex={0}><code>{s.code}</code></pre></div>:<React.Suspense fallback={<pre className="cell-loading">{s.code}</pre>}><CodeCell name={s.id} code={s.code} caption={s.caption} choice={s.choice} explanation={s.explanation}/></React.Suspense>)}
      {s.id==='describe'&&<a className="text-link" href="https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.describe.html">Referencia de pandas sobre DataFrame.describe</a>}
    </section>)}
    <ChapterPagination id={c.id}/>
  </article>
}
const glossarySections = glossary.map(([id,title])=>({id,title}))

function App() {
  const [[page,section],setRoute]=useState(getRoute)
  const [modal,setModal]=useState(null)
  const chapter=chapters.find(c=>c.id===page)
  useEffect(()=>{const route=()=>{setRoute(getRoute());setModal(null)};const key=e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();setModal(v=>v==='search'?null:'search')}}
    window.addEventListener('hashchange',route);window.addEventListener('keydown',key)
    return ()=>{window.removeEventListener('hashchange',route);window.removeEventListener('keydown',key)}},[])
  useEffect(()=>{const pageTitle=chapter?.title||({glosario:'Glosario',indice:'Índice del libro',consulta:'Hoja de consulta'}[page])
    document.title=pageTitle ? pageTitle+' · '+bookTitle : bookTitle+' · '+bookSubtitle
    const target=section&&document.getElementById(section);if(target)target.scrollIntoView();else window.scrollTo(0,0)
  },[page,section,chapter])
  const close=()=>setModal(null)
  return <><a className="skip" href="#principal" onClick={e=>{e.preventDefault();document.querySelector('main').focus()}}>Saltar al contenido</a>
    <header><div className="mast shell">
      <nav className="mast-nav" aria-label="Navegación principal">
        <a href={path()} aria-current={!page?'page':undefined}>Inicio</a>
        <a href={path('indice')} aria-current={page==='indice'||chapter?'page':undefined}>El libro</a>
        <a href={path('glosario')} aria-current={page==='glosario'?'page':undefined}>Glosario</a>
        <a href={path('consulta')} aria-current={page==='consulta'?'page':undefined}>Hoja de consulta</a>
      </nav>
      <a className="mast-title" href={path()} aria-label={bookTitle+', portada'}>
        <img src={bookMark} width="44" height="44" alt=""/>
        <span className="mast-wordmark">{bookTitle}<span className="mast-subtitle">{bookSubtitle}</span></span>
      </a>
      <div className="mast-tools"><button className="mast-search" onClick={()=>setModal('search')} aria-label="Buscar en el libro"><Icon name="search" size={17}/><span>Buscar</span><kbd>{/Mac/i.test(navigator.platform)?'⌘':'Ctrl'} K</kbd></button>
      <button className="mast-menu-button" aria-label="Abrir menú del libro" aria-expanded={modal==='menu'} onClick={()=>setModal('menu')}><Icon name="menu" size={19}/></button></div>
    </div>{(chapter||page==='glosario')&&<ChapterNavigator active={page}/>}</header>
    <main id="principal" tabIndex={-1}>{!page?<ArchiveHome/>:page==='indice'?<IndexPage/>:page==='consulta'?<QuickReference/>:page==='glosario'?<ReaderLayout key={page} id={page} title="Glosario" sections={glossarySections}><Glossary/></ReaderLayout>:chapter?<ReaderLayout key={page} id={page} title={chapter.title} sections={chapter.sections}><Chapter chapter={chapter}/></ReaderLayout>:<div className="reading"><h1>Página desconocida</h1><a className="text-link" href={path('indice')}>Abrir el índice</a></div>}</main>
    <footer><div className="shell flex flex-wrap items-center justify-between gap-4">
      <a href={path()}><img src={bookMark} width="26" height="26" alt=""/>{bookTitle}</a>
      <a className="quiet-link" href={path('consulta')} aria-current={page==='consulta'?'page':undefined}>Hoja de consulta</a>
      <span>Óscar Fraile</span>
    </div></footer>
    {modal&&<Modal key={modal} type={modal} active={page} close={close}/>}</>
}

createRoot(document.getElementById('root')).render(<App/>)
