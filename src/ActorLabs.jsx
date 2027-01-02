import {useRef,useState} from 'react'
import {ArrowRight,ArrowLeft,ChevronDown,RotateCcw,Check,Plus,Film,Tags,Search,SkipBack,SkipForward,Box} from 'lucide-react'
import Comparison from './ActorRecording.jsx'
import {allTags,describe,groups} from './motionTerms.js'

const sheet='/images/ActorStages.png'
// The three poses are illustrated key points. They are not timed samples from a video.
const storyboard=[
  ['站立','Stand','站在原地，準備轉身。這個起點能接在角色停下來觀察的鏡頭之後。','The soldier starts standing still, ready to turn. This could follow a shot of someone pausing to look around.'],
  ['往前走','Walk forward','轉身後往前走了幾步。若分鏡需要角色先靠近目標，這段移動就值得保留。','The soldier turns and takes a few steps. That approach matters when the shot calls for moving closer to a target.'],
  ['停步、單膝跪地','Stop and kneel','停步後身體前傾，單膝落地，另一腳仍踩在地上。只標「跪下」，就分不出單膝或雙膝。','The soldier stops and leans forward. One knee touches the ground while the other foot stays planted. “Kneel” alone leaves that distinction open.']
]
function Pose({frame,en}){
  return <div className="mt-view">
    <img className="mt-pose" src={sheet} width="2172" height="724" loading="lazy" decoding="async"
      alt={storyboard[frame][en?1:0]} style={{objectPosition:(frame*50)+'% center'}}/>
  </div>
}

function Scene({en,frame,pick}){
  const t=(a,b)=>en?b:a
  return <div className="mt-scene">
    <div className="mt-preview">
      <Pose en={en} frame={frame}/>
      <div className="mt-transport" role="group" aria-label={t('動作時間軸','Motion timeline')}>
        <button type="button" id="mt-back-frame" aria-label={t('上一個動作','Previous pose')} disabled={!frame} onClick={()=>pick(frame-1)}><SkipBack size={16} aria-hidden="true"/></button>
        <input type="range" min={0} max={2} step={1} value={frame} id="mt-scrub" aria-label={t('動作進度','Motion sequence')}
          aria-valuetext={storyboard[frame][en?1:0]} onChange={e=>pick(Number(e.target.value))} style={{'--mt-ratio':frame*50+'%'}}/>
        <button type="button" id="mt-forward-frame" aria-label={t('下一個動作','Next pose')} disabled={frame===2} onClick={()=>pick(frame+1)}><SkipForward size={16} aria-hidden="true"/></button>
        <span aria-hidden="true">0{frame+1} / 03</span>
      </div>
    </div>
    <div className="mt-fields">
      <div className="mt-fieldhead"><b>{t('動作順序','Sequence')}</b><span>{t('點選切換畫面','Select a pose')}</span></div>
      <div className="mt-markers" role="group" aria-label={t('動作關鍵畫面','Key poses')}>
      {storyboard.map((s,i)=>
        <button className="mt-line" key={i} type="button" id={'mt-frame-'+i} aria-pressed={i===frame} onClick={()=>pick(i)} aria-controls="mt-notes">
          <small>0{i+1}</small><span>{s[en?1:0]}{!en&&<em>{s[1]}</em>}</span>
          <i className="mt-point" aria-hidden="true"/>
        </button>)}
      </div>
      <div id="mt-notes" role="status" aria-atomic="true">{storyboard[frame][en?3:2]}</div>
    </div>
  </div>
}

function TagEditor({en,tags,change,frame,preview}){
  const t=(a,b)=>en?b:a
  return <div className="mt-editor">
    <div className="mt-preview">
      <Pose en={en} frame={frame}/>
      <div className="mt-caption"><span>{t('動作預覽','Pose')}</span><b>{storyboard[frame][en?1:0]}</b></div>
    </div>
    <div className="mt-fields">
      <div className="mt-fieldhead"><b>{t('動作標註','Motion tags')}</b>
        <button type="button" id="mt-toggle-all" onClick={()=>{preview(2);change(tags.length===3?[]:allTags)}}>{tags.length===3?t('只留「跪下」','Keep only “kneel”'):t('全部補上','Add all')}</button>
      </div>
      {groups.map((g,i)=>{
        const on=tags.includes(g.key)
        return <button type="button" className="mt-line" key={g.key} id={'mt-tag-'+i} aria-pressed={on} aria-controls="mt-record"
          onClick={()=>{preview(i===0?1:2);change(on?tags.filter(x=>x!==g.key):[...tags,g.key])}}>
          <small>0{i+1}</small><span>{g[en?'en':'zh']}{!en&&<em>{g.en}</em>}</span>
          {on?<Check size={18} aria-hidden="true"/>:<Plus size={18} aria-hidden="true"/>}
        </button>})}
      <div className="mt-record" id="mt-record" role="status" aria-atomic="true"><b>{t('可供搜尋的動作描述','Searchable description')}</b>{describe(tags,en)}</div>
    </div>
  </div>
}

