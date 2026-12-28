import {useState,useEffect} from 'react'
import {useEnglish} from './language.js'

const paths={
  bus:'M4 16V5Q4 2 12 2T20 5V16Q20 19 18 19H6Q4 19 4 16Z M5 6H19V13H5Z M7 16H8M16 16H17M6 19V21M18 19V21',
  search:'M17 10a7 7 0 1 1-14 0a7 7 0 1 1 14 0M15 15L21 21',
  edit:'M12 4H4V20H20V12M9 15L10 11L19 2L22 5L13 14Z',
  group:'M3 5H21M3 12H21M3 19H21',
  sort:'M7 17V3M3 7L7 3L11 7M17 7V21M13 17L17 21L21 17',
  walk:'M14 4a1.4 1.4 0 1 1-2.8 0a1.4 1.4 0 1 1 2.8 0M5 12L7 8L12 7L16 11H20M12 7L10 14L15 16L16 22M10 14L8 19L4 22',
  history:'M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0M12 6V12L16 14',
  back:'M15 4L7 12L15 20',close:'M5 5L19 19M19 5L5 19',plus:'M12 3V21M3 12H21',
  arrow:'M5 9L12 16L19 9',filter:'M2 5H4M8 5H22M2 12H15M19 12H22M2 19H6M10 19H22M8 5a2 2 0 1 1-4 0a2 2 0 1 1 4 0M19 12a2 2 0 1 1-4 0a2 2 0 1 1 4 0M10 19a2 2 0 1 1-4 0a2 2 0 1 1 4 0',
}
function Icon({name,size=18}){
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>
}

