import {street} from './streetscape.js'
// Local, procedurally articulated scene. X across the road, Y along the road, Z up.
// The observer and the trainee share the same clock and world coordinates.
const {sin,cos,PI,min,max,hypot,sqrt}=Math
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s]
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const up=[0,0,1],Y=[0,1,0],unit=a=>mul(a,1/(hypot(...a)||1))
const lerp=(a,b,q)=>add(a,mul(sub(b,a),q))
function ease(q,a=0,b=1){const t=min(1,max(0,(q-a)/(b-a)));return t*t*(3-2*t)}
const colors=new Map(),circles=new Map()
function rgb(c){if(!colors.has(c))colors.set(c,[c>>16&255,c>>8&255,c&255].map(v=>v/255));return colors.get(c)}
function ring(n){if(!circles.has(n))circles.set(n,Array.from({length:n},(_,i)=>[cos((i+.5)*2*PI/n),sin((i+.5)*2*PI/n)]));return circles.get(n)}
function geometry(capacity,smooth=false){
 let array=new Float32Array(capacity),pos=0
 function vertex(p,n,c){for(let i=0;i<3;i++){array[pos+i]=p[i];array[pos+3+i]=n[i];array[pos+6+i]=c[i]}pos+=9}
 function quad(a,b,c,d,color,n,m,q,r){
  if(pos+54>array.length){let bigger=new Float32Array(array.length*2);bigger.set(array);array=bigger}
  const col=rgb(color),na=n||unit(cross(sub(b,a),sub(d,a))),nb=m||na
  vertex(a,na,col);vertex(b,nb,col);vertex(c,q||nb,col);vertex(a,na,col);vertex(c,q||nb,col);vertex(d,r||na,col)
 }
 // Closed loft through a stack of horizontal or oriented elliptical rings.
 function shape(p,axes,profile,c,N=9,flat=false){
  const [x,y,z]=axes
  const rings=ring(N).map(([u,v])=>add(mul(x,u),mul(y,v)))
  const horizontal=rings.map(unit),axis=unit(z),lengthRatio=hypot(...x)/max(.00001,hypot(...z))
  let prev,prevNormals
  for(let j=0;j<profile.length;j++){
   const [h,w,depth,off]=profile[j],base=add(p,mul(z,h))
   const row=depth?ring(N).map(([u,v])=>add(base,add(mul(x,u*w),mul(y,v*depth+(off||0))))):rings.map(a=>add(base,mul(a,w)))
   if(smooth&&!flat){
    // Average across adjoining rings to avoid painted stripes on the
    // curved face and clothing. Hard-edged scenery uses the original loft.
    const lo=profile[max(0,j-1)],hi=profile[min(profile.length-1,j+1)]
    const slope=(lo[1]-hi[1])*lengthRatio/max(.00001,hi[0]-lo[0])
    const normals=horizontal.map(a=>add(a,mul(axis,slope)))
    if(prev)for(let i=0;i<N;i++){
     const k=(i+1)%N
     quad(prev[i],prev[k],row[k],row[i],c,prevNormals[i],prevNormals[k],normals[k],normals[i])
    }
    prevNormals=normals
   }else if(prev){
    const [h0,w0]=profile[j-1], slope=(w0-w)*lengthRatio/max(.00001,h-h0)
    const norms=flat?null:horizontal.map(a=>add(a,mul(axis,slope)))
    for(let i=0;i<N;i++){const k=(i+1)%N;quad(prev[i],prev[k],row[k],row[i],c,norms?.[i],norms?.[k])}
   }
   prev=row
  }
 }
 function box(p,d,c,a=0){
  const x=mul([cos(a),sin(a),0],d[0]/2),y=mul([-sin(a),cos(a),0],d[1]/2),z=mul(up,d[2]/2)
  for(const [i,j,k] of [[x,y,z],[y,z,x],[z,x,y]])for(const s of [-1,1]){
   const o=add(p,mul(k,s));quad(sub(sub(o,i),j),sub(add(o,i),j),add(add(o,i),j),add(sub(o,i),j),c,unit(mul(k,s)))
  }
 }
 function ball(p,d,c,a=0,n=9){
  shape(p,[[cos(a)*d[0],sin(a)*d[0],0],[-sin(a)*d[1],cos(a)*d[1],0],[0,0,d[2]]],[[-1,.006],[-.75,.66],[-.3,.955],[.3,.955],[.75,.66],[1,.006]],c,n)
 }
 function stick(a,b,r,c,end=r,n=8){
  const dir=sub(b,a),x=unit(cross(dir,Math.abs(dir[2])>.9*hypot(...dir)?Y:up)),y=unit(cross(dir,x))
  if(!smooth)return shape(a,[x,y,dir],[[0,.001],[.001,r],[.999,end],[1,.001]],c,n)
  // One triangle per cap segment, avoiding doubled near-zero area faces.
  const axis=unit(dir),down=mul(axis,-1),col=rgb(c)
  if(pos+n*108>array.length){const next=new Float32Array(max(pos+n*108,array.length*2));next.set(array);array=next}
  let normal=add(mul(x,ring(n).at(-1)[0]),mul(y,ring(n).at(-1)[1]))
  let p=add(a,mul(normal,r)),q=add(b,mul(normal,end))
  for(const [u,v] of ring(n)){
   const m=add(mul(x,u),mul(y,v)),next=add(a,mul(m,r)),tip=add(b,mul(m,end))
   quad(p,next,tip,q,c,normal,m)
   vertex(a,down,col);vertex(next,down,col);vertex(p,down,col)
   vertex(b,axis,col);vertex(q,axis,col);vertex(tip,axis,col)
   p=next;q=tip;normal=m
  }
 }
 function append(src,origin=null,angle=0){
  if(pos+src.length>array.length){
   const grow=new Float32Array(max(array.length*2,pos+src.length));grow.set(array);array=grow
  }
  if(!origin){array.set(src,pos);pos+=src.length;return}
  const c=cos(angle),s=sin(angle)
  for(let j=0;j<src.length;j+=9){
   array[pos++]=origin[0]+src[j]*c-src[j+1]*s
   array[pos++]=origin[1]+src[j]*s+src[j+1]*c
   array[pos++]=origin[2]+src[j+2]
   array[pos++]=src[j+3]*c-src[j+4]*s
   array[pos++]=src[j+3]*s+src[j+4]*c
   for(let k=5;k<9;k++)array[pos++]=src[j+k]
  }
 }
 // Cached local mesh transformed into the current joint frame.
 function place(src,origin,x,y,z){
  if(pos+src.length>array.length){
   const grow=new Float32Array(max(array.length*2,pos+src.length));grow.set(array);array=grow
  }
  for(let j=0;j<src.length;j+=9){
   const a=src[j],b=src[j+1],c=src[j+2],u=src[j+3],v=src[j+4],w=src[j+5]
   for(let k=0;k<3;k++){
    array[pos+k]=origin[k]+a*x[k]+b*y[k]+c*z[k]
    array[pos+3+k]=u*x[k]+v*y[k]+w*z[k]
    array[pos+6+k]=src[j+6+k]
   }
   pos+=9
  }
 }
 return {box,ball,stick,shape,quad,append,place,clear(){pos=0},data:()=>array.subarray(0,pos)}
}
// Adapt the earlier Blender character's actual head, sweatshirt and hair profiles for browser rendering.
const faceProfile=[[-.114,.029,.034,-.047],[-.105,.054,.056,-.036],[-.082,.072,.075,-.023],[-.046,.083,.091,-.012],[-.02,.091,.104,-.002],[.017,.093,.106],[.067,.087,.102],[.103,.068,.067]]
const hoodProfile=[[-.065,.158,.117],[-.018,.18,.14],[.026,.193,.148],[.055,.177,.135],[.076,.185,.147],[.106,.177,.142],[.13,.18,.145],[.232,.175,.137],[.345,.205,.144],[.415,.223,.129],[.476,.212,.099],[.506,.137,.091],[.53,.068,.063]]
const fringe=[[-.114,-.055,.05,.078,-.08],[-.097,-.102,.086,.074,.45],[-.077,-.121,.099,.081,.44],[-.034,-.133,.106,.081,.49],[.015,-.134,.11,.064,.37],[.073,-.112,.099,.068,-.44],[.103,-.077,.062,.082,-.15],[.114,-.033,.043,.066,-.078]]

