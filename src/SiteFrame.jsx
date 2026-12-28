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
 <a href={root+'#projects'}>{t('工作文件','Samples')}</a>
 <a href={root+'#methods'}>{t('AI 協作','AI workflow')}</a>
 <a className="contact" href="#contact">{t('聯絡我','Contact')} <span aria-hidden="true">↗</span></a><LanguageSwitch/>
 </nav></div></header>
}
