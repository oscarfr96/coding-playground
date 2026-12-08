import Inline from './Inline'
import {ExampleFigure} from './ExampleFigure'
import React, {useEffect, useRef, useState} from 'react'
import {basicSetup} from 'codemirror'
import {EditorView} from '@codemirror/view'
import {python} from '@codemirror/lang-python'
import {HighlightStyle, syntaxHighlighting} from '@codemirror/language'
import {tags} from '@lezer/highlight'

const colors = HighlightStyle.define([
  {tag:tags.keyword, color:'#8638b5',fontWeight:'bold'},
  {tag:[tags.string,tags.special(tags.string)],color:'#11705d'},
  {tag:[tags.number,tags.bool,tags.null],color:'#ae4214'},
  {tag:[tags.function(tags.variableName),tags.standard(tags.variableName)],color:'#1b50b5'},
  {tag:tags.comment,color:'#626a78',fontStyle:'italic'},
  {tag:tags.propertyName,color:'#704198'},
  {tag:tags.operator,color:'#a23459'}
])

export default function CodeCell({code, name, caption, choice, explanation, runnable=true}) {
  const host = useRef(null), view = useRef(null), worker = useRef(null)
  const [source, setSource] = useState(code)
  const [result, setResult] = useState(null)
  const selected = choice?.options.find(option => option.code === source)
  const reading = selected?.explanation ?? (source === code ? explanation : null)
  const busy = result?.state === 'loading' || result?.state === 'running'

  useEffect(() => {
    setSource(code)
    setResult(null)
    const editor = new EditorView({doc:code, parent:host.current, extensions:[
      basicSetup, python(), syntaxHighlighting(colors), EditorView.lineWrapping,
      EditorView.editable.of(runnable),
      EditorView.contentAttributes.of({'aria-label':(runnable?'Código Python editable de ':'Código Python de ')+name,spellcheck:'false'}),
      EditorView.updateListener.of(update => {
        if (update.docChanged) {
          worker.current?.terminate()
          worker.current = null
          setSource(update.state.doc.toString())
          setResult(null)
        }
      })
    ]})
    view.current = editor
    return () => {editor.destroy(); worker.current?.terminate(); worker.current = null}
  }, [code, name, runnable])

  function execute(program) {
    worker.current?.terminate()
    const job = new Worker('/run-python.mjs', {type:'module'})
    worker.current = job
    setResult({state:'loading', output:'Iniciando Python…'})
    function complete(message) {
      if (worker.current !== job) return
      job.terminate()
      worker.current = null
      setResult(message)
    }
    job.onmessage = ({data}) => {
      if (worker.current !== job) return
      if (data.state === 'running') setResult({state:'running', output:'Ejecutando…'})
      else complete(data)
    }
    job.onerror = () => complete({state:'error',output:'No se pudo iniciar Python. Vuelve a ejecutar el ejemplo.'})
    job.postMessage(program)
  }

  function replaceSource(program) {
    const editor = view.current
    editor.dispatch({changes:{from:0, to:editor.state.doc.length, insert:program}})
  }
  function changeChoice(title) {
    const program = choice.options.find(option => option.title === title).code
    replaceSource(program)
    execute(program)
  }
  function runOrStop() {
    if (!busy) {execute(view.current.state.doc.toString()); return}
    worker.current?.terminate()
    worker.current = null
    setResult({state:'stopped', output:'Ejecución detenida.'})
  }

  return <figure className="code-cell">
    <figcaption className="cell-head"><span>{caption || name}</span><small>{runnable?'Python editable':'Python · ejemplo local'}</small></figcaption>
    {choice && <div className="example-input">
      <label>{choice.label} <select value={selected?.title ?? ''} onChange={e=>changeChoice(e.target.value)}>
        {!selected && <option value="" disabled>Código personalizado</option>}
        {choice.options.map(option=><option key={option.title}>{option.title}</option>)}
      </select></label>
      {selected && <ExampleFigure name={name} choice={selected.title}/>}
    </div>}
    <div ref={host}/>
    {runnable&&<div className="cell-actions">
      <button type="button" onClick={runOrStop} className="run">{busy?'■ Detener':'▷ Ejecutar'}</button>
      <button type="button" disabled={source===code} onClick={()=>replaceSource(code)}>Restablecer</button>
    </div>}
    {result && <div className={'console '+result.state} role="status"><small>{result.state==='error'?'Error de ejecución':'Salida'}</small><pre>{result.output}</pre></div>}
    {reading && <details className="result-reading" key={source} open={result?.state === 'done'}>
      <summary>Por qué sale este resultado</summary>
      <p><Inline text={reading}/></p>
    </details>}
  </figure>
}