const routeInfo={
 '903':['忠孝東路|Zhongxiao E. Rd.','東湖|Donghu','忠三街口|Zhongsan St.','康湖隧道口（白馬山莊）|Kanghu Tunnel','五分埤|Wufen Pond','東湖國中|Donghu Junior High','康樂街|Kangle St.','東湖社區|Donghu Community','東湖國小|Donghu Elementary','五分社區|Wufen Community','明湖國中|Minghu Junior High'],
 '630':['東園|Dongyuan','東湖|Donghu','東湖國小|Donghu Elementary','五分社區|Wufen Community','明湖國中|Minghu Junior High','捷運葫洲站|Huzhou MRT','民權隧道|Minquan Tunnel','民生社區|Minsheng','松山機場|Songshan Airport'],
 '287':['臺北橋|Taipei Bridge','東湖|Donghu','東湖國小|Donghu Elementary','五分社區|Wufen Community','明湖國中|Minghu Junior High','捷運葫洲站|Huzhou MRT','內湖高中|Neihu High','西湖市場|Xihu Market','大直|Dazhi'],
 '508':['大同之家|Datong Home','泰山公有市場|Taishan Market','泰山公有市場|Taishan Market','福泰里|Futai Village','泰山分駐所|Taishan Police Station','泰山郵局|Taishan Post Office','明志和平路口|Mingzhi & Heping','大窠橋|Dake Bridge','遠東物流|Far Eastern Logistics'],
 '236':['捷運公館站|Gongguan MRT','深坑|Shenkeng','深坑|Shenkeng','深坑國小|Shenkeng Elementary','深坑郵局|Shenkeng Post Office','萬順寮|Wanshunliao','木柵市場|Muzha Market','政大|NCCU','指南路口|Zhinan Rd.'],
 '307':['撫遠街|Fuyuan St.','板橋|Banqiao','板橋|Banqiao','板橋車站|Banqiao Station','板橋公車站|Banqiao Bus Terminal','西門市場|Ximen Market','臺北車站|Taipei Main Station','南京林森路口|Nanjing & Linsen','南京松江路口|Nanjing & Songjiang']
}
const names=['回家|Home','工作|Work','補習班|Classes']
const lines=['508','236','307','903','630','287']
const local=(s,en)=>s.split('|')[+en]||s.split('|')[0]
const lang=en=>(zh,us)=>en?us:zh
const initial=()=>({
 groups:names.map((name,i)=>({name,items:i?[]:['903','630','287'].map((line,k)=>({line,stop:k===0?8:2,dir:0,state:[2,3,0][k]}))})),
 group:0,screen:'home',open:null,line:'903',dir:0,stop:null,stage:0,pending:null,text:'',query:'',notice:'',family:null,filter:false,selectedBus:null,manual:true,renaming:-1
})
const label=(line,en)=>line==='236'?(en?'236 Short':'236 區'):line
const stopAt=(item,en)=>local(routeInfo[item.line][item.stop+2],en)
const direction=(line,dir,en)=>local(routeInfo[line][dir],en)
const keys=['未發車|Scheduled','行駛中|En route','將到站|Due','進站中|Arriving','多車同行|Two buses','長站名|Long stop name']
function badge(index,en){
  return [local(keys[0],en),en?'5 min':'5 分',local(keys[2],en),local(keys[3],en),en?'14 min':'14 分',en?'8 min':'8 分'][index]
}
function Vehicle(){
 return <svg width="30" height="15" viewBox="0 0 30 15" aria-hidden="true"><rect x="1" y="1" width="28" height="11" rx="2" fill="#394348"/><path fill="#5edbcd" d="M1 8H29V11H1Z"/>{[2,7,12,17,23].map(x=><rect x={x} key={x} y="3" width={x===23?5:4} height={x===17?8:4} fill="white"/>)}{[6,23].map(x=><circle key={x} cx={x} cy="12" r="2.3" fill="#384045" stroke="white" strokeWidth=".5"/>)}</svg>
}
function StopTrack({index,stops,en}){
 const l=lang(en)
 return <div className="bp-track">
   {stops.map((stop,i)=><div key={i} className={'bp-dot '+(index>0&&(i===1&&index===1||i===2&&(index===2||index===3)||i!==1&&index===4||i===0&&index===5)?'bp-active':'')}>
     <i/>{i===2?l('本站','Your stop'):stop}
   </div>)}
   {index!==0&&<span className="bp-bus-moving" style={{left:['0%','50%','72%','83.33%','16.666%','16.666%'][index]}}><Vehicle/></span>}
   {index===4&&<span className="bp-bus-moving" style={{left:'83.333%'}}><Vehicle/></span>}
 </div>
}
function StopCard({item,en,opened,toggle,visit}){
 const l=lang(en),{line,dir,stop,state}=item
 const all=routeInfo[line].slice(2).map(n=>local(n,en))
 const before=[-2,-1].map(i=>all[stop+(dir?-i:i)]||'—')
 const name=state===5?l('大甲車站（光明路與中山路口）','Dajia Station (Guangming & Zhongshan)'):stopAt(item,en)
 const Top=visit?'button':'div'
 return <div className="bp-card">
    <Top className="bp-cardtop" onClick={visit}>
      <span className={'bp-eta bp-status'+state}>{badge(state,en)}</span>
      <span className="bp-mainstop">
        <span className="bp-direction"><strong>{label(line,en)}</strong>{l('往 ','To ')}{direction(line,dir,en)}</span>
        <span className="bp-stop"><b className={opened?'':'bp-clip'}>{name}</b><span><Icon name="walk" size={14}/>3 min</span></span>
      </span>
    </Top>
    <button className="bp-expand" aria-expanded={opened} onClick={toggle} aria-label={line+' '+l(opened?'收合卡片':'展開卡片',opened?'collapse':'expand')}>{opened?l('收合','Show less'):l('展開','Show more')}<Icon name="arrow" size={15}/></button>
    {opened&&<StopTrack index={state} stops={[...before,name]} en={en}/>}
 </div>
}

