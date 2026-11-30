import React from 'react'

const paths = {
  folder: <path d="M3 6h6l2 3h10v11H3zM3 6V4h6l2 2h10v3"/>,
  menu: <path d="M3 8h18M7 15h14"/>,
  book: <><path d="M3 4.8c3.4-.9 6.1-.2 9 1.7 2.9-1.9 5.6-2.6 9-1.7v14.4c-3.4-.9-6.1-.2-9 1.7-2.9-1.9-5.6-2.6-9-1.7zM12 6.5v14.4"/><path d="M6 8.4c1.2 0 2.2.3 3.4 1m5.2 0c1.2-.7 2.2-1 3.4-1"/></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
  list: <><path d="M9 6h12M9 12h12M9 18h12"/><path d="M3 6h1M3 12h1M3 18h1"/></>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  leaf: <><path d="M20 3C7 3 3 7 5 14s13 8 15-11Z"/><path d="M3 21 15 9"/></>,
  shelves: <><path d="M4 4h4v16H4zM10 4h4v16h-4zM16 6l3-1 4 14-3 1z"/></>,
  code: <><path d="m8 8-4 4 4 4m8-8 4 4-4 4M14 5l-4 14"/></>,
  bookmark: <path d="M6 3h12v18l-6-4-6 4z"/>,
  flask: <><path d="M9 3h6m-5 0v7L4 20h16l-6-10V3M8 15h8"/></>,
  layers: <><path d="m3 8 9-5 9 5-9 5zM4 13l8 4 8-4M4 17l8 4 8-4"/></>
}
export function Icon({name,size=20}) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}
