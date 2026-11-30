import React, {useEffect, useId, useRef, useState} from 'react'

const cases = [
  {label:'Petición válida',zone:'Centro',area:60},
  {label:'Superficie cero',zone:'Centro',area:0},
  {label:'Zona desconocida',zone:'Este',area:60}
]
const labels = {
  device:'Tu navegador',validation:'Validación',router:'Router',
  service:'Servicio',repository:'Repositorio',data:'Datos en memoria'
}

function makeSteps({area,zone}) {
  const payload = JSON.stringify({superficie_m2:area,zona:zone},null,2)
  const ready = {node:'device',title:'Todo empieza en tu dispositivo',description:'La web prepara los datos de la vivienda. Al enviar, el navegador inicia una petición HTTP.',input:'Formulario de tasación',output:payload}
  const send = {node:'validation',from:'device',title:'La petición llega a la API',description:'El navegador envía POST /api/v1/tasaciones con los datos en JSON. La API comprueba el contrato de entrada.',input:payload,output:area===0?'superficie_m2 debe ser mayor que 0':'TasacionEntrada validada'}
  if(area===0) return [ready,send,{
    node:'device',from:'validation',returning:true,error:true,status:422,
    title:'El error vuelve al navegador',description:'La validación detecta la superficie cero. FastAPI devuelve HTTP 422. La petición termina antes de ejecutar el endpoint.',
    input:'Validación rechazada',output:'{"detail": "La superficie debe ser mayor que 0"}'
  }]
  const unknown = zone==='Este'
  return [
    ready,send,
    {node:'router',from:'validation',title:'El router recibe los datos validados',description:'El endpoint obtiene el servicio mediante Depends() y le pide una tasación.',input:'TasacionEntrada + servicio',output:'servicio.estimar(60.0, "'+zone+'")'},
    {node:'service',from:'router',title:'El servicio coordina la operación',description:'La regla necesita conocer el precio por metro cuadrado de la zona. El servicio solicita ese dato al repositorio.',input:'60 m² · '+zone,output:'tarifas.precio_por_m2("'+zone+'")'},
    {node:'repository',from:'service',title:'El repositorio busca la tarifa',description:'Esta capa conoce cómo acceder a la información. El ejemplo utiliza un diccionario en memoria.',input:'Zona '+zone,output:'Consulta de la tarifa'},
    {node:'data',from:'repository',title:'La fuente de datos resuelve la consulta',description:unknown?'La zona Este carece de una tarifa registrada. La consulta devuelve None.':'El diccionario contiene una tarifa de 3000 €/m² para Centro.',input:'{"Centro": 3000, "Norte": 2500}',output:unknown?'None':'3000.0'},
    {node:'repository',from:'data',returning:true,title:'El dato vuelve al repositorio',description:'El repositorio entrega el resultado de la consulta al código que lo solicitó.',input:unknown?'Tarifa ausente':'Tarifa encontrada',output:unknown?'None':'3000.0 €/m²'},
    {node:'service',from:'repository',returning:true,error:unknown,title:unknown?'El servicio detecta una zona desconocida':'El servicio calcula la tasación',description:unknown?'El servicio recibe None y eleva ZonaDesconocida. El error conserva su significado hasta la capa HTTP.':'Con la tarifa disponible, el servicio calcula superficie × precio por m² y devuelve el importe.',input:unknown?'None':'60 × 3000',output:unknown?'ZonaDesconocida("Este")':'180000.0'},
    {node:'router',from:'service',returning:true,error:unknown,title:unknown?'El router traduce el error a HTTP':'El router prepara la respuesta',description:unknown?'El endpoint transforma ZonaDesconocida en HTTP 422 con un mensaje que el cliente puede interpretar.':'El endpoint construye TasacionSalida. FastAPI valida y serializa el contrato de respuesta.',input:unknown?'ZonaDesconocida':'180000.0',output:unknown?'HTTP 422 · Zona sin tarifa':'HTTP 200 · TasacionSalida'},
    {node:'device',from:'router',returning:true,error:unknown,status:unknown?422:200,title:'La respuesta llega a tu dispositivo',description:unknown?'La web recibe HTTP 422 y puede pedir al usuario que elija una zona disponible.':'La web recibe HTTP 200 y puede mostrar al usuario el precio estimado.',input:'Respuesta HTTP de la API',output:unknown?'{"detail": "Zona sin tarifa"}':'{"precio_estimado": 180000.0, "moneda": "EUR"}'}
  ]
}

function Device({x,y,active,status}) {
  return <g transform={'translate('+x+' '+y+')'} className={'flow-device'+(active?' active':'')}>
    <rect x="4" y="4" width="124" height="83" rx="7" className="device-body"/>
    <rect x="12" y="12" width="108" height="64" rx="2" className="device-screen"/>
    <path d="M0 90h133l12 9H-10Z" className="device-body"/>
    <rect x="102" y="45" width="37" height="64" rx="6" className="device-body"/>
    <path d="M115 51h12M117 102h7" className="device-line"/>
    <text x="64" y="47" textAnchor="middle" className="device-code">{status?'HTTP '+status:'{  }'}</text>
    <text x="120" y="79" textAnchor="middle" className="phone-code">{status?String(status):'{ }'}</text>
    <text x="64" y="134" textAnchor="middle" className="device-caption">Tu navegador</text>
  </g>
}

