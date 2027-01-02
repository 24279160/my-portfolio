import insightSkin from '../styles/jobInsights.css?inline'
import prioritySkin from '../styles/jobStrategy.css?inline'
import { Priorities, ResumeValue, FollowThrough } from '../JobStrategy.jsx'
import { Tradeoffs, Evaluation } from '../DecisionReview.jsx'
import jobSkin from '../styles/job17.css?inline'
import pickerSkin from '../styles/jobpicker.css?inline'
import applySkin from '../styles/jobapply.css?inline'
import storeJobStyles from '../styles/storejob8.css?inline'
import CaseIntro from '../CaseIntro.jsx'
import { useEnglish } from '../language.js'
import { CaseNav } from '../Widgets.jsx'
import { JobChoice, ResumeReminder } from '../JobDemos.jsx'

export default function Job() {
  const en = useEnglish()
  const t = (zh, english) => en ? english : zh
  return (
<div id="reader" lang={en ? "en" : "zh-Hant"}>
<style>{storeJobStyles+jobSkin+pickerSkin+applySkin+prioritySkin+insightSkin}</style>
<header className="bar wrap"><b>RH</b><span>{t("鄭人豪 / 1111 求職 App", "Ren Hao Zheng / 1111 Job App")}</span><a href={en?"/en/":"/"}>{t("回首頁 ↗", "Home ↗")}</a></header><CaseNav id="job"><a href="#overview">{t("概覽", "Overview")}</a><a href="#job-priorities">{t("暑期規劃", "Priorities")}</a><a href="#entry">{t("健檢入口", "Entry")}</a><a href="#target">{t("職缺改選", "Job selection")}</a><a href="#reminder">{t("更新提醒", "Reminders")}</a><a href="#delivery">{t("交付與驗收", "Delivery")}</a><a href="#evaluation">{t("成效驗證", "Evaluation")}</a></CaseNav><main className="wrap">
<CaseIntro id="job" en={en} />

<Priorities />
<section id="entry">
<div className="eyebrow"><span className="idx">03</span>Entry</div>
<div>
<h2>{t("為什麼省去重選履歷，卻保留選職缺？", "Why keep the job choice when the résumé is already selected?")}</h2>
<p>{t("我從「我的履歷」試走健檢流程時，發現求職者明明點了某份履歷，下一步還得再選一次。我規劃把這份履歷直接帶入 App 原生視窗，顯示名稱供確認。選錯時，關閉視窗就能回到履歷列表。", "When I tried the AI review from My Résumés, the next screen asked me to select the résumé I had just tapped. I proposed carrying that résumé into a native dialog that shows its name. If applicants picked the wrong one, they could close the dialog and return to the list.")}</p>
<p>{t("同一份履歷可能拿來投不同工作，光靠履歷卡還看不出這次要比對哪個職缺。我保留了選擇職缺的步驟，除了用關鍵字或職類搜尋，也能從「我的收藏」直接挑選存好的職缺。", "One résumé can fit several jobs. The résumé card alone can’t tell us which one the applicant wants to compare it with. I kept the job selection step and added Saved Jobs alongside keyword and category search.")}</p>
<Tradeoffs project="job" />
<a className="sj-review" href="#interactive">{t("從履歷卡試用 AI 健檢", "Try AI review from a résumé card")} <span aria-hidden="true">↓</span></a></div></section>

<section id="target">
<div className="eyebrow"><span className="idx">04</span>Selection</div>
<div>
<h2>{t("從「我的收藏」選擇職缺，確認後才更換健檢目標", "Change the target only after confirmation")}</h2>
<p>{t("這個步驟只需要選一筆職缺。我和設計師決定沿用原本的收藏順序，這次先不加入資料夾和清單內搜尋。", "Applicants only need one listing here. The designer and I kept the original order of saved jobs and left folders and in-list search out of this release.")}</p>
<p>{t("從履歷卡開啟「AI 健檢」，先在「我的收藏」確認一份職缺。再改選另一份，這次先按返回，看看原本的健檢目標是否保留。", "Open an AI review from a résumé card and confirm a job in Saved Jobs. Select another one, then go back before confirming. Does the original job stay selected?")}</p>
<JobChoice />
<p>{t("我把「暫選」和「已確認」分開寫進規格。只有按下「選擇職缺」，新職缺才會取代原本的健檢目標。", "I specified separate pending and confirmed choices. A new job only replaces the original target once the applicant selects “Select job”.")}</p></div></section>

<section id="reminder">
<div className="eyebrow"><span className="idx">05</span>Reminders</div>
<div>
<h2>{t("履歷更新提醒｜先完成應徵，稍後再更新", "Let people apply first and update later")}</h2>
<p>{t("從問卷回饋中，我注意到兩種重新整理履歷的時機。有人找到工作後就暫停更新，等到準備轉職才補上這幾年的經歷。也有人工作一段時間後回學校念研究所，直到畢業求職才重新打開履歷。", "Two patterns stood out in the survey feedback. Some people stopped updating their résumé once they found work and filled in the gaps when they next changed jobs. Others worked for a while, went to graduate school and revisited their résumé when they were about to graduate.")}</p>
<p>{t("我想讓求職者有機會補上這段時間累積的經驗。履歷只寫到入學前的工作，企業搜尋人才時，就可能漏掉在研究期間學會相關技能的人。", "I wanted to give applicants a chance to add their recent experience. When a résumé ends at the last job before graduate school, recruiters may miss relevant skills the applicant learned through research.")}</p>
<ResumeValue />
<p>{t("求職者點下「我要應徵」時，提醒他檢查履歷很有用，但要求他當場改完，也可能讓他放棄投遞。我把門檻訂為 365 天，分別規劃首頁、履歷列表和應徵流程的提醒時機與頻率，並保留直接送出的選擇。", "A reminder at the point of application can help, but forcing an edit can cost someone the application. I set a 365-day threshold, defined the timing and frequency on the home screen, résumé list and application form, and kept submission available.")}</p>
<ul className="sj-list">
  <li><b>{t("投遞時收到提醒。", "While applying. ")}</b>{t("求職者可以先完成應徵，稍後再更新履歷。", "Applicants can defer the update and finish applying.")}</li>
  <li><b>{t("同一帳號有兩份舊履歷。", "Two outdated résumés on one account. ")}</b>{t("試著更新其中一份，比較儲存失敗與成功後，三個入口的提醒和另一份履歷的日期有什麼變化。", "Try saving one of them. Compare all three reminders and the other résumé’s date after a failed save and a successful one.")}</li>
</ul>
<ResumeReminder />
<p>{t("驗收時，我把「略過」和「更新成功」分開檢查。略過只讓這次應徵繼續，其他入口仍會提醒。儲存成功後，首頁、履歷列表與應徵流程才會一起解除提醒。", "I tested deferring and saving separately. Skipping the reminder lets the application continue. Only a successful save clears the reminders on the home screen, résumé list and application form.")}</p>
<a className="sj-review" href={en?"/en/workflow/#review":"/workflow/#review"}>{t("看我怎麼驗證 AI 產出的規格與原型", "See how I check AI-assisted specs and prototypes")} <span aria-hidden="true">→</span></a></div></section>

<section id="delivery">
<div className="eyebrow"><span className="idx">06</span>Delivery</div>
<div>
<h2>{t("跨部門協作與版本驗收", "Team responsibilities and release checks")}</h2>
<dl className="results">
  <div><dt>{t("工程協作", "Implementation")}</dt><dd>{t("我和工程師盤點既有 API，確認可以沿用網頁版的健檢服務。App 團隊負責串接，這次無須新增後台欄位或 API。", "I reviewed the existing APIs with engineers. The app could reuse the web review service, so the app team integrated it without new backend fields or endpoints.")}</dd></div>
  <div><dt>{t("團隊分工", "Team roles")}</dt><dd>{t("我撰寫操作規格、例外處理與驗收條件，設計師完成介面，QA 依規格撰寫測試案例並執行測試。", "I wrote the interaction rules, exception handling and acceptance criteria. Designers created the interface, and QA wrote and ran the test cases.")}</dd></div>
  <div><dt>{t("健檢驗收", "Review checks")}</dt><dd><ul className="sj-list">
    <li>{t("已確認 A，暫選 B 後取消，畫面和送出的職缺都要維持 A。", "After confirming A, selecting B and cancelling, the screen and the submitted request must both show A.")}</li>
    <li>{t("連續點擊只啟動一次，避免重複扣次。啟動失敗時保留已選履歷與職缺，讓求職者重試。", "Repeated taps must use only one review credit. If startup fails, keep the selected résumé and job for a retry.")}</li>
  </ul></dd></div>
  <div><dt>{t("提醒驗收", "Reminder checks")}</dt><dd><ul className="sj-list">
    <li>{t("儲存成功後，同一帳號的三處提醒一起消失，另一份履歷的日期維持不變。", "A successful save clears the reminders across all three screens for that account. The other résumé keeps its original date.")}</li>
    <li>{t("儲存失敗，提醒與原本的履歷日期都要保留。", "A failed save leaves both the reminders and the original dates intact.")}</li>
  </ul></dd></div>
  <div><dt>{t("回歸檢查", "Regression tests")}</dt><dd>{t("這次只改「我的履歷」的健檢入口。我把主動應徵與應徵匣的既有入口列入回歸檢查，確認原有流程可以照常使用。", "Only the review entry point in My Résumés changed. I included the application flow and application inbox in regression checks to protect their existing behavior.")}</dd></div>
</dl>


<a className="notes-cross" href={en?'/en/notes/prd/#acceptance':'/notes/prd/#acceptance'}><small>{t('延伸閱讀　／　產品規劃','More on product planning')}</small><strong>{t('從職缺改選到驗收條件，我如何撰寫 PRD','Writing acceptance criteria for a change of job')} <span aria-hidden="true">↗</span></strong></a>
</div></section>
<section id="evaluation">
<div className="eyebrow"><span className="idx">07</span>Evaluation</div>
<div>
<h2>{t("從健檢啟動到完成應徵的驗證規劃","Measuring progress from review to application")}</h2>
<Evaluation project="job" />
<FollowThrough />
</div></section></main>
<footer className="wrap subnav"><a href={en?"/en/#card-job":"/#card-job"}>{t("← 精選作品", "← Selected work")}</a><a href={en?"/en/#projects":"/#projects"}>{t("文件範例", "Work samples")}</a><a href={en?"/en/bus-plus/":"/bus-plus/"}>{t("下一篇 Bus+ →", "Next · Bus+ →")}</a></footer></div>
  )
}
