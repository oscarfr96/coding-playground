import React from 'react'
import Inline from './Inline'

const CodeCell = React.lazy(() => import('./CodeCell'))
const ExtraVisual = React.lazy(() => import('./ExtraVisuals'))
const ModelVisual = React.lazy(() => import('./ModelVisuals'))

export function searchableTheory(blocks) {
  return blocks.flatMap(block=>{
    if(typeof block==='string') return block
    if(block.kind==='steps') return block.items
    if(block.kind==='check') return [block.question, block.answer]
    if(block.kind==='heading') return block.title
    if(block.kind==='formula') return [block.expression,block.description]
    if(block.kind==='code') return [block.caption,block.code,block.explanation,...(block.choice?.options.map(option=>option.explanation) || [])]
    if(block.kind==='visual') return [block.title,block.search]
    if(block.kind==='sources') return block.links.map(([title])=>title)
    return [block.name,...block.entries.flat()]
  }).join(' ').replace(/\*\*|\^\^|`/g,'')
}

export function Theory({blocks}) {
  return <div className="theory">{blocks.map((block,i)=>{
    if(typeof block==='string') return <p key={i}><Inline text={block}/></p>
    if(block.kind==='check') return <details key={i} className="reading-check">
      <summary>{block.question}</summary><p><Inline text={block.answer}/></p>
    </details>
    if(block.kind==='heading') return <h3 className="lesson-subheading" data-reader-anchor id={block.id} key={i} tabIndex={-1}>{block.title}</h3>
    if(block.kind==='formula') return <figure key={i} className="math-formula"><div>{block.expression}</div><figcaption><Inline text={block.description}/></figcaption></figure>
    if(block.kind==='code') return <React.Suspense key={i} fallback={<pre className="cell-loading">{block.code}</pre>}><CodeCell {...block} name={block.id}/></React.Suspense>
    if(block.kind==='visual') return <React.Suspense key={i} fallback={<p>Cargando visual…</p>}>{block.family==='models'?<ModelVisual type={block.type}/>:<ExtraVisual type={block.type}/>}</React.Suspense>
    if(block.kind==='sources') return <aside className="lesson-sources" key={i}><h3>{block.title || 'Referencias para profundizar'}</h3><ul>{block.links.map(([title,url])=><li key={url}><a href={url}>{title}</a></li>)}</ul></aside>
    if(block.kind==='steps') return <ol key={i}>{block.items.map(item=><li key={item}><Inline text={item}/></li>)}</ol>
    return <aside key={i} className="api-notes"><h3>{block.name}</h3><dl>
      {block.entries.map(([expr,description])=><div key={expr}><dt><code>{expr}</code></dt><dd><Inline text={description}/></dd></div>)}
    </dl></aside>
  })}</div>
}
