// The schedule is illustrative. One grid unit is half a working day.
function timeline(en) {
 const t=(zh,english)=>en?english:zh
 const build=t('第 2 週，預估 3.5 人日','Week 2 · 3.5 person-days')
 const ready=t('確認畫面流程與既有 API 的回傳內容。','Agree on the screens and check the existing API responses.')
 return [
  {
   start:0,span:4,title:t('需求確認','Scope'),owner:t('產品經理','Product manager'),
   timing:t('第 1 週前兩天','Week 1 · days 1–2'),
   needs:t('先確認一般場與邀請場的參加資格。','Clarify eligibility for open and invitation-only events.'),
   goal:t('在 PRD 列出可送出的條件與驗收案例，沿用既有後台和 API。','Document submission rules and acceptance tests in the PRD. Reuse the current admin tools and API.')
  },
  {
   start:4,span:6,title:t('流程與原型','Flow & UI'),owner:t('產品經理、設計師','Product manager and designer'),
   timing:t('第 1 週後三天','Week 1 · days 3–5'),
   needs:t('確認本次開發範圍與報名規則。','Agree on scope and registration rules.'),
   goal:t('用流程圖和原型走過拒絕相機權限、手動輸入及改填通行碼的步驟。','Test the prototype against the flow for denied camera access, manual input and changing a code.')
  },
  ...['Android','iOS'].map(platform=>({
   start:10,span:7,title:platform,owner:t(platform+' 工程師 1 位','One '+platform+' engineer'),
   timing:build,needs:ready,
   goal:t('串接掃碼、手動輸入及報名驗證。交付可測試的 '+platform+' 版本。','Connect scanning, manual entry and registration checks in a testable '+platform+' build.')
  })),
  {
   start:17,span:9,title:t('測試與修正','QA & fixes'),owner:t('QA、產品經理、雙平台工程師','QA, product manager and mobile engineers'),
   timing:t('第 2 週末至第 3 週','Late week 2 through week 3'),
   needs:t('兩個平台都交付可測版本，備妥測試帳號與場次。','Prepare test accounts, events and a build for each platform.'),
   goal:t('在兩個平台驗證未受邀後改填、逾時重試與重複報名，修正後再測一次。','Test rejected invitations, retries and duplicate entries on both platforms. Retest each fix.')
  },
  {
   start:26,span:14,title:t('版本送審','Submission'),owner:t('產品經理、雙平台工程師','Product manager and mobile engineers'),
   timing:t('第 3 至 4 週','Weeks 3–4'),
   needs:t('雙平台通過驗收，確認送審版本與更新說明。','Verify both builds and confirm version numbers and release notes.'),
   goal:t('分別送交 Google Play 與 App Store 審查，追蹤審查結果並預留修正時間。','Submit to Google Play and the App Store, track the review and leave time for revisions.')
  }
 ]
}

export default function WorkPlan({en,task,onTask}){
 const t=(zh,english)=>en?english:zh
 const list=timeline(en),active=list[task]
 return <div className="work-plan">
   <div className="plan-axis" aria-hidden="true">
    <strong>{t('工作項目','Task')}</strong>
    {[1,2,3,4].map(n=><span key={n}>W{n}</span>)}
   </div>
   <div role="group" aria-label={t('四週模擬排程，選擇工作項目查看詳情','Four-week sample plan. Select a task for details.')}>
    {list.map(({title,timing,start,span},i)=>
     <button key={i} type="button" className="plan-row" id={'plan-task-'+i}
       aria-pressed={i===task} aria-label={title+' · '+timing} aria-controls="plan-detail" onClick={()=>onTask(i)}>
       <span>{title}</span>
       <span className="plan-track" aria-hidden="true">
        <span style={{gridColumn:(1+start)+' / span '+span}}/>
       </span>
     </button>)}
   </div>
   <div className="plan-detail" id="plan-detail" aria-live="polite" aria-atomic="true">
    <h4>{active.title} <span>{active.timing}</span></h4>
    <dl>
      <dt>{t('負責','Owner')}</dt><dd>{active.owner}</dd>
      <dt>{t('前提','Needs')}</dt><dd>{active.needs}</dd>
      <dt>{t('交付','Output')}</dt><dd>{active.goal}</dd>
    </dl>
   </div>
 </div>
}