export function ActorAnnotation({en,initialStep=0}){
  const t=(a,b)=>en?b:a
  const [step,setStep]=useState(initialStep)
  const [frame,pick]=useState(0)
  const [tags,change]=useState(allTags)
  const [tagFrame,setTagFrame]=useState(2)
  const root=useRef(null)
  function go(next){
    setStep(next)
    if(!root.current)return
    const anchor=root.current
    const top=anchor.getBoundingClientRect().top
    if(top<74)anchor.scrollIntoView({block:'start'})
    anchor.querySelector('#mt-step-'+next)?.focus({preventScroll:true})
  }
  const steps=[t('觀察動作','Watch'),t('建立標註','Annotate'),t('比較搜尋結果','Compare results')]
  const titles=[t('跪下之前，角色做了哪些動作？','What happens before the kneel?'),
    t('怎麼把分鏡中的細節寫進素材描述？','How can the description capture the sequence?'),
    t('同樣是跑步，怎麼找出小孩害怕逃跑的動作？','How do you find a child running away in fear?')]
  const hints=[t('拖曳時間軸或點選動作，觀察角色從站立到單膝跪地的過程。','Drag the timeline or select a pose to follow the motion from standing to kneeling.'),
    t('我依動作發生的順序標註移動、停步和落地姿勢。試著移除一項，看看描述少了什麼。','I recorded the approach, the stop and the final pose in order. Remove a detail to see what disappears from the description.'),
    t('這段 ActorCore 教學錄影示範如何逐步補上角色和情境。看完後，再用前兩步的士兵分鏡比較兩種搜尋模式。','Watch the ActorCore tutorial add a character and a motive. Then compare both search modes with the soldier from steps 1 and 2.')]
  const Icon=[Film,Tags,Search][step]
  return <figure className="mt-lab" id="actor-annotation" ref={root}>
    <div className="mt-brand">
      <span><Box size={19} aria-hidden="true"/>actorcore</span><b>MOTION</b>
      {step!==2&&<span className="mt-title">SWAT Motion-Kneel</span>}
    </div>
    <div id="label-review" className="mt-steps" role="group" aria-label={t('從動作到搜尋的三個步驟','Three steps from motion to search')}>
      {steps.map((s,i)=><button type="button" id={'mt-step-'+i} key={i} aria-pressed={i===step} aria-controls="mt-stage" onClick={()=>go(i)}>
        <span>0{i+1}</span>{s}</button>)}
    </div>
    <div className="mt-body" id="mt-stage">
      <div className="mt-intro">
        <small><Icon size={15} aria-hidden="true"/>{step===2?t('創作者視角','Animator'):t('標註人員視角','Annotator')}</small>
        <h3>{titles[step]}</h3><p>{hints[step]}</p>
      </div>
      {step===0?<Scene en={en} frame={frame} pick={pick}/>:step===1?<TagEditor frame={tagFrame} preview={setTagFrame} en={en} tags={tags} change={change}/>:null}
      <Comparison en={en} tags={tags} visible={step===2}/>
      <div className="mt-foot">
        {step>0?<button type="button" id="mt-prev" onClick={()=>go(step-1)}><ArrowLeft size={16}/>{t('上一步','Back')}</button>:<span>{t('動作示意圖','Illustrated poses')}</span>}
        {step<2?<button type="button" className="mt-next" id="mt-next" onClick={()=>go(step+1)}>
          {step===0?t('把動作整理成標註','Annotate this clip'):t('比較兩種搜尋方式','Compare search modes')} <ArrowRight size={17}/></button>:
          <button type="button" id="mt-reset" onClick={()=>{pick(0);setTagFrame(2);change(allTags);go(0)}}><RotateCcw size={16}/>{t('重新體驗','Start over')}</button>}
      </div>
    </div>
    <figcaption>{t('前兩步以重繪的動作示意圖說明標註流程。','Steps 1 and 2 use illustrated poses to demonstrate the tagging process.')}</figcaption>
  </figure>
}

export function AnnotationReview({en}){
  const t=(a,b)=>en?b:a
  return <details className="asset-more" id="label-fields">
    <summary>{t('我怎麼複核動作描述？','How did I review the tags?')}<ChevronDown size={19} aria-hidden="true"/></summary>
    <div>
      <p>{t('我會從頭看完動作，再核對 AI 產生的描述。即使兩段動作都出現單膝跪地，「走了幾步再跪下」和「從跪姿起身往前走」的順序剛好相反，兩句話不能互換。','I checked the draft against the entire sequence. Walking into a kneel and getting up to walk use similar words, but reversing the order changes the shot.')}</p>
      <dl className="asset-rows">
        <div><dt>{t('姿勢','Pose')}</dt><dd>{t('停在膝蓋接觸地面的那一刻，確認是單膝或雙膝著地。','Check the contact frame to see whether one or both knees touch the ground.')}</dd></div>
        <div><dt>{t('情境','Context')}</dt><dd>{t('畫面裡能辨認出特勤隊員，就能補上角色身分。沒有演出的情節，例如救援人質，不能只憑服裝推測。','The uniform supports a SWAT role. It does not establish that a hostage rescue took place.')}</dd></div>
        <div><dt>{t('同義詞','Synonyms')}</dt><dd>{t('「單膝跪下」和「單膝跪地」指的是同一個姿勢，整理搜尋用詞時要把兩種說法一起考慮。','“Kneel on one knee” and “drop to one knee” are two ways to describe the same pose.')}</dd></div>
      </dl>
    </div>
  </details>
}
