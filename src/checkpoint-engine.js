import {facialSurface} from './xr-faces.js'
import {decorate} from './xr-hud.js'
import {renderContext} from './xr-renderer.js'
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
// V29 cast. Coordinates in metres, facing local -Y. Shoulder width, leg
// length and upper-body scale vary independently to preserve hand proportions.
const bodyTypes=[
 [1, .927,1.01], [1.14,.894,.994], [.94,.958,1.02], [.98,.914,.97],
 [1.02,.93,1.01], [.89,.873,.955], [1.13,.967,1.045], [.949,.953,1.01]
]
function eyes(index){const [,hip,spine]=bodyTypes[index];return hip+.684*spine}
const hoodProfile=[[-.065,.158,.117],[-.018,.18,.14],[.026,.193,.148],[.055,.177,.135],[.076,.185,.147],[.106,.177,.142],[.13,.18,.145],[.232,.175,.137],[.345,.205,.144],[.415,.223,.129],[.476,.212,.099],[.506,.137,.091],[.53,.068,.063]]

// Analytic two-bone IK. Targets remain in model space to let the same clip
// play from the instructor camera and the head of any one of four officers.
function hinge(a,b,pole,long,short){
 const v=sub(b,a),d=min(hypot(...v),long+short-.0001),e=unit(v)
 const bend=unit(sub(pole,mul(e,dot(e,pole))))
 const u=(long*long-short*short+d*d)/(2*max(d,.001))
 return add(add(a,mul(e,u)),mul(bend,sqrt(max(0,long*long-u*u))))
}
const ink=0x202334, skin=0xc59981,shoes=0x1e202b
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
// Evaluate outgoing and incoming clips analytically. Pausing or replaying
// keeps a reproducible pose even when the two views draw at different rates.
function clip(action,t,side,r){
 const run=Number(action==='leave'),flee=run*ease(t,.37,3.6),moving=run*ease(t,.28,.76)*(1-ease(t,3.1,3.59))
 const wave=sin(8*t),danger=Number(action==='threat'),rush=danger*ease(t,.25,1.42)
 const shout=Number(action==='yell'),refuse=Number(action==='refuse'),checking=Number(action==='id')
 const calm=action==='calm',hands=action==='stop'?1:calm?1-ease(t,.14,1.69):0
 const pocket=checking*ease(t,.24,.76),inspect=checking*ease(t,.34,.83),lift=checking*ease(t,.78,1.32)
 const extract=checking*ease(t,1.29,1.85),show=checking*ease(t,1.72,2.4)
 const down=inspect*(1-ease(t,1.65,2.23)),nod=checking*sin(PI*ease(t,0,.47))*.19
 const theta=run*(-side)*PI*ease(t,.19,.76)-side*.105
 const turn=.045*wave*shout+.074*sin(4*t)*refuse+.16*pocket*(1-lift)-.108*show
 const glance=.155*sin(t*7.8)*refuse+.56*side*run*ease(t,0,.24)*(1-ease(t,.24,.81))+.14*down
 const pitch=nod+.427*down+.045*shout*sin(7*t)-.09*refuse+.12*hands
 const lean=moving*.19+.105*rush+.105*shout-.079*refuse+.128*down+.13*show-.045*hands
 const dx=side*(flee*.19-rush*.22),dy=flee*5.75-rush*1.35-.18*shout+.23*refuse-.17*show
 const stepIn=ease(t,0,.58)
 const arm=s=>{
  const rest=[s*.252,-.113,.865]
  if(run)return [s*.235,-.175-s*.295*wave*moving,.92+(.32+s*.17*wave)*moving]
  if(shout)return [s*(.425+.064*sin(5*t+s)),-.348+.073*wave,1.36+.14*sin(t*6+s)]
  if(refuse)return [s*.315,-.365+.065*wave,1.327+s*.095]
  if(danger){
   if(s===1)return [.36,-.23-.22*rush,1.32+.23*rush]
   const swing=ease(t,.85,1.32)
   return [-.445+.36*swing,-.22-.21*stepIn-.22*swing,1.74-.18*swing+.055*wave]
  }
  if(hands)return lerp(rest,[s*.364,-.215,action==='stop'?1.728:1.407],hands)
  if(checking){
   // Left hand draws the wallet, right hand pinches out a card, turns
   // the face outward and holds it out. The props remain wrist-bound.
   if(s===1){
    const take=lerp(rest,[.161,-.165,.962],pocket)
    return lerp(lerp(take,[.091,-.314,1.115],lift),[.199,-.194,.962],show)
   }
   const near=lerp(rest,[-.032,-.316,1.105],ease(t,.87,1.36))
   return lerp(lerp(near,[-.143,-.347,1.262],extract),[-.096,-.575,1.328],show)
  }
  if(action==='talk'&&s===-side)return [s*(.255+r.lift*.047),-.263-.071*r.lift,1.077+.089*r.lift]
  return rest
 }
 return {dx,dy,theta,turn,glance,pitch,lean,moving,show,inspect,extract,shout,refuse,danger,
  run,arm,spread:max(hands,shout,refuse),pace:wave*moving}
}
function subjects(sim,now,quiet=false){
 return sim.people.map((p,i)=>{
  const {action}=p,stamp=p.frozen?p.pausedAt:now
  const t=p.started?max(0,(stamp-p.started)*.001):2.5,side=i?1:-1
  const step=ease(t,0,.46),rest=subtleMotion(i>1?i+4:i,stamp,0,quiet)
  const next=clip(action,t,side,rest)
  const prior=step===1?next:clip(p.prev?.action||'reset',p.prev?.t||0,side,rest)
  const mix=k=>prior[k]+step*(next[k]-prior[k])
  const moving=mix('moving')
  if(moving)Object.assign(rest,subtleMotion(i,stamp,moving,quiet))
  rest.turn+=mix('turn');rest.glance+=mix('glance');rest.nod+=mix('pitch')
  if(action==='calm')rest.chest+=.018*sin(PI*ease(t,0,1.35))-.011*sin(PI*ease(t,1.35,2.5))
  const loc=[(i>1?i===2?0:1.55:side*.74)+mix('dx'),1.53+i*.42+(i>1?.6:0)+mix('dy'),0]
  // Keep the walking route clear of the vehicle in the left lane.
  if(i===0&&sim.vehicles!==0){
   const offset=ease(loc[1],1.7,2.92)*(1-ease(loc[1],4.65,5.94))
   loc[0]+=(-.365-loc[0])*offset
  }
  const recipient=officers['ABCD'.indexOf(p.target||sim.target)]
  const bearing=recipient?Math.atan2(recipient[0]-loc[0],loc[1]-recipient[1]):0
  const theta=mix('theta')+mix('show')*(side*.105+bearing+.1)
  return {id:i,action,side,selected:sim.selected===i,frozen:p.frozen,rest,stamp,loc,theta,t,
   show:mix('show'),inspect:mix('inspect'),extract:mix('extract'),danger:mix('danger'),shout:mix('shout'),refuse:mix('refuse'),
   run:next.run,moving,kneel:0,step,ward:!p.frozen&&!!(next.danger||next.run||next.shout||next.refuse),
   gesture:s=>lerp(prior.arm(s),next.arm(s),step),spread:mix('spread'),open:mix('spread')>.32,
   target:p.target||sim.target,started:p.started||0,pace:mix('pace'),lean:mix('lean'),eyeHeight:eyes(i)}
 })
}
function officersAt(models,now,quiet=false){
 return officers.map((orig,i)=>{
  const id=letter(i)
  const live=models.filter(m=>m.started&&!m.frozen).sort((a,b)=>b.started-a.started)
  const active=models.find(m=>m.selected&&m.target===id)||live.find(m=>m.target===id)
  const m=active||live[0]||models[i%models.length]
  const u=ease(m.t,.18,.74),t=m.t
  const warn=max(m.shout,m.danger,m.refuse,m.run*u),step=active||(!m.started&&i<2)?u:.65*u
  const follow=m.run?ease(t,.6,3.6):0,retreat=m.danger?ease(t,.44,1.36)*m.danger:0
  const reach=active?m.show:0
  // Leave an open sightline past the other subject when tracking across lanes.
  const shift=active&&m.id!==i%2 ? (i<2?.68:1.11)*(i%2?-1:1)*ease(t,.46,2.18)*m.run : 0
  const loc=add(orig,[shift+(i%2?1:-1)*.16*retreat,follow*(active===m?1.63:.89)-retreat*.57+.38*reach,0])
  const v=sub(m.loc,loc),theta=Math.atan2(v[0],-v[1])
  const pace=sin(t*10)*m.moving
  const rest=subtleMotion(i+2,m.frozen?m.stamp:now,m.moving,quiet)
  rest.nod+=.135*reach
  const gesture=s=>{
   if(follow&&m.run&&s<0)return [-.21,-.45,1.43]
   if(reach&&s<0)return lerp([-.224,-.155,1.012],[-.113,-.569,1.391],reach)
   if(m.action==='stop')return [s*.238,-.259,1.205]
   if(m.action==='talk'&&s>0&&i<2)return [.232+rest.hand,-.417-.049*rest.lift,1.189+.165*rest.lift]
   if(m.action==='calm')return lerp([s*.21,-.45,1.38],[s*.25,-.135,.946],ease(t,.13,1.76))
   const high=s===1?[.207,-.51,1.466+.036*sin(6*t)]:[-.25,-.406,1.312]
   return lerp([s*.224,-.155,1.012],high,warn)
  }
  return {id,loc,theta,t,rest,gesture,step,open:warn>.05,spread:max(warn,m.action==='calm'?m.spread:0),police:true,pace:pace*.66,moving:m.moving*.66,
   shout:warn,lean:warn*.07+.1*reach,m,clock:now,eyeHeight:eyes(4+i),reach}
 })
}
// Small rigid parts are modelled once. Cache variants by role/pose rather
// than building the face, equipment and individual fingers every frame.
const parts=new Map(),X=[1,0,0],basis=[X,Y,up]
function drape(v,hood){
 // Keep the front closure fixed. Dress seams and the carry strap cast
 // short contact shadows, while folds break up the waist and the sides.
 for(let i=0;i<v.length;i+=9){
  const x=v[i],y=v[i+1],z=v[i+2],ax=Math.abs(x)
  if(z<-.067||z>.567||Math.abs(y)<.026)continue
  const blend=ease(ax,.012,.127)*(1-ease(z,.188,.51))
  const u=z*58+11*x+sin(x*16+z*8)
  const fold=(sin(u)*.74+sin(z*19+27*x)*.46)*blend
  const front=y<0?1:0
  const strapDistance=Math.abs(x+z*.854-.259)
  const nearStrap=hood?0:ease(.058-strapDistance,0,.035)
  const zipper=ease(.021-ax,0,.014)*front
  const collar=ease(z,.395,.542)*(1-ease(ax,.09,.173))
  const armpit=ease(ax,.114,.196)*ease(z,.245,.4)*(1-ease(z,.415,.492))
  const ribs=ease(-z,.004,.016)
  const shade=1+.108*fold-.124*nearStrap-.065*zipper-.17*collar-.12*armpit-.075*ribs
  for(let j=6;j<9;j++)v[i+j]*=shade
  v[i+1]+=Math.sign(y)*.005*fold
  v[i+5]-=.17*cos(u)*blend
  v[i+3]+=.06*blend*cos(z*19+27*x)
 }
}
function part(key,build){
 if(!parts.has(key)){
  const g=geometry(32000,true)
  build(g)
  const vertices=g.data().slice()
  if(key==='coat0'||key==='coat1')drape(vertices,key==='coat0')
  parts.set(key,vertices)
 }
 return parts.get(key)
}
const shirt=[0x455163,0xb6704b,0x345078,0x677657],trouser=[0x364967,0x957d62,0x202e45,0x373f41]
const trim=[0x303845,0x975136,0x1e3350,0x434d3c]
const complexion=[skin,0xb97e60,0xdc9f7c,0xe1ac8c,0xd29a75,0xe0ad90,0xbb805d,0xcf9573]
const belt=0x171d28,glove=0x303c49,brass=0xd6af62
// The glTF facial mesh carries skin UVs and the expressive blend shapes.
// The outer ears and fitted caps share its joint, independent of jaw motion.
function bust(index){
 const face=index===0?0xbf8b74:complexion[index],broad=index===1||index===6
 return part('cap'+index,({ball,shape,box,stick})=>{
  for(const s of [-1,1]){
   ball([s*(broad?.086:.082),-.004,-.029],[.013,.015,.029],face,0,9)
   ball([s*(broad?.092:.089),-.013,-.025],[.006,.006,.016],0xa66a50,0,7)
  }
  if(index>=4){
   shape([0,0,0],basis,[[.026,.103,.114],[.04,.106,.118],[.097,.101,.104],[.128,.081,.089],[.146,.035,.042],[.149,.001]],ink,22)
   shape([0,0,0],basis,[[.03,.106,.117],[.042,.107,.12]],0x45566b,14)
   ball([0,-.103,.028],[.098,.074,.008],ink,0,10)
   ball([0,-.117,.076],[.019,.005,.025],brass,0,7)
   box([0,-.122,.076],[.025,.003,.008],0x8e632a)
   for(const s of [-1,1])stick([s*.077,-.064,.043],[s*.024,-.029,.144],.002,0x42506a,.001,4)
   if(index===7){
    for(const sign of [-1,1]){
     const at=(x,z)=>[sign*x,-.116+.17*x,z]
     const loop=[[.01,.005],[.062,.006],[.057,-.023],[.015,-.023],[.01,.005]]
     for(let k=1;k<5;k++)stick(at(...loop[k-1]),at(...loop[k]),.0027,ink,.0022,4)
     stick(at(.062,.006),[sign*.09,-.008,.004],.0023,ink,.002,4)
    }
    stick([-.012,-.114,.002],[.012,-.114,.002],.002,ink,.002,4)
   }

  }
 })
}
function expressionMesh(index,emotion,mouth,blink){
 return part('face'+index+emotion+mouth+Number(blink),({append,ball})=>{
  append(facialSurface(index,emotion,mouth,blink))
  if(mouth){
   const gape=mouth*(emotion===2?.334:.19)
   const h=-.078-(index===1||index===6?-.002:0)
   ball([0,-.097,h-.008*gape],[.028,.004,.013*gape],0x451f1b,0,12)
   if(gape>.5)ball([0,-.098,h-.002],[.018,.0035,.0026],0xdbbda7,0,9)
  }
 })
}
function coat(role){
 return part('coat'+role,({shape,box,ball,stick,quad})=>{
  const cloth=shirt[role],edge=trim[role],base=[0,0,0]
  if(role===1){
   // Linen button-down, rolled sleeves, pointed collar and leather satchel.
   shape(base,basis,[[-.092,.181,.136],[-.087,.192,.144],[-.076,.193,.146],[-.055,.192,.144],[.025,.189,.136],[.056,.175,.131],[.085,.191,.139],[.114,.187,.135],[.22,.192,.147],[.34,.207,.142],[.451,.216,.112],[.498,.191,.096],[.538,.075,.076],[.54,.001]],cloth,26)
   shape(base,basis,[[.477,.089,.096],[.505,.094,.092],[.525,.092,.086],[.547,.089,.078],[.558,.079,.071]],0xac673f,18)
   for(const sign of [-1,1]){
    const at=(x,y,z)=>[sign*x,y,z]
    quad(at(.006,-.123,.47),at(.059,-.082,.555),at(.102,-.109,.486),at(.072,-.142,.412),0xe6a477,[0,-1,.2])
    stick(at(.006,-.123,.47),at(.072,-.142,.412),.002,0x85442b,.002,4)
    stick(at(.134,-.082,.465),at(.193,.013,.495),.004,edge,.002,4)
   }
   for(let i=0;i<6;i++){
    const z=.017+.073*i,d=-.14-.013*sin(z*6.7)
    stick([0,d,z-.073],[0,d,z],.006,edge,.006,5)
    ball([0,d-.004,z],[.006,.004,.006],0xf1dbb9,0,5)
   }
   box([-.093,-.127,.312],[.104,.015,.1],0xb76e46,-.28)
   box([-.093,-.137,.36],[.103,.012,.015],0xd58b60,-.28)
   box([.156,.036,.064],[.137,.215,.211],0x44322a,-.21)
   box([.161,.034,.122],[.145,.223,.109],0x72503a,-.21)
   box([.18,-.082,.075],[.046,.014,.047],0xc4a16c,-.21)
   for(const sign of [-1,1]){
    const points=[[.16,.075,.122],[.093,.156,.203],[-.029,.168,.345],[-.106,.143,.43],[-.137,.101,.489],[-.14,0,.528]]
    for(let k=1;k<points.length;k++){
     const pt=(j,d)=>[points[j][0]+d,points[j][1]*sign,points[j][2]+d*.54]
     quad(pt(k-1,-.022),pt(k-1,.022),pt(k,.022),pt(k,-.022),0x372e2b,[0,sign,.25])
     stick(pt(k-1,.018),pt(k,.018),.0024,0x806651,.002,4)
    }
   }
   // Buckle and recessed strap, rolled edge on the pocket, double stitching.
   const buckle=(u,v)=>[.013+u*.021-v*.01,-.169-v*.001,.296+u*.013+v*.013]
   for(const sign of [-1,1]){
    stick(buckle(sign,1),buckle(sign,-1),.002,0x9b7a55,.002,5)
    stick(buckle(-1,sign),buckle(1,sign),.002,0x957453,.002,5)
   }
   stick([-.14,-.121,.357],[-.046,-.148,.357],.0018,0x9d5033,.0018,4)
   ball([-.092,-.148,.337],[.004,.003,.004],0xecd8b2,0,5)
   return
  }
  if(role!==2){
   shape(base,basis,[...hoodProfile.slice(0,7),[.15,.174,.139],[.169,.177,.14],[.19,.173,.137],...hoodProfile.slice(7,8),[.282,.191,.142],...hoodProfile.slice(8,10),[.449,.222,.117],[.479,.201,.101],[.502,.148,.085],[.523,.072,.069]],cloth,28)
   shape(base,basis,[[-.069,.194,.148],[-.065,.198,.153],[-.061,.199,.155],[-.054,.198,.151],[-.019,.193,.147],[-.013,.189,.145],[-.006,.18,.139]],edge,21)
   shape([0,.059,.486],basis,[[-.128,.083,.074,.034],[-.094,.139,.096,.027],[-.03,.155,.121,.032],[.023,.156,.145],[.05,.145,.151],[.073,.117,.138],[.077,.092,.109],[.052,.067,.091]],edge,24)
   ball([0,.078,.497],[.157,.115,.063],cloth,0,15)
   for(const s of [-1,1]){
    const seam=[[.009,-.151,-.009],[.076,-.139,-.009],[.125,-.113,-.009],[.136,-.108,.025],[.103,-.125,.079],[.081,-.132,.129],[.038,-.144,.142],[.009,-.147,.142]]
    let prev
    for(let j=0;j<seam.length;j++){
     const [x,y,z]=seam[j]
     const b=[s*x,y,z]
     if(prev)stick(prev,b,j===4||j===5?.005:.0025,edge,j===4||j===5?.005:.0025,5)
     prev=b
    }
    // Set-in sleeve seam and stitched shoulder yoke.
    const yoke=[[.082,-.084,.507],[.121,-.088,.482],[.145,-.093,.447],[.16,-.09,.406],[.171,-.082,.364]]
    for(let j=1;j<yoke.length;j++){
     const point=([x,y,z])=>[s*x,y,z]
     stick(point(yoke[j-1]),point(yoke[j]),.002,edge,.002,5)
    }
   }
   box([-.098,-.126,.367],[.05,.009,.019],0x9eacae,-.31)
   box([0,-.143,.386],[.011,.007,.028],0xa7a8a8)
   const closure=[[-.065,-.156],[.012,-.151],[.145,-.149],[.23,-.144],[.337,-.149],[.413,-.132],[.473,-.104]]
   for(let j=1;j<closure.length;j++){
    const point=(k,off)=>[off,closure[k][1],closure[k][0]]
    for(const d of [-.004,.004])stick(point(j-1,d),point(j,d),.0038,0x262e3b,.0038,5)
    stick(point(j-1,0),point(j,0),.002,0xa2a6a3,.002,5)
   }
   for(const s of [-1,1]){
    // Rolled hood follows the neckline. Keep the eyelets seated in the fabric.
    const fold=[[.114,.055,.529,.034],[.108,-.006,.531,.035],[.092,-.067,.516,.033],[.064,-.095,.498,.027],[.023,-.112,.48,.026],[0,-.114,.474,.016]]
    const point=([x,y,z])=>[s*x,y,z]
    for(let j=1;j<fold.length;j++){
     const a=fold[j-1],b=fold[j]
     stick(point(a),point(b),a[3],cloth,b[3],9)
    }
    ball([s*.03,-.133,.482],[.009,.006,.009],0x999483,0,6)
    stick([s*.03,-.134,.481],[s*.036,-.153,.395],.003,0xbebbaa,.003,5)
    stick([s*.036,-.153,.395],[s*.05,-.158,.324+s*.021],.003,0xbebbaa,.003,5)
    stick([s*.052,-.158,.33+s*.021],[s*.052,-.158,.311+s*.021],.005,0x6d6661,.004,5)
   }
   return
  }
  shape(base,basis,[[-.084,.146,.107],[-.041,.182,.127],[.09,.169,.123],[.144,.164,.117],[.184,.177,.12],[.307,.202,.134],[.412,.217,.126],[.487,.219,.099],[.525,.15,.085],[.549,.078,.07],[.551,.001]],cloth,22)
  shape(base,basis,[[.018,.189,.139],[.084,.188,.138],[.09,.172,.124]],belt,14)
  box([0,-.136,.056],[.078,.019,.054],0x60676d)
  shape(base,basis,[[.502,.086,.089],[.561,.079,.078]],ink,10)
  // Flexible carrier panels, shoulder radio, body camera and status light.
  shape(base,basis,[[.101,.172,.126],[.118,.185,.135],[.184,.188,.138],[.345,.205,.144],[.439,.182,.129],[.464,.124,.116]],edge,21)
  for(let i=0;i<3;i++){
   box([0,.133,.193+.04*i],[.273,.013,.023],0x2d415c)
   box([0,-.136,.183+.04*i],[.27,.013,.024],0x334961)
  }
  box([0,-.159,.354],[.071,.039,.103],belt)
  box([0,-.179,.345],[.055,.012,.026],0x374150)
  stick([0,-.172,.38],[0,-.192,.38],.022,0x576574,.021,8)
  stick([0,-.192,.38],[0,-.194,.38],.015,0x101e2b,.015,8)
  box([0,-.188,.344],[.012,.003,.005],0xe07243)
  box([-.146,-.096,.445],[.064,.043,.083],belt)
  for(let k=0;k<4;k++)box([-.146,-.12,.425+.011*k],[.044,.005,.004],0x4e5864)
  stick([-.158,-.091,.481],[-.187,-.081,.581],.006,ink,.005,5)
  stick([-.146,-.116,.419],[-.181,-.094,.302],.006,belt,.006,4)
  stick([-.181,-.094,.302],[-.17,-.019,.092],.006,belt,.006,4)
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
   // Back straps run from the shoulders into the carrier, with webbing loops.
   const route=[[s*.137,.02,.526],[s*.137,.072,.504],[s*.121,.108,.459],[s*.107,.128,.401]]
   for(let j=1;j<route.length;j++){
    const q=(k,m)=>add(route[k],[m*.027,0,0])
    quad(q(j-1,-1),q(j-1,1),q(j,1),q(j,-1),edge,[0,1,j===1?.9:.42])
    stick(q(j-1,s),q(j,s),.003,0x4b5b70,.003,4)
   }
   for(const d of [-1,1]){
    const x=s*.088+d*.018
    box([x,.144,.229],[.012,.009,.121],0x263852)
    box([x,.142,.047],[.055,.025,.06],belt)
   }
   box([s*.109,.116,.455],[.058,.022,.022],0x384655)
  }
  ball([.092,-.123,.431],[.025,.011,.031],brass,0,6)
  box([-.089,-.123,.431],[.091,.011,.021],0xb0bccb)
  box([0,.14,.378],[.245,.03,.085],0x142037)
  const type=['111 111 100 1 111 111','101 101 100 1 100 100','111 101 100 1 100 111','100 101 100 1 100 100','100 111 111 1 111 111']
  for(let j=0;j<type.length;j++){
   for(const r of type[j].matchAll(/1+/g)){
    const w=r[0].length
    box([.005*(type[j].length-2*r.index-w),.158,.401-.011*j],[.01*w,.003,.011],0xd8dfe8)
   }
  }
 })
}
function boots(role){
 const cop=role===2
 return part('shoe'+role,({shape,stick})=>{
  shape([0,0,0],basis,[[-.097,.054,.122,-.044],[-.093,.068,.142,-.046],[-.067,.069,.146,-.047]],cop?0x151923:0xb7b5ad,10)
  shape([0,0,0],basis,[[-.066,.067,.146,-.047],[-.033,.065,.141,-.046],[-.015,.062,.102,-.02],[.016,.06,.077],[cop?.095:.043,.059,.066],[cop?.097:.045,.001]],role===1?0x543831:shoes,10)
  for(const sign of [-1,1]){
   stick([sign*.062,-.108,-.056],[sign*.061,.059,-.055],.005,cop?0x313945:0xd0c5af,.005,4)
   stick([sign*.057,-.074,-.027],[sign*.057,.009,.021],.005,cop?0x333945:0x757875,.005,4)
  }
  for(let i=0;i<3;i++)stick([-.028,-.083-.016*i,.018-.012*i],[.028,-.083-.016*i,.018-.012*i],.004,cop?0x37404d:0x909496,.004,5)
 })
}
// Orient the palm in wrist space. Four articulated fingers follow the
// palm normal when closing. Mirror the anatomy for the other hand.
function handMesh(role,pose,detail){
 return part('hand'+role+pose+Number(detail),({shape,stick,box,ball,quad})=>{
  const cop=role===2,c=cop?glove:complexion[role],open=pose===2,grip=pose===1,pinch=pose===3,receive=pose===4
  // Heel, mid-palm and metacarpal heads taper to staggered knuckles.
  // The palm faces local +Y, with the thumb and forefinger at -X.
  shape([0,0,0],basis,[[-.014,.027,.021],[.004,.031,.021],[.024,.036,.021],[.05,.04,.017,-.002],[.069,.04,.015,-.002],[.078,.035,.012],[.083,.02,.005],[.084,.001]],c,detail?14:8)
  if(detail)ball([-.018,.01,.032],[.018,.013,.034],c,0,9)
  if(cop){
   shape([0,0,0],basis,[[-.024,.031,.025],[-.018,.034,.028],[.002,.034,.027],[.008,.033,.023],[.009,.029,.022]],0x1a2331,10)
   box([0,-.024,-.005],[.047,.007,.017],0x37414e)
   box([0,-.028,-.005],[.027,.002,.0025],0x80909c)
   if(detail){
    for(let j=0;j<3;j++)stick([-.021,-.021,.017+j*.005],[.02,-.021,.016+j*.005],.0016,0x495565,.0016,5)
    // Reinforced palm, wrist dart and two stitched grip pads.
    ball([.021,.009,.035],[.013,.008,.027],0x23313b,0,8)
    for(const x of [-.018,.016]){
     stick([x-.013,.014,.059],[x+.013,.014,.056],.0035,0x3d4853,.003,7)
     stick([x-.011,.014,.065],[x+.013,.014,.062],.0035,0x1d2a36,.003,7)
    }
    ball([0,-.016,.049],[.029,.006,.018],0x202936,0,9)
    stick([-.021,-.02,.039],[.021,-.02,.039],.0012,0x536274,.0012,5)
   }
  }
  // Rounded, continuous phalanges. Cross sections are perpendicular
  // to the local tendon, even where the fingers curl into the palm.
  function digit(spine,rad,shade,thumb=false){
   const N=detail?8:5
   const dirs=spine.map((p,k)=>unit(sub(spine[min(spine.length-1,k+1)],spine[max(0,k-1)])))
   let prev,rim
   const normals=[]
   for(let j=0;j<spine.length;j++){
    const axis=dirs[j],pos=spine[j],r=rad[j]
    const y=unit(cross(axis,X)),x=unit(cross(y,axis))
    normals.push(y)
    const before=max(0,j-1),after=min(spine.length-1,j+1)
    const slope=(rad[before]-rad[after])/max(.0001,hypot(...sub(spine[before],spine[after])))
    const section=ring(N).map(([u,v])=>add(mul(x,u*r),mul(y,v*r*.94)))
    const points=section.map(p=>add(pos,p)),smooth=section.map(p=>unit(add(unit(p),mul(axis,slope))))
    if(j){
     for(let k=0;k<N;k++){
      const next=(k+1)%N
      const pad=cop&&detail&&!thumb&&(j===3||j===4||j===7)&&section[k][1]<-.001&&section[next][1]<-.001
      const color=pad?0x222c39:(j===1&&cop?0x25313f:shade)
      quad(prev[k],prev[next],points[next],points[k],color,rim[k],rim[next],smooth[next],smooth[k])
     }
    }
    prev=points;rim=smooth
   }
   if(detail&&!cop){
    const j=spine.length-3,y=normals[j],x=unit(cross(y,dirs[j]))
    const nail=(k,u)=>add(add(spine[k],mul(x,u*rad[k]*.52)),mul(normals[k],-rad[k]*.96))
    quad(nail(j-1,-1),nail(j-1,1),nail(j+1,1),nail(j+1,-1),role===1?0xd9977d:0xe9ae92,mul(y,-1))
   }
  }
  for(let i=0;i<4;i++){
   const x=(i-1.5)*.019,length=[.077,.086,.08,.064][i],w=[.0101,.0103,.0095,.0086][i]
   const spread=open?x*.52:grip?-x*.06:receive?x*.4:x*.145
   const curl=grip?1.22:open?.06+.017*i:pinch?(i===0?.086:1.02):receive?.21+i*.093:.33+.09*i
   let p=[x,-.002,[.073,.078,.075,.068][i]]
   const points=[add(p,[0,0,-.009]),p],radii=[w*1.13,w*1.06]
   if(cop&&detail){
    ball([x,-.012,p[2]-.005],[w*.99,.007,.012],0x1c2735,0,8)
    stick([x*.79,-.019,.049],[x,-.016,p[2]-.01],.0033,0x3a4656,.003,6)
   }
   const joints=detail?[[.19,.61,.96],[.39,.68,.91],[.47,1.08,.97],[.55,1.46,.91],[.69,1.53,.81],[.76,1.72,.85],[.87,1.98,.79],[.936,2.05,.72],[.985,2.08,.45],[1,2.1,.025]]:
    [[.4,.65,.91],[.63,1.45,.91],[.89,1.94,.76],[1,2.1,.035]]
   let at=0
   for(const [t,turn,radius] of joints){
    const angle=curl*turn,d=length*(t-at)
    p=add(p,[spread*(t-at),sin(angle)*d,cos(angle)*d])
    points.push(p);radii.push(w*radius);at=t
   }
   digit(points,radii,c)
  }
  const root=[-.02,.004,.02],knuckle=[-.04,.014,.043]
  const joint=open?[-.061,.016,.061]:pinch?[-.045,.023,.068]:[-.044,.032,.065]
  const tip=open?[-.08,.024,.084]:pinch?[-.027,.018,.101]:receive?[-.057,.042,.095]:grip?[-.012,.043,.086]:[-.026,.047,.094]
  digit([root,lerp(root,knuckle,.5),knuckle,lerp(knuckle,joint,.56),joint,lerp(joint,tip,.39),lerp(joint,tip,.73),lerp(joint,tip,.94),tip],[.019,.017,.0134,.012,.0122,.0105,.01,.006,.0006],c,true)
 })
}
function papers(card){
 return part('paper'+card,({box,ball})=>{
  if(!card){
   box([0,0,0],[.122,.024,.091],0x503629)
   box([0,-.013,.004],[.115,.004,.063],0x734e39)
   box([0,-.016,.025],[.101,.002,.007],0xb89064)
   box([0,-.017,-.009],[.021,.003,.011],0xb5a171)
   return
  }
  // Deliberately fictional card, with a small silhouette and abstract bands.
  box([0,0,0],[.122,.005,.079],0xf5f0df)
  box([0,-.003,.03],[.122,.002,.018],0x238588)
  box([-.034,-.003,-.005],[.033,.002,.042],0x9bbac3)
  ball([-.034,-.005,-.002],[.007,.002,.009],0x395371,0,6)
  box([-.034,-.006,-.018],[.022,.001,.011],0x395371)
  for(let i=0;i<3;i++)box([.018,-.005,.008-.011*i],[.056-i*.009,.001,.004],0x456988)
  box([.035,-.005,-.029],[.036,.001,.008],0xdfae60)
 })
}
// Ring position along the bone, extent in the sagittal plane, side radius
// and front offset. Spare fabric gathers above the knee and at the ankle.
const thigh=[[-.095,.076,.062],[-.045,.08,.067],[.018,.084,.071],[.12,.092,.085],[.204,.093,.089],[.32,.097,.09],[.411,.096,.088],[.516,.093,.083],[.639,.085,.08],[.71,.08,.076],[.772,.082,.078],[.825,.075,.072],[.863,.08,.076],[.907,.075,.071],[.97,.073,.07],[1.047,.07,.067]]
const calf=[[-.074,.064,.063],[-.021,.073,.071],[.056,.07,.068],[.098,.075,.07],[.129,.068,.064],[.189,.074,.067],[.275,.076,.067,-.004],[.36,.074,.066,-.006],[.476,.069,.064,-.006],[.599,.065,.062,-.005],[.703,.062,.061],[.758,.065,.062],[.807,.059,.059],[.847,.063,.061],[.89,.057,.059],[.924,.064,.064],[.958,.067,.066],[.975,.066,.066],[.981,.06,.06]]
const sleeve=[[-.229,.005,.008],[-.215,.037,.031],[-.173,.066,.051],[-.127,.079,.064],[-.056,.085,.073],[.036,.088,.078],[.131,.085,.075],[.22,.078,.071],[.345,.074,.069],[.428,.072,.066],[.502,.075,.069],[.532,.067,.065],[.616,.071,.068],[.677,.069,.066],[.747,.067,.065],[.761,.059,.057],[.762,.042,.041]]
const longSleeve=[...sleeve.slice(0,13),[.702,.067,.066],[.756,.068,.065],[.808,.062,.062],[.856,.066,.064],[.923,.06,.059],[.982,.059,.057],[1.067,.054,.053]]
const rolled=[[.561,.066,.064],[.566,.074,.07],[.596,.075,.072],[.653,.072,.07],[.691,.074,.072],[.72,.071,.068]]
const stripe=[[.69,.065,.061],[.696,.075,.072],[.731,.074,.07],[.748,.06,.059],[.75,.044,.042]]
const bicep=[[.606,.049,.049],[.728,.051,.047],[.79,.052,.046],[.872,.048,.043],[.926,.046,.044],[1,.046,.044],[1.023,.045,.042]]
const forearm=[[-.036,.044,.041],[.015,.047,.045],[.085,.05,.046],[.159,.051,.046],[.227,.05,.044],[.339,.047,.042],[.474,.041,.037],[.598,.036,.034],[.703,.032,.031],[.843,.027,.03],[.909,.025,.03],[.946,.024,.031],[1.009,.022,.028],[1.04,.018,.027]]
const fleece=[[-.092,.05,.049],[-.036,.058,.056],[.065,.061,.058],[.114,.059,.056],[.162,.064,.062],[.234,.058,.057],[.289,.062,.06],[.375,.057,.057],[.506,.055,.055],[.565,.051,.052],[.607,.056,.056],[.644,.054,.052],[.702,.05,.049],[.75,.051,.051],[.797,.045,.046],[.854,.041,.043],[.867,.034,.035]]
const welt=[[.822,.041,.042],[.833,.044,.045],[.861,.044,.044],[.964,.038,.039],[.994,.037,.038],[1.001,.034,.035],[1.004,.026,.027]]
const sections=new Map()
function sleeveOrLeg(profile,color){
 const leg=profile===thigh||profile===calf
 const upper=profile===sleeve||profile===longSleeve
 const elbow=profile===forearm||profile===bicep
 const length=leg?.43:.31
 if(!sections.has(profile))sections.set(profile,new Map())
 const variants=sections.get(profile)
 if(!variants.has(color)){
  // Cache the knitted folds and their displaced normals in joint space.
  // Recalculate only the local coordinate frame during the animation.
  const mesh=geometry(14000,true),n=upper?14:11
  const rings=profile.map(([t,r,q,off=0])=>ring(n).map(([a,b],k)=>{
   const angle=2*PI*(k+.5)/n
   const tension=leg?(profile===thigh?ease(t,.375,.88):1-.83*sin(PI*ease(t,0,.955))):upper?ease(t,.1,.71):1
   const fold=sin(32*t+2.8*a-2.1*b)+.42*sin(56*t+1.54*a+2*b)
   const gate=ease(t,.004,.14)*(1-ease(t,.871,.982))
   const ripple=elbow?0:gate*(tension*fold*.0037+.0019*sin(4*angle+8*t))
   const drop=elbow||profile===welt?0:.011*gate*tension*cos(8*t-1.8*b-1.9*a)
   const shade=elbow?1-.122*(1-ease(t,.69,.83))*Number(profile===bicep):
    (1+gate*(.064*fold*tension+.022*sin(5*angle+5*t)))*(.9+.1*ease(t,-.053,.12))
   return {p:[a*(r+ripple)+off,b*(q+ripple),(t+drop)*length],shade}
  }))
  for(let j=0;j<rings.length;j++)for(let k=0;k<n;k++){
   const p=rings[j][k]
   const dx=sub(rings[j][(k+1)%n].p,rings[j][(k+n-1)%n].p)
   const dy=sub(rings[min(j+1,rings.length-1)][k].p,rings[max(0,j-1)][k].p)
   p.normal=unit(cross(dx,dy))
  }
  for(let j=1;j<rings.length;j++)for(let k=0;k<n;k++){
   const next=(k+1)%n
   const a=rings[j-1][k],b=rings[j-1][next],c=rings[j][next],d=rings[j][k]
   mesh.quad(a.p,b.p,c.p,d.p,color,a.normal,b.normal,c.normal,d.normal)
   const v=mesh.data()
   let base=v.length-54
   for(const point of [a,b,c,a,c,d]){
    for(let j=base+6;j<base+9;j++)v[j]*=point.shade
    base+=9
   }
  }
  if(leg){
   for(const k of [2,8]){
    const line=rings.map(row=>{
     const {p,normal}=row[k],v=add(p,mul(normal,.001))
     const d=mul(unit(sub(row[k+1].p,row[k-1].p)),.0015)
     return [sub(v,d),add(v,d),normal]
    })
    const thread=color===trouser[1]?0x78634f:color===trouser[0]?0x293a4e:0x151f32
    for(let j=1;j<line.length;j++){
     const a=line[j-1],b=line[j]
     mesh.quad(a[0],a[1],b[1],b[0],thread,a[2],a[2],b[2],b[2])
    }
   }
  }
  variants.set(color,{data:mesh.data().slice(),inv:1/length})
 }
 return variants.get(color)
}
function avatar(g,m,first=false){
 const {loc,theta:a,police:cop,pace=0,moving=0,kneel=0,t,lean=0,step=0,rest:r}=m
 const index=cop?4+'ABCD'.indexOf(m.id):m.id
 const role=cop?2:m.id>=2?3:m.id,hood=shirt[role],pants=trouser[role],skinTone=complexion[index]
 const [build,hipHeight,height]=bodyTypes[index],wide=(build+1)/2,short=cop||role===1
 const {ball,stick}=g,side=[cos(a),sin(a),0],back=[-sin(a),cos(a),0]
 const p=(x,y,z)=>add(loc,add(add(mul(side,x),mul(back,y)),[0,0,z]))
 const bob=r.rise+.031*moving*cos(t*16)-kneel*.48
 const waist=hipHeight+bob
 const pelvis=p(r.sway,r.depth,waist)
 const twist=a+r.turn-.145*pace
 const lateral=[cos(twist),sin(twist),0],rear=[-sin(twist),cos(twist),0]
 const spine=add(mul(up,height+r.chest*1.7),add(mul(lateral,-r.sway*.48),mul(rear,-lean-.53*r.chest)))
 const torso=(x,y,z)=>add(pelvis,add(mul(lateral,x*build),add(mul(rear,y*wide),mul(spine,z))))
 // Tapered sections along the solved bone, including creases and cuffs.
 function section(start,end,profile,color){
  const axis=sub(end,start),x=unit(cross(axis,Math.abs(dot(unit(axis),lateral))>.88?rear:lateral))
  const cached=sleeveOrLeg(profile,color)
  const width=first?.9:wide
  g.place(cached.data,start,mul(x,width),mul(unit(cross(axis,x)),width),mul(axis,cached.inv))
 }
 if(!first){
  for(const s of [-1,1]){
   const foot=p(s*(.125*build+.011+m.moving*.039),s*(.084+.303*pace)+(s>0?.365:0)*kneel,.099+max(0,s*cos(t*8))*.218*moving)
   const hip=add(pelvis,mul(side,.082*build*s))
   const knee=hinge(hip,foot,add(mul(back,-1),mul(side,.19*s)),.436*hipHeight/.92,.425*hipHeight/.92)
   section(hip,knee,thigh,pants)
   ball(knee,[.068*wide,.073*wide,.07],pants,a,10)
   section(knee,foot,calf,pants)
   g.append(boots(role),foot,a+s*.084)
  }
  g.place(coat(role),pelvis,mul(lateral,build),mul(rear,wide),spine)
  g.shape(torso(0,0,.497),[lateral,rear,spine],[[0,.082,.076],[.028,.071,.067,-.007],[.052,.059,.06,-.015],[.084,.054,.059,-.019],[.106,.053,.062,-.021],[.144,.064,.071,-.022]],cop?skinTone:index===1?0x945e48:0x996a57,24)
  const talk=cop?m.m.action==='talk':m.action==='talk'
  const emotion=m.shout>.32?2:m.refuse>.4?1:0
  const mouth=emotion===2?1+Math.round(2*Math.abs(sin(t*12))):talk&&!r.blink?Math.round(1.45*r.lift):0
  const turn=a+r.glance+.34*r.turn,nod=r.nod+lean*.23
  const x=[cos(turn),sin(turn),0],y=[-x[1],x[0],0]
  const head=torso(0,-.044,.706)
  const headY=add(mul(y,cos(nod)),mul(up,sin(nod)))
  const headZ=add(mul(y,-sin(nod)),mul(up,cos(nod)))
  const headX=mul(x,wide*.946)
  g.place(bust(index),head,headX,headY,headZ)
  g.place(expressionMesh(index,emotion,mouth,r.blink),head,headX,headY,headZ)
 }
 for(const s of [-1,1]){
  const shoulder=torso(.177*s,-.007,.443-r.sway*.15*s+.021*m.spread)
  const dst=m.gesture(s)
  const raw=cop?lerp([s*.248,-.091,.866],dst,step):dst
  const still=m.inspect||m.reach||0
  const wander=r.hand*(1-.94*still)
  if(first){
   // Keep both gloves on the peripheral thirds and below the sightline.
   raw[0]+=s*.072*m.spread
   raw[1]-=.054*m.spread
   raw[2]-=.067*m.spread
  }
  const wrist=torso(raw[0]+s*wander*.64,raw[1]-r.chest-.037*lean,raw[2]-.92+r.chest+.455*kneel+s*wander)
  const elbow=hinge(shoulder,wrist,add(mul(lateral,s*.32),add(mul(rear,.58),mul(up,-.89))),.307*height,.279*height)
  const cuff=lerp(shoulder,elbow,.74)
  if(!first){
   section(shoulder,elbow,short?sleeve:longSleeve,hood)
   if(cop){
    const patch=add(lerp(shoulder,cuff,.46),mul(lateral,.069*s))
    ball(patch,[.013,.045,.047],brass,twist,6)
    ball(add(patch,mul(lateral,.005*s)),[.013,.036,.037],ink,twist,6)
    section(shoulder,elbow,stripe,trim[role])
   }else if(short){
    section(shoulder,elbow,rolled,0xce8a65)
    section(shoulder,elbow,stripe,trim[role])
   }
  }
  if(short)section(shoulder,elbow,bicep,skinTone)
  const elbowWidth=(short?.047:.057)*wide
  ball(elbow,[elbowWidth,elbowWidth,elbowWidth],short?skinTone:hood,a,10)
  section(elbow,wrist,short?forearm:fleece,short?skinTone:hood)
  if(!short||cop)section(elbow,wrist,welt,cop?belt:trim[role])
  if(role===1&&s===1)stick(lerp(elbow,wrist,.81),lerp(elbow,wrist,.91),.043,0x4a3228,.042,8)
  const raised=m.spread>.44
  const grasp=s===1?m.inspect||0:ease(m.extract||0,0,.38)
  const lift=max(m.spread,grasp)
  const palmAxis=unit(add(add(up,mul(rear,-.33)),mul(lateral,s*.09)))
  const reach=s<0?m.reach||0:0
  const towards=unit(add(add(mul(lateral,.49),mul(rear,-1)),mul(up,.41)))
  const dir=unit(lerp(lerp(unit(sub(wrist,elbow)),palmAxis,lift),towards,reach))
  const palm=add(wrist,mul(dir,.063))
  const hold=(s<0&&m.danger>.32)||m.moving>.3||(s===1&&grasp>.5)
  const relaxed=unit(cross(dir,add(mul(lateral,s),mul(rear,.17))))
  const receive=unit(cross(add(mul(lateral,.69),mul(up,.85)),dir))
  const axis=unit(lerp(lerp(relaxed,unit(cross(dir,rear)),lift),receive,reach))
  const normal=unit(cross(dir,axis))
  if(cop)ball(wrist,[.034,.034,.034],glove,a,7)
  const size=first?.88:1
  g.place(handMesh(role,reach>.5?4:raised?2:hold?1:grasp>.3?3:0,first||!cop),wrist,mul(axis,-s*size),mul(normal,size),mul(dir,size))
  if(s===1&&m.inspect>.06){
   const emergence=ease(m.inspect,.06,.86)
   const position=add(add(palm,mul(lateral,-.046)),mul(rear,-.025))
   g.place(papers(false),position,lateral,rear,mul(up,emergence))
  }
  if(s<0&&m.extract>.015){
   const roll=(1-m.show)*.92
   const axisX=add(mul(lateral,cos(roll)),mul(rear,sin(roll)))
   const axisY=add(mul(lateral,-sin(roll)),mul(rear,cos(roll)))
   const position=add(add(add(palm,mul(axisX,.073)),mul(axisY,-.023)),mul(up,.053*m.extract))
   g.place(papers(true),position,axisX,axisY,mul(up,ease(m.extract,.01,.29)))
  }
  if(s<0&&m.danger>.32){
   const tilt=unit(add(mul(up,.887),mul(back,-.46))),tip=add(palm,mul(tilt,.319))
   stick(add(palm,mul(tilt,-.057)),add(palm,mul(tilt,.098)),.02,ink,.018)
   stick(add(palm,mul(tilt,.083)),tip,.028,0xe3eaf5,.001,5)
  }
 }
}

