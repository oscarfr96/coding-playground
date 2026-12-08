import React from 'react'
import {distributionBins,distributionSample} from './example.js'

const distributionPosition = area => 24 + (area - distributionBins[0]) * 324 / (distributionBins.at(-1) - distributionBins[0])
const distributionNumber = new Intl.NumberFormat('es-ES')

function DistributionPreview({lastArea}) {
  const areas = [...distributionSample, lastArea].sort((a,b) => a - b)
  const bins = distributionBins.slice(0,-1).map((start,i) => {
    const end = distributionBins[i+1]
    const count = areas.filter(area => area >= start && (area < end || area === end && i === distributionBins.length-2)).length
    return {start,end,count}
  })
  function quantile(p) {
    const position = (areas.length - 1) * p
    const lower = Math.floor(position)
    return areas[lower] + (areas[Math.ceil(position)] - areas[lower]) * (position - lower)
  }
  const q1 = quantile(.25), median = quantile(.5), q3 = quantile(.75)
  const iqr = q3 - q1
  const isInside = area => area >= q1 - 1.5 * iqr && area <= q3 + 1.5 * iqr
  const inside = areas.filter(isInside)
  const outside = areas.filter(area => !isInside(area))
  const left = distributionPosition(inside[0]), right = distributionPosition(inside.at(-1))
  const boxLeft = distributionPosition(q1), boxRight = distributionPosition(q3)
  const middle = distributionPosition(median)
  const labels = bins.map(({start,end,count}) => `de ${start} a ${end} m², ${count}`)
  const quartiles = [q1,median,q3].map(value => distributionNumber.format(value))
  const description = `Histograma (viviendas por intervalo): ${labels.join('; ')}. Boxplot: Q1 ${quartiles[0]}, mediana ${quartiles[1]}, Q3 ${quartiles[2]}. Posibles atípicos: ${outside.join(', ') || 'ninguno'}.`

  return <svg className="sample-plot sample-distributions" viewBox="0 0 372 191" role="img" aria-label={description}>
    <text x="24" y="17">Histograma · viviendas por intervalo</text>
    <path d="M24 28v70h324" stroke="#696962" fill="none"/>
    {bins.map(({start,end,count}) => {
      const x = distributionPosition(start)
      const width = distributionPosition(end) - x
      return count>0&&<g key={start}>
        <rect x={x+2} y={98-count*10} width={width-4} height={count*10} fill="#769680"/>
        <text x={x+width/2} y={94-count*10} textAnchor="middle">{count}</text>
      </g>
    })}
    <text x="24" y="124">Boxplot</text>
    <path d={`M${left} 137v16 M${left} 145H${right} M${right} 137v16`} stroke="#495d52" fill="none"/>
    <rect x={boxLeft} y="134" width={boxRight-boxLeft} height="22" fill="#d5ba85" stroke="#495d52"/>
    <path d={`M${middle} 134v22 M24 164h324`} stroke="#495d52"/>
    {outside.map(area => <circle key={area} cx={distributionPosition(area)} cy="145" r="3.5" fill="#a24e31"/>)}
    {distributionBins.map(area => {
      const x = distributionPosition(area)
      return <g key={area}>
        <path d={`M${x} 98v4 M${x} 164v4`} stroke="#696962"/>
        <text x={x} y="182" textAnchor="middle">{area}</text>
      </g>
    })}
    <text x="354" y="182">m²</text>
  </svg>
}

// These figures describe the selected input. Hand-edited code has its own console.
function BayesCounts({percent}) {
  const duplicates = 10000 * percent / 100
  const originals = 10000 - duplicates
  const hits = duplicates * 0.9
  const falseAlarms = originals * 0.05
  const number = value => value.toLocaleString('es-ES')
  return <div className="bayes-counts"><table>
    <caption>De 10 000 anuncios a la bandeja de alertas</caption>
    <thead><tr><th scope="col">Anuncios</th><th scope="col">En el portal</th><th scope="col">Con alerta</th></tr></thead>
    <tbody>
      <tr><th scope="row">Duplicados</th><td>{number(duplicates)}</td><td>{number(hits)} (90 %)</td></tr>
      <tr><th scope="row">Originales</th><td>{number(originals)}</td><td>{number(falseAlarms)} (5 %)</td></tr>
    </tbody>
  </table><p>Al abrir la bandeja solo ves la última columna. De sus <strong>{number(hits + falseAlarms)}</strong> alertas, <strong>{number(hits)}</strong> corresponden a duplicados.</p></div>
}

export function ExampleFigure({name, choice}) {
  const value = Number(choice)
  if (name === 'bayes') return <BayesCounts percent={parseFloat(choice)}/>
  if (name === 'listas') {
    const values = [60, 80, 100]
    const position = value < 0 ? values.length + value : value
    return <div className="sample-strip" aria-label={'Posición seleccionada: ' + position}>
      {values.map((item, i) => <span data-selected={position === i} key={i}><small>[{i}]</small>{item}</span>)}
    </div>
  }
  if (name === 'probabilidad') {
    return <div className="sample-strip" aria-label="Viviendas por superficie, con las incluidas en el grupo resaltadas">
      {[60,80,100,120,140].map((area,i)=><span key={area} data-selected={area>=value}><small>{area} m²</small>{[1,2,3,3,4][i]} hab.</span>)}
    </div>
  }
  if (name === 'describe' || name === 'centro' || name === 'dispersion') {
    const areas = [60,80,100,120,value]
    return <div className="sample-bars" role="img" aria-label={'Superficies en metros cuadrados: '+areas.join(', ')}>
      {areas.map((area,i)=><span key={i}><i style={{height: (area/Math.max(...areas))*43+'px'}}/><small>{area}</small></span>)}
    </div>
  }
  if (name === 'distribucion-eda') return <DistributionPreview lastArea={value}/>
  if (name === 'distribuciones') {
    const x = z => 130 + 29*z
    const y = z => 52 - 43*Math.exp(-z*z/2)
    const points = (a,b) => Array.from({length:65},(_,i)=>{const z=a+(b-a)*i/64;return [x(z),y(z)].join(',')}).join(' ')
    return <svg className="sample-plot" viewBox="0 0 260 72" role="img" aria-label={'Intervalo central desde '+(100-20*value)+' hasta '+(100+20*value)}>
      <polygon points={x(-value)+',52 '+points(-value,value)+' '+x(value)+',52'} fill="#d5ba85"/>
      <polyline points={points(-4,4)} fill="none" stroke="#495d52" strokeWidth="2"/><path d="M10 52h240" stroke="#696962"/>
      {[-value,0,value].map(z=><text key={z} x={x(z)} y="66" textAnchor="middle">{100+20*z}</text>)}
    </svg>
  }
  if (name === 'correlacion') {
    return <svg className="sample-plot" viewBox="0 0 272 90" role="img" aria-label={'Habitaciones según superficie: 1, 2, 3, 3 y '+value}>
      <path d="M28 7v60h220" stroke="#696962" fill="none"/>
      {[1,3,6].map(n=><text key={n} x="18" y={66-n*8}>{n}</text>)}
      {[1,2,3,3,value].map((n,i)=><g key={i}><circle cx={46+i*45} cy={63-n*8} r="4" fill={i===4?'#a24e31':'#467260'}/><text x={46+i*45} y="81" textAnchor="middle">{60+20*i} m²</text></g>)}
    </svg>
  }
  return null
}