// Analytic two-bone IK. Targets remain in model space to let the same clip
// play from the instructor camera and the head of any one of four officers.
function hinge(a,b,pole,long,short){
 const v=sub(b,a),d=min(hypot(...v),long+short-.0001),e=unit(v)
 const bend=unit(sub(pole,mul(e,dot(e,pole))))
 const u=(long*long-short*short+d*d)/(2*max(d,.001))
 return add(add(a,mul(e,u)),mul(bend,sqrt(max(0,long*long-u*u))))
}
const ink=0x202334, skin=0xd69a75,hair=0x30282a,shoes=0x1e202b
const officers=[[-.76,-1.29,0],[.88,-1.33,0],[-1.78,-2.34,0],[1.82,-2.38,0]]
const letter=i=>'ABCD'[i]
// A single deterministic pose per participant, shared by both cameras.
// The pelvis transfers weight above planted ankles. Ribcage, shoulders and
// hands follow the breath at different amplitudes and without camera bob.
function subtleMotion(id,time,moving,quiet){
 const t=quiet?0:time*.001,phase=2.4*id
 const lung=t*(1.54+.23*sin(phase+.8))+phase+.14*sin(.79*t+id)
 const breath=sin(lung)+.12*cos(2*lung)
 const weight=.72*sin((.88+.11*cos(id))*t+phase)+.28*sin(.43*t+id)
 const look=.66*sin(t*1.23+phase)+.34*sin(.66*t+phase*2)
 const slow=1-.9*moving
 const beat=t*(1.87+.17*cos(id))+phase
 const lift=(.5+.5*sin(beat))**3
 return {
  sway:slow*.033*weight,depth:slow*.013*cos(.91*t+phase),
  rise:slow*(.004*breath-.007*weight*weight),
  chest:slow*.014*breath,turn:slow*(.044*look-.043*weight),
  glance:slow*(.132*look+.021*sin(3.1*t+phase)),
  nod:slow*(.035*sin(beat)+.017*cos(lung)+.04*lift),
  hand:slow*.016*sin(beat-.55),lift:slow*lift,
  blink:(t*(1+.087*cos(id))+id*1.91)%4.15>4.01
 }
}
function subjects(sim,now,quiet=false){
 return sim.people.map((p,i)=>{
  const {action}=p
  const stamp=p.frozen?p.pausedAt:now
  const t=p.started?max(0,(stamp-p.started)*.001):2.5
  const step=ease(t,0,.58),side=i?1:-1
  const run=Number(action==='leave'),flee=run*ease(t,.37,3.6),moving=run*ease(t,0,.55)*(1-ease(t,3.1,3.59))
  const wave=sin(8*t),danger=Number(action==='threat'),rush=danger*ease(t,.25,1.42)
  const shout=Number(action==='yell'),refuse=Number(action==='refuse'),show=action==='id'?step:0
  const calming=action==='calm'||action==='finish'
  const hands=action==='stop'?1:calming?1-ease(t,.54,1.63):0
  const theta=run*(-side)*PI*ease(t,.01,.64)-side*.105
  const rest=subtleMotion(i===2?6:i,stamp,moving,quiet)
  rest.turn+=wave*(.05*shout+.11*refuse)
  const loc=[i===2?0:side*(.74+flee*.19)-side*rush*.22,1.53+i*.42+(i===2?.6:0)+flee*5.75-rush*1.35-.18*step*shout+.23*step*refuse,0]
  const arm=s=>{
   if(run)return [s*.235,-.175-s*.295*wave*moving,.92+(.32+s*.17*wave)*moving]
   if(shout)return [s*(.5+.06*wave),-.3,1.31+.16*sin(t*6+s)]
   if(refuse)return [s*.32,-.33+.07*wave,1.322+s*.13]
   if(danger){
    if(s===1)return [.36,-.23-.22*rush,1.32+.23*rush]
    const swing=ease(t,.85,1.32)
    return [-.445+.36*swing,-.22-.21*step-.22*swing,1.74-.18*swing+.055*wave]
   }
   if(hands)return lerp([s*.255,-.1,.87],[s*.36,-.175,action==='stop'?1.728:1.425],hands)
   if(show&&s===-1)return [-.095,-.579,1.34]
   if(action==='talk'&&s===-side)return [s*(.255+rest.lift*.047),-.263-.071*rest.lift,1.077+.089*rest.lift]
   return [s*.255,-.1,.87]
  }
  return {id:i,action,side,selected:sim.selected===i,frozen:p.frozen,rest,stamp,loc,theta,t,show,danger:danger*step,shout,run,moving,kneel:0,step,ward:!p.frozen&&!!(danger||run||shout||refuse),
   gesture:arm,open:!!(hands>.2||shout||refuse),target:p.target||sim.target,started:p.started||0,pace:wave*moving,lean:moving*.19+.105*rush}
 })
}
function officersAt(models,now,quiet=false){
 return officers.map((orig,i)=>{
  const id=letter(i)
  const live=models.filter(m=>m.started&&!m.frozen).sort((a,b)=>b.started-a.started)
  const active=models.find(m=>m.selected&&m.target===id)||live.find(m=>m.target===id)
  const m=active||live[0]||models[i%models.length]
  const u=ease(m.t,.18,.74),t=m.t
  const warn=m.ward?u:0,step=active||(!m.started&&i<2)?u:.65*u
  const follow=m.run?ease(t,.6,3.6):0,retreat=m.danger?ease(t,.44,1.36):0
  // Leave an open sightline past the other subject when tracking across lanes.
  const shift=active&&m.id!==i%2 ? (i<2?.68:1.11)*(i%2?-1:1)*ease(t,.46,2.18)*m.run : 0
  const loc=add(orig,[shift+(i%2?1:-1)*.16*retreat,follow*(active===m?1.63:.89)-retreat*.57,0])
  const v=sub(m.loc,loc),theta=Math.atan2(v[0],-v[1])
  const pace=sin(t*10)*m.moving
  const rest=subtleMotion(i+2,m.frozen?m.stamp:now,m.moving,quiet)
  const gesture=s=>{
   if(follow&&m.run&&s<0)return [-.21,-.45,1.43]
   if(m.ward&&s===1)return [.207,-.51,1.51+.048*sin(6*t)]
   if(m.danger)return [-.25,-.455,1.27]
   if(m.ward)return [-.202,-.21,1.392]
   if(m.show)return lerp([s*.224,-.155,1.012],[s*.126,-.355,1.16],m.show)
   if(m.action==='stop')return [s*.238,-.259,1.205]
   if(m.action==='talk'&&s>0&&i<2)return [.232+rest.hand,-.417-.049*rest.lift,1.189+.165*rest.lift]
   if(m.action==='finish'||m.action==='calm')return lerp([s*.21,-.45,1.38],[s*.25,-.135,.946],ease(t,.71,1.76))
   return [s*.224,-.155,1.012]
  }
  return {id,loc,theta,t,rest,gesture,step,open:warn>.05,police:true,pace:pace*.66,moving:m.moving*.66,
   shout:warn,lean:warn*.07,m,clock:now}
 })
}
// Small rigid parts are modelled once. Cache variants by role/pose rather
// than building the face, equipment and individual fingers every frame.
const parts=new Map(),X=[1,0,0],basis=[X,Y,up]
function part(key,build){
 if(!parts.has(key)){
  const g=geometry(32000,true)
  build(g)
  parts.set(key,g.data().slice())
 }
 return parts.get(key)
}
const shirt=[0x515d70,0x935446,0x263c5b,0x667459],trouser=[0x364865,0x353e4f,0x202e45,0x373f41]
const trim=[0x344055,0x6f3a32,0x182a43,0x434d3c],complexion=[skin,0xc58b67,0xd59a78,0xda9e7e]
const belt=0x171d28,glove=0x242e3e,brass=0xd6af62
function headMesh(role,expression,blink){
 return part('head'+role+expression+blink,({ball,box,stick,shape})=>{
  const face=complexion[role],cop=role===2,cut=role===1?0x392c2b:hair
  shape([0,0,0],basis,faceProfile,face,16)
  // Hairline and nape sit behind the forehead. A second, cropped cut
  // makes the two civilian silhouettes legible even at overview scale.
  shape([0,.007,0],basis,[[-.075,.068,.035,.058],[-.031,.093,.069,.039],[.01,.098,.093,.016],[.067,.099,.112],[.103,.086,.095],[.128,.053,.069],[.135,.002]],cut,12)
  if(cop){
   shape([0,0,0],basis,[[.018,.103,.114],[.036,.106,.118],[.1,.101,.104],[.128,.081,.089],[.146,.035,.042],[.149,.001]],ink,12)
   shape([0,0,0],basis,[[.021,.106,.117],[.035,.107,.12]],0x313f59,12)
   ball([0,-.106,.022],[.098,.076,.009],ink,0,10)
   ball([0,-.118,.071],[.021,.005,.024],brass,0,7)
   box([0,-.123,.072],[.032,.003,.006],0x8e632a)
  }else if(role===0){
   ball([-.009,-.023,.103],[.095,.108,.052],cut,0,10)
   for(const [x,y,z,l,b] of fringe)stick([x*.735,y*.69,z*.7+.027],[x*.77-b*.047,y*.81-.006,.014+(z-l)*.68],.026,0x332c2d,.003,5)
  }else{
   ball([.015,-.018,.103],[.081,.093,.037],0x41302e,0,10)
   stick([-.065,-.045,.099],[.055,-.073,.088],.033,0x473632,.021,7)
  }
  for(const s of [-1,1]){
   ball([s*.09,.005,-.014],[.014,.018,.031],face,0,6)
   ball([s*.099,-.005,-.014],[.006,.009,.018],0xb57555,0,5)
   if(!blink){
    ball([s*.034,-.098,-.009],[.016,.005,.006],0xf0d9be,0,6)
    ball([s*.033,-.102,-.009],[.006,.004,.006],0x372723,0,5)
   }
   stick([s*.019,-.104,blink?-.01:-.005],[s*.053,-.094,blink?-.01:-.005],.0028,0x553733,.002,5)
   stick([s*.018,-.105,.008-expression*.0015],[s*.049,-.094,.015],.005,cut,.005,5)
   stick([s*.049,-.094,.015],[s*.065,-.079,.008],.005,cut,.001,5)
  }
  stick([0,-.099,.008],[0,-.118,-.039],.008,face,.011,7)
  ball([0,-.106,-.041],[.016,.011,.008],face,0,6)
  ball([0,-.099,-.065],[.022,.004,.003+expression*.003],0x653b34,0,7)
  if(expression>1)box([0,-.103,-.061],[.03,.002,.004],0xe6cab2)
 })
}
function coat(role){
 return part('coat'+role,({shape,box,ball,stick})=>{
  const cloth=shirt[role],edge=trim[role],base=[0,0,0]
  if(role!==2){
   shape(base,basis,hoodProfile,cloth,14)
   shape(base,basis,[[-.069,.162,.12],[-.064,.176,.134],[-.013,.18,.14],[-.006,.176,.136]],edge,14)
   shape([0,.058,.49],basis,[[-.093,.128,.088,.027],[-.03,.165,.107,.032],[.035,.179,.141],[.073,.133,.127],[.081,.075,.083]],edge,14)
   ball([0,.074,.499],[.164,.115,.062],cloth,0,11)
   stick([0,-.144,-.055],[0,-.151,.419],.004,0xababac,.003,5)
   for(const s of [-1,1]){
    stick([s*.115,.052,.533],[s*.032,-.115,.465],.036,cloth,.023,7)
    stick([s*.03,-.129,.481],[s*.05,-.158,.324+s*.021],.004,0xd6d0be,.004,5)
    stick([s*.052,-.158,.33+s*.021],[s*.052,-.158,.311+s*.021],.005,0x6d6661,.004,5)
    stick([s*.119,-.107,.036],[s*.078,-.13,.134],.008,edge,.006,5)
   }
   return
  }
  shape(base,basis,[[-.084,.146,.107],[-.041,.182,.127],[.09,.169,.123],[.144,.164,.117],[.184,.177,.12],[.307,.202,.134],[.412,.217,.126],[.487,.219,.099],[.525,.15,.085],[.549,.078,.07],[.551,.001]],cloth,14)
  shape(base,basis,[[.018,.189,.139],[.084,.188,.138],[.09,.172,.124]],belt,14)
  box([0,-.136,.056],[.078,.019,.054],0x60676d)
  shape(base,basis,[[.502,.086,.089],[.561,.079,.078]],ink,10)
  // Tonal shirt panels, cuffs, shoulder tabs, utility pouches and seams.
  for(const s of [-1,1]){
   box([s*.178,.016,.009],[.06,.096,.137],belt)
   box([s*.183,.016,.049],[.067,.103,.032],0x313b49)
   box([s*.09,-.124,.336],[.119,.024,.101],edge)
   box([s*.09,-.138,.376],[.121,.013,.022],0x445771)
   box([s*.09,-.146,.369],[.009,.004,.009],brass)
   box([s*.151,0,.516],[.106,.064,.021],0x40516a)
   box([s*.119,0,.529],[.015,.036,.005],brass)
   stick([s*.072,-.036,.542],[s*.034,-.106,.461],.016,edge,.006,5)
   box([s*.104,.103,.116],[.031,.039,.109],edge)
  }
  ball([.092,-.123,.431],[.025,.011,.031],brass,0,6)
  box([-.089,-.123,.431],[.091,.011,.021],0xb0bccb)
  box([0,.119,.378],[.245,.03,.085],0x142037)
  const type=['111 111 100 1 111 111','101 101 100 1 100 100','111 101 100 1 100 111','100 101 100 1 100 100','100 111 111 1 111 111']
  for(let j=0;j<type.length;j++){
   for(const r of type[j].matchAll(/1+/g)){
    const w=r[0].length
    box([.005*(type[j].length-2*r.index-w),.135,.401-.011*j],[.01*w,.003,.011],0xd8dfe8)
   }
  }
 })
}
function boots(cop){
 return part('shoe'+cop,({shape,stick})=>{
  shape([0,0,0],basis,[[-.097,.054,.122,-.044],[-.093,.068,.142,-.046],[-.067,.069,.146,-.047]],cop?0x151923:0xb7b5ad,10)
  shape([0,0,0],basis,[[-.066,.067,.146,-.047],[-.033,.065,.141,-.046],[-.015,.062,.102,-.02],[.016,.06,.077],[cop?.095:.043,.059,.066],[cop?.097:.045,.001]],shoes,10)
  for(let i=0;i<3;i++)stick([-.028,-.083-.016*i,.018-.012*i],[.028,-.083-.016*i,.018-.012*i],.004,cop?0x37404d:0x909496,.004,5)
 })
}
// Orient the palm in wrist space. Four articulated fingers follow the
// palm normal when closing. Mirror the anatomy for the other hand.
function handMesh(role,pose){
 return part('hand'+role+pose,({shape,stick,box})=>{
  const cop=role===2,c=cop?glove:complexion[role],open=pose===2
  shape([0,0,0],basis,[[-.015,.031,.023],[.02,.041,.026],[.071,.045,.021],[.09,.04,.018],[.096,.002]],c,9)
  if(cop){
   box([0,open?.022:-.022,.052],[.066,.009,.029],0x141c2b)
   box([0,open?.028:-.028,.053],[.041,.003,.005],0x596774)
  }
  const curl=open?.008:pose?.037:.023
  for(let i=0;i<4;i++){
   const x=(i-1.5)*.02,length=[.041,.046,.043,.032][i]
   const root=[x,0,.078],mid=[x*(open?1.23:1.06),curl*.63,.078+length*(pose===1?.68:1)]
   const tip=[mid[0]*(open?1.22:1),curl+(pose===1?.022:.006),mid[2]+(pose===1?-.018:length*.86)]
   stick(root,mid,.011,c,.01,5)
   stick(mid,tip,.01,c,.007,6)
  }
  stick([-.024,.004,.019],[-.047,.015,.048],.017,c,.014,6)
  stick([-.047,.015,.048],open?[-.073,.023,.087]:[-.036,.039,.083],.014,c,.011,6)
 })
}
const thigh=[[-.07,.082],[.18,.101],[.55,.087],[.82,.073],[.89,.078],[1.01,.069]]
const calf=[[-.026,.069],[.063,.075],[.114,.067],[.19,.073],[.41,.074],[.77,.057],[.865,.063],[.92,.058],[1,.059]]
const sleeve=[[-.24,.007],[-.195,.047],[-.105,.069],[.05,.079],[.27,.074],[.63,.064],[.735,.066],[.76,.057]]
const forearm=[[0,.051],[.15,.056],[.34,.051],[.72,.039],[1.034,.03],[1.043,.001]]
const fleece=[[0,.064],[.11,.069],[.18,.063],[.37,.062],[.66,.051],[.72,.058],[.76,.052],[.81,.054],[.85,.048],[.93,.041]]
const welt=[[.81,.05],[.85,.051],[1,.042],[1.01,.028]]
// Reuse the same fabric loft for each joint. IK changes only its matrix.
const sections=new Map()
function sleeveOrLeg(profile,color,n){
 const length=(profile===thigh||profile===calf) ? .43 : .31
 if(!sections.has(profile))sections.set(profile,new Map())
 const variants=sections.get(profile)
 if(!variants.has(color)){
  const mesh=geometry(6000,true)
  mesh.shape([0,0,0],[X,Y,mul(up,length)],profile,color,n)
  variants.set(color,{data:mesh.data().slice(),inv:1/length})
 }
 return variants.get(color)
}
function avatar(g,m,first=false){
 const {loc,theta:a,police:cop,pace=0,moving=0,kneel=0,t,lean=0,step=0,rest:r}=m
 const role=cop?2:m.id===2?3:m.id,hood=shirt[role],pants=trouser[role],skinTone=complexion[role]
 const {box,ball,stick}=g,side=[cos(a),sin(a),0],back=[-sin(a),cos(a),0]
 const p=(x,y,z)=>add(loc,add(add(mul(side,x),mul(back,y)),[0,0,z]))
 const bob=r.rise+.031*moving*cos(t*16)-kneel*.48
 const waist=.92+bob
 const pelvis=p(r.sway,r.depth,waist)
 const twist=a+r.turn-.145*pace
 const lateral=[cos(twist),sin(twist),0],rear=[-sin(twist),cos(twist),0]
 const spine=add(mul(up,1+r.chest*1.7),add(mul(lateral,-r.sway*.48),mul(rear,-lean-.53*r.chest)))
 const torso=(x,y,z)=>add(pelvis,add(mul(lateral,x),add(mul(rear,y),mul(spine,z))))
 // Tapered sections along the solved bone, including creases and cuffs.
 function section(start,end,profile,color,n=8){
  const axis=sub(end,start),x=unit(cross(axis,Math.abs(dot(unit(axis),lateral))>.88?rear:lateral))
  const cached=sleeveOrLeg(profile,color,n)
  g.place(cached.data,start,x,unit(cross(axis,x)),mul(axis,cached.inv))
 }
 if(!first){
  for(const s of [-1,1]){
   const foot=p(s*(.139+step*.038),s*(.084+.303*pace)+(s>0?.365:0)*kneel,.099+max(0,s*cos(t*8))*.218*moving)
   const hip=add(pelvis,mul(side,.095*s))
   const knee=hinge(hip,foot,add(mul(back,-1),mul(side,.19*s)),.436,.425)
   section(hip,knee,thigh,pants)
   ball(knee,[.07,.07,.07],pants,a,7)
   section(knee,foot,calf,pants)
   g.append(boots(!!cop),foot,a+s*.084)
  }
  g.place(coat(role),pelvis,lateral,rear,spine)
  stick(torso(0,0,.506),torso(0,-.029,.65),.061,skinTone,.059)
  const expression=m.shout?1+Math.round(2*Math.abs(sin(t*12))):0
  const turn=a+r.glance+.26*r.turn,nod=r.nod-lean*.31
  const x=[cos(turn),sin(turn),0],y=[-x[1],x[0],0]
  g.place(headMesh(role,expression,r.blink),torso(0,-.037,.69),x,
   add(mul(y,cos(nod)),mul(up,sin(nod))),add(mul(y,-sin(nod)),mul(up,cos(nod))))
 }
 for(const s of [-1,1]){
  const shoulder=torso(.197*s,0,.467-r.sway*.15*s)
  const dst=m.gesture(s)
  const raw=lerp([s*.248,-.091,.866],dst,step)
  const wrist=torso(raw[0]+s*r.hand*.64,raw[1]-r.chest-.037*lean,raw[2]-.92+r.chest+.455*kneel+s*r.hand)
  const elbow=hinge(shoulder,wrist,add(mul(lateral,s*.36),add(mul(rear,.59),mul(up,-.84))),.317,.295)
  const cuff=lerp(shoulder,elbow,.74)
  if(!first){
   section(shoulder,elbow,sleeve,hood)
   if(cop){
    const patch=add(lerp(shoulder,cuff,.46),mul(lateral,.069*s))
    ball(patch,[.013,.045,.047],brass,twist,6)
    ball(add(patch,mul(lateral,.005*s)),[.013,.036,.037],ink,twist,6)
    stick(lerp(shoulder,elbow,.68),cuff,.067,trim[role],.067)
   }
  }
  stick(cuff,elbow,cop?.053:.064,cop?skinTone:hood,cop?.052:.061)
  ball(elbow,[.057,.057,.057],cop?skinTone:hood,a,7)
  section(elbow,wrist,cop?forearm:fleece,cop?skinTone:hood)
  section(elbow,wrist,welt,cop?belt:trim[role],7)
  const raised=m.open&&step>.32
  const dir=raised?unit(add(up,mul(rear,-.18))):unit(sub(wrist,elbow))
  const palm=add(wrist,mul(dir,.057))
  const hold=(s<0&&(m.show>.38||m.danger>.32))||m.moving>.3
  const axis=raised?lateral:unit(cross(dir,add(mul(lateral,s),mul(rear,.17))))
  const normal=unit(cross(dir,axis))
  if(cop)ball(wrist,[.038,.038,.038],glove,a,7)
  g.place(handMesh(role,raised?2:hold?1:0),wrist,mul(axis,s),normal,dir)
  if(s<0&&m.show>.38){box(palm,[.13,.017,.088],0xecece6,a);box(add(palm,mul(back,-.011)),[.089,.007,.024],0x558fb2,a)}
  if(s<0&&m.danger>.32){
   const tilt=unit(add(mul(up,.887),mul(back,-.46))),tip=add(palm,mul(tilt,.319))
   stick(add(palm,mul(tilt,-.057)),add(palm,mul(tilt,.098)),.02,ink,.018)
   stick(add(palm,mul(tilt,.083)),tip,.028,0xe3eaf5,.001,5)
  }
 }
}

