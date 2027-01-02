import {useState} from 'react'
import {Check, ZoomIn} from 'lucide-react'
import {jobs} from './jobData.js'
import {NoteFigure} from './NoteFigure.jsx'
import {useEnglish} from './language.js'
import {ZoomImage} from './Widgets.jsx'

const photoPaths={
  'wirefight':'/images/wirefight.jpg',
  'wireswat':'/images/wireswat.jpg',
  'wireexplosion':'/images/wireexplosion.jpg',
}

function Shot({file,alt,w=1550,h=872}){
  return <div className="wn-shot">
    <ZoomImage src={photoPaths[file]} alt={alt} width={w} height={h}/>
    <ZoomIn size={16} aria-hidden="true"/>
  </div>
}

function Scenes({en}){
 const shots=[
  ['wirefight','Fight Stunts',en?'Close combat':'近身格鬥'],
  ['wireswat','SWAT Stunts',en?'Tactical entry':'特勤行動'],
  ['wireexplosion','Explosion Stunts',en?'Blast effects':'爆炸特技']
 ]
 return <figure className="wn-figure wn-shots">
   <figcaption><small>01</small>{en?'Wire Stunts by scene':'依拍攝場景分成三款商品'}</figcaption>
   <div className="wn-pack-grid">{shots.map(([file,name,scene])=><div key={file}>
    <Shot file={file} alt={name+' · '+scene}/>
    <strong>{name}</strong><span>{scene}</span>
   </div>)}</div>
 </figure>
}
function AcceptanceExample(){
  const en=useEnglish(), t=(zh,eng)=>en?eng:zh
  const [confirmed,setConfirmed]=useState(false)
  const [original,alternate]=jobs.map(j=>en?j.english:j.title)
  const target=confirmed?alternate:original
  return <figure className="wn-figure wn-accept">
    <figcaption><small>01</small>{t('1111 求職 App · 試試返回與確認的差別','1111 mobile app · Compare Back and Select job')}</figcaption>
    <div className="wn-gwt">
      <span className="wn-kicker">{t('前提','Given')}</span>
      <p>{t('履歷使用「產品企劃履歷」，已確認的目標職缺是「產品經理」。','The Product planning résumé is paired with a confirmed Product Manager job.')}</p>
    </div>
    <div className="wn-gwt">
      <span className="wn-kicker">{t('操作','When')}</span>
      <div>
        <p>{t('點「重新選擇職缺」，從收藏勾選「專案經理」，接著按下⋯⋯','Tap Choose another job, check Project Manager in Saved jobs, then tap…')}</p>
        <div className="wn-actions" role="group" aria-label={t('選擇最後一步','Choose the last action')}>
          {[t('返回','Back'),t('選擇職缺','Select job')].map((label,i)=>
            <button key={label} type="button" aria-pressed={confirmed===!!i} onClick={()=>setConfirmed(!!i)}>{label}</button>
          )}
        </div>
      </div>
    </div>
    <div className="wn-gwt wn-result" aria-live="polite" aria-atomic="true">
      <span className="wn-kicker">{t('結果','Then')}</span>
      <div>
        <p>{confirmed?t('確認改選，更新健檢目標。','Confirming changes the target.'):t('尚未確認，沿用原本的職缺。','Going back keeps the previously confirmed job.')}</p>
        <dl>{[t('視窗顯示','Shown in the window'),t('啟動健檢時送出','Sent to the service')].map(label=>
          <div key={label}><dt>{label}</dt><dd>{target}</dd></div>
        )}</dl>
      </div>
    </div>
  </figure>
}