function FlowDiagram({step,steps,index,compact,reduced,running}) {
  const marker = useId().replaceAll(':','')
  const svg = useRef(null)
  const motion = useRef(null)
  const previous = useRef({index,running})
  useEffect(()=>{
    svg.current.unpauseAnimations()
    motion.current?.beginElement()
  },[index,compact,reduced])
  useEffect(()=>{
    const paused=previous.current.running&&!running&&previous.current.index===index&&index<steps.length-1
    if(paused) svg.current.pauseAnimations()
    else svg.current.unpauseAnimations()
    previous.current={index,running}
  },[running,index,steps.length])
  const device = compact?{x:107,y:19}:{x:24,y:36}
  const nodeX = compact?45:350
  const width = compact?270:290
  const startY = compact?230:70
  const gap = compact?64:67
  const nodeIds = ['validation','router','service','repository','data']
  const nodes = Object.fromEntries(nodeIds.map((id,i)=>[id,{x:nodeX,y:startY+i*gap,w:width,h:44}]))
  const visited = new Set(steps.slice(0,index+1).map(item=>item.node))
  const returning = step.returning
  const color = step.error?'#b66d48':returning?'#4c6f9e':'#8e70b4'
  function path(from,to,back=false) {
    if(from==='device') {
      const y=device.y+(compact?90:56)
      const end=nodes[to]
      const rail=compact?24:254
      return 'M '+(device.x+(compact?-10:139))+' '+y+' H '+rail+' V '+(end.y+22)+' H '+end.x
    }
    if(to==='device') {
      const begin=nodes[from], endY=device.y+76
      if(compact) return 'M '+(begin.x+begin.w)+' '+(begin.y+22)+' H 337 V '+endY+' H '+(device.x+139)
      return 'M '+begin.x+' '+(begin.y+(from==='validation'?32:22))+' H 244 V '+endY+' H '+(device.x+139)
    }
    const a=nodes[from],b=nodes[to]
    if(back) return 'M '+(a.x+a.w*.28)+' '+a.y+' V '+(b.y+b.h)
    return 'M '+(a.x+a.w*.72)+' '+(a.y+44)+' V '+b.y
  }
  const incoming = [['device','validation'],['validation','router'],['router','service'],['service','repository'],['repository','data']]
  const outgoing = [['data','repository'],['repository','service'],['service','router']]
  const returnSource = steps.length===3?'validation':'router'
  const currentPath = step.from?path(step.from,step.node,returning):null
  const sublabels = {validation:'Pydantic · contrato de entrada',router:'FastAPI · /api/v1/tasaciones',service:'Reglas y cálculo',repository:'Acceso a las tarifas',data:'Diccionario · Centro / Norte'}
  return <svg ref={svg} className="flow-diagram" data-compact={compact} viewBox={compact?'0 0 360 595':'0 0 730 450'} role="img" aria-label={'Recorrido de la petición. Paso '+index+' de '+(steps.length-1)+'. '+step.title}>
    <defs>{[['in','#c8bbd5'],['return','#9aacc4'],['active',color]].map(([name,fill])=><marker key={name} id={marker+name} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 10 5 0 10" fill={fill}/></marker>)}</defs>
    <rect x={compact?15:306} y={compact?193:22} width={compact?330:382} height={compact?383:397} rx="22" className="server-enclosure"/>
    <text x={compact?34:326} y={compact?218:48} className="server-caption">Tu API · FastAPI</text>
    <text x={compact?165:465} y={compact?586:441} className="route-legend" textAnchor="middle">↓ Llamadas · ↑ Valores devueltos</text>
    <g className="flow-connectors">
      {incoming.map(([from,to])=><path key={from+to} d={path(from,to)} markerEnd={'url(#'+marker+'in)'} className="flow-incoming"/>)}
      {outgoing.map(([from,to])=><path key={from+to} d={path(from,to,true)} markerEnd={'url(#'+marker+'return)'} className="flow-outgoing"/>)}
      <path d={path(returnSource,'device',true)} markerEnd={'url(#'+marker+'return)'} className="flow-outgoing"/>
    </g>
    {outgoing.map(([from,to])=>{
      const a=nodes[from],b=nodes[to]
      const text=steps.length===3?'':from==='service'?(step.error?'Error':'Importe'):'Tarifa'
      return <text key={from} x={a.x+a.w*.28+10} y={(a.y+b.y+b.h)/2+4} className="return-value-label">{text}</text>
    })}
    <Device {...device} active={step.node==='device'} status={step.status}/>
    {nodeIds.map(id=>{
      const node=nodes[id],active=step.node===id
      return <g key={id} className={'flow-node'+(active?' active':'')+(visited.has(id)?' visited':'')} style={{'--flow-accent':color}}>
        <rect x={node.x} y={node.y} width={node.w} height={node.h} rx="11"/>
        {id==='data'?<g className="storage-symbol" transform={'translate('+(node.x+16)+' '+(node.y+12)+')'}><ellipse cx="9" cy="3" rx="9" ry="3"/><path d="M0 3v13c0 4 18 4 18 0V3M0 9c0 4 18 4 18 0"/></g>:<circle cx={node.x+23} cy={node.y+22} r="4" className="node-light"/>}
        <text x={node.x+43} y={node.y+18} className="flow-node-title">{labels[id]}</text>
        <text x={node.x+43} y={node.y+34} className="flow-node-subtitle">{sublabels[id]}</text>
      </g>
    })}
    {currentPath&&<g key={index+'-'+step.title} style={{color}}>
      <path d={currentPath} className="flow-active-path" markerEnd={'url(#'+marker+'active)'}/>
      <circle r="6" fill={color} className="flow-packet">
        <animateMotion ref={motion} begin="indefinite" path={currentPath} dur={reduced?'0.001s':'1.1s'} fill="freeze"/>
      </circle>
    </g>}
    <text x={compact?35:204} y={compact?163:80} className="request-wire-label">Petición HTTP</text>
    <text x={compact?326:176} y={compact?170:130} transform={compact?'rotate(-90 326 170)':undefined} className="response-wire-label">
      {compact?'Respuesta HTTP'+(step.status?' '+step.status:''):<><tspan x="176">Respuesta</tspan><tspan x="176" dy="14">HTTP{step.status?' '+step.status:''}</tspan></>}
    </text>
  </svg>
}

export default function RequestJourney() {
  const [scenario,setScenario] = useState(0)
  const [index,setIndex] = useState(0)
  const [running,setRunning] = useState(false)
  const [compact,setCompact] = useState(false)
  const [reduced,setReduced] = useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
  const host = useRef(null)
  const steps=makeSteps(cases[scenario])
  const step=steps[index]
  const done=index===steps.length-1
  useEffect(()=>{
    const observer=new ResizeObserver(([entry])=>setCompact(entry.contentRect.width<520))
    observer.observe(host.current)
    return ()=>observer.disconnect()
  },[])
  useEffect(()=>{
    const media=matchMedia('(prefers-reduced-motion: reduce)')
    const update=()=>setReduced(media.matches)
    media.addEventListener('change',update)
    return ()=>media.removeEventListener('change',update)
  },[])
  useEffect(()=>{
    if(!running) return
    if(done){setRunning(false);return}
    const timer=setTimeout(()=>setIndex(i=>i+1),1700)
    return ()=>clearTimeout(timer)
  },[running,index,done,scenario])
  function play() {
    if(running){setRunning(false);return}
    if(index===0||done) setIndex(1)
    setRunning(true)
  }
  function changeCase(value) {
    setRunning(false)
    setIndex(0)
    setScenario(value)
  }
  return <figure ref={host} className="extra-visual journey journey-flow">
    <figcaption>De tu navegador a la API, y de vuelta</figcaption>
    <p className="visual-hint">Envía la petición y sigue el punto por las conexiones. Puedes pausar el recorrido o avanzar paso a paso. Simulación didáctica.</p>
    <div className="visual-options" role="group" aria-label="Caso de la petición">{cases.map((item,i)=><button key={item.label} aria-pressed={scenario===i} onClick={()=>changeCase(i)}>{item.label}</button>)}</div>
    <div className="flow-toolbar">
      <button className="flow-play" onClick={play} aria-pressed={running}>{running?'Pausar':index===0?'Enviar petición':done?'Repetir recorrido':'Continuar'}</button>
      <div className="flow-step-controls"><button disabled={index===0} onClick={()=>{setRunning(false);setIndex(i=>i-1)}} aria-label="Paso anterior">Anterior</button><span>Paso {index} / {steps.length-1}</span><button disabled={done} onClick={()=>{setRunning(false);setIndex(i=>i+1)}} aria-label="Paso siguiente">Siguiente</button></div>
    </div>
    <FlowDiagram step={step} steps={steps} index={index} compact={compact} reduced={reduced} running={running}/>
    <div className="flow-direction" aria-live="polite"><span className={step.error?'error':step.returning?'return':'outbound'}/>{index===0?'Preparada para enviar':done?'Respuesta recibida':step.returning?'Volviendo al navegador':'Avanzando por la API'}{step.status&&<strong className={step.status===200?'status-success':'status-error'}>HTTP {step.status}</strong>}</div>
    <div className="journey-detail" aria-live={running?'off':'polite'}><h4>{step.title}</h4><p>{step.description}</p><div className="io-pair"><div><span>Recibe</span><pre>{step.input}</pre></div><div><span>Produce</span><pre>{step.output}</pre></div></div></div>
    {cases[scenario].area===0&&<p className="visual-hint">El error de validación se muestra resumido. FastAPI devuelve una lista con ubicación, tipo y mensaje de cada error.</p>}
  </figure>
}