function camera(view,models,agents,width,height,free){
 const isFPS=/^[A-D]$/.test(view),ratio=width/height
 const center=[0,0]
 let pos,aim,focal=1.95,focus=null
 if(isFPS){
  focus=agents['ABCD'.indexOf(view)]
  const f=[sin(focus.theta),-cos(focus.theta),0]
  pos=add(add(focus.loc,mul(f,.107)),[0,0,1.605+.028*focus.pace])
  aim=add(focus.m.loc,[0,0,1.036-.23*focus.m.kneel])
  focal=min(1.83,ratio*1.53)
 }else{
  const range=max(...models.map(m=>m.loc[1]))
  const offset=(range-1.9)*.4
  aim=[0,.02+offset,.805]
  const k=max(1,1.28/ratio)
  if(view==='review'){
   const center=lerp(agents[0].loc,models[0].loc,.5),distance=hypot(...sub(models[0].loc,agents[0].loc))
   aim=[center[0],center[1],.91]
   const radius=max(3.85,distance*1.08)
   pos=add(aim,[min(3.04-aim[0],radius*.72),-radius*.61,radius*.4])
   focal=2.18
  }else if(view==='top'){
   pos=[0,aim[1]-.12,9.58*k+offset*2.34]
  }else if(view==='free'){
   const {yaw,alt,dist}=free
   const orbitRadius=dist*cos(alt)
   const hor=min(orbitRadius,3.028/max(.001,Math.abs(sin(yaw))))
   pos=add(aim,[sin(yaw)*hor,-cos(yaw)*hor,dist*sin(alt)])
  }else{
   pos=[-1.15*k,-6.07*k-offset,5.76*k+offset*.35]
   focal=2.04
  }
 }
 const z=unit(sub(aim,pos)),x=unit(cross(z,up)),y=cross(x,z)
 const project=p=>{
  const d=sub(p,pos),depth=dot(z,d)
  return [(1+center[0]+dot(x,d)*focal/(depth*ratio))*width/2,(1-center[1]-dot(y,d)*focal/depth)*height/2,depth]
 }
 return {pos,x,y,z,focal,center,focus,project,ratio}
}
const vert=`
attribute vec3 position, normal, color;
uniform vec3 eye, cx, cy, cz, sun, light, fog;
uniform vec2 scale, center;
uniform float shadow;
varying mediump vec3 tint;
varying mediump vec3 road;
void main(){
 vec3 p=position;
 if(shadow>0.5){p.xy-=p.z*sun.xy/sun.z;p.z=0.010;}
 vec3 d=p-eye;
 float z=dot(d,cz);
 gl_Position=vec4(dot(d,cx)*scale.x+center.x*z,dot(d,cy)*scale.y+center.y*z,1.001*z-.065,z);
 vec3 n=normalize(normal);
 float lit=0.62+0.18*n.z+0.46*max(0.0,dot(n,sun));
 vec3 viewDir=normalize(-d);
 float rim=pow(max(0.,1.0-abs(dot(n,viewDir))),3.0);
 road=vec3(p.xy,shadow<-.5&&n.z>.99&&p.z<.0025?1.:0.);
 vec3 base=color*lit*light+rim*vec3(.066,.081,.10)+color*vec3(.047,.033,.026)*max(0.0,-n.y);
 if(shadow<-.5){
  float warm=1.-smoothstep(.61,1.0,light.g);
  if(color.r>.97&&color.g>.78&&color.b<.86)base=mix(base,vec3(1.,.82,.49),.75*warm);
  if(p.z>.2&&p.z<1.65&&abs(p.x)>1.4&&abs(p.x)<3.35){
   float spec=max(0.,dot(n,normalize(sun+viewDir)));
   base+=vec3(.3,.34,.38)*pow(spec,27.);
   base*=.74+.26*smoothstep(.2,.79,p.z);
  }
 }
 if(shadow>0.5)base=vec3(.226,.259,.301)*light;
 tint=mix(base,fog,smoothstep(4.5,30.0,z)*.89);
}`
const frag=`
 precision mediump float;
 uniform float cars;
 varying vec3 tint;
 varying vec3 road;
 float carShadow(vec2 xy){
  vec2 q=abs(xy+vec2(.14,.1))-vec2(.84,1.89);
  return 1.-smoothstep(.0,.37,length(max(q,vec2(0.))));
 }
 void main(){
  vec3 c=tint;
  if(road.z>.5){
   vec2 p=road.xy;
   float shadow=step(.5,cars)*carShadow(p-vec2(-2.38,4.))+step(1.5,cars)*carShadow(p-vec2(2.36,7.54))+step(2.5,cars)*carShadow(vec2(abs(p.x)-2.32,p.y+7.));
   float gutter=smoothstep(2.92,3.45,abs(p.x));
   float worn=1.-smoothstep(.0,.55,abs(abs(p.x)-.94));
   vec2 h=fract(floor(p*75.)*vec2(.4847,.3561));
   h+=dot(h,h.yx+9.3);
   float grit=(fract(h.x*h.y)-.5)*.073;
   float nearTree=abs(mod(p.y-sign(p.x)*1.59+3.72,6.85)-3.425);
   float edgeShade=1.-smoothstep(.46,1.48,length(vec2(abs(p.x)-3.7,nearTree)));
   c*=1.-.48*shadow-.31*gutter-.085*worn-.16*edgeShade+grit;
  }
  gl_FragColor=vec4(c,1.0);
 }`
