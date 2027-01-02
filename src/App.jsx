import { Footer } from './SiteFrame.jsx'
import decisions from './styles/decisions.css?inline'
import shared from './styles/shared.css?inline'
import {useSiteMotion} from './site-motion.js'
import motionStyles from './styles/motion.css?inline'
import {useReadingMotion} from './reading-motion.js'
import { useEffect, useRef, useState, useLayoutEffect } from 'react'
import {LanguageContext} from './language.js'
import {pages,basePage,localeKey} from './pages.js'
import {AiNote,SummerNote,CampaignNote,WireNote,PrdNote,InterviewNote,ScheduleNote,NoteArchive} from './WorkNotes.jsx'
import archiveStyles from './styles/archive.css?inline'
import newNotesStyles from './styles/new-notes.css?inline'
import fieldStyles from './styles/field.css?inline'
import notesStyles from './styles/notes.css?inline'
import Workflow from './Workflow.jsx'
import updates from './styles/collection.css?inline'
import v8 from './styles/v8.css?inline'
import Home from './Home.jsx'
import ActorCore from './cases/ActorCore.jsx'
import ContentStore from './cases/ContentStore.jsx'
import PoliceXR from './cases/PoliceXR.jsx'
import Job from './cases/Job.jsx'
import BusPlus from './cases/BusPlus.jsx'
import busStyles from './styles/bus.css?inline'
import home from './styles/home.css?inline'
import intro from './styles/intro.css?inline'
import reader from './styles/reader.css?inline'
import actor from './styles/actor.css?inline'
import store from './styles/store.css?inline'
import xr from './styles/xr.css?inline'
import job from './styles/job.css?inline'
import extra from './styles/extra.css?inline'

const views={home:Home,interviews:InterviewNote,schedule:ScheduleNote,notes:NoteArchive,ai:AiNote,wire:WireNote,prd:PrdNote,summer:SummerNote,campaign:CampaignNote,workflow:Workflow,actor:ActorCore,store:ContentStore,xr:PoliceXR,job:Job,bus:BusPlus}
const styles={home,interviews:home,schedule:home,notes:home,ai:home,wire:home,prd:home,summer:home,campaign:home,workflow:home,en:home,actor,store,xr,job,bus:store}
export default function App({page:initial}) {
 const page=basePage(initial)
 useReadingMotion(page)
 const [en,setEnglish]=useState(initial.startsWith('en'))
 useSiteMotion(page,en)
 const pending=useRef(null)
 const alternate=pages[localeKey(page,!en)].path
 const Component=views[page]
 const isCase=!['home','ai','workflow','summer','campaign','notes','wire','prd','interviews','schedule'].includes(page)
 function toggle(event){
   if (event.metaKey||event.ctrlKey||event.shiftKey||event.altKey) return
   event.preventDefault()
   const blocks=[...document.querySelectorAll('main section[id],main article[id],main .decision-review,main .review-plan,main [data-figure],#contact,#interactive,#interactive2,.xr-interactive,.bus-lab,.offer-figure')]
   const anchor=document.querySelector('main .lab-box')
   const inLab=anchor && anchor.getBoundingClientRect().top<=135 && anchor.getBoundingClientRect().bottom>165
   const block=inLab?anchor:(blocks.filter(x=>x.getBoundingClientRect().top<=155 && x.getBoundingClientRect().bottom>85).at(-1) || blocks.find(x=>x.getBoundingClientRect().top>0 && x.getBoundingClientRect().top<240))
   const y=block?.getBoundingClientRect().top??0
   pending.current={block,y}
   setEnglish(!en)
 }
 useLayoutEffect(()=>{
   const saved=pending.current
   if(!saved)return
   pending.current=null
   const id=localeKey(page,en)
   const root=document.getElementById('root')
   const fragment=page==='notes'?(root.dataset.noteHash??location.hash).slice(1):saved.block?.id || saved.block?.closest('section[id]')?.id || ''
   const route=pages[id].path+(root.dataset.from?'?from='+root.dataset.from:location.search)+(fragment?'#'+fragment:'')
   document.documentElement.lang=en?'en':'zh-Hant-TW'
   document.title=pages[id].title
   root.dataset.page=id
   if(location.protocol==='http:'||location.protocol==='https:')history.replaceState(history.state,'',route)
   else document.dispatchEvent(new CustomEvent('portfolio-language',{detail:{route,en}}))
   if(saved.block?.isConnected)window.scrollBy(0,saved.block.getBoundingClientRect().top-saved.y)
 },[en,page])
 useEffect(()=>{
   // Use native page history and anchors. Only the horizontal section menu is adjusted.
   const holder=document.querySelector(isCase?'nav .links':'.head nav')
   if(!holder)return
   const items=[...holder.querySelectorAll('a[href^="#"]')].map(link=>({link,target:document.getElementById(link.hash.slice(1))})).filter(x=>x.target)
   let frame, current
   function update(){
     frame=0
     const offset=Math.min(190,window.innerHeight/3)
     const last=window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-2
     const active=last?items.at(-1):items.filter(entry=>entry.target.getBoundingClientRect().top<=offset).at(-1)
     if(active===current)return
     current?.link.removeAttribute('aria-current')
     current=active
     if(!active)return
     const link=active.link
     link.setAttribute('aria-current','location')
     if(!isCase)return
     const x=link.getBoundingClientRect().left-holder.getBoundingClientRect().left
     if(x<1||x+link.offsetWidth>holder.clientWidth-6)holder.scrollLeft+=x-Math.max(0,(holder.clientWidth-link.offsetWidth)/2)
   }
   const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)}
   update()
   window.addEventListener('scroll',schedule,{passive:true})
   window.addEventListener('resize',schedule)
   return ()=>{current?.link.removeAttribute("aria-current");cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule)}
 },[isCase,en])
 return <LanguageContext.Provider value={{en,alternate,toggle}}>
   <style>{styles[page]+(isCase?reader:'')+extra+(page==='bus'?busStyles:'')+intro+v8+motionStyles+shared+notesStyles+archiveStyles+newNotesStyles+fieldStyles+(isCase?decisions:'')+updates}</style>
   <a className="skip" href={isCase?'#overview':'#intro'}>{en?'Skip to content':'跳至主要內容'}</a>
   <i aria-hidden="true" className="read-progress"/>
   <Component/>
   {isCase&&<Footer/>}
 </LanguageContext.Provider>
}
