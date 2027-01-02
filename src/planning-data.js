// All project names, people, estimates, files and dates are fictitious.
// Day 0 is Monday 2 February 2026. One booking consumes one owner's workdays.
// Use UTC for identical day labels in prerendered and offline versions.
const epoch=Date.UTC(2026,1,2)
const date=d=>new Date(epoch+(d+2*Math.floor(d/5))*86400000)
export const day=d=>(date(d).getUTCMonth()+1)+'/'+date(d).getUTCDate()
export const range=(a,b)=>day(a)+(b===a?'':'–'+day(b))
export const limit=5
const total=items=>items.reduce((a,b)=>a+b,0)
const months=[
 [[-22,-21],[-20,-16],[-15,-11],[-10,-6],[-5,-1]],
 [[0,4],[5,9],[10,14],[15,19]],
 [[20,24],[25,29],[30,34],[35,39],[40,41]]
]
export function makePlan(stage,t,delay=0,month=1,role=0){
 const names=[t('平面設計','Design'),t('商品企劃','Product'),t('3D 製作','3D'),t('影片製作','Video'),t('網頁工程','Web'),t('營運','Operations')]
 const people=['Alex','Mika','Noah','Kit','Zoe','Eli']
 const roles=names.map((name,i)=>name+' · '+people[i])
 const projects=[
  ['motion',t('近身格鬥動作包','Close Combat'), '#11766d',t('商品企劃','Product'),t('示範片要看得出兩個角色的動作如何銜接。定稿後還要核對商品頁與下載檔。','Show both sides of the fight in the demo. Check the listing against the download after approval.')],
  ['cast',t('街頭角色包','Street Cast'), '#4866b1',t('行銷','Marketing'),t('行銷要先拿角色對照圖做宣傳，不能等到商品上架才交。','Marketing needs a character comparison before the pack launches.')],
  ['set',t('巷弄場景包','Backstreet Set'), '#95619e',t('商城營運','Store team'),t('首批圖已供網頁試排。第二批可以晚一週，但要先問過審稿人，才能保留原交期。','The first images already support layout work. A one-week shift needs a confirmed review slot to protect delivery.')],
  ['rush',t('限期活動橫幅','Event banner'), '#d8721d',t('營運','Operations'),t('檔期已公告，第二週要交手機和桌機兩款橫幅。','The date is public. Deliver mobile and desktop banners in week two.')]
 ].slice(0,stage?4:3).map(([id,name,color,requester,brief])=>({id,name,color,requester,brief,work:[]}))
 const [motion,cast,set,rush]=projects
 // A dependency points to the required handoff, not simply the preceding row.
 // Snapshot is the end of day 6. Waiting pushes work back without adding effort.
 const tasks=[]
 function book(project,id,role,partner,from,to,task,out,prev='',shift=0){
  const start=from+shift,end=to+shift,days=end-start+1
  const progress=Math.round(100*Math.max(0,Math.min(1,(7-start)/days)))
  const row={id,project:project.id,role,partner,start,end,from,to,task,out,days,progress,prev:prev.split(' ').filter(Boolean)}
  project.work.push(row)
  tasks.push(row)
 }
 const lag=delay?3:0,slide=delay===1?3:0
 const a=(...args)=>book(motion,...args)
 a('pitch',1,5,-9,-8,t('商品提案','Pack proposal'),t('確認對打情境與收錄範圍','Agree on the fight scene and pack scope'))
 a('list',1,2,-7,-5,t('動作分類與命名','Group and name clips'),t('配對出招、受擊，標記起收姿勢','Pair attacks and reactions. Record poses.'),'pitch')
 a('files',2,1,-4,-2,t('拍攝素材交接','Motion handoff'),t('核對版本，交付可試拍的檔案','Check versions and send test files'),'list')
 a('board',3,1,-1,1,t('示範片分鏡','Storyboard'),t('確認鏡位與兩人動作接點','Agree on camera angles and contact frames'),'files')
 a('hero',0,1,0,1,t('商品頁主視覺','Key visual'),t('交角色站位與主圖構圖','Deliver the blocking and hero layout'),'files')
 a('clip',2,3,2,4,t('動作修整','Motion cleanup'),t('修正滑步、核對循環接點','Correct foot sliding and loop seams'),'board')
 a('shots',0,2,5,6,t('動作展示圖','Motion stills'),t('交付成對的踢擊與受擊畫面','Deliver matched kick and reaction stills'),'hero clip')
 a('draft',3,2,5,9,t('示範片初稿','First cut'),t('交付可逐鏡審查的試剪版','Submit a cut for shot-by-shot review'),'clip',lag)
 a('review',1,3,10,10,t('初稿審查','Review first cut'),t('標出接觸時間與穿模位置','Mark contact timing and mesh intersections'),'draft',lag)
 a('revise',3,2,11,11,t('修改示範片','Edit the demo'),t('逐項回覆修改清單，交第二版','Address notes and deliver the second cut'),'review',lag)
 a('approve',1,3,12,12,t('複審與定稿','Final review'),t('複查接點後交付正式影片','Verify the corrected shots and send the master'),'revise',lag)
 a('layout',0,4,13,15,t('商品頁完稿','Page artwork'),delay===2?t('先用已核可的展示圖排版，保留影片位置','Use approved stills and reserve a video slot'):t('從定稿擷取畫面，交付兩種版面','Deliver two layouts using frames from the master'),delay===2?'shots':'approve',slide)
 a('page',4,0,16,17,t('網頁整合','Integrate page'),t('置入正式影片、圖片與下載連結','Connect the master, images and download link'),'layout approve',slide)
 a('preview',1,4,18,18,t('上架前驗收','Preview check'),t('重開商品頁，確認新版 3D 預覽','Reload and verify the new 3D preview'),'page',slide)
 a('launch',5,1,19,19,t('上架與下載驗證','Launch and verify'),t('開賣後由企劃實測正式下載包','Product tests the public download after release'),'preview',slide)
 a('follow',1,5,20,20,t('上市追蹤','Follow-up'),t('比對流量、銷售與買家回報','Compare traffic, sales and buyer reports'),'launch',slide)

 const b=(...args)=>book(cast,...args)
 b('face',2,1,-10,-6,t('角色拆件','Prepare characters'),t('確認可替換的頭部與服裝','Confirm swappable heads and outfits'))
 b('look',0,2,-5,-3,t('角色試拍','Test renders'),t('統一三視圖角度','Match the three views'),'face')
 b('sheet',0,5,2,2,t('角色對照圖','Comparison sheet'),t('交付造型比較圖','Supply the look comparison'),'look')
 b('promo',0,5,7,7,t('宣傳圖定稿','Campaign artwork'),t('交付已核可的宣傳圖','Send approved campaign images'),'sheet')
 b('publish',5,4,8,9,t('寄送宣傳素材','Press delivery'),t('確認對外使用的版本','Check the press release assets'),'promo')
 b('castPage',4,5,10,12,t('商品頁製作','Build listing'),t('核對造型切換','Verify variant switching'),'publish')
 b('castQA',1,4,16,16,t('角色商品驗收','Character QA'),t('核對下載檔的角色組合','Verify downloaded combinations'),'castPage')
 const c=(...args)=>book(set,...args)
 c('model',2,0,-1,1,t('場景建模','Model props'),t('交付可供取景的街景','Hand over a street scene for framing'))
 c('first',0,4,4,4,t('首批場景圖','First batch'),t('提供首批圖供網頁試排','Supply layout samples'),'model')
 c('frame',4,0,5,7,t('套用首批圖','Test layout'),t('驗證版面與裁切比例','Verify layouts and crops'),'first')
 c('batch',0,1,8,9,t('第二批場景圖','Second batch'),t('交付第二組取景角度','Deliver alternate angles'),'frame',stage===2?2:0)
 c('crop',0,1,12,12,t('審圖與修改','Review and edit'),t('確認裁切範圍，標出遮擋','Check crops and flag obstructions'),'batch')
 c('export',0,4,16,16,t('桌機版匯出','Desktop export'),t('提供高解析度圖片','Deliver high-resolution images'),'crop',slide?-1:0)
 c('mobile',0,4,17,17,t('手機版匯出','Mobile export'),t('提供窄幅圖片','Deliver narrow crops'),'export',slide?2:0)
 c('setPage',4,0,23,25,t('場景商品整合','Scene listing'),t('確認兩版圖像顯示','Check both layouts'),'mobile')
 c('setQA',5,1,26,26,t('場景商品上架','Publish set'),t('核對商品頁與售價','Validate the listing and price'),'setPage')
 if(rush){
  book(rush,'copy',5,1,7,7,t('確認活動文案','Approve copy'),t('確認檔期、版位與連結','Check dates, placements and links'))
  book(rush,'banner',0,5,8,9,t('活動橫幅製作','Produce banners'),t('交付兩版橫幅','Send both banner sizes'),'copy')
  book(rush,'event',5,4,10,10,t('活動上線','Start campaign'),t('確認活動入口與連結','Verify campaign links'),'banner')
 }
 const weeks=months[month].map(([start,end],i)=>({start,end,label:range(start,end),capacity:end-start+1,index:i+1}))
 for(const p of projects){
  const bookings=p.work.filter(row=>row.role===role)
  p.days=weeks.map(({start,end})=>total(bookings.map(r=>Math.max(0,Math.min(end,r.end)-Math.max(start,r.start)+1))))
  p.units=weeks.map(({start,end})=>bookings.filter(r=>r.start<=end&&r.end>=start).map(r=>r.task).join(' / '))
 }
 const used=weeks.map((_,i)=>total(projects.map(p=>p.days[i])))
 return {names,roles,projects,tasks,weeks,used,total:total(used),capacity:total(weeks.map(w=>w.capacity))}
}