const palette=[[0xabcce1,[1.03,1.00,.995]],[0xe6aa8c,[1.01,.806,.787]],[0x26395d,[.592,.698,.931]]]
function renderContext(canvas){
 const gl=canvas.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:true})
 if(!gl)return null
 const program=gl.createProgram()
 function compile(type,src){
  const shader=gl.createShader(type)
  gl.shaderSource(shader,src);gl.compileShader(shader)
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(shader))
  gl.attachShader(program,shader);gl.deleteShader(shader)
 }
 compile(gl.VERTEX_SHADER,vert);compile(gl.FRAGMENT_SHADER,frag)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program))
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST)
 const uniforms={}
 for(const key of 'eye cx cy cz scale center shadow sun light fog cars'.split(' '))uniforms[key]=gl.getUniformLocation(program,key)
 const attributes=['position','normal','color'].map(k=>gl.getAttribLocation(program,k))
 const background=gl.createBuffer(),cast=gl.createBuffer()
 let count=0,streetKey
 function bind(buf){
  gl.bindBuffer(gl.ARRAY_BUFFER,buf)
  attributes.forEach((k,i)=>{gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k,3,gl.FLOAT,false,36,i*12)})
 }
 return {dispose(){gl.deleteBuffer(background);gl.deleteBuffer(cast);gl.deleteProgram(program)
   // Repeated playback unmounts a canvas. Release it after React's synchronous cleanup.
   queueMicrotask(()=>{if(!canvas.isConnected)gl.getExtension('WEBGL_lose_context')?.loseContext()})
  },
 render(cam,model,sim){
  // Reuse the static mesh across actions, camera changes and replay frames.
  const key=(sim.scene||0)*10+(sim.lesson==='traffic'?5:0)+(sim.vehicles??4)
  if(streetKey!==key){
   streetKey=key
   const landscape=geometry(430000)
   street(landscape,sim)
   count=landscape.data().length/9
   gl.bindBuffer(gl.ARRAY_BUFFER,background)
   gl.bufferData(gl.ARRAY_BUFFER,landscape.data(),gl.STATIC_DRAW)
   gl.uniform1f(uniforms.cars,sim.vehicles??4)
  }
  const [sky,level]=palette[sim.time]||palette[0]
  const fog=lerp(rgb(sky),rgb(0x778998),sim.weather*.31)
  const sun=unit([.42,.28,.84])
  gl.viewport(0,0,canvas.width,canvas.height)
  gl.clearColor(...fog,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.uniform2fv(uniforms.center,cam.center);gl.uniform2f(uniforms.scale,cam.focal/cam.ratio,cam.focal)
  for(const [name,value] of Object.entries({eye:cam.pos,cx:cam.x,cy:cam.y,cz:cam.z,sun,light:mul(level,1-.086*sim.weather),fog}))gl.uniform3fv(uniforms[name],value)
  bind(background)
  gl.uniform1f(uniforms.shadow,-1);gl.drawArrays(gl.TRIANGLES,0,count)
  bind(cast)
  gl.bufferData(gl.ARRAY_BUFFER,model,gl.DYNAMIC_DRAW)
  gl.uniform1f(uniforms.shadow,1);gl.drawArrays(gl.TRIANGLES,0,model.length/9)
  gl.uniform1f(uniforms.shadow,0);gl.drawArrays(gl.TRIANGLES,0,model.length/9)
 }}
}