function camera(view,models,agents,width,height,free,detail=false){
 const isFPS=/^[A-D]$/.test(view),ratio=width/height
 const center=[0,0]
 let pos,aim,focal=1.95,focus=null
 if(isFPS){
  focus=agents['ABCD'.indexOf(view)]
  const f=[sin(focus.theta),-cos(focus.theta),0]
  const m=focus.m, breathe=focus.rest
  const examine=m.inspect||0, present=m.show||0
  pos=add(add(focus.loc,mul(f,.075)),[0,0,(focus.eyeHeight||1.605)+.021*focus.pace+breathe.rise*.64-.028*present])
  const range=hypot(...sub(m.loc,focus.loc))
  const close=detail?ease(examine+.6*present,.05,.96):0
  const eyeLevel=m.eyeHeight||1.60
  const aimHeight=eyeLevel-(.396-.185*close)-.052*examine+.024*present+.046*close*present-.21*m.kneel
  aim=add(m.loc,[.028*breathe.glance,.015*breathe.turn,aimHeight])
  // Frame the face and hands together, leaving room to read a change of posture.
  const field=1.865-.741*close-.115*examine-.156*present+.26*m.danger+.31*m.moving
  focal=min(4.68+close*2.2,(range-.085)*2/field,ratio*(2.08+1.46*close))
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
// Reuse the articulated mesh for every view in the same animation frame.
// Only first-person arms change with the selected camera.
const scenes=new WeakMap()
function advance(sim,now,quiet=false){
 let scene=scenes.get(sim)
 if(!scene){scene={mesh:geometry(2700000,true)};scenes.set(sim,scene)}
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
// A closer field of view follows the inspection itself; it has no extra switch.
function camDetail(sim){
 const p=sim.people[sim.selected??0]
 return !sim.replay&&p&&(p.action==='id'||p.prev?.action==='id')
}
function mount(canvas,overlay,refresh){
 const world=renderContext(canvas,geometry,refresh)
 if(!world)return null
 const ct=overlay.getContext('2d')
 let geo
 let old=null,last=0,gameTime=0,slow=0,scale=1
 return {dispose:world.dispose,draw(state,now,orbit,forced,quiet=false){
  const {sim,view,en,trainee}=state
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(w<2||h<2)return
  // Step down the render resolution only on sustained slow frames.
  // Timing and world-space camera calculations remain common to both views.
  const delta=now-last
  if(!forced&&last&&delta>85&&delta<1100)slow++
  else if(delta<80)slow=max(0,slow-1)
  if(slow>=10&&scale>.66){scale*=.81;slow=0}
  const d=min(1.85,max(1.2,window.devicePixelRatio||1),sqrt(945000/(w*h)))*scale,width=Math.round(w*d),height=Math.round(h*d)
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
  const cam=camera(view,models,agents,w,h,orbit,trainee&&!!camDetail(sim))
  if(cam.focus&&!geo)geo=geometry(2700000,true)
  world.render(cam,perspective(scene,cam.focus,geo),sim,gameTime,quiet,[...models,...agents])
  ct.setTransform(d,0,0,d,0,0);ct.clearRect(0,0,w,h)
  decorate(ct,cam,models,agents,sim,w,h,quiet&&!sim.duration?0:gameTime,en,trainee)
  return !!fps
 }}
}

export {mount,subjects,officersAt,camera,decorate,cadence,advance}

