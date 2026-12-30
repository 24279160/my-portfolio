import {useState} from 'react'
import {ArrowRight, ArrowUpRight, ZoomIn} from 'lucide-react'
import {useEnglish} from './language.js'
import {ZoomImage} from './Widgets.jsx'

const photoPaths={
  'wirefight':'/images/wirefight.jpg',
  'wireswat':'/images/wireswat.jpg',
  'wireexplosion':'/images/wireexplosion.jpg',
  'alien-horn':'/images/alien-horn.jpg',
  'alien-toad':'/images/alien-toad.jpg',
  'alien-lizard':'/images/alien-lizard.jpg',
  'alien-color':'/images/alien-color.jpg',
  'themehome':'/images/themehome.jpg',
  'themetags':'/images/themetags.jpg'
}

function Shot({file,alt,w=1550,h=872}){
  return <div className="wn-shot">
    <ZoomImage src={photoPaths[file]} alt={alt} width={w} height={h}/>
    <ZoomIn size={16} aria-hidden="true"/>
  </div>
}

function CaseLink({to, children}){
  const en=useEnglish()
  return <a className="wn-case-jump" href={(en?'/en':'')+to}>{children} <ArrowRight size={17} aria-hidden="true"/></a>
}

export function WireBody(){
  const en=useEnglish(), t=(zh,eng)=>en?eng:zh
  const shots=[
    ['wirefight','Fight Stunts',t('兩人近身交手','Close combat'),t('列出踢擊與摔投，搭配雙人示範片段，讓買家看清楚兩人的動作怎麼接。','I used paired demonstrations to show how one character’s kicks and throws connect with the other’s reactions.')],
    ['wireswat','SWAT Stunts',t('特勤人員進入現場','A tactical entry'),t('分開示範向上攀爬和從高處垂降，方便創作者依角色的進場方式選材。','I showed climbing and rappelling separately so creators could find the right move for an entry from above or below.')],
    ['wireexplosion','Explosion Stunts',t('人物被爆炸衝擊拋飛','A blast throws a character off their feet'),t('依拋飛方向分組，讓買家對照人物站位與爆炸點，選出適合的動作。','I grouped motions by flight direction so animators could match a trajectory to the positions of the character and the blast.')]
  ]
  return <>
    <p className="wn-lead">{t('如果一位動畫師只買其中一包動作，能不能用它完成手上的那場戲？','If an animator bought just one pack, could they finish the scene they were working on?')}</p>
    <section id="bundle" data-note-title={t('套組取捨','Bundle size')}>
      <h2>{t('一批相近的動作，原本想做成一包','Our first idea was a single stunt collection')}</h2>
      <p>{t('在甲尚的 Content Store，我參與規劃過一系列給動畫創作者使用的 3D 特技動作，叫做 Wire Stunts。這些動作性質相近，我們一開始考慮做成一個大型套組。對想一次備齊素材的創作者來說，買一包就能涵蓋不少場景。','At Reallusion, I helped plan Wire Stunts, a series of 3D motions for animators on the Content Store. The stunts had enough in common that we considered selling them as a single collection. Someone building a motion library could cover plenty of scenes in one purchase.')}</p>
      <p>{t('後來和營運經理討論時，我得知商城近期大型套組的銷售表現偏弱。依當時的銷售觀察，拆成幾款單價較低、可以分開購買的商品，可能更符合這群買家的需求。','When I checked with our operations manager, I learned that large bundles had been selling poorly on the store lately. Several smaller packs at lower individual prices looked like a better fit for our buyers.')}</p>
      <p>{t('這讓我們重新考慮套組的大小。接下來我得想清楚，哪些動作值得讓創作者一起買。','That gave us a reason to reconsider the size of the bundle. I still had to work out which motions an animator would want to buy together.')}</p>
    </section>
    <section id="scenes" data-note-title={t('三款情境','Three scenes')}>
      <h2>{t('從一場戲需要的鏡頭，決定每包收什麼','Grouping motions by the scenes they help create')}</h2>
      <p>{t('想像一位動畫師正在做兩個人近身交手的片段。他會在意一個人踢出去之後，另一個人怎麼接，下一個鏡頭能否銜接到摔投。即使繩索垂降也是精彩的特技，這一幕可能完全用不到。','Imagine animating a fight. When one character kicks, how does the other react? Can the next shot lead into a throw? Rappelling may be a great stunt, but it adds little to this particular scene.')}</p>
      <p>{t('我們最後依拍攝情境分成三款。我負責規劃各款收錄的動作、名稱及展示方式，商品定價由營運經理負責。','We settled on three packs, one per scenario. I planned which motions each would include, what to call it and how to present it. The operations manager set the prices.')}</p>
      <figure className="wn-figure wn-shots">
        <figcaption><small>01</small>{t('三種拍攝情境，三種商品展示重點','What buyers needed to see in each pack')}</figcaption>
        {shots.map(([file,name,scene,description])=><div className="wn-scene" key={file}>
          <Shot file={file} alt={name+' · '+scene}/>
          <div><span className="wn-kicker">{name}</span><strong>{scene}</strong><p>{description}</p></div>
        </div>)}
        <CaseLink to="/content-store/#motion">{t('看三款動作的示範影片','Watch the three motion demos')}</CaseLink>
      </figure>
    </section>
    <section id="characters" data-note-title={t('角色組合','Character blends')}>
      <h2>{t('有時候，放在一起才看得出價值','When the value comes from combining assets')}</h2>
      <p>{t('做另一款角色商品 HD Alien Mixer 時，我遇到的問題正好相反。只把三個角色各自的外觀展示清楚，創作者還是很難想像把它們混在一起會做出什麼造型。','HD Alien Mixer, a character pack I worked on, raised a different problem. Even detailed views of all three aliens left creators guessing what they could make by blending them.')}</p>
      <p>{t('所以我在規劃商品頁時，讓三個原始角色和混合後的造型互相對照。買家可以看見五官和身形改變後，哪些鱗片、斑點與皮膚紋理還能保留。','I planned the product page around a comparison of the three original characters and the blends. Buyers could see which scales, markings and skin textures carried over as the faces and body shapes changed.')}</p>
      <figure className="wn-figure wn-alien">
        <figcaption><small>02</small>{t('HD Alien Mixer 的原始角色與混合效果','HD Alien Mixer originals and blends')}</figcaption>
        <div className="wn-portraits">
          {['horn','lizard','toad'].map(id=>{
            const name=id[0].toUpperCase()+id.slice(1)+' Alien'
            return <div key={id}><Shot file={'alien-'+id} alt={name} w={960} h={540}/><span>{name}</span></div>
          })}
        </div>
        <Shot file="alien-color" alt={t('角色混合並上色後的外觀與皮膚紋理','Surface details on the textured character blends')} w={960} h={540}/>
        <CaseLink to="/content-store/#character">{t('看體型、五官與材質的變化','See how faces, bodies and textures change')}</CaseLink>
      </figure>
      <p>{t('回頭看這兩個案子，我現在規劃商品組合時，會先試著替買家說完一句話。','Since then, I’ve started planning a bundle by finishing one sentence from the buyer’s perspective.')}</p>
      <blockquote>{t('我想買這幾樣東西放在一起，因為它們能幫我完成＿＿＿＿。','I want to buy these together because they’ll help me finish _____.')}</blockquote>
      <p>{t('如果答案是一場格鬥戲，我就知道哪些動作應該優先收進來。如果答案是創造一個新角色，我就要把混合後的可能性展示出來。','For a fight scene, the answer tells me which moves belong in the pack. For an original character, it tells me to show the range of possible blends.')}</p>
    </section>
    <section id="sales" data-note-title={t('上市觀察','Sales results')}>
      <h2>{t('上架後，我怎麼看待成績','What the sales ranking told me')}</h2>
      <p><strong>{t('Wire Stunts 三款商品合計，曾多次進入公司內部 Motion 品類月銷售件數前三名。','The three Wire Stunts packs together ranked in the top three for monthly units sold in Reallusion’s internal Motion category on several occasions.')}</strong></p>
      <p>{t('這個排名能說明系列的銷售表現。當時沒有同時販售原先構想的大套組，因此我無法據此判斷拆成三款多賣了多少，也無法單靠件數比較兩種方案的營收。','The ranking tells me how the series performed. We never offered the original large bundle, so I can’t tell how many extra sales the split generated, if any. Unit counts alone also can’t compare the revenue of the two approaches.')}</p>
      <p>{t('如果今天再做一次，我會想多看一項資料。買過其中一款的創作者，有多少人之後也選了另外兩款？這能幫我判斷哪些需求常一起出現，值得再討論組合販售。','Today I’d also look at how often someone who bought one pack went on to buy the others. Seeing which needs overlap would help me decide which combinations might be worth offering together.')}</p>
    </section>
  </>
}

