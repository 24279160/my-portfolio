import { useEnglish, LanguageSwitch } from './language.js'
export {default as Footer} from './Contact.jsx'
export function Header({page='home'}){
 const en=useEnglish()
 const t=(zh,english)=>en?english:zh
 const home=page==='home'
 const root=home?'':en?'/en/':'/'
 return <header className="head">
 <div className="frame header-inner">
 <a className="brand" href={root+'#top'} aria-label={t('鄭人豪，回首頁','Ren Hao Zheng, home')}><b>RH</b><span>REN HAO</span></a>
 <nav aria-label={t('主要導覽','Main navigation')}>
 <i aria-hidden="true" className="nav-trace"/>
 <a href={root+'#about'}>{t('工作經歷','Experience')}</a>
 <a href={root+'#selected'}>{t('精選作品','Work')}</a>
 <a href={root+'#projects'}>{t('文件範例','Samples')}</a>
 <a href={home?'#methods':root+'notes/'} aria-current={page==='notes'?'page':undefined}>{t('工作筆記','Work notes')}</a>
 <a className="contact" href="#contact">{t('聯絡我','Contact')} <span aria-hidden="true">↗</span></a><LanguageSwitch/>
 </nav></div></header>
}
