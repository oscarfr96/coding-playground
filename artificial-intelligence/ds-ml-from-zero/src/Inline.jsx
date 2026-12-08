import React from 'react'

export default function Inline({text}) {
  return text.split(/(\*\*[^*]+\*\*|\^\^[^^]+\^\^|`[^`]+`)/g).map((part,i)=>{
    if(i % 2 === 0) return part
    if(part.startsWith('**')) return <strong key={i}>{part.slice(2,-2)}</strong>
    if(part.startsWith('^^')) return <em className="key-point" key={i}>{part.slice(2,-2)}</em>
    return <code key={i}>{part.slice(1,-1)}</code>
  })
}