function AcceptanceExample(){
  const en=useEnglish(), t=(zh,eng)=>en?eng:zh
  const [confirmed,setConfirmed]=useState(false)
  const original=t('產品企劃','Product Planning'), alternate=t('專案管理','Project Management')
  const target=confirmed?alternate:original
  return <figure className="wn-figure wn-accept">
    <figcaption><small>01</small>{t('切換最後一步，比對兩條驗收條件','Change the last action to compare two acceptance criteria')}</figcaption>
    <div className="wn-gwt">
      <span className="wn-kicker">{t('前提','Given')}</span>
      <p>{t('求職者已確認「產品企劃」為健檢目標。','The job seeker has confirmed Product Planning as the target for the résumé check.')}</p>
    </div>
    <div className="wn-gwt">
      <span className="wn-kicker">{t('操作','When')}</span>
      <div>
        <p>{t('重新開啟收藏清單，勾選「專案管理」，接著按下⋯⋯','They reopen their saved jobs, select Project Management and then tap…')}</p>
        <div className="wn-actions" role="group" aria-label={t('選擇最後一步','Choose the last action')}>
          {[t('返回','Back'),t('選擇職缺','Confirm job')].map((label,i)=>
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

const sampleDocs=[
  ['活動通行碼完整文件','All sample documents','https://drive.google.com/drive/folders/1Sx_YWJc51MioBNLtpvug6UoiWCWEY-eY'],
  ['PRD 與 QA','PRD and QA','https://docs.google.com/document/d/1qKJtRbpe71X-W8Zh5z5Zmfor5FdCpz-0wueO7bMBNPE/preview'],
  ['流程圖','Flowchart','https://drive.google.com/file/d/1xPvUiax-c5gdR3eiqyGqy7fc-CneZ6Pe/view'],
  ['API 範例','Sample API','https://docs.google.com/document/d/1Y9wCPW10W-0O4NdWqj_qCy3Wjk6BDv8mg_QhRtXPclI/preview']
]

export function PrdBody(){
  const en=useEnglish(), t=(zh,eng)=>en?eng:zh
  return <>
    <p className="wn-lead">{t('我常用一個很小的操作，檢查自己寫的產品需求文件（PRD）夠不夠清楚。','I often use one small interaction to check whether my product requirements document (PRD) is clear enough.')}</p>
    <p>{t('求職者原本選好一份產品企劃的工作，想看看收藏清單裡的另一份專案管理職缺。他點了一下，還沒確認就按返回。這時畫面上顯示哪一份工作？稍後按下「立即健檢」，系統又會把哪一份交給健檢服務？','A job seeker has chosen a Product Planning role for a résumé check. They tap a Project Management role in their saved jobs, then go back without confirming. Which job appears on screen? When they start the check, which job does the system send to the service?')}</p>
    <p>{t('如果文件只寫「支援返回」，團隊就得自己補完這兩個答案。','If my document only says “support going back,” I’ve left the team to guess both answers.')}</p>
    <p>{t('我現在寫 PRD，會先用一份短草稿確認使用者要完成的事、本次範圍和驗收重點。等團隊對方向有共識，再補齊操作規則、例外情境及分工。下面三段經驗，分別影響了我在不同階段會追問的事。','I start with a short draft covering the user’s task, the scope and what we’ll check for acceptance. Once the team agrees on the direction, I fill in the rules, exceptions and responsibilities. Three projects shaped the questions I ask along the way.')}</p>
    <section id="scope" data-note-title={t('釐清需求','Scope')}>
      <h2>{t('寫需求前，先查清楚舊流程漏掉了什麼','Finding gaps in the existing workflow')}</h2>
      <p>{t('做警政 XR 訓練系統時，團隊考慮沿用既有的武力判斷訓練流程。當時時程很緊，能沿用既有機制當然有好處。我擔心的是，臨檢盤查遇到的狀況，可能超出原本教案能處理的範圍。','On an XR police training project, we were on a tight schedule. Reusing the existing use-of-force training flow looked attractive. I was concerned that officers might encounter situations at a checkpoint that the original exercise didn’t cover.')}</p>
      <p>{t('我提議訪談第一線員警，也參與實物演練。討論過後，團隊把受盤查者駕車逃逸的情境納入規劃。','I proposed interviews with frontline officers and took part in a physical walkthrough. After those discussions, the team added a scenario in which a driver flees the stop.')}</p>
      <p>{t('光寫「新增駕車逃逸」還不夠。教官要從哪裡選擇情境、什麼條件下會觸發、虛擬人物需要哪些動作，都會影響工程和 3D 團隊要做的工作。','Adding “driver flees” to a list left a lot open. Where would the instructor choose the scenario? What would trigger it? Which character animations would it need? Each answer changed the work for engineering and the 3D team.')}</p>
      <p>{t('現在遇到既有功能改版，我會先把現況、這次要變的地方，以及必須維持的行為列在一起。要排優先順序時，我會看哪些人受影響、任務會不會中斷，以及延後處理會錯過什麼期限，再和團隊估工作量。','For an update, I now list how things work today, what changes and what must stay the same. To set priorities, I look at who is affected, whether the issue blocks their task and which deadline a delay would put at risk. Then I estimate the work with the team.')}</p>
      <CaseLink to="/xr/#scenario">{t('看警政 XR 的情境設計','See the XR training scenario')}</CaseLink>
    </section>
    <section id="acceptance" data-note-title={t('驗收條件','Acceptance criteria')}>
      <h2>{t('用一次反悔，把「返回」寫成驗收條件','Turning a change of mind into acceptance criteria')}</h2>
      <p>{t('回到 1111 的 AI 履歷健檢。我負責優化「我的履歷」裡的健檢入口，讓求職者沿用剛才點選的履歷，再挑選想應徵的職缺。要換一份履歷，可以按「×」關閉健檢視窗，回到履歷列表重新選擇。','At 1111, I improved how job seekers start an AI résumé check from My Résumés. The check carries over the résumé the job seeker clicked. They can then choose a target job. To change résumés, they close the window with × and choose another one from the list.')}</p>
      <p>{t('改選職缺是另一件事。求職者可能只想看看其他選項，所以我在規格裡把「暫時勾選」與「正式確認」分開。以下用兩個職稱示範，團隊可以怎麼核對畫面和實際送出的資料。','Changing the job is a separate action. Someone may just be exploring, so I distinguished a tentative selection from a confirmed choice. These two example job titles show how the team can check both the screen and the data we send.')}</p>
      <AcceptanceExample/>
      <p>{t('求職者直接返回，就沿用「產品企劃」。按了「選擇職缺」，畫面和送出的目標才一起換成「專案管理」。若健檢啟動失敗，則保留已確認的履歷和職缺，讓他能直接重試。','Going back keeps Product Planning. Only confirming the selection switches both the display and the submitted job to Project Management. If the check fails to start, we keep the confirmed résumé and job so the user can retry immediately.')}</p>
      <p>{t('這次改的是「我的履歷」入口。選職缺時只需要挑一筆，我和設計師決定沿用收藏清單的排序，這版先不加入資料夾和清單內搜尋。我把操作和例外條件寫進規格，QA 再依規格設計並執行測試。原有的「主動應徵」和「應徵匣」入口也列入回歸檢查。','The change focused on My Résumés. Since the user only needed one job, the designer and I kept the existing order of saved jobs and left folders and in-list search out of scope. I documented the rules and exceptions. QA designed and ran the tests, including regression checks for the existing entry points in the application flow and application inbox.')}</p>
      <CaseLink to="/1111/#target">{t('看 AI 履歷健檢的職缺選擇流程','Explore the job selection flow')}</CaseLink>
    </section>
    <section id="handoff" data-note-title={t('工程協作','Engineering')}>
      <h2>{t('跟工程確認，哪些地方應該共用同一套規則','Agreeing with engineering on shared rules')}</h2>
      <p>{t('在 ActorCore，創作者可以從首頁點進「徒手格鬥」主題，也能在一段喜歡的動作下方點選同名標籤。','On ActorCore, creators can open the Hand Combat theme from the home page or click a matching tag below a motion they like.')}</p>
      <p>{t('兩個入口看起來不同，創作者期待看到的卻是同一組素材。我和工程確認哪些套組與單件動作應該收進這個主題，並讓兩個入口共用篩選規則。我也和同事整理了後台標籤設定，讓營運人員能在商品上架後維護分類。','Creators expect both routes to show the same assets. I worked with engineering to define which packs and individual motions belonged in the theme and to apply one filter to both routes. A colleague and I also organized the tag settings so operations could maintain the categories after launch.')}</p>
      <figure className="wn-figure wn-entry-check">
        <figcaption><small>02</small>{t('從兩個入口，核對同一組徒手格鬥素材','Two routes to the same set of combat motions')}</figcaption>
        <div className="wn-paths">
          <div><Shot file="themehome" w={768} h={381} alt={t('ActorCore 首頁的徒手格鬥主題','Hand Combat theme on the ActorCore home page')}/><strong>{t('首頁主題','Home page theme')}</strong></div>
          <div><Shot file="themetags" w={947} h={476} alt={t('ActorCore 動作下方的徒手格鬥標籤','Hand Combat tag below a motion on ActorCore')}/><strong>{t('動作標籤','Motion tag')}</strong></div>
        </div>
        <div className="wn-match">{t('核對兩邊的主題、套組、單件動作與排序','Check the theme, packs, individual motions and sort order on both paths.')}</div>
        <CaseLink to="/actorcore/#theme">{t('看 ActorCore 的主題篩選','Explore ActorCore’s theme filter')}</CaseLink>
      </figure>
      <p>{t('到了驗收階段，我會從兩個入口分別走一次，再對照後台設定，檢查導向、商品內容和排序。即使兩個連結都打得開，還是得確認它們把人帶到正確的結果。','During acceptance I follow each route and compare its destination, contents and order against the admin settings. A working link can still lead to the wrong results.')}</p>
    </section>
    <section id="review" data-note-title={t('交付檢查','Final checks')}>
      <h2>{t('交付前，我會沿著同一個情境再走一次','Walking through one scenario before handoff')}</h2>
      <p>{t('我現在用工單工具協助整理草稿，把已確認的需求、這版先不做的項目，以及需要找誰確認的問題分開。討論中規則有變動，我會留下修訂原因，再從需求、畫面、原型一路核對到驗收條件。','I now use a ticketing tool to organize my drafts. I separate confirmed requirements, work outside this release and open questions with the person who can answer each one. When a rule changes, I record why and check it against the requirements, screens, prototype and acceptance criteria.')}</p>
      <p>{t('拿前面的例子來說，若團隊同意「確認後才換職缺」，原型卻在勾選當下就換掉目標，我會先把這個差異釐清，再請設計、工程與 QA 對照同一版文件審查，避免各自照著不同版本工作。','For instance, the team may agree to switch jobs only after confirmation while the prototype changes the target on the first tap. I resolve that discrepancy and ask design, engineering and QA to review the same revision together.')}</p>
      <aside className="wn-sample">
        <h3>{t('文件範例　活動通行碼','Sample documents for an event pass')}</h3>
        <p>{t('這是我離職後依工作經驗改寫的展示案例。帳號、場次、通行碼和 API 都使用模擬資料，可以對照 PRD、流程圖與測試情境一起看。','After leaving the company, I drew on my experience to create this demo. The accounts, sessions, passcodes and API data are fictional. Follow a scenario across the PRD, flowchart and tests.')}</p>
        <div>{sampleDocs.map(([zh,eng,url])=><a key={url} href={url} target="_blank" rel="noopener noreferrer">{t(zh,eng)} <ArrowUpRight size={16} aria-hidden="true"/></a>)}</div>
        <CaseLink to="/#pass-demo">{t('試用活動通行碼原型','Try the event pass prototype')}</CaseLink>
      </aside>
    </section>
  </>
}
