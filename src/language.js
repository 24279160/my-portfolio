import {createContext, createElement, useContext} from 'react'

export const LanguageContext=createContext({en:false,alternate:'/en/'})
export function useEnglish(){return useContext(LanguageContext).en}
export function LanguageSwitch(){
  const {en,alternate,toggle}=useContext(LanguageContext)
  return createElement('a',{className:'language',href:alternate,lang:en?'zh-Hant':'en',
    'aria-label':en?'切換為繁體中文':'Switch to English',onClick:toggle},en?'繁中':'EN')
}
