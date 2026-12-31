import { ArrowDown, Check, ChevronDown } from 'lucide-react'
import { useEnglish } from './language.js'

function options(job, en) {
  if (job) return en ? [
    ['Original flow', 'Choose the résumé again, then a job', 'Applicants had already picked a résumé on the previous screen. Repeating the step added no new information.'],
    ['Shipped', 'Keep the résumé and ask for a job', 'One choice remains. Applicants can review the résumé against the exact opening they have in mind.'],
    ['In retrospect', 'Also preselect the last saved job', 'This could save another tap. Saving a job for later tells us little about which opening someone wants to apply for today.']
  ] : [
    ['原流程', '重選履歷，再選職缺', '求職者剛從履歷卡點進來，卻得在清單裡再找一次同一份履歷。'],
    ['已上線', '帶入履歷，自選職缺', '少選一次履歷，也讓求職者決定這次要針對哪份工作調整內容。'],
    ['回顧時的構想', '連最近收藏的職缺也帶入', '還能再少點一次，但昨天存下來的職缺，未必是今天想投的工作。']
  ]
  return en ? [
    ['Initial proposal', 'Merge both result sets', 'Creators could enter a title or describe a scene in one place. Engineering found that the two data sources would require extra integration testing.'],
    ['Shipped', 'Keep Keyword and add Deep Search', 'A known title still works in Keyword. Describing a scene means switching modes first.'],
    ['In retrospect', 'Use Deep Search alone', 'This removes the switch, but a creator returning for “Run Escape” might have to sift through similar motions to find that exact clip.']
  ] : [
    ['原提案', '合併兩種搜尋結果', '輸入名稱或描述都能直接搜尋。工程評估兩種搜尋使用的資料不同，合併後需要額外測試。'],
    ['已上線', '保留 Keyword，新增 Deep Search', '知道商品名稱的人可以照舊搜尋。只記得場景的人，多一步切換就能用整句話描述動作。'],
    ['回顧時的構想', '只提供描述式搜尋', '省去了切換，但回來找「Run Escape」的創作者，可能得在一批相似的跑步動作裡再找一次。']
  ]
}

export function Tradeoffs({project}) {
  const en = useEnglish()
  const job = project === 'job'
  const title = job
    ? (en ? 'Which choices can the app make?' : '哪些選擇可以交給系統？')
    : (en ? 'Why keep two ways to search?' : '為什麼保留兩種搜尋方式？')
  return <div className="decision-review" id={project+'-tradeoff'}>
    <h3>{title}</h3>
    <dl>{options(job,en).map(([stage,choice,cost],i)=>
      <div className={i===1?'is-adopted':undefined} key={i}>
        <dt><span>{i===1&&<Check size={15} aria-hidden="true" strokeWidth={2.7}/>}{stage}</span>{choice}</dt>
        <dd>{cost}</dd>
      </div>
    )}</dl>
    <a href={'#'+project+'-measure'}>{job
      ? (en?'How to check for time saved':'怎麼驗證求職者有沒有省下時間')
      : (en?'How to test both search modes':'怎麼驗證兩種搜尋是否都找得到目標')}
      <ArrowDown size={16} aria-hidden="true"/>
    </a>
  </div>
}

const jobPlan = {
  zh: {
    title:'少選一次履歷，健檢就能更快開始嗎？',
    intro:'全 App 累計逾 1 萬次成功啟動，包含其他入口和重複使用。要看這次改動的效果，得單看從「我的履歷」進入的流程。',
    design:'改版前後各取相同週數，平日和週末分開比較。每個工作階段只算一次，從首次點擊健檢開始，記錄是否選定職缺、成功啟動，或在哪一步離開。連點和重試都併入同一次流程。',
    metrics:[
      ['成功啟動率','同一工作階段內成功啟動的流程數，除以點擊健檢的流程數。'],
      ['平均操作時間','只計成功的流程，從首次點擊到第一次啟動成功，平均花了多久？'],
      ['職缺選擇階段離開率','進入職缺選擇後，直到工作階段結束都沒確認職缺的流程，占進入這一步的比例。'],
      ['收藏職缺使用比例','改版後，首次確認的職缺來自「我的收藏」的流程，占已確認職缺的流程比例。'],
      ['啟動失敗率','至少送出一次啟動請求，最後仍未成功的流程，占已送出請求的流程比例。']
    ],
    check:'只看速度，可能漏掉中途離開的人',
    action:'平均時間縮短，成功啟動率卻下降，可能只是花時間找職缺的人先離開了。先查離開集中在哪一步。卡在選職缺，就檢查收藏入口是否好找。送出後才失敗，就和工程師核對錯誤紀錄。'
  },
  en: {
    title:'Does skipping a step save time?',
    intro:'The 10,000+ successful starts include repeat use and other entry points. To isolate this change, I would look only at reviews launched from My Résumés.',
    design:'Compare the same number of full weeks before and after release, looking at weekdays and weekends separately. Follow the first tap in each session through job selection to a successful start or exit. Group repeated taps and retries in that session.',
    metrics:[
      ['Successful start rate','Sessions with a successful start divided by sessions with a tap on AI review.'],
      ['Average time to start','Among successful sessions, the mean time from the first tap to the first successful start.'],
      ['Job selection drop-off','Of sessions that reached job selection, the share that ended without a confirmed job.'],
      ['Saved job usage','After release, the share of sessions with a confirmed job where the first confirmed choice came from Saved Jobs.'],
      ['Failed start rate','Of sessions with a start request, the share with no successful start after all retries.']
    ],
    check:'A faster average can hide drop-offs',
    action:'If starts get faster but fewer people succeed, those taking longest may be leaving early. For exits during job selection, check whether Saved Jobs is easy to find. For failed requests, review error logs with engineering.'
  }
}

