import React from 'react'

const positions = {
  introduccion: '0% 0%',
  python: '50% 0%',
  estadistica: '100% 0%',
  eda: '0% 100%',
  glosario: '50% 100%',
  extra: '100% 100%'
}

export default function ChapterArt({id}) {
  if(id==='regresion-lineal'||id==='regresion-logistica') return <div className="chapter-doodle regression-doodle" style={{backgroundPosition:id==='regresion-lineal'?'0% 50%':'100% 50%'}} aria-hidden="true"/>
  return <div className="chapter-doodle" style={{backgroundPosition:positions[id]}} aria-hidden="true"/>
}
