import React from 'react'

export default function ChapterArt({id}) {
  return <img className="chapter-doodle" src={'/illustrations/tinta/'+id+'.webp'} width="400" height="400" alt="" draggable="false"/>
}
