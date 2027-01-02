import {useEffect, useRef, useState} from 'react'

// Four illustrated situations. They are not transcripts or four separate interviewees.
const people = [
  {
    label:['所有求職者','All job seekers'],
    heading:['工作地點還沒決定','Location still open'],
    note:['有些人想先比較薪資和班別，再決定願意花多少時間通勤。一開始就得選地區，反而可能錯過合適的工作。','Some people want to compare pay and shifts before deciding how far to commute. Choosing an area first could hide a suitable job.']
  },
  {
    label:['畢業求職者','Graduates looking for work'],
    heading:['收藏了幾個職缺，履歷適合哪一個？','Which saved job fits this résumé?'],
    note:['剛開始找工作，還在摸索職涯方向。即使已經收藏感興趣的職缺，也不確定履歷上的專題和實習經驗是否符合要求。','New graduates exploring career options may have saved interesting roles but still be unsure how their projects and internships match each job.']
  },
  {
    label:['回來找工作的人','Returning job seekers'],
    heading:['履歷還停在上一次求職','Last updated during the previous job hunt'],
    note:['有些人找到工作後就很少更新履歷。準備轉職時，才發現這幾年負責的專案、累積的技能和成果都還沒寫進去。','Some people stop editing their résumé after landing a job. When they return, recent projects, skills and achievements are still missing.']
  },
  {
    label:['研究所畢業生','Graduate school alumni'],
    heading:['畢業了，履歷還是入學前的版本','The résumé predates graduate school'],
    note:['部分研究生工作一段時間後回校進修。畢業再找工作時，履歷裡已有工作經歷，卻可能還少了最新學歷、研究成果和專業技能。','People who return to school after working may have listed their job experience but left out their new degree, research and specialist skills.']
  }
]

export function JobAudienceTable({en=false}) {
  const t=(zh,eng)=>en?eng:zh
  const table=useRef(null)
  const [active,show]=useState(null)
  const open=active!==null

  useEffect(()=>{
    if(!open)return
    function close(){show(null)}
    function outside(event) {
      const target=event.target.closest?.('.ja-person')
      if(!target||!table.current?.contains(target))close()
    }
    function escape(event){if(event.key==='Escape')close()}
    document.addEventListener('keydown',escape)
    document.addEventListener('pointerdown',outside,true)
    document.addEventListener('focusin',outside)
    window.addEventListener('blur',close)
    return ()=>{
      document.removeEventListener('keydown',escape)
      document.removeEventListener('pointerdown',outside,true)
      document.removeEventListener('focusin',outside)
      window.removeEventListener('blur',close)
    }
  },[open])

  function person(i) {
    const {label,heading,note}=people[i]
    const id='job-person-'+i
    const selected=active?.index===i
    const pinned=selected&&active.pin
    function reveal(event,pin) {
      const rect=event.currentTarget.getBoundingClientRect()
      const top=rect.top-80, bottom=window.innerHeight-rect.bottom
      show({index:i,pin,below:top<(en?215:188)&&bottom>top})
    }
    return <div className="ja-person" data-index={i} key={id}
      onPointerLeave={e=>{
        if(e.pointerType!=='touch' && selected && !pinned && !e.currentTarget.querySelector('button').matches(':focus-visible'))show(null)
      }}>
      <button type="button" id={id} className="ja-target" aria-expanded={selected}
        aria-controls={id+'-bubble'} aria-describedby={id+'-bubble'}
        onPointerEnter={e=>{if(e.pointerType!=='touch'&&!active?.pin)reveal(e,false)}}
        onFocus={e=>{if(!selected&&e.currentTarget.matches(':focus-visible'))reveal(e,false)}}
        onBlur={()=>{if(selected)show(null)}}
        onClick={e=>{if(pinned)show(null);else reveal(e,true)}}>
        <span className="ja-portrait" aria-hidden="true">
          <span className="ja-face">
            <img src="/images/JobAudience.png" alt="" loading="lazy" decoding="async" width="1254" height="1254"/>
          </span>
          <span className="ja-dot">{pinned?'×':'•••'}</span>
        </span>
        <span className="ja-name">{t(...label)}</span>
      </button>
      <div id={id+'-bubble'} className="ja-bubble" role="tooltip" hidden={!selected} data-below={selected&&active.below}>
        <strong className="ja-head">{t(...heading)}</strong>
        <span className="ja-note">{t(...note)}</span>
      </div>
    </div>
  }
  const rows=[
    [t('兼差打工搜尋','Part-time job search'),[0],
     t('地點還沒決定時，可先選職類、略過地點，看過職缺後再縮小範圍。','Let people select a job category, skip location and narrow the area after browsing.')],
    [t('AI 履歷健檢入口','AI résumé review entry'),[1],
     t('直接帶入剛選好的履歷，讓求職者從「我的收藏」指定要比對的職缺。','Carry the selected résumé into the review and let applicants choose a target from Saved Jobs.')],
    [t('履歷更新提醒','Résumé update reminders'),[2,3],
     t('履歷滿 365 天沒更新時提醒。求職者可以先完成應徵，稍後再補上新經歷。','Show a reminder after 365 days without an update. Applicants can submit first and add recent experience later.')]
  ]
  return <>
    <h3 className="jp-work" id="job-features">{t('我負責的三項功能','Three features I planned')}</h3>
    <div className="ja-hint">
      <span className="ja-mouse">{t('將游標移到頭像，看看他們找工作時遇到的問題。點一下可固定說明。','Hover over a portrait to see a job seeker’s situation. Click to pin it.')}</span>
      <span className="ja-touch">{t('點頭像查看求職情境，再點一次收起。','Tap a portrait to read the scenario. Tap again to close.')}</span>
    </div>
    <table className="jp-needs" aria-labelledby="job-features" ref={table}>
      <thead>
        <tr>
          <th scope="col">{t('負責功能','Feature')}</th>
          <th scope="col">{t('主要使用對象','Primary audience')}</th>
          <th scope="col">{t('我怎麼規劃','What I planned')}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([feature,group,plan])=>
          <tr key={feature} data-reading={group.includes(active?.index)}>
            <th scope="row">{feature}</th>
            <td data-label={t('主要對象','For')}>{group.map(person)}</td>
            <td>{plan}</td>
          </tr>
        )}
      </tbody>
    </table>
    <p className="jp-audience-note">{t('人物為示意插畫，情境依使用者回饋與暑期規劃時觀察到的需求整理。其他符合條件的求職者也能使用這些功能。','Illustrated scenarios reflect user feedback and needs identified during summer planning. Other eligible job seekers can use these features too.')}</p>
  </>
}
