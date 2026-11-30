import React, {useState} from 'react'
import {Icon} from './visuals'

const fmt = value => value.toLocaleString('es-ES',{maximumFractionDigits:2})
const mean = xs => xs.reduce((sum,x)=>sum+x,0)/xs.length
const houses = [60,80,100,120,140]
const rooms = [1,2,3,3,4]
function Range({label,value,set,min,max,step=1,unit=''}) {
  return <label className="range-label"><span>{label}<strong>{fmt(value)} {unit}</strong></span>
    <input type="range" min={min} max={max} step={step} value={value} onChange={e=>set(Number(e.target.value))}/>
    <small><span>{fmt(min)} {unit}</span><span>{fmt(max)} {unit}</span></small></label>
}
function Filter() {
  const [min,set]=useState(100)
  const rows=houses.map((m,i)=>[String.fromCharCode(65+i),m,rooms[i]]).filter(r=>r[1]>=min)
  return <><Range label="Superficie mínima" value={min} set={set} min={60} max={160} step={10} unit="m²"/>
    <p><code>df.loc[df["m2"] &gt;= {min}]</code> devuelve {rows.length} de 5 filas.</p>
    <table><thead><tr><th>Vivienda</th><th>Superficie (m²)</th><th>Habitaciones</th></tr></thead><tbody>{rows.map(r=><tr key={r[0]}>{r.map((v,i)=><td key={i}>{v}</td>)}</tr>)}</tbody></table>{!rows.length&&<p>Ninguna vivienda alcanza este umbral.</p>}</>
}
function Describe() {
  const [last,set]=useState(140)
  const values=[60,70,80,90,100,110,120,130,140,last]
  const avg=mean(values)
  const quantile=q=>{const pos=q*(values.length-1);return values[Math.floor(pos)]+(pos%1)*(values[Math.ceil(pos)]-values[Math.floor(pos)])}
  const stats=[['count',10],['mean',avg],['std',Math.sqrt(values.reduce((s,x)=>s+(x-avg)**2,0)/9)],['min',60],['25%',quantile(.25)],['50%',quantile(.5)],['75%',quantile(.75)],['max',last]]
  return <><Range label="Superficie de la última vivienda" value={last} set={set} min={140} max={1500} step={10} unit="m²"/>
    <div className="bars" role="img" aria-label={'Superficies en metros cuadrados: '+values.join(', ')}>{values.map((v,i)=><span key={i} style={{height:(v/last*100)+'%'}} title={v+' m²'}/>)}</div>
    <dl className="stats">{stats.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{fmt(v)}</dd></div>)}</dl>
    <p>La mediana queda en {fmt(quantile(.5))} m². La media está en {fmt(avg)} m² y utiliza las diez superficies.</p></>
}
function Normal() {
  const [k,set]=useState(2)
  const px=z=>150+z*36
  const py=z=>92-72*Math.exp(-z*z/2)
  const curve=(a,b)=>Array.from({length:90},(_,i)=>{const z=a+(b-a)*i/89;return px(z)+','+py(z)}).join(' ')
  return <><fieldset><legend>Distancia a la media</legend><div className="choices">{[1,2,3].map(v=><button key={v} aria-pressed={v===k} onClick={()=>set(v)}>± {v}σ</button>)}</div></fieldset>
    <svg className="labplot" viewBox="0 0 300 112" role="img" aria-label={'Distribución normal con la zona entre menos y más '+k+' desviaciones sombreada'}>
      <polygon points={px(-k)+',92 '+curve(-k,k)+' '+px(k)+',92'} fill="#b7c6a2"/><polyline points={curve(-4,4)} fill="none" stroke="#385647" strokeWidth="2.3"/><path d="M5 92h290" stroke="#385647"/>
      {[-k,0,k].map(n=><text key={n} x={px(n)} y="107" textAnchor="middle" fontSize="10">{100+20*n}</text>)}</svg>
    <p>Con media 100 y desviación 20, el intervalo de {100-20*k} a {100+20*k} contiene aproximadamente el <b>{['','68,27','95,45','99,73'][k]} %</b> de la probabilidad.</p></>
}
function Correlation() {
  const [last,set]=useState(4)
  const y=[1,2,3,3,last],mx=mean(houses),my=mean(y)
  const r=houses.reduce((a,x,i)=>a+(x-mx)*(y[i]-my),0)/Math.sqrt(houses.reduce((a,x)=>a+(x-mx)**2,0)*y.reduce((a,v)=>a+(v-my)**2,0))
  return <><Range label="Habitaciones de la vivienda de 140 m²" min={1} max={6} value={last} set={set}/>
    <svg className="labplot" viewBox="0 0 310 145" role="img" aria-label={'Diagrama de dispersión. Habitaciones por superficie: '+y.join(', ')}>
      <path d="M33 12v107h259" fill="none" stroke="currentColor"/>
      {[1,2,3,4,5,6].map(n=><text key={n} x="22" y={118-n*16+3} fontSize="9">{n}</text>)}
      {houses.map((x,i)=><g key={x}><circle cx={44+i*57} cy={118-y[i]*16} r="4.5" fill="#ad5838"/><text x={44+i*57} y="134" textAnchor="middle" fontSize="9">{x} m²</text></g>)}</svg>
    <table className="heatmap"><caption>Matriz de correlación de Pearson</caption><thead><tr><td/><th scope="col">m²</th><th scope="col">Habitaciones</th></tr></thead>
      <tbody>{['m²','Habitaciones'].map((field,i)=><tr key={field}><th scope="row">{field}</th>{[0,1].map(j=>{
        const value=i===j?1:r
        return <td key={j} style={{backgroundColor:'rgba(50, 75, 230, '+(.07+.4*value)+')'}}>{fmt(value)}</td>
      })}</tr>)}</tbody></table>
    <p>Correlación de Pearson <b>r = {fmt(r)}</b>. Observa cuánto puede cambiar el resultado al modificar una de cinco viviendas.</p></>
}
function Zscore() {
  const [v,set]=useState(160)
  return <><Range label="Ventas observadas" value={v} set={set} min={0} max={220} step={5} unit="uds."/>
    <p className="formula">z = ({v} − 100) / 20 = <b>{fmt((v-100)/20)}</b></p>
    <p>{Math.abs(v-100)>40?'La observación cae fuera de [60, 140]. Revisa el contexto de ese día.':'La observación está dentro de los límites de dos desviaciones, incluidos sus extremos.'}</p></>
}
const typeExamples=[
  ['int','60','120','Un entero cuenta unidades completas. Al duplicar 60 m² obtienes 120 m².'],
  ['str','"60"','"6060"','Las comillas crean texto. Multiplicar una cadena por dos repite sus caracteres dos veces.'],
  ['float','60.5','121.0','Un número de coma flotante admite fracciones. El resultado de esta multiplicación también es un float.'],
  ['bool','True','2','Un booleano tiene dos valores posibles, True y False. En una operación aritmética Python los trata como 1 y 0.'],
  ['NoneType','None','TypeError','None indica que falta el valor. Python necesita una cantidad para hacer esta multiplicación.']
]
function Types(){
  const [index,setIndex]=useState(0)
  const [type,literal,result,explanation]=typeExamples[index]
  return <><div className="choices wrap">{typeExamples.map(([name],i)=><button key={name} aria-pressed={i===index} onClick={()=>setIndex(i)}>{name}</button>)}</div>
    <div className="type-flow" aria-live="polite"><div><small>Valor · {type}</small><code>{literal}</code></div><span>× 2 =</span><div><small>Resultado</small><code>{result}</code></div></div>
    <p>{explanation}</p></>
}
function List(){
  const values=[60,80,100]
  const [i,set]=useState(1)
  return <><p>Elige una posición de la lista <code>superficies</code>.</p><div className="list-slots">{values.map((v,j)=><button key={v} aria-pressed={i===j} onClick={()=>set(j)}><small>Índice {j}</small><b>{v}</b><small>m²</small></button>)}</div>
    <p className="expression" aria-live="polite"><code>superficies[{i}]</code><span> devuelve </span><b>{values[i]}</b></p></>
}
function Dict(){
  const record={barrio:'"Centro"',m2:'60',ascensor:'True'}
  const [field,set]=useState('barrio')
  return <><p>Abre un campo de la vivienda.</p><div className="dict-map"><div className="dict-keys">{Object.keys(record).map(key=><button key={key} aria-pressed={field===key} onClick={()=>set(key)}><code>"{key}"</code></button>)}</div><span aria-hidden="true">⟶</span><div className="dict-value"><small>Valor</small><b>{record[field]}</b></div></div>
    <p className="expression" aria-live="polite"><code>casa["{field}"]</code><span> devuelve </span><b>{record[field]}</b></p></>
}
function Conditional(){
  const [filtered,set]=useState(false)
  const candidates=houses.map((area,i)=>({area,rooms:rooms[i],id:String.fromCharCode(65+i)})).filter(h=>!filtered||h.area>=120)
  const favorable=candidates.filter(h=>h.rooms>=3).length
  return <><div className="choices wrap">{[[false,'Todas las viviendas'],[true,'Solo desde 120 m²']].map(([v,title])=><button key={title} onClick={()=>set(v)} aria-pressed={filtered===v}>{title}</button>)}</div>
    <div className="house-strip">{candidates.map(h=><div key={h.id} data-match={h.rooms>=3}><b>{h.id}</b><span>{h.area} m²</span><small>{h.rooms} hab.</small></div>)}</div>
    <p aria-live="polite">Con al menos tres habitaciones hay <b>{favorable} de {candidates.length}</b>. La probabilidad en este grupo es {Math.round(favorable/candidates.length*100)} %.</p></>
}
function Arrays(){
  const areas=[60,80,100],prices=[180000,200000,240000]
  const [i,set]=useState(0)
  return <><div className="choices wrap">{areas.map((_,j)=><button key={j} aria-pressed={i===j} onClick={()=>set(j)}>Vivienda {'ABC'[j]}</button>)}</div>
    <table className="array-map"><thead><tr><th>Array</th>{areas.map((_,j)=><th key={j}>[{j}]</th>)}</tr></thead>
      <tbody>{[['precios',prices],['areas',areas],['precios / areas',prices.map((v,j)=>v/areas[j])]].map(([name,values])=><tr key={name}><th scope="row">{name}</th>{values.map((v,j)=><td key={j} data-active={i===j}>{fmt(v)}</td>)}</tr>)}</tbody></table>
    <p aria-live="polite">Vivienda {'ABC'[i]} · {fmt(prices[i])} € / {areas[i]} m² = <b>{fmt(prices[i]/areas[i])} €/m²</b>.</p></>
}
const labs={arrays:['Divide columna a columna',Arrays],types:['¿Qué cambia al poner comillas?',Types],list:['Una dirección para cada elemento',List],dict:['Una clave para cada campo',Dict],conditional:['Cambia el denominador',Conditional],filter:['Filtra las viviendas',Filter],normal:['El área bajo la curva',Normal],describe:['Un extremo cambia el resumen',Describe],correlation:['Mueve una observación',Correlation],zscore:['Calcula un z-score',Zscore]}
export function Lab({type}) {
  const [title,Body]=labs[type]
  return <aside className="lab"><div className="eyebrow"><Icon name="flask" size={15}/> Laboratorio interactivo</div><h3>{title}</h3><Body/></aside>
}
