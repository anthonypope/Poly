import React from 'react'
import { createRoot } from 'react-dom/client'
import Configurator from './Configurator'

function AutoHeight(){
  React.useEffect(()=>{
    const post=()=>{const h=document.documentElement.scrollHeight; window.parent?.postMessage({type:'POLYMET_HEIGHT',height:h},'*')}
    post(); const ro=new ResizeObserver(post); ro.observe(document.body); const t=setInterval(post,1000); return()=>{ro.disconnect(); clearInterval(t)}
  },[]); return null
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AutoHeight />
    <div className='wrap'>
      <Configurator />
    </div>
  </React.StrictMode>
)