export function CardStudy({states=false}){
 const en=useEnglish(),l=lang(en)
 const [pick,choose]=useState(1)
 const [open,setOpen]=useState(true)
 const options=states?keys:['六站文字|Six stops in text','近三站動態|Three stops in context']
 const notes=states?[
  l('保留班次資訊。車輛還沒有發車，不顯示位置。','The service stays listed. The bus has not departed, so its position stays hidden.'),
  l('公車已發車，顯示預估時間與目前位置。','Once the bus departs, the card shows its location and estimated arrival.'),
  l('車輛正在接近本站，先提示乘客準備。','The approaching bus gives riders a cue to get ready.'),
  l('車輛到站後改用進站提示，位置移到本站。','The arrival label and the vehicle at the stop confirm that it has arrived.'),
  l('兩輛車接近時分別標出位置。在「下班候車」情境中可以比較各車的擁擠程度。','Two icons mark the buses. The “Compare buses” scenario shows the crowding on each vehicle.'),
  l('收合時省略長站名。展開卡片可以閱讀完整名稱。','Collapse to truncate the long name, then expand to see it in full.')
 ]:[l('同時列六個站名，乘客還要逐站找出自己和車輛的位置。','With six stop names on screen, riders still have to locate themselves and the bus.'),l('留下本站及前兩站，把車輛位置和步行時間放在一起，方便出門前判斷。','The stop, its two preceding stops and the walking time give riders what they need to decide when to leave.')]
 return <div className="bus-interactive bp-study">
    <div><div className="bp-switch">{options.map((opt,i)=><button key={i} aria-pressed={pick===i} onClick={()=>{choose(i);setOpen(!states||i!==5)}}>{local(opt,en)}</button>)}</div><div className="bp-note" aria-live="polite">{notes[pick]}</div></div>
    <div className="bp-example">
     {!states&&pick===0?<div className="bp-card bp-old"><b>307 · {l('南京吉林路口','Nanjing & Jilin')}</b>{['臺北車站|Taipei Main Station','行政院|Executive Yuan','華山公園|Huashan Park','華山創意園區|Huashan Creative Park','南京林森路口|Nanjing & Linsen','南京吉林路口|Nanjing & Jilin'].map((s,i)=><span key={s}>{i===2&&<Vehicle/>}{local(s,en)}</span>)}</div>:
     <StopCard item={{line:'903',stop:8,dir:0,state:pick}} en={en} opened={open} toggle={()=>setOpen(!open)}/>}
    </div>
 </div>
}

