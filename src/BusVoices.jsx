import {useEffect,useRef,useState} from 'react'

// Summarized from the interview and prototype test decks. Each group contains
// three excerpts. The number of portraits is not the number of participants.
const interviews=[
  {
    art:'/images/BusPlus-01.png',age:25,
    topic:['到站再查','Check again'],
    words:['到了公車站，我還會再查一次哪班車最快到，確認剛才沒錯過。','Once I get to the stop, I check which bus is coming first to make sure I haven’t missed it.']
  },
  {
    art:'/images/BusPlus-02.png',age:23,
    topic:['時間不準','Uncertain ETA'],
    words:['公車時間有時候不太準。明明照著上面的時間出門，還是可能趕不上。','The arrival time can be off. Even if I leave when the app suggests, I might miss the bus.']
  },
  {
    art:'/images/BusPlus-03.png',age:18,student:true,
    topic:['擔心遲到','Running late'],
    words:['我很在意時間。搭公車不知道車到底什麼時候會到，心裡就很不踏實。','I like to be on time. I feel uneasy when I can’t tell when the bus will actually come.']
  }
]
const tests=[
  {
    art:'/images/BusPlus-05.png',age:25,
    topic:['發車了嗎？','Departed?'],
    words:['明明還沒發車，為什麼路線上已經有一台公車？','If the bus hasn’t departed yet, why is it already on the route?']
  },
  {
    art:'/images/BusPlus-06.png',age:22,
    topic:['車在哪裡？','Where is it?'],
    words:['公車圖示很可愛，可是看了還是不確定，車是在前一站，還是已經在路上了？','I like the little bus, but is it still at the previous stop or already on the way?']
  },
  {
    art:'/images/BusPlus-04.png',age:23,
    topic:['資訊清楚','Clearer cards'],
    words:['新版的公車卡片操作起來很順，資訊也比以前清楚。','It’s easy to use the new bus card. The information is clearer than before.']
  }
]