function Trend({en}){
 const t=(zh,eng)=>en?eng:zh
 const months=en?['May–Jun','Jul','Aug','Sep']:['5–6 月','7 月','8 月','9 月']
 const data=[
  [t('App 日均瀏覽與點擊','Daily app views & clicks'),t('基準','Baseline'),t('上升','Up'),t('回落','Down'),null],
  [t('成功投遞次數','Applications sent'),null,t('基準','Baseline'),t('降幅較大','Larger drop'),null],
  [t('兼差打工職缺數','Part-time listings'),null,null,t('基準','Baseline'),t('大致持平','Steady')]
 ]
 return <NoteFigure className="wn-figure wn-trend">
  <figcaption><small>01</small>{t('各項資料能比較的月份不同','What each data source can tell us')}</figcaption>
  <table><thead><tr><th scope="col">2025</th>{months.map(m=><th scope="col" key={m}>{m}</th>)}</tr></thead>
   <tbody>{data.map(([label,...cells],i)=><tr key={i}><th scope="row">{label}</th>{cells.map((val,j)=><td key={j} className={!val?'na':j===i?'base':j===2?'down':'keep'}>{val||'—'}</td>)}</tr>)}</tbody>
  </table>
  <dl className="wn-compact">
   <div><dt>{t('App 日均瀏覽與點擊','Daily app views and clicks')}</dt><dd>{t('5–6 月為基準，7 月上升，8 月回落。','Up in July from May–June, then down in August.')}</dd></div>
   <div><dt>{t('成功投遞次數','Completed applications')}</dt><dd>{t('8 月比 7 月少，降幅大於瀏覽與點擊。','Down from July to August, more sharply than views and clicks.')}</dd></div>
   <div><dt>{t('兼差打工職缺數','Part-time listings')}</dt><dd>{t('8 月和 9 月的職缺量大致持平。','Little change between August and September.')}</dd></div>
  </dl>
  <p className="wn-mobile-caption">{t('依 2025 年資料整理，僅呈現變化方向。','Trends from 2025. Internal figures are omitted.')}</p>
  <p className="wn-table-caption">{t('各列從「基準」開始，依序與前一段期間比較。「—」表示未納入比較。表中呈現變化方向，沒有列出內部數值。','Each row starts at its own baseline. Later cells compare with the previous period. A dash means no comparison. Internal figures are omitted.')}</p>
 </NoteFigure>
}
function ApplicationChecks({en}){
 const checks=en?[
  ['Fewer starts','Are the shifts a good fit?','If completion holds steady, compare active openings and shift hours for the same role and area in July and August.'],
  ['Lower completion rate','Can people submit?','If starts hold steady but completion falls, check where people leave and try to reproduce submission errors.'],
  ['More report views','Do people apply next?','Compare edits and submissions after a review separately. More reports alone would leave the priority unchanged.']
 ]:[
  ['開始應徵次數減少','班別合不合適？','完成率持平時，先挑同一區、同一職類，比較兩個月實際能投的職缺和時段。'],
  ['應徵完成率下降','表單送得出去嗎？','開始次數差不多，完成率卻下降時，先找出求職者停在哪一欄，試著重現送出時的錯誤。'],
  ['健檢報告瀏覽增加','看完後有投遞嗎？','分開看修改履歷和送出應徵兩件事。只知道報告看得更多，我會維持原來的開發順序。']
 ]
 return <NoteFigure className="wn-figure wn-plan">
   <figcaption><small>02</small>{en?'How I’d follow up on three possible findings':'三種可能的結果，我會怎麼查下去？'}</figcaption>
   <ol>{checks.map(([signal,ask,check])=><li key={signal}><strong>{signal}</strong><div><b>{ask}</b><p>{check}</p></div></li>)}</ol>
 </NoteFigure>
}

function Choices({en}){
 const rows=en?[
  ['Work involved','Build a new layout and functionality.','Update products, copy and visuals.'],
  ['Design flexibility','A custom presentation.','Stay within the current layout.'],
  ['Effect on existing work','Could push back the other project.','Keep the current schedule.']
 ]:[
  ['執行方式','重新規劃版面，安排工程開發。','調整商品、文案與展示內容。'],
  ['展示彈性','可依活動需求設計。','受既有版型和欄位限制。'],
  ['時程影響','工程需挪出時間，原專案可能延後。','可維持原有開發排程。']
 ]
 return <NoteFigure className="wn-figure wn-comparison">
  <figcaption><small>01</small>{en?'Two ways to feature the same products':'同一個曝光目標，兩種資源安排'}</figcaption>
  <table>
   <thead><tr><th scope="col">{en?'Trade-off':'評估項目'}</th><th scope="col">{en?'New page':'另建新頁'}</th><th scope="col"><Check size={17} strokeWidth={3} aria-hidden="true"/>{en?'Reuse a page':'沿用原頁面'}</th></tr></thead>
   <tbody>{rows.map(([label,custom,reuse])=><tr key={label}><th scope="row">{label}</th><td>{custom}</td><td>{reuse}</td></tr>)}</tbody>
  </table>
 </NoteFigure>
}

function Commitment({en}){
 const rows=en?[
  ['Sales wants Friday dispatch. The factory will respond on Wednesday.','Check with the factory on Wednesday.'],
  ['The factory has confirmed Friday dispatch.','Arrange the shipment.']
 ]:[
  ['業務希望週五出貨，工廠週三回覆能否配合。','週三向工廠確認。'],
  ['工廠已回覆，可以週五出貨。','安排週五出貨。']
 ]
 return <NoteFigure className="wn-figure wn-decisions">
  <figcaption><small>01</small>{en?'One change to the meeting notes, two different actions':'會議紀錄裡的兩種說法，對應不同的下一步'}</figcaption>
  <table><thead><tr><th scope="col">{en?'Meeting notes':'會議紀錄'}</th><th scope="col">{en?'What to schedule':'可以安排的工作'}</th></tr></thead>
   <tbody>{rows.map(([a,b])=><tr key={a}><th scope="row">{a}</th><td>{b}</td></tr>)}</tbody>
  </table>
 </NoteFigure>
}

export function ArticleFigure({article,anchor}){
 const en=useEnglish()
 if(article==='prd'&&anchor==='acceptance')return <>
  <AcceptanceExample/>
  <a className="wn-case-jump" href={(en?'/en':'')+'/1111/#target'}>{en?'Try changing jobs in the mobile prototype':'在 1111 手機原型試一次改選職缺'}</a>
 </>
 if(article==='wire'&&anchor==='characters')return <Scenes en={en}/>
 if(article==='summer'&&anchor==='signals')return <Trend en={en}/>
 if(article==='summer'&&anchor==='summer-plan')return <ApplicationChecks en={en}/>
 if(article==='campaign'&&anchor==='scope')return <Choices en={en}/>
 if(article==='ai'&&anchor==='commitments')return <Commitment en={en}/>
 return null
}