function Crowd({level,en}){
 return <span className="bp-crowd"><span>{[0,1,2].map(k=><i key={k} className={level>k?'full':''}/>)}</span>{local(['','寬鬆|Light','普通|Moderate','擁擠|Busy'][level],en)}</span>
}
const vehicles=[['KKA-1632',3],['EVQ-2451',1]]
function RouteView({s,patch,en,favorite}){
 const l=lang(en)
 const stops=routeInfo[s.line].slice(2).map((v,i)=>({i,name:local(v,en)}))
 if(s.dir)stops.reverse()
 const b=s.selectedBus
 const buses=s.line==='903'?[['DWI-1232',3],['QEE-5132',1]]:vehicles
 const eta=[15,16,18,20,l('進站中','At stop'),l('進站中','At stop'),l('將到站','Due'),l('將到站','Due'),l('將到站','Due')]
 return <>
 <div inert={s.screen==='confirm'}><div className="bp-route-title"><button aria-label={l('關閉路線','Close route')} onClick={()=>patch({screen:s.origin,selectedBus:null,stop:null})}><Icon name="close"/></button>
 <div><b>{label(s.line,en)}</b><span>{direction(s.line,1,en)} – {direction(s.line,0,en)}</span></div>
 <span className="bp-title-spacer" aria-hidden="true"/></div>
 <div className="bp-cols">{[0,1].map(d=><button key={d} aria-pressed={s.dir===d} onClick={()=>patch({dir:d,selectedBus:null,stop:null})}>{l('往 ','To ')}{direction(s.line,d,en)}</button>)}</div>
 <div className="bp-stations">
 {stops.map(({name,i},idx)=>{
  const shuttle=buses[idx-4]
  return <div key={i} className={'bp-station'+(shuttle?' has-bus':'')}>
    <button onClick={()=>patch({stop:i,screen:'confirm'})} data-station={i}><span>{idx<4?eta[idx]+l(' 分',' min'):eta[idx]}</span><b>{name}</b></button>
    {shuttle&&<button data-bus={idx-4} aria-pressed={b===idx-4} onClick={()=>patch({selectedBus:b===idx-4?null:idx-4})}><strong>{shuttle[0]}</strong><Crowd level={shuttle[1]} en={en}/></button>}
  </div>
 })}
 </div>
 {b!==null&&<div className="bp-vehicle-info" role="status"><b>{buses[b][0]} · {stops[b+4].name}</b>{b===0?l('這班比較擁擠，下一班就在後方。','This bus is busy. Another follows behind.'):l('下一班車內較寬鬆，可以比較後再決定。','The following bus has more room.')}</div>}
 </div>
 {s.screen==='confirm'&&<div className="bp-dim"><div className="bp-dialog" role="dialog" onKeyDown={e=>{if(e.key==='Escape')patch({screen:'route',stop:null})}} aria-label={l('確認收藏站牌','Confirm stop')}>
    <b>{l('收藏站牌','Save stop')}</b><div>{l('是否要收藏「','Save “')}{local(routeInfo[s.line][s.stop+2],en)}{l('」站牌？','”?')}</div>
    <div><button autoFocus id="bp-no" onClick={()=>patch({screen:'route',stop:null})}>{l('取消','Cancel')}</button><button id="bp-yes" onClick={favorite}>{l('收藏','Save')}</button></div>
 </div></div>}
 </>
}