export function RiderVoices({en,testing=false,onRead}){
  const t=(zh,eng)=>en?eng:zh
  const rows=testing?tests:interviews
  const prefix=testing?'test':'interview'
  const [opened,show]=useState(null)
  const [locked,lock]=useState(false)
  const [below,flip]=useState(false)
  const box=useRef(null)
  const buttons=useRef([])
  const tips=useRef([])
  const isActive=opened!==null
  function close(){show(null);lock(false)}
  function reveal(i,pin){
    if(opened!==i)onRead(i)
    show(i)
    lock(pin)
    const top=buttons.current[i]?.getBoundingClientRect().top
    // A hidden tooltip has no height, so allow space for the longest copy on first open.
    if(top!=null)flip(top<(en?270:245))
  }
  useEffect(()=>{
    if(!isActive)return
    const outside=e=>{if(!box.current?.contains(e.target))close()}
    const escape=e=>{if(e.key==='Escape')close()}
    function fit(){
      const btn=buttons.current[opened]?.getBoundingClientRect()
      const height=tips.current[opened]?.offsetHeight
      if(!btn||!height)return
      const up=btn.top-82,down=window.innerHeight-btn.bottom-14
      flip(up<height+16&&down>up)
    }
    fit()
    document.addEventListener('pointerdown',outside,true)
    document.addEventListener('focusin',outside)
    document.addEventListener('keydown',escape)
    window.addEventListener('resize',fit)
    window.addEventListener('blur',close)
    return ()=>{
      document.removeEventListener('pointerdown',outside,true)
      document.removeEventListener('focusin',outside)
      document.removeEventListener('keydown',escape)
      window.removeEventListener('resize',fit)
      window.removeEventListener('blur',close)
    }
  },[isActive,opened,en])
  return <div className="bv-voices" id={'voices-'+prefix} ref={box}>
    <div className="bv-intro">
      <b>{testing?t('測試回饋','Test feedback'):t('乘客訪談','Rider interviews')}</b>
      <span className="bv-mouse">{t('移到頭像看回饋，點一下固定','Hover to read. Click to pin.')}</span>
      <span className="bv-touch">{t('輕點頭像看回饋','Tap a portrait to read')}</span>
    </div>
    <div className="bv-trio" role="group" aria-label={testing?t('三則易用性測試回饋','Three test excerpts'):t('三則乘客訪談回饋','Three interview excerpts')}>
      {rows.map((row,i)=>{
        const selected=opened===i
        const id=prefix+'-rider-'+i
        const info=row.age+t(' 歲 · ',' · ')+(row.student?t('大學生','Student'):t('社會新鮮人','Recent graduate'))
        const label=row.topic[en?1:0]
        return <div className="bv-person" key={id} data-index={i}
            onPointerLeave={e=>{if(e.pointerType!=='touch'&&selected&&!locked&&!buttons.current[i]?.matches(':focus-visible'))close()}}>
          <button type="button" className="bv-target" id={id} ref={el=>{buttons.current[i]=el}}
            aria-expanded={selected} aria-describedby={id+'-bubble'} aria-controls={id+'-bubble'}
            onPointerEnter={e=>{
              if(e.pointerType!=='touch'&&!(locked&&selected))reveal(i,false)
            }}
            onFocus={e=>{if(e.currentTarget.matches(':focus-visible')&&!selected)reveal(i,false)}}
            onBlur={()=>{if(selected)close()}}
            onClick={()=>{if(selected&&locked)close();else reveal(i,true)}}>
            <span className="bv-face"><img loading="lazy" decoding="async" src={row.art} width="512" height="512" alt=""/>
              <span className="bv-dot" aria-hidden="true">{locked&&selected?'×':'•••'}</span>
            </span>
            <strong>{label}</strong>
            <small>{info}</small>
          </button>
          <div className="bv-bubble" id={id+'-bubble'} ref={el=>{tips.current[i]=el}} hidden={!selected} role="tooltip" data-below={below}>
            <span className="bv-summary">{testing?t('測試回饋摘要','Test summary'):t('訪談回饋摘要','Interview summary')}</span>
            <span className="bv-words">{row.words[en?1:0]}</span>
          </div>
        </div>
      })}
    </div>
    <div className="bv-disclosure">{t('人物為示意插畫，回饋依原始紀錄摘要。','Illustrated portraits and paraphrased feedback.')}</div>
  </div>
}

export function InterviewPanel({en}){
  const t=(zh,eng)=>en?eng:zh
  const [person,setPerson]=useState(0)
  const considerations=[
    t('把步行和到站時間放在一起，乘客就能先判斷現在出門是否趕得上。','Showing the walk and the next arrival together helps riders decide when to leave.'),
    t('到站時間只是預估值。我保留已發車的車輛位置，讓乘客也能對照它開到哪一站。','Arrival times are estimates. Once a bus departs, its position gives riders another reference.'),
    t('我把步行距離換算成分鐘。乘客可以直接比較兩個時間，不必自己估算走到站牌要多久。','I expressed the walk in minutes so riders can compare both times without converting distance to time.')
  ]
  return <div className="bv-study bv-research">
    <RiderVoices en={en} onRead={setPerson}/>
    <div className="bv-evidence" data-person={person}>
      <h3>{t('現在出門，趕得上這班車嗎？','Can I catch this bus?')}</h3>
      <div className="bv-times"><div>{t('步行到站牌','Walk to stop')}<b>{t('3 分鐘','3 min')}</b></div><div>{t('預估到站','Bus arrives in')}<b>{t('5 分鐘','5 min')}</b></div></div>
      <p id="rider-consideration" aria-live="polite">{considerations[person]}</p>
      <small>{t('時間為示例。提案只調整資訊呈現。','Example times. The proposal changed the display only.')}</small>
    </div>
  </div>
}
