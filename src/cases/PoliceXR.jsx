import { useRef, useState } from 'react'
import { ArrowDown } from 'lucide-react'
import useXrStory from '../useXrStory.js'
import xrBusStyles from '../styles/xrbus8.css?inline'
import CaseIntro from '../CaseIntro.jsx'
import { defaultSettings } from '../xr-settings.js'
import XrPrepare from '../XrPrepare.jsx'
import XrReport from '../XrReport.jsx'
import { useEnglish } from '../language.js'
import TrainingDemo from '../TrainingDemo.jsx'
import { CaseNav, ZoomImage } from '../Widgets.jsx'

function TrainingStages() {
  const en=useEnglish()
  const list=useXrStory()
  const t=(zh,english)=>en?english:zh
  const stages=[
    {
      time:t('訓前','Before'),title:t('設定教案','Set up a lesson'),
      copy:t('教官在 Web 選定場景和虛擬人物，再核對每位學員的設備與載入進度，確認可以開始演練。','On the web console, the instructor chooses a setting and characters, then checks each trainee’s equipment and loading progress.'),
      src:'/images/xrsetup.jpg',width:639,height:1136,
      alt:t('教官在 Web 教官臺設定場景和虛擬人物','An instructor sets up the scene and characters on the web console')
    },
    {
      time:t('訓中','During'),title:t('多人共訓','Train together'),
      copy:t('學員在同一個 VR 場景中協作。教官拿著平板就能改變人物的反應，一邊觀察學員如何應對。','Trainees work together in a shared VR scene. The instructor can use a tablet to change a character’s behavior while observing the group.'),
      src:'/images/xrgroup.jpg',width:1250,height:703,
      alt:t('五名學員戴上 VR 頭盔，在同一空間演練','Five trainees wearing headsets share a VR training space')
    },
    {
      time:t('訓後','After'),title:t('逐人講評','Debrief each trainee'),
      copy:t('教官在平板逐一查看學員的訓練報告。需要釐清某次操作時，可以回到 Web 查閱歷史紀錄並回放演練。','The instructor reviews each report on a tablet. To discuss a specific action, they can find the session on the web and replay the event.'),
      src:'/images/xrreport.jpg',width:639,height:1136,
      alt:t('教官在平板上查看個別學員的訓練報告','An instructor reviews an individual training report on a tablet')
    }
  ]
  return (
    <div className="xr-stages xr-story">
      <ol ref={list} aria-label={t('訓練流程','Training stages')}>
        {stages.map(({time,title,copy,src,width,height,alt})=>
          <li key={src}>
            <div className="gallery">
              <ZoomImage src={src} width={width} height={height} alt={alt}/>
            </div>
            <div className="xr-stage-copy">
              <strong><span>{time}</span>{title}</strong>
              <span>{copy}</span>
            </div>
          </li>
        )}
      </ol>
      <span className="xr-caption">{t('AI 情境示意，畫面與資料皆為模擬。','AI illustrations with simulated screens and data.')}</span>
    </div>
  )
}