// Overlays are projected from the same 3D joints. No separately timed video.
function decorate(ctx,camera,models,agents,sim,w,h,now,en,trainee){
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
 const reserved=[]
 if(!trainee)for(const person of [...models,...agents]){
  if(person===focus)continue
  const [x,y,d]=project(point(person,1.77)),[x2,y2]=project(point(person,.9))
  if(d>.1)reserved.push([min(x,x2)-6,min(y,y2)-1,max(x,x2)+6,max(y,y2)+3])
 }
 function label(pos,text,c,offs=0){
  const [x,y,d]=project(pos)
  if(d<.12||x<0||x>w||y<0||y>h)return
  const size=w<460?10:12
  ctx.font='600 '+size+'px system-ui, sans-serif'
  const ww=ctx.measureText(text).width+13,hh=size+9
  const mid=x-ww/2, edge=y-hh-6+offs
  let l,t,found=false
  const direction=x<w/2?-1:1
  for(const [dx,dy] of [[0,0],[direction*.65,0],[-direction*.65,0],[0,-1.24],[direction*1.06,.4],[-direction*1.06,.4],[direction*.75,-1.24],[-direction*.75,-1.24],[0,-2.35]]){
    l=min(w-ww-3,max(3,mid+ww*dx));t=max(2,edge+hh*dy)
    if(!reserved.some(([a,b,r,q])=>a<l+ww+2&&b<t+hh+2&&r>l-2&&q>t-2)){found=true;break}
  }
  if(!found)return
  reserved.push([l,t,l+ww,t+hh])
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(l+ww/2,t+hh/2);ctx.strokeStyle=c;ctx.lineWidth=1.2;ctx.stroke()
  ctx.fillStyle=c
  ctx.beginPath();if(ctx.roundRect)ctx.roundRect(l,t,ww,hh,5);else ctx.rect(l,t,ww,hh);ctx.fill()
  ctx.fillStyle='white';ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillText(text,l+ww/2,t+hh/2)
 }
 if(sim.weather===2){
  ctx.strokeStyle='rgba(220,240,255,0.43)';ctx.lineWidth=1;ctx.beginPath()
  for(let i=0;i<154;i++){
   const x=(43*i+17*Math.sin(i*26)+now*.027)%w,y=(71*i+now*(.397+.039*(i%5)))%h
   ctx.moveTo(x,y);ctx.lineTo(x-1,y+9)
  }
  ctx.stroke()
 }
 function outline(x,y,color){
  const corners=[[-x,-y,.044],[x,-y,.044],[x,y,.044],[-x,y,.044]]
  for(let i=0;i<4;i++)line([corners[i],corners[(i+1)%4]],color,2,null,[6,3])
 }
 if(!trainee&&f[4])outline(3.17,4.1,'#ffb46c')
 if(f[5])outline(2.17,3.04,'#40e9e5')
 if(!trainee){
  for(const a of agents){
   const v=unit(sub(a.m.loc,a.loc)),s=cross(up,v),b=point(a,.1),end=add(b,mul(v,2.73))
   if(f[1]&&a!==focus)line([b,add(end,mul(s,1.26)),sub(end,mul(s,1.26)),b],'#90ece4',1,'rgba(93,238,207,.116)')
   if(a.id!==sim.target)continue
   const hand=add(point(a,1.17),mul(v,.36))
   if(f[0])line([hand,add(hand,mul(v,1.06))],'#00ffff',2,null,[6,3])
   if(f[2])line([hand,point(a.m,1.14)],'#ffcf71',2,null,[2,5])
   if(f[3]){
    line([b,point(a.m,.1)],'#ffebce',1.4)
    label(lerp(b,point(a.m,.1),.5),hypot(...sub(a.m.loc,a.loc)).toFixed(1)+' m','#1e3346e0')
   }
   if(f[6]){
    const [x,y]=project(point(a.m,1.14));ctx.beginPath();ctx.arc(x,y,4,0,PI*2);ctx.fillStyle='#fc4b45';ctx.fill()
   }
  }
  const compact=w<455
  // A projected selection ring follows the chosen character in the instructor view only.
  const selected=models[sim.selected]
  if(selected&&!sim.replay){
   const marker=ring(22).map(([x,y])=>add(selected.loc,[x*.47,y*.47,.035]))
   marker.push(marker[0])
   line(marker,'#121d33a8',4)
   line(marker,selected.frozen?'#ffd184':'#70f4e3',2)
  }
  for(const m of models){
   const tone=m.frozen?'#85530cf5':m.selected?'#09676cf5':'#272938ed'
   label(point(m,1.9-m.kneel*.46),(m.selected?'✓ ':'')+(en?'Character ':'角色 ')+letter(m.id),tone)
  }
  for(const a of agents)if(a!==focus&&(!compact||a.id===sim.target))label(point(a,1.885),(en?'Trainee ':'學員 ')+a.id,a.id===sim.target?'#006971ec':'#172b46da')
 }
}
// Reuse the articulated mesh for every view in the same animation frame.
// Only first-person arms change with the selected camera.
const scenes=new WeakMap()
function advance(sim,now,quiet=false){
 let scene=scenes.get(sim)
 if(!scene){scene={mesh:geometry(840000,true)};scenes.set(sim,scene)}
 if(scene.stamp===now&&scene.quiet===quiet)return scene
 const mesh=scene.mesh
 let models=subjects(sim,now,quiet),agents=officersAt(models,now,quiet)
 if(sim.replay){
  models=models.slice(0,1)
  agents=agents.filter(a=>a.id===sim.target)
 }
 mesh.clear()
 for(const m of models)avatar(mesh,m)
 for(const officer of agents){
  officer.from=mesh.data().length
  avatar(mesh,officer)
  officer.until=mesh.data().length
 }
 Object.assign(scene,{models,agents,stamp:now,quiet})
 return scene
}
function perspective(scene,focus,buffer){
 const body=scene.mesh.data()
 if(!focus)return body
 buffer.clear()
 buffer.append(body.subarray(0,focus.from))
 buffer.append(body.subarray(focus.until))
 avatar(buffer,focus,true)
 return buffer.data()
}
// Never run the idle loop for a still, paused or completed scene. Replay
// keeps its finite timeline. An explicit action still plays in reduced mode.
function cadence(sim,time,quiet=false){
 if(sim.ended)return 0
 if(sim.duration)return time<sim.startTime+sim.duration?36:0
 if(sim.people.every(p=>p.frozen))return 0
 if(sim.people.some(p=>!p.frozen&&p.started&&time-p.started<3900))return 36
 if(quiet)return 0
 return sim.weather===2||sim.people.some(p=>!p.frozen&&p.started&&['yell','threat','refuse'].includes(p.action))?30:18
}
function mount(canvas,overlay){
 const world=renderContext(canvas)
 if(!world)return null
 const ct=overlay.getContext('2d')
 let geo
 let old=null,last=0,gameTime=0
 return {dispose:world.dispose,draw(state,now,orbit,forced,quiet=false){
  const {sim,view,en,trainee}=state
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(w<2||h<2)return
  const d=min(1.65,window.devicePixelRatio||1),width=Math.round(w*d),height=Math.round(h*d)
  if(canvas.width!==width||canvas.height!==height){canvas.width=overlay.width=width;canvas.height=overlay.height=height;forced=true}
  const time=sim.duration?min(now,sim.startTime+sim.duration):now
  const fps=cadence(sim,time,quiet)
  // Both canvases use one absolute presentation tick even if their
  // visibility or resize callbacks fired in different frames.
  const tick=fps?Math.floor(time*fps/1000)*1000/fps:time
  if(!forced&&old===state&&(!fps||tick===last))return !!fps
  if(!sim.ended||!last)gameTime=tick
  last=tick;old=state
  const scene=advance(sim,gameTime,quiet),{models,agents}=scene
  const cam=camera(view,models,agents,w,h,orbit)
  if(cam.focus&&!geo)geo=geometry(840000,true)
  world.render(cam,perspective(scene,cam.focus,geo),sim)
  ct.setTransform(d,0,0,d,0,0);ct.clearRect(0,0,w,h)
  decorate(ct,cam,models,agents,sim,w,h,gameTime,en,trainee)
  return !!fps
 }}
}

export {mount,subjects,officersAt,camera,decorate,cadence,advance}

