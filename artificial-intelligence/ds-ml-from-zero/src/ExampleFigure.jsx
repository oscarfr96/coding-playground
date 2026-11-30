import React from 'react'

// These figures describe the selected input. Hand-edited code has its own console.
export function ExampleFigure({name, choice}) {
  const value = Number(choice)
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
  if (name === 'describe' || name === 'centro') {
    const areas = [60,80,100,120,value]
    return <div className="sample-bars" role="img" aria-label={'Superficies en metros cuadrados: '+areas.join(', ')}>
      {areas.map((area,i)=><span key={i}><i style={{height: (area/Math.max(...areas))*43+'px'}}/><small>{area}</small></span>)}
    </div>
  }
  if (name === 'dispersion') {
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