export default function BusDemo(){
 const en=useEnglish(),l=lang(en)
 const [s,set]=useState(initial())
 const {screen,groups,group,open,query}=s
 useEffect(()=>{
   if(!s.notice)return
   const handle=setTimeout(()=>set(prev=>({...prev,notice:''})),2200)
   return ()=>clearTimeout(handle)
 },[s.notice])
 const current=groups[group],items=current.items
 const nameOf=g=>g.custom?g.name:local(g.name,en)
 const patch=change=>set({...s,notice:'',...change})
 const msg={
  pick:l('點擊站牌加入收藏！','Tap a stop to save it'),saved:l('收藏成功！','Stop saved!'),duplicate:l('這個群組已收藏此站牌','Already saved in this group'),
  edit:l('已更新群組','Group updated'),sorted:l('已更新排序','Order updated'),removed:l('已移除站牌','Stop removed'),
  auto:l('依到站狀態排序','Sorted by arrival'),manual:l('已切換為手動排序','Manual sorting enabled')
 }
 const selectStage=i=>{
  const base={...s,stage:i,query:'',dir:0,notice:'',selectedBus:null,pending:null,stop:null,line:'903',screen:'home',open:null,filter:false}
  if(i===0)set({...base,group:1})
  if(i===1)set({...base,groups:groups.map((g,j)=>j?g:{...g,items:[{line:'903',stop:8,dir:0,state:1},...g.items.filter(x=>x.line!=='903'||x.stop!==8||x.dir)]}),group:0,open:0})
  if(i===2)set({...base,group:0,screen:'route',origin:'home'})
 }
 const goSearch=()=>patch({screen:'search',query:'',filter:false})
 const enterRoute=(line,dir=0,pick=false)=>patch({screen:'route',origin:screen,line,dir,notice:pick?'pick':'',selectedBus:null})
 const back=()=>patch({screen:'home',open:null})
 const filtered=lines.filter(n=>{
   const all=[label(n,en),...routeInfo[n].flatMap(k=>k.split('|'))].join(' ').toLowerCase()
   return query?all.includes(query.trim().toLowerCase()):s.filter||['508','236','307'].includes(n)
 })
 const save=()=>{
  if(s.pending===null)return
  const g=groups[s.pending],duplicate=g.items.some(it=>it.line===s.line&&it.dir===s.dir&&it.stop===s.stop)
  const changed=groups.map(item=>item===g&&!duplicate?{...g,items:[{line:s.line,dir:s.dir,stop:s.stop,state:1},...g.items]}:item)
  patch({screen:s.origin,groups:changed,group:s.pending,open:null,notice:duplicate?'duplicate':'saved',stage:0})
 }
 const move=(index,diff)=>{
   const order=items.slice()
   const target=index+diff
   if(target<0||target>=items.length)return
   ;[order[index],order[target]]=[order[target],order[index]]
   patch({groups:groups.map((g,i)=>i===group?{...g,items:order}:g),manual:true,notice:'sorted'})
 }
 function rename(){
  const name=s.text.trim()
  if(!name||name.length>18||groups.some((g,k)=>nameOf(g)===name&&k!==s.renaming))return
  const creating=s.renaming===-1
  const next=creating?[...groups,{name,custom:true,items:[]}]:groups.map((g,i)=>i===s.renaming?{...g,name,custom:true}:g)
  patch({groups:next,screen:s.family,notice:'edit',pending:creating?groups.length:s.pending})
 }
 const changing=screen==='naming'
 const editName=(i,family)=>patch({screen:'naming',family,renaming:i,text:i===-1?'':nameOf(groups[i])})
 const disableName=!s.text.trim()||groups.some((g,i)=>i!==s.renaming&&nameOf(g)===s.text.trim())
 const pages=[
  [l('卡片式收藏站牌','Saved stop cards'),l('依照通勤目的分組，回家和上班的路線分開看。','Group stops by destination and keep the two legs of your commute separate.')],
  [l('公車即時動態','Bus locations'),l('點開卡片，對照公車位置與步行到站的時間。','Expand the card to compare the bus location with your walking time.')],
  [l('推薦加入收藏','Save from recent searches'),l('常搜尋同一條路線？從搜尋紀錄選擇站牌加入收藏。','If you keep searching for a route, save your stop from recent searches.')],
  [l('即時顯示擁擠程度','Crowding by vehicle'),l('從車牌旁的人形圖示判斷是否要等下一班。','The icons by each plate help you decide whether to wait for another bus.')]
 ]
 const help={
  tour:pages[s.tour||0],
  home:open!==null?[l('到站時間與步行時間一起看','Compare arrival and walking times'),s.stage===1&&items[open]?.line==='903'&&items[open]?.state===1?l('903 約 5 分鐘後抵達，步行需要 3 分鐘。點卡片上方的路線名稱，查看沿途各站與不同車輛。','The 903 is five minutes away and the walk takes three. Tap the route number to see other stops and buses.'):l('點卡片上半部查看沿途各站。按「收合」即可隱藏路線。','Tap the route number to see all stops, or tap Show less to collapse.')]:
    items.length?[l('先看常搭路線','Start with a familiar route'),l('按「展開」查看公車位置，或從上方搜尋欄進入搜尋紀錄，收藏常用站牌。','Tap Show more to expand a card, or use the search field to save a stop from recent searches.')]:
    [l('首頁提供收藏入口','An entry point on an empty home screen'),l('選「新增公車」，從搜尋紀錄中選一條路線。','Tap Add bus and choose a recent route.')],
  search:[l('從搜尋紀錄開始','Start with a recent search'),l('點選 508 旁的「加入收藏」，接著在路線中選擇站牌。','Tap Save next to 508, then pick a stop on the route.')],
  route:[l('站牌和車輛各有用途','Stops and vehicles have separate controls'),l('點站名可以收藏。點右側車牌可比較兩輛公車的擁擠程度。','Tap a stop to save it. Compare the two buses by tapping their plates on the right.')],
  confirm:[l('先確認站牌','Check the stop'),l('確認站名後再選群組，取消會回到剛才的路線。','Confirm this stop before choosing a group. Cancel takes you back to the route.')],
  favorites:[l('將站牌加入群組','Save to a group'),l('勾選「工作」或新增自己的群組，再按「完成」。回到首頁可以直接打開剛才的卡片。','Choose Work or make a new group, then tap Done. Open the saved card on the home screen.')],
  edit:[l('管理常用群組','Manage groups'),l('可以修改名稱或建立群組，原有的收藏會留在同一組。','Rename a group or create one. Existing stops stay with their group.')],
  naming:[l('自訂群組名稱','Name this group'),l('輸入不重複的名稱後儲存。','Choose a unique name, then save it.')],
  sort:[l('整理通勤順序','Order your stops'),l('用箭頭移動站牌，或切換至依到站狀態排序。','Move stops with the arrows or sort by arrival.')],
  menu:[l('從不同入口查看功能','Explore the demo'),l('選擇功能後，可返回首頁繼續體驗三個情境。','Choose an option and return home to continue the three scenarios.')]
 }
 const guidance=s.notice==='saved'?[l('已在首頁加入站牌','Your stop is on the home screen'),l('回到首頁就能直接看到剛才加入的站牌。下次不需要重新搜尋路線。','Return home to find the saved card. There is no need to repeat the search.')]:help[screen]
 const groupsUI=screen==='favorites'||screen==='edit'
 const header=(title,prev=back)=><div className="bp-heading"><button aria-label={l('返回','Back')} onClick={prev}><Icon name="back"/></button><b>{title}</b></div>
 const action=(key,cb)=> <button className="bp-solid" id="bp-submit" onClick={cb} disabled={key}>{l('完成','Done')}</button>
 return <div className="bus-lab">
   <div className="bp-top"><strong>{l('試用 Bus+ 原型','Try the Bus+ prototype')}</strong><div><button id="bp-tour" onClick={()=>patch({screen:'tour',tour:0})}>{l('新手導覽','Quick tour')}</button><button onClick={()=>set(initial())} id="bp-reset">{l('重設情境','Reset demo')} ↺</button></div></div>
   <div className="bp-scenarios">{[l('出門前收藏','Save a stop'),l('趕往站牌','Catch a bus'),l('下班候車','Compare buses')].map((t,i)=><button key={i} id={'bp-scene'+i} aria-pressed={i===s.stage} onClick={()=>selectStage(i)}>0{i+1} {t}</button>)}</div>
   <div className="bp-work">
    <div className="bp-device">
     <div className="bp-os">9:41 <span>▴▴▴ ◔ ▰</span></div>
     <div className={'bp-scroll'+(['route','confirm'].includes(screen)?' bp-slide':'')} key={(screen==='confirm'?'route':screen)+'-'+s.stage}>
      {screen==='tour'&&<div className="bp-tour">
       <div className="bp-illustration">{s.tour===3?vehicles.map(([plate,level])=><div key={plate}><Icon name="bus" size={33}/><b>{plate}</b><Crowd level={level} en={en}/></div>):s.tour===2?<div><Icon name="history" size={26}/><b>508</b>＋ {l('加入收藏','Save')}</div>:<StopCard item={{line:'903',stop:8,dir:0,state:2}} en={en} opened={s.tour===1} toggle={()=>patch({tour:s.tour?0:1})}/>}</div>
       <strong>{pages[s.tour][0]}</strong><div>{pages[s.tour][1]}</div>
       <div className="bp-pages">{pages.map((x,i)=><button key={i} aria-label={x[0]} aria-pressed={s.tour===i} onClick={()=>patch({tour:i})}>●</button>)}</div>
       <button id="bp-next" className="bp-solid" onClick={()=>s.tour===3?back():patch({tour:s.tour+1})}>{s.tour===3?l('開始使用 Bus+','Start using Bus+'):l('繼續','Continue')}</button>
       <button id="bp-skip" onClick={back}>{l('跳過','Skip')}</button>
      </div>}
      {screen==='home'&&<>
       <div className="bp-heading"><button aria-label={l('選單','Menu')} onClick={()=>patch({screen:'menu'})}><Icon name="group"/></button><b className="bp-brand">BUS+</b></div>
       <button className="bp-search" id="bp-search" onClick={goSearch}><Icon name="search"/>{l('搜尋公車路線','Search bus routes')}</button>
       <button className="bp-fav" id="bp-edit" onClick={()=>patch({screen:'edit'})}>{l('我的收藏','My favorites')} <Icon name="edit"/></button>
       <div className="bp-cols bp-groups">{groups.map((g,i)=><button key={i} id={'bp-g'+i} aria-pressed={i===group} onClick={()=>patch({group:i,open:null})}>{nameOf(g)}</button>)}</div>
       {items.length>0&&<button id="bp-sort" className="bp-sort" onClick={()=>patch({screen:'sort'})}><Icon name="sort" size={14}/>{s.manual?l('手動排序','Sort manually'):l('依到站狀態排序','Sort by arrival')}</button>}
       {items.map((item,i)=><StopCard key={i} item={item} en={en} opened={open===i} toggle={()=>patch({open:open===i?null:i})} visit={()=>enterRoute(item.line,item.dir)}/>)}
       {!items.length&&<div className="bp-blank"><div><Icon name="bus" size={44}/></div><b>{l('開始收藏站牌！','Save your first stop')}</b>{l('幫助你繁忙的每一天','Your commute, one tap away.')}</div>}
       <div className="bp-adds"><button type="button" id="bp-add-bus" onClick={goSearch}><Icon name="plus" size={25}/><span>{l('新增公車','Add bus')}<Icon name="bus" size={16}/></span></button></div>
      </>}
      {screen==='search'&&<>
       <div className="bp-searchrow">
        <button id="bp-backhome" aria-label={l('返回首頁','Home')} onClick={back}><Icon name="back"/></button>
        <input type="search" value={query} onChange={e=>patch({query:e.target.value})} aria-label={l('搜尋公車路線','Search bus routes')} placeholder={l('搜尋公車路線','Search bus routes')} id="bp-query"/>
        <button aria-label={l('查看全部示範路線','Show all sample routes')} aria-pressed={s.filter} onClick={()=>patch({filter:!s.filter,query:''})}><Icon name="filter"/></button>
       </div>
       <b className="bp-caption">{query||s.filter?l('示範路線','Routes'):l('搜尋紀錄','Recent searches')}</b>
       {filtered.map(n=><div className="bp-result" key={n}><button onClick={()=>enterRoute(n)}><Icon name="history"/><span><strong>{label(n,en)}</strong>{direction(n,1,en)} – {direction(n,0,en)}</span></button><button onClick={()=>enterRoute(n,0,true)} id={'bp-follow'+n}>{l('加入收藏','Save')}</button></div>)}
       {!filtered.length&&<div className="bp-caption">{l('示範資料中沒有這個結果，試試 508 或 903。','No match in the demo. Try 508 or 903.')}</div>}
      </>}
      {(screen==='route'||screen==='confirm')&&<RouteView s={s} patch={patch} en={en} favorite={()=>patch({screen:'favorites',pending:null})}/>}
      {groupsUI&&<>
        {header(screen==='edit'?l('編輯群組','Edit groups'):l('收藏站牌','Save a stop'),screen==='edit'?back:()=>patch({screen:'route',stop:null}))}
        {groups.map((g,i)=><button key={i} id={'bp-group'+i} className="bp-group-row" aria-pressed={screen==='favorites'?s.pending===i:undefined} onClick={()=>screen==='edit'?editName(i,screen):patch({pending:i})}>
         <Icon name="group" size={16}/><span><b>{nameOf(g)}</b>{g.items.length}{l(' 個站牌',' stops')}</span>{screen==='edit'?<Icon name="edit"/>:s.pending===i?'◉':'○'}
        </button>)}
        <button className="bp-new" id="bp-new" onClick={()=>editName(-1,screen)}>＋ {l('建立群組','Create group')}</button>
        {screen==='favorites'&&action(s.pending===null,save)}
      </>}
      {changing&&<>{header(s.renaming<0?l('新增群組','Create group'):l('編輯群組','Edit group'),()=>patch({screen:s.family}))}
       <input className="bp-name" id="bp-name" maxLength={18} value={s.text} aria-label={l('群組名稱','Group name')} placeholder={l('輸入群組名稱','Group name')} onChange={e=>patch({text:e.target.value})}/>{action(disableName,rename)}</>}
      {screen==='sort'&&<>{header(nameOf(current),back)}
       <button className="bp-new" id="bp-auto" onClick={()=>{
        const rank=[5,2,1,0,3,4]
        const list=[...items].sort((a,b)=>rank[a.state]-rank[b.state])
        patch({manual:false,groups:groups.map((g,i)=>i===group?{...g,items:list}:g),notice:'auto'})
       }}>{l('依到站狀態排序','Sort by arrival')}</button>
       {items.map((item,i)=><div className="bp-row" key={i}><span>{label(item.line,en)} · {stopAt(item,en)}</span>
       {[[-1,'↑','上移','Up'],[1,'↓','下移','Down']].map(([d,sign,z,u])=><button key={sign} id={'bp-move-'+i+sign} aria-label={l(z,u)+' '+item.line} disabled={i+d<0||i+d>=items.length} onClick={()=>move(i,d)}>{sign}</button>)}
       <button aria-label={l('移除站牌','Remove')+' '+item.line} onClick={()=>patch({groups:groups.map((g,j)=>j===group?{...g,items:items.filter((_,k)=>i!==k)}:g),notice:'removed'})}><Icon name="close" size={15}/></button></div>)}
       {action(false,back)}</>}
      {screen==='menu'&&<>{header('BUS+')}<button className="bp-new" onClick={()=>patch({screen:'edit'})}>{l('編輯群組','Edit groups')}</button>
       <button className="bp-new" onClick={goSearch}>{l('搜尋公車路線','Search bus routes')}</button></>}
     </div>
     {s.notice&&<button className="bp-toast" aria-live="polite" onClick={()=>patch({})}>{msg[s.notice]} ×</button>}
     <div className="bp-grip"/>
    </div>
    <div className="bp-guide" aria-live="polite">
     <small>{l('操作解說','Walkthrough')} / 0{s.stage+1}</small>
     <h3>{guidance[0]}</h3><div>{guidance[1]}</div>
     <div className="bp-why"><b>{l('為什麼這樣規劃','Design rationale')}</b>
     {screen==='route'||(screen==='home'&&s.stage===2)?l('擁擠程度屬於個別車輛。把它放在路線圖的車牌旁，乘客就能分辨哪一班比較空。','Crowding belongs to a specific vehicle. Placing it beside the plate makes it clear which bus has room.'):screen==='home'&&(open!==null||s.stage===1)?l('出門前最重要的是比較人和車誰先到。近三站的位置圖可以補充倒數分鐘說不清楚的距離。','The key decision is who will get there first. The last three stops add context to a countdown.'):l('常搭同一路線的人不需要每天重查。將收藏放回首頁，搜尋紀錄也能直接開啟收藏流程。','Regular riders should not have to repeat a search. Favorites live on the home screen, and a recent search can start the save flow.')}</div>
     <div className="bp-read"><span>{l('目前群組','Active group')}<strong>{nameOf(current)}</strong></span><span>{l('已收藏','Saved')}<strong>{items.length}{l(' 個站牌',' stops')}</strong></span></div>
    </div>
   </div>
   <div className="bp-disclosure">{l('依團隊提案與原型重製。班次、站序、步行時間與擁擠程度均為示意，沒有串接即時交通資料。','Recreated from the team’s proposal and prototype. Route order, times and crowding are illustrative. No live transit data is used.')}</div>
 </div>
}
