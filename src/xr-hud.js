// All positions are projected with the active 3D camera. The coloured guides
// illustrate display layers for the portfolio and are not measurements.
const {sin,cos,PI,min,max,hypot}=Math
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k]
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const lerp=(a,b,k)=>add(a,mul(sub(b,a),k))
const clamp=(x,a,b)=>max(a,min(b,x))
const ring=Array.from({length:25},(_,i)=>[cos(i*PI/12)*.45,sin(i*PI/12)*.45,.036])
const font='px system-ui, "PingFang TC", "Microsoft JhengHei", sans-serif'
const accent='#83f2dc'
const ink='#0b1c2de8'

// Keep text upright and inside the viewport, even when the view is rotated.
// Prefer the spot above a head or to the outside of a pair. When a crowd
// fills the frame, protect the faces and hands before looking for space.
function nameplates(ctx,cam,people,agents,sim,w,h,en,distance){
 const compact=w<445||h<208
 const tiny=w<335||h<155
 const size=tiny?10:compact?11:12
 const tags=[],occupied=[]
 const hits=(x,y,width,height)=>occupied.some(([l,t,r,b])=>l<x+width+2&&t<y+height+2&&r>x-2&&b>y-2)
 const head=new Map()
 for(const m of [...people,...agents]){
  if(m===cam.focus)continue
  const z=(m.eyeHeight||1.61)-(m.kneel||0)*.46
  const [x,y,d]=cam.project(add(m.loc,[0,0,z+.182]))
  const [sx,sy,sd]=cam.project(add(m.loc,[0,0,m.police?z-.79:.15]))
  if(d<.12||sd<.12||x<-3||x>w+3||max(y,sy)<0||min(y,sy)>h)continue
  const margin=clamp(.24*(h*.5*cam.focal)/d,5,w*.21)
  occupied.push([min(x,sx)-margin,min(y,sy)-1,max(x,sx)+margin,max(y,sy)+margin*.5])
  head.set(m,[x,clamp(y-1,2,h-2)])
 }
 function reserve(point,width,height,body){
  if(!point||width>w-6||height>h-6)return
  const [x,y]=point
  const outer=x<w*.5?-1:1
  let best=Infinity,box
  const test=(u,v)=>{
   const l=clamp(Math.round(u),3,w-width-3),t=clamp(Math.round(v),3,h-height-3)
   const dx=l+width*.5-x,dy=t+height*.5-y
   const cost=dx*dx+dy*dy*1.6+(dy>1?height*height*.55:0)+(dx*outer<0?102:0)
   if(cost>=best||hits(l,t,width,height))return
   box={x,y,l,t,width,height,...body}
   best=cost
  }
  const mid=x-width*.5,above=y-height-5
  test(mid,above)
  const offsets=[-height-4,-height*.73,-height*.31,2,-height*2-7,height+5]
  for(const s of [outer,-outer]){
   for(const off of [9,22,38])for(const v of offsets)test(s<0?x-width-off:x+off,y+v)
  }
  if(!box){
   // This search is only needed for crowded views and very small screens.
   for(let i=0;i<3;i++)for(const y0 of [3,3+i*(height+3),h-height-3-i*(height+3)]){
    for(const x0 of [mid,3,w-width-3,(w-width)*.5])test(x0,y0)
   }
  }
  if(box){
   occupied.push([box.l,box.t,box.l+width,box.t+height])
   tags.push(box)
  }
 }
 const measure=text=>Math.ceil(ctx.measureText(text).width)
 const textFont='600 '+size+font
 const noteFont='500 '+max(10,size-1)+font
 const spacing=tiny?4:6
 // The third role stands behind A and B. Give it the centre slot first.
 for(const m of people.length===3?[people[2],people[0],people[1]]:people){
  const raw=sim.people?.[m.id]||{}
  const name=(en?(compact?'Role ':'Character '):'角色 ')+'ABC'[m.id]
  const hp=clamp(Math.round(Number.isFinite(raw.hp)?raw.hp:70),0,100)
  const bio=raw.bio?.[Number(en)]||''
  const value=(en?'HP ':'血量 ')+hp
  ctx.font=textFont
  const nameW=measure(name),valueW=measure(value)
  ctx.font=noteFont
  const bioW=bio?measure(bio)+6:0
  const maxW=min(tiny?99:compact?126:168,Math.floor((w-18)/Math.max(2,people.length)))
  const width=min(maxW,max(tiny?74:90,nameW+bioW+spacing*2,valueW+52))
  const color=m.frozen?'#ffd17c':m.selected?accent:'#d7e9ff'
  reserve(head.get(m),width,2*size+(tiny?7:11),{name,nameW,bio,hp,value,valueW,color,selected:m.selected})
 }
 if(distance)reserve(distance.at,46,size+7,{name:distance.text,color:'#ffe9b5'})
 const tracked=agents.find(a=>a.id===sim.target)
 const sorted=tracked?[tracked,...agents.filter(a=>a!==tracked)]:agents
 for(const a of sorted){
  const active=a===tracked
  const name=(en?'Trainee ':'學員 ')+a.id
  ctx.font=textFont
  reserve(head.get(a),measure(name)+12,size+7,{name,selected:active,color:active?accent:'#e1e9ef'})
 }
 // Draw the leader lines first, so that they can't strike through labels.
 ctx.lineWidth=1
 for(const {x,y,l,t,width,height,color} of tags){
  const tx=clamp(x,l+3,l+width-3),ty=clamp(y,t+3,t+height-3)
  ctx.strokeStyle=color
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(tx,ty);ctx.stroke()
 }
 ctx.textBaseline='middle'
 for(const {l,t,width,height,selected,color,name,nameW,bio,hp,value,valueW} of tags){
  ctx.fillStyle=selected?'#064749f5':ink
  ctx.beginPath()
  if(ctx.roundRect)ctx.roundRect(l+.5,t+.5,width-1,height-1,5)
  else ctx.rect(l+.5,t+.5,width-1,height-1)
  ctx.fill()
  if(selected){ctx.strokeStyle=color;ctx.stroke()}
  ctx.fillStyle=color
  ctx.font=textFont
  if(hp===undefined){
   ctx.textAlign='center'
   ctx.fillText(name,l+width*.5,t+height*.5,width-6)
   continue
  }
  const inset=tiny?2.5:4,first=t+size*.5+inset,second=t+height-size*.5-inset
  const contentW=width-2*spacing
  const displayNameW=min(nameW,contentW*(bio ? .55 : 1))
  ctx.textAlign='left'
  ctx.fillText(name,l+spacing,first,displayNameW)
  if(bio){
   ctx.font=noteFont;ctx.textAlign='right'
   ctx.fillStyle='#e0eaf4'
   ctx.fillText(bio,l+width-spacing,first,contentW-displayNameW-4)
  }
  ctx.font=textFont;ctx.textAlign='left'
  ctx.fillStyle='white'
  const labelW=min(valueW,contentW*.58)
  ctx.fillText(value,l+spacing,second,labelW)
  const left=l+spacing+labelW+5,ww=max(1,contentW-labelW-5)
  ctx.fillStyle='#ffffff40';ctx.fillRect(left,second-2,ww,4)
  ctx.fillStyle='#68ed97';ctx.fillRect(left,second-2,ww*hp/100,4)
 }
}
export function decorate(ctx,camera,models,agents,sim,w,h,now,en,trainee){
 const {project,focus}=camera, f=sim.aids
 const point=(m,z=0)=>add(m.loc,[0,0,z])
 function line(points,c,width=1.4,fill=null,dash=[]){
  // Clip near the camera instead of dropping the entire boundary when
  // the viewer is inside it. Open segments and filled cones share a plane.
  const depth=p=>dot(sub(p,camera.pos),camera.z)-.075
  const clipped=[]
  for(let i=0;i<points.length;i++){
   const p=points[i],d=depth(p)
   if(i){
    const q=points[i-1],e=depth(q)
    if((d>=0)!==(e>=0))clipped.push(lerp(q,p,e/(e-d)))
   }
   if(d>=0)clipped.push(p)
  }
  if(clipped.length<2)return
  const screen=clipped.map(project)
  ctx.beginPath();ctx.setLineDash(dash)
  screen.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y))
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  ctx.strokeStyle=c;ctx.lineWidth=width;ctx.stroke();ctx.setLineDash([])
 }
 if(sim.weather===2){
  const rnd=n=>{const t=sin(n*763.51)*3282;return t-Math.floor(t)}
  // Staggered splashes are anchored in the road and agree in both views.
  ctx.strokeStyle='rgba(221,238,250,.32)';ctx.lineWidth=.75;ctx.beginPath()
  for(let i=0;i<122;i++){
   const t=now*.00146+rnd(i),q=t-Math.floor(t)
   const at=i+Math.floor(t)*139
   const [x,y,d]=project([(rnd(at)-.5)*6.72,rnd(at+42)*14-3,.015])
   if(d<.42||x<0||x>w||y<0||y>h||q>.49)continue
   const r=min(9,h*.051*q/d)
   ctx.moveTo(x-r,y);ctx.lineTo(x,y-r*.69);ctx.lineTo(x+r,y)
  }
  ctx.stroke()
  ctx.strokeStyle='rgba(220,240,255,0.26)';ctx.lineWidth=1;ctx.beginPath()
  for(let i=0;i<Math.round(w*h/1170);i++){
   const x=(43*i+17*Math.sin(i*26)+now*.027)%w,y=(71*i+now*(.397+.039*(i%5)))%h
   ctx.moveTo(x,y);ctx.lineTo(x-1.15,y+3+rnd(i)*7)
  }
  ctx.stroke()
 }
 function outline(x,y,color){
  const corners=[[-x,-y,.044],[x,-y,.044],[x,y,.044],[-x,y,.044]]
  for(let i=0;i<4;i++)line([corners[i],corners[(i+1)%4]],color,2,null,[6,3])
 }
 if(!trainee&&f[4])outline(3.17,4.1,'#ffb46c')
 if(f[5])outline(2.17,3.04,'#40e9e5')
 if(trainee)return
 let distance
 for(const a of agents){
  const v=[sin(a.theta),-cos(a.theta),0],s=[-v[1],v[0],0]
  const b=point(a,.095),end=add(b,mul(v,2.73))
  if(f[1]&&a!==focus)line([b,add(end,mul(s,1.26)),sub(end,mul(s,1.26)),b],'#90ece4',1,'rgba(93,238,207,.116)')
  if(a.id!==sim.target)continue
  const marker=add(point(a,1.17),mul(v,.36))
  if(f[0])line([marker,add(marker,mul(v,1.06))],'#63f2ff',2,null,[6,3])
  if(f[2])line([marker,point(a.m,1.14)],'#ffcf71',2,null,[2,5])
  if(f[3]){
   const at=point(a.m,.1)
   line([b,at],'#ffebce',1.4)
   const [x,y,d]=project(lerp(b,at,.5))
   if(d>.12&&x>0&&x<w&&y>0&&y<h)distance={at:[x,y],text:hypot(...sub(a.m.loc,a.loc)).toFixed(1)+' m'}
  }
  if(f[6]){
   const [x,y,d]=project(point(a.m,1.14))
   if(d>.12&&x>0&&x<w&&y>0&&y<h){
    ctx.beginPath();ctx.arc(x,y,3,0,PI*2)
    ctx.fillStyle='#ec3f45';ctx.fill()
    ctx.strokeStyle='white';ctx.lineWidth=1;ctx.stroke()
   }
  }
 }
 const selected=models[sim.selected]
 if(selected&&!sim.replay){
  const marker=ring.map(p=>add(selected.loc,p))
  line(marker,'#121d33a8',4)
  line(marker,selected.frozen?'#ffd184':accent,2)
 }
 nameplates(ctx,camera,models,agents,sim,w,h,en,distance)
}