const actorPlan = {
  zh: {
    title:'有搜尋結果，創作者就找得到想要的動作嗎？',
    intro:'找回「Run Escape」和找一段「小孩受驚後跑去躲起來」的動作，成功的標準不同。前者要找對商品，後者要看動作是否符合情境。',
    design:'先訂好每題的時間上限，列出符合條件的動作。將創作者隨機分成兩組，用相同題目測試 Keyword 和 Deep Search，再分別比較找指定商品和描述場景的成功率。',
    metrics:[
      ['搜尋任務成功率','在時限內選到符合條件的動作，才算完成。以完成的任務數除以該組同類任務總數。'],
      ['零結果率','成功收到回應的搜尋中，沒有任何商品的比例。系統異常另外記錄。'],
      ['結果探索率','有結果的搜尋中，有多少比例在下一次搜尋或離開前開啟了預覽或商品詳情？同一次搜尋只計一次。']
    ],
    check:'有預覽，還要看最後選了什麼',
    action:'查無結果的比例下降、預覽變多，任務成功率卻沒提高，就回頭看哪些題目找錯了。搜尋「小孩受驚後跑去躲起來」只找到一般跑步動作時，先核對標註有沒有漏掉年齡、情緒或躲藏動作，再和工程師檢查排序。'
  },
  en: {
    title:'Can creators find the right motion?',
    intro:'Finding “Run Escape” calls for one exact product. For “a frightened child runs to hide,” several motions could fit the scene.',
    design:'Agree on acceptable clips and a time limit for each task. Randomly assign creators to Keyword or Deep Search and give both groups the same tasks. Compare exact-title and scene-description tasks separately.',
    metrics:[
      ['Task success rate','The share of tasks in each group and category where someone selects an acceptable clip within the time limit.'],
      ['Zero-result rate','The share of completed searches that return no products. Track service errors separately.'],
      ['Result exploration rate','Of searches with results, the share that lead to a preview or product detail view before the next search or exit. Count each search once.']
    ],
    check:'A preview is a clue. The final choice matters.',
    action:'If empty results fall and previews rise but success stays flat, inspect failed tasks. For a frightened child hiding, generic running clips would prompt a check of age, emotion and action labels before reviewing ranking with engineering.'
  }
}

function Metrics({rows}) {
  return <dl>{rows.map(([name,rule],i)=><div key={i}><dt>{name}</dt><dd>{rule}</dd></div>)}</dl>
}
export function Evaluation({project}) {
  const en = useEnglish()
  const job = project==='job'
  const plan = (job ? jobPlan : actorPlan)[en?'en':'zh']
  return <div className="review-plan" id={project+'-measure'}>
    <div className="plan-label">{en?'Proposed evaluation · No measured results':'後續驗證規劃 · 尚無實測數據'}</div>
    <h3>{plan.title}</h3>
    <p>{plan.intro}</p>
    <p>{plan.design}</p>
    <Metrics rows={plan.metrics.slice(0,2)}/>
    <details>
      <summary>{job
        ? (en?'Drop-offs, saved jobs and failed starts':'查看離開率、收藏職缺使用比例與啟動失敗率')
        : (en?'How to count previews and product views':'查看預覽與商品詳情的計算方式')}
        <ChevronDown size={19} aria-hidden="true"/>
      </summary>
      <Metrics rows={plan.metrics.slice(2)}/>
    </details>
    <div className="plan-action"><strong>{plan.check}</strong>{plan.action}</div>
  </div>
}
