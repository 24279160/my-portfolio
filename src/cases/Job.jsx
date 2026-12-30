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
<style>{storeJobStyles+jobSkin+pickerSkin+applySkin}</style>
<header className="bar wrap"><b>RH</b><span>{t("鄭人豪 / 1111 求職 App", "Ren Hao Zheng / 1111 Job App")}</span><a href={en?"/en/":"/"}>{t("回首頁 ↗", "Home ↗")}</a></header><CaseNav id="job"><a href="#overview">{t("概覽", "Overview")}</a><a href="#entry">{t("健檢入口", "Entry")}</a><a href="#target">{t("職缺改選", "Job selection")}</a><a href="#reminder">{t("更新提醒", "Reminders")}</a><a href="#delivery">{t("交付與驗收", "Delivery")}</a></CaseNav><main className="wrap">
<CaseIntro id="job" en={en} />

<section id="entry">
<div className="eyebrow"><span className="idx">02</span>Entry</div>
<div>
<h2>{t("省去重選履歷，保留選擇職缺的彈性", "Keep the résumé and let applicants choose the job")}</h2>
<p>{t("求職者點了哪張履歷卡，App 就知道他要健檢哪份履歷。但同一份履歷可能拿來應徵產品經理，也可能用來應徵專案經理，兩份工作要強調的經驗不同。", "The résumé card already tells the app which résumé to review. The same résumé could go to a product manager or a project manager opening, though, and each job calls for different experience.")}</p>
<div className="flowbox" aria-label={t("從履歷列表啟動健檢的流程比較", "Comparing the review flow from My Résumés")}>
<div className="flowline"><strong>{t("原流程", "Before")}</strong><span>{t("點選履歷健檢", "Start AI review")}</span><i>→</i><del>{t("重選履歷", "Choose résumé again")}</del><i>→</i><span>{t("選擇職缺", "Pick a job")}</span></div>
<div className="flowline active"><strong>{t("改版後", "After")}</strong><span>{t("點選履歷健檢", "Start AI review")}</span><i>→</i><span>{t("帶入履歷，選擇職缺", "Use selected résumé and pick a job")}</span></div></div>
<ul className="sj-list">
  <li><b>{t("自動帶入履歷。", "Carry the résumé forward. ")}</b>{t("我提出用 App 原生視窗取代原本的內嵌網頁，直接顯示履歷名稱。選錯時，關閉視窗就能回到列表。", "I proposed replacing the embedded page with a native dialog showing the selected résumé name. Applicants can close it to choose a different résumé.")}</li>
  <li><b>{t("自行決定健檢目標。", "Choose a specific job. ")}</b>{t("我保留選擇職缺這一步。求職者能從收藏、關鍵字或職類找到工作，再選定一筆實際職缺，讓健檢建議對應這次想應徵的工作。", "I kept the job selection step. Saved jobs, keywords and categories all lead to a single listing so the feedback matches the intended role.")}</li>
</ul>
<a className="sj-review" href="#interactive">{t("從履歷卡試用 AI 健檢", "Try AI review from a résumé card")} <span aria-hidden="true">↓</span></a></div></section>

<section id="target">
<div className="eyebrow"><span className="idx">03</span>Selection</div>
<div>
<h2>{t("從「我的收藏」選擇職缺，確認後才更換健檢目標", "Change the target only after confirmation")}</h2>
<p>{t("我提議把「我的收藏」加進健檢流程，讓已經存好職缺的求職者省去搜尋。這裡只需選一筆工作，我和設計師決定沿用原本的收藏順序，這次先不加入資料夾和清單內搜尋。", "I proposed adding Saved Jobs so people could use a job they had already found. Since they only needed one listing, the designer and I kept the original order and left folders and in-list search out of this release.")}</p>
<p>{t("從任一張履歷卡點「AI健檢」，再點「選擇我的收藏」。確認一筆職缺後，試著改選另一筆，接著按左上角返回。", "Tap AI review on either résumé and open Saved jobs. Confirm one job, choose another and go back before confirming the change.")}</p>
<JobChoice />
<p>{t("我把「暫選」和「已確認」分開寫進規格。只有按下「選擇職缺」，新職缺才會取代原本的健檢目標。", "I specified separate pending and confirmed choices. A new job only replaces the original target once the applicant selects “Select job”.")}</p></div></section>

<section id="reminder">
<div className="eyebrow"><span className="idx">04</span>Reminders</div>
<div>
<h2>{t("履歷更新提醒｜先完成應徵，稍後再更新", "Let people apply first and update later")}</h2>
<p>{t("履歷太久沒更新，企業很難判斷求職者目前的經歷與意向。我把提醒門檻訂為 365 天，分別規劃首頁、履歷列表和應徵流程的提醒時機與頻率。", "An old résumé can leave employers guessing about current experience and goals. I set a 365-day threshold and defined when and how often to remind people on the home screen, résumé list and application form.")}</p>
<ul className="sj-list">
  <li><b>{t("投遞時收到提醒。", "While applying. ")}</b>{t("求職者可以先完成應徵，稍後再更新履歷。", "Applicants can defer the update and finish applying.")}</li>
  <li><b>{t("同一帳號有兩份舊履歷。", "Two outdated résumés on one account. ")}</b>{t("試著更新其中一份，比較儲存失敗與成功後，三個入口的提醒和另一份履歷的日期有什麼變化。", "Try saving one of them. Compare all three reminders and the other résumé’s date after a failed save and a successful one.")}</li>
</ul>
<ResumeReminder />
<p>{t("驗收時，我把「略過」和「更新成功」分開檢查。略過只讓這次應徵繼續，其他入口仍會提醒。儲存成功後，首頁、履歷列表與應徵流程才會一起解除提醒。", "I tested deferring and saving separately. Skipping the reminder lets the application continue. Only a successful save clears the reminders on the home screen, résumé list and application form.")}</p>
<a className="sj-review" href={en?"/en/workflow/#review":"/workflow/#review"}>{t("看我怎麼驗證 AI 產出的規格與原型", "See how I check AI-assisted specs and prototypes")} <span aria-hidden="true">→</span></a></div></section>

<section id="delivery">
<div className="eyebrow"><span className="idx">05</span>Delivery</div>
<div>
<h2>{t("版本驗收｜確認畫面與送出的職缺一致", "Release checks | Does the app send the job shown on screen?")}</h2>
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
<a className="notes-cross" href={en?'/en/notes/summer/':'/notes/summer/'}><small>{t('延伸閱讀　／　工作筆記','More from my work notes')}</small><strong>{t('1111 的暑期策略與開發排序','How I planned summer priorities at 1111')} <span aria-hidden="true">↗</span></strong></a>
</div></section></main>
<footer className="wrap subnav"><a href={en?"/en/#card-job":"/#card-job"}>{t("← 精選作品", "← Selected work")}</a><a href={en?"/en/#projects":"/#projects"}>{t("文件範例", "Work samples")}</a><a href={en?"/en/bus-plus/":"/bus-plus/"}>{t("下一篇 Bus+ →", "Next · Bus+ →")}</a></footer></div>
  )
}
