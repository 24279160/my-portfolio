import { createRoot, hydrateRoot } from 'react-dom/client'
import { StrictMode } from 'react'
import App from './App.jsx'
import { identify,pages } from './pages.js'
import './index.css'

const root=document.getElementById('root')
const page=root.dataset.page||identify(location.pathname)
const content=<StrictMode><App page={page}/></StrictMode>
if (root.hasChildNodes()) hydrateRoot(root, content)
else {
  document.title=pages[page].title
  document.documentElement.lang=page.startsWith('en')?'en':'zh-Hant-TW'
  createRoot(root).render(content)
  if(location.hash)requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView())
}