function ScenarioSteps() {
  const en=useEnglish()
  const t=(zh,english)=>en?english:zh
  const [step,setStep]=useState(0)
  const list=useXrStory(setStep)
  const steps=[
    {
      title:t('教官改變情境','The instructor changes the scenario'),
      copy:t('查驗證件時，教官能從 Web 或平板選取虛擬人物，隨時改變對方的反應。','During an ID check, the instructor can select a character on the web or tablet and change how they respond.'),
      focus:t('平板控制','Tablet controls'),
      src:'/images/xrchange.jpg',width:1250,height:463,x:26,y:62,
      alt:t('教官操作平板，學員面對正在叫囂的虛擬人物','An instructor uses a tablet while trainees face a shouting character')
    },
    {
      title:t('系統呈現人物反應','The character reacts'),
      copy:t('人物可能叫囂、轉身逃跑或持械攻擊。我把各種反應拆成動作需求，和 3D 團隊確認學員在 VR 中能看到哪些變化。','A character might shout, run away or attack with a weapon. I mapped each reaction to the motions the 3D team needed to show in VR.'),
      focus:t('人物動作','Character motion'),
      src:'/images/xr-reaction.jpg',width:1030,height:382,x:47,y:36,
      alt:t('虛擬人物手中出現刀械，學員從第一視角觀察變化','A trainee sees a knife in the character’s hand from a first-person perspective')
    },
    {
      title:t('學員判斷與應對','Trainees assess and respond'),
      copy:t('學員依現場變化與同伴協作。教官可以從上方觀察整體情況，也能切換到個別學員的視角，了解他當時看見什麼。','Trainees coordinate as the situation changes. Instructors can observe the group from above or switch to a headset to see what an individual trainee saw.'),
      focus:t('同伴協作','Team response'),
      src:'/images/xr-response.jpg',width:824,height:306,x:73,y:64,
      alt:t('同一場演練中，學員從觀察人物反應到與同伴協作的兩個片段','Two moments in the exercise, from observing the character to coordinating with a partner')
    }
  ]
  return <div className="xr-sequence xr-story">
    <ol ref={list} aria-label={t('臨檢盤查情境變化','How the roadside check unfolds')}>
      {steps.map(({title,copy,focus,src,width,height,alt,x,y},i)=>
        <li key={src} className={step===i?'is-current':undefined}>
          <div className="xr-shot">
            <div className="gallery">
              <ZoomImage src={src} width={width} height={height} alt={alt}/>
            </div>
            {step===i&&<span className="xr-pin" aria-hidden="true" style={{left:x+'%',top:y+'%'}}><span>{focus}</span></span>}
            {i<2&&<ArrowDown aria-hidden="true" className="xr-next"/>}
          </div>
          <button type="button" id={'xr-step-'+i} aria-pressed={step===i} onClick={()=>setStep(i)}>
            <strong><span>0{i+1}</span>{title}</strong>
            <span>{copy}</span>
          </button>
        </li>
      )}
    </ol>
    <span className="xr-caption">{t('選取步驟可標示畫面重點，點圖可放大。圖片為 AI 情境示意。','Choose a step to locate it in the scene. Select a still to enlarge it. These images are AI illustrations.')}</span>
  </div>
}

function ScopeComparison() {
  const en=useEnglish()
  const [revised,setRevised]=useState(true)
  const l=(zh,us)=>en?us:zh
  const changes=[
    [l('教案編輯器','Lesson editor'),
     l('沿用既有的武力判斷教案設定。','Keep the existing use-of-force settings.'),
     l('列出教官要新增的情境選項，以及觸發駕車逃逸的條件。','Specify the new scenario option and when the driver can flee.')],
    [l('模型與動作','3D assets'),
     l('先以既有流程需要的人物和動作為範圍。','Plan around the characters and motions in the existing exercise.'),
     l('把駕車逃逸所需的模型與動作列成清單，交給 3D 團隊評估。','List the models and motions the 3D team would need for the getaway.')],
    [l('工程評估','Engineering'),
     l('依照原有流程評估開發工作。','Estimate the work to reuse the current flow.'),
     l('和工程師確認情境切換能否實作，讓團隊提早評估開發工作。','Check the new trigger with engineers so they can assess the work early.')],
  ]
  return (
    <div id="scope" className="xb8-scope">
      <h3>{l('如果受盤查的人開車逃走，原本的教案夠用嗎？','What if the driver speeds away during the check?')}</h3>
      <p>{l('時程很緊，團隊原本打算沿用既有的武力判斷流程。我擔心會漏掉現場可能發生的狀況，便提議訪談第一線員警，也參與了實物演練。團隊後來決定把「駕車逃逸」納入教案。','Our deadline was tight, so the team planned to reuse an existing use-of-force exercise. I suggested interviewing officers to find out what we might miss and joined a physical walkthrough. The team decided to add a scenario in which the driver flees in the vehicle.')}</p>
      <div className="xb8-panel">
        <div className="xb8-heading">
          <strong>{l('比較教案的開發範圍','Compare the development scope')}</strong>
          <div className="xb8-switch" role="group" aria-label={l('比較訪談前後的開發範圍','Scope before and after interviews')}>
            {[l('訪談前','Before interviews'),l('訪談後','After interviews')].map((label,i)=>
              <button key={i} type="button" aria-pressed={revised===Boolean(i)} onClick={()=>setRevised(Boolean(i))}>{label}</button>
            )}
          </div>
        </div>
        <div className="xb8-comparison" aria-live="polite" aria-atomic="true">
          <div className="xb8-branch">
            <span>{l('臨檢盤查','Roadside check')}</span>
            <i aria-hidden="true"/>
            <strong>{revised?l('新增「駕車逃逸」情境','Add a vehicle escape scenario'):l('沿用武力判斷流程','Reuse the existing exercise')}</strong>
          </div>
          <dl className="xb8-rows">
            {changes.map(([area,before,after],i)=><div key={i}><dt>{area}</dt><dd>{revised?after:before}</dd></div>)}
          </dl>
        </div>
      </div>
    </div>
  )
}

