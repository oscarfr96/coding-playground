import React from 'react'
import {apiFiles} from './extra'
import {Icon} from './visuals'

const root = {name:'tasaciones', children:[]}
apiFiles.forEach((file,index) => {
  let folder = root
  const parts = file.path.split('/')
  parts.forEach((name,position) => {
    if(position === parts.length-1) {folder.children.push({name,index}); return}
    let child = folder.children.find(item=>item.name===name && item.children)
    if(!child) {child={name,children:[]}; folder.children.push(child)}
    folder=child
  })
})

function Folder({folder,selected,onSelect}) {
  const items = [...folder.children].sort((a,b)=>Number(Boolean(b.children))-Number(Boolean(a.children)) || a.name.localeCompare(b.name))
  return <li className="ide-folder"><details open>
    <summary><Icon name="folder" size={15}/><span>{folder.name}</span></summary>
    <ul>{items.map(item=>item.children?
      <Folder key={item.name} folder={item} selected={selected} onSelect={onSelect}/>:
      <li key={item.name}><button type="button" className="ide-file" aria-label={apiFiles[item.index].path} aria-pressed={selected===item.index} onClick={()=>onSelect(item.index)}>
        <span className="python-file-icon" aria-hidden="true">py</span><span>{item.name}</span>
      </button></li>
    )}</ul>
  </details></li>
}

export default function FileTree({selected,onSelect}) {
  return <nav className="ide-explorer" aria-label="Archivos del ejemplo FastAPI">
    <div className="ide-explorer-heading">Explorador</div>
    <ul className="ide-tree"><Folder folder={root} selected={selected} onSelect={onSelect}/></ul>
  </nav>
}