export default function PoliceXR() {
  const training=useRef(null)
  const [settings,setSettings]=useState({...defaultSettings,session:0})
  const [running,setRunning]=useState(false)
  function configure(next){
    setSettings(prev=>({...next,session:prev.session+1}))
  }
  const en=useEnglish()
  return (
<div id="reader" lang={en?"en":"zh-Hant-TW"}>
<style>{xrBusStyles}</style>
<header className="bar wrap"><b>RH</b><span>{en?"Ren Hao Zheng / Police XR":"鄭人豪 / 警政 XR"}</span><a href={en?"/en/":"/"}>{en?"Home ↗":"回首頁 ↗"}</a></header><CaseNav id="xr"><a href="#overview">{en?"Overview":"概覽"}</a><a href="#roles">{en?"Roles":"角色分工"}</a><a href="#ready">{en?"Before":"訓前"}</a><a href="#scenario">{en?"Scenarios":"訓中情境"}</a><a href="#report">{en?"Reports":"訓後報告"}</a><a href="#delivery">{en?"Delivery":"交付與驗收"}</a></CaseNav><main className="wrap">
<CaseIntro id="xr" en={en} />

<section id="roles">
<div className="eyebrow"><span className="idx">02</span>Roles</div>
<div>
<h2>{en?"From setup to a shared exercise and individual review":"訓前設定、訓中演練與訓後講評"}</h2>
<p>{en?"The project manager and I gathered requirements from instructors and participating agencies. I mapped what each person needed to do on the web console, the tablet and the VR headset at each stage.":"我和專案經理整理教官及使用單位的需求，再依訓練階段，規劃教官在 Web 與平板上的操作，以及學員在 VR 中看到的內容。"}</p>
<TrainingStages />
<div className="matrix">
<div><small>WEB</small><b>{en?"Instructor console":"教官臺"}</b><span>{en?"Create lessons, control the scenario and review previous sessions and replays.":"建立教案、控制情境、查閱歷史紀錄與回放。"}</span></div>
<div><small>TABLET</small><b>{en?"Instructor tablet":"教官平板"}</b><span>{en?"Change character behavior or trigger events on site.":"教官可在訓練現場切換人物狀態、觸發事件。"}</span></div>
<div><small>VR</small><b>{en?"Trainee headset":"學員端"}</b><span>{en?"Observe character reactions, coordinate with others and use simulated equipment.":"學員觀察人物反應，與同伴協作並操作模擬警具。"}</span></div></div>
<p>{en?"Antilatency Floor provided a spatial reference for trackers that recorded headset and equipment positions and orientations. I mapped each physical action to a lesson step and checked the corresponding VR response with hardware and software engineers.":"在訓練現場，系統以 Antilatency Floor 作為空間定位參考，透過追蹤器取得頭盔及模擬警具的位置與方向。我依教案整理學員的操作，和軟硬體工程師確認實體警具在 VR 中的反應。"}</p></div></section>

<section id="ready">
<div className="eyebrow"><span className="idx">03</span>Preparation</div>
<div>
<h2>{en?"Before training · Checking readiness across devices":"訓前｜確認每位學員的設備與場景是否就緒"}</h2>
<p>{en?"I worked with hardware and software engineers to map each headset, hand tracker and training device to the right trainee on the console. Equipment reports its connection and battery level. The VR application reports when the scene has loaded. Showing both on the same card helps the instructor see who is still waiting.":"我和軟硬體工程師逐一核對頭盔、手部定位器與模擬警具，確認教官臺能把各裝置回報的連線狀態和電量對應到正確的學員。VR 程式另行回報情境載入進度，我將這兩種狀態放在同一張學員卡上，讓教官看出誰還在等待。"}</p>
</div>
<XrPrepare onConfigure={configure} running={running} onRunning={setRunning} onStop={()=>training.current?.end()}/>
<details id="ready-checks" className="ready-criteria">
 <summary>{en?'Acceptance check · When should the instructor be able to start?':'驗收範例｜頭盔已連線，為什麼還不能開始？'}</summary>
 <p>{en?'The group starts together. To test the start button, change one trainee’s status at a time and check the roster along with the button.':'訓練需要全組一起開始。驗收時，每次只改變一位學員的狀態，同時核對教官臺的就緒人數和「啟動訓練」按鈕。'}</p>
 <ol>
  <li><strong>{en?'B is loading. ':'模擬 B 載入中　'}</strong>{en?'All five headsets are online. Four scenes are ready. Start stays disabled until the last scene loads.':'五台頭盔都已連線，只有四人載入完成。此時無法啟動訓練。點選 B 的「情境載入中」模擬完成，再確認按鈕是否開放。'}</li>
  <li><strong>{en?'E goes offline. ':'模擬 E 離線　'}</strong>{en?'Return to the first page. Even though E is on the second page, the group must still wait. Restore the connection and check scene readiness.':'E 在第二頁。切回第一頁時，系統仍應顯示全組尚未就緒。教官可以回到 E 的卡片檢查連線，再確認場景是否已載入。'}</li>
  <li><strong>{en?'Everyone is ready. ':'模擬全員就緒　'}</strong>{en?'Start becomes available. A low battery still calls for a separate equipment check.':'全組就緒後才開放啟動。此時仍要看各設備的電量提示，確認是否需要更換電池。'}</li>
 </ol>
</details>
</section>

<section id="scenario">
<div className="eyebrow"><span className="idx">04</span>Scenario</div>
<div>
<h2>{en?"During training · Control the scene from the instructor console":"訓中｜教官控制情境，學員在 VR 中演練"}</h2>
<p>{en?'I mapped how an instructor’s inputs change what trainees see in VR. The three moments below show one possible turn in a routine ID check.':'我規劃教官臺與學員端的操作流程，讓教官在查驗證件的過程中也能變更情境。以下用一次臨檢演練，說明教官的操作如何改變學員眼前的狀況。'}</p>
</div>
<ScenarioSteps/>
<TrainingDemo ref={training} key={settings.session} settings={settings} onEnd={()=>setRunning(false)}/>
<div className="v9-scope"><ScopeComparison />
<p>{en?"I specified the character motions needed for each change and passed them to the 3D team. When instructors flagged an unnatural movement, the project manager and I identified the exact sequence, found reference footage and reviewed speed, direction and balance with the artists.":"我把教官切換情境後需要的人物動作列成清單，交給 3D 團隊製作。遇到教官反映動作不自然時，我和專案經理先確認是哪一段，再找參考影片，和 3D 團隊逐一核對速度、方向及重心。"}</p>
<a className="notes-cross" href={en?'/en/notes/interviews/#neutral':'/notes/interviews/#neutral'}><small>{en?"Work notes · Field interviews":"延伸閱讀　／　現場訪談"}</small><strong>{en?"How do you ask about an ID check without suggesting the answer?":"同一段證件查驗，怎麼問才不會暗示答案？"} <span aria-hidden="true">↗</span></strong></a>
</div></section>

<section id="report" tabIndex="-1">
<div className="eyebrow"><span className="idx">05</span>Debrief</div>
<div>
<h2>{en?"After training · Revisit the decisions behind an event":"訓後｜從演練紀錄回顧學員的應對"}</h2>
<p>{en?'I grouped the report by trainee so an instructor can find an event, check the equipment log and review the same moment on the web.':'我依學員整理當次訓練的事件、警具操作與生理數據，讓教官能先從報告找出事件，再到 Web 回看當時的演練。'}</p>
<ul className="xb8-list">
  <li><strong>{en?'Training report':'訓練報告'}</strong>{en?'Choose a trainee and check the event markers against their equipment records.':'選擇學員，勾選紀錄，比對受擊部位與警具操作的時間。'}</li>
  <li><strong>{en?'Historical replay':'歷史回放'}</strong>{en?'Select an event time to play a five-second clip of the incident. The exercise follows your setup. Event records use sample data.':'點選事件時間，回看事件前後共 5 秒的示意片段。教案與場景沿用訓前設定，事件紀錄採用示例資料。'}</li>
</ul></div>
<XrReport key={settings.session} settings={settings}/>
</section>

<section id="delivery">
<div className="eyebrow"><span className="idx">06</span>Delivery</div>
<div>
<h2>{en?"From contract requirements to internal acceptance":"從標案規格到內部驗收"}</h2>
<ul className="xb8-list">
  <li><strong>{en?"Requirements":"需求與規格"}</strong>{en?"I translated the contract into a PRD, staffing and technical specifications for hardware, software, art and UI/UX. I also delivered wireframes and interface specs for instructors and trainees.":"我依標案要求撰寫產品需求文件（PRD）和規格書，列出硬體、軟體、美術與 UI／UX 的人力和規格需求，並交付教官臺與學員端的線框圖和介面規格。"}</li>
  <li><strong>{en?"Internal checks":"內部驗收"}</strong>{en?"Engineers built the system and 3D artists produced the content. I checked each deliverable against the contract, including the controls across devices and the response of tracked equipment in VR.":"工程和 3D 團隊分別開發系統、製作內容。我依標案審核規定逐項驗收，確認跨裝置操作流程，以及模擬警具在 VR 裡的反應。"}</li>
  <li><strong>{en?"Formal acceptance":"正式驗收"}</strong>{en?"The project manager coordinated with the client, managed the schedule and led formal acceptance.":"專案經理統籌對外溝通、整體時程與正式驗收。"}</li>
</ul>

<div className="awards">
<p><strong>{en?"System reach":"整體系統規模"}</strong>{en?"Deployment and training figures come from reports by the National Science and Technology Council and the National Police Agency.":"以下為國科會與警政署公開報告記載的系統建置範圍與訓練人次。"}</p>
<div className="facts"><span><b>8</b>{en?" counties and cities":"縣市"}</span><span><b>11</b>{en?" police agencies":"個警察機關"}</span><span>{en?"Total":"累計應用"} <b>1,000</b>{en?" trainee attendances":"人次"}</span></div>
<details className="report-source">
  <summary>{en?'Sources and original report page':'查看建置規模的資料來源與報告原頁'}</summary>
  <p>{en?'Deployment across eight cities and counties and 11 agencies is documented on printed page 103 (PDF page 104) of the National Science and Technology Council’s 2023 Smart Nation progress report, under the XR police training section. The figures describe the entire program.':'建置範圍見國科會《智慧國家方案（2021–2025 年）2023 年階段成果報告》第 103 頁（PDF 第 104 頁）「建置智慧 XR 警勤訓練應用系統」段落。8 縣市、11 個警察機關為整體計畫的建置規模。'}</p>
  <p>{en?'The National Police Agency also reports 9 scenarios and 1,000 training attendances in its 2023–24 special final accounts. See page 4, implementation column, item 2. Select the image to enlarge it.':'警政署《中央政府前瞻基礎建設計畫第 4 期特別決算》112 至 113 年度總說明第 4 頁，「實施內容」第 2 項列出 9 案 XR 訓練教案及累計 1,000 訓練人次。點圖可放大原頁。'}</p>
  <div className="gallery report-evidence"><ZoomImage src="/images/police-report.png" width={1191} height={1684} alt={en?'National Police Agency, special final accounts, page 4. Item 2 records 9 XR scenarios and 1,000 training attendances.':'警政署特別決算第 4 頁，實施內容第 2 項記載智慧 XR 警勤訓練 9 案教案、累計 1,000 人次。'}/></div>
  <a className="source" href="https://www.npa.gov.tw/ch/app/data/doc?detailNo=1340978389414055936&amp;module=govinfo&amp;type=s#page=7" rel="noopener noreferrer" target="_blank">{en?'Open the National Police Agency report (PDF, page 7) ↗':'警政署特別決算原文（PDF 第 7 頁）↗'}</a>
</details></div>
</div></section></main>
<footer className="wrap subnav"><a href={en?"/en/#card-xr":"/#card-xr"}>{en?"← Selected work":"← 精選作品"}</a><a href={en?"/en/#projects":"/#projects"}>{en?"Work samples":"文件範例"}</a><a href={en?"/en/1111/":"/1111/"}>{en?"Next · 1111 Job App →":"下一篇 1111 求職 App →"}</a></footer></div>
  )
}
