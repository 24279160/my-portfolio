// Baked once into a static buffer. Lanes, sidewalks and cars share the same scale as the cast.
const {sin,cos,PI}=Math
const sides=[-1,1]
function sedan(g,x,y,paint,reverse){
 const {quad,box,stick,ball}=g
 const p=(u,v,w)=>[x+u,y+reverse*v,w]
 const panel=(corners,col,n)=>quad(...corners.map(a=>p(...a)),col,n)
 const trim=(u,v,w,a,b,c,color)=>box(p(u,v,w),[a,b,c],color)
 const glass=0x304254,rubber=0x171b20,silver=0xbdc9cf
 // Vary the width, shoulder height and curvature along the wheelbase.
 const bands=[
  [-2.12,.65,.66],[-2.04,.81,.76],[-1.76,.86,.82],[-1.28,.88,.87],[-1,.88,.89],
  [-.36,.865,.907],[.86,.864,.945],[1.49,.86,.95],[1.93,.842,.914],[2.09,.74,.82]
 ]
 const profile=([v,u,w])=>[[-u*.9,v,.21],[-u,v,.48],[-u,v,w-.11],[-u*.925,v,w-.025],[-u*.7,v,w],[0,v,w+.025],[u*.7,v,w],[u*.925,v,w-.025],[u,v,w-.11],[u,v,.48],[u*.9,v,.21]]
 let prev
 for(const b of bands){
  const row=profile(b)
  if(prev)for(let i=1;i<row.length;i++){
   const t=(i-1)/9*PI
   panel([prev[i-1],prev[i],row[i],row[i-1]],paint,[-cos(t),0,sin(t)])
  }
  prev=row
 }
 for(const [v,u,h] of [bands[0],bands.at(-1)]){
  const row=profile([v,u,h])
  for(let j=0;j<5;j++)panel([row[j],row[j+1],row[9-j],row[10-j]],paint,[0,reverse*Math.sign(v),.1])
  trim(0,v,.302,1.25,.023,.14,rubber)
  trim(0,v,.49,.5,.036,.154,0xf6f3e2)
  trim(0,v+.02*Math.sign(v),.49,.308,.01,.04,0x7d838a)
 }
 trim(0,-2.125,.62,.73,.04,.105,rubber)
 trim(0,-2.15,.62,.08,.009,.045,silver)
 for(const side of sides){
  const s=side
  const glassTop=reverse===1?1.395:1.51
  const roof=[[0,-.33,glassTop+.06],[s*.62,-.33,glassTop],[s*.65,.73,glassTop-.012],[0,.78,glassTop+.036]]
  panel(roof,paint,[s*.09,0,1])
  panel([[0,-1.03,.92],[s*.761,-1,.893],roof[1],roof[0]],glass,[0,-reverse*.58,.8])
  panel([[0,1.54,.97],[s*.75,1.51,.94],roof[2],roof[3]],glass,[0,reverse*.58,.8])
  const rim=[[s*.785,-1.08,.87],[s*.62,-.33,glassTop],[s*.65,.73,glassTop-.012],[s*.787,1.52,.918]]
  panel(rim,glass,[s*.92,-.15,.21])
  for(let j=0;j<4;j++)stick(p(...rim[j]),p(...rim[(j+1)%4]),j===3?.017:.032,j===3?silver:paint,.02,5)
  stick(p(s*.8,.21,.88),p(s*.641,.19,glassTop-.01),.051,rubber,.046,5)
  trim(s*.867,.21,.569,.018,.015,.53,0x4e585e)
  trim(s*.883,.04,.247,.025,1.97,.042,0x262e38)
  ball(p(s*.914,-.797,.958),[.136,.091,.058],paint,0,7)
  trim(s*.914,-.727,.956,.18,.018,.059,0x283340)
  for(const j of sides){
   const v=j*1.338
   trim(s*.872,.5+j*.56,.756,.026,.17,.031,0x697882)
   stick(p(s*.797,v,.347),p(s*.899,v,.347),.353,rubber,.346,14)
   stick(p(s*.9,v,.347),p(s*.916,v,.347),.232,silver,.225,12)
   stick(p(s*.917,v,.347),p(s*.921,v,.347),.193,0x2d353e,.19,12)
   for(let k=0;k<6;k++){
    const a=PI*k/3
    panel([[s*.924,v,.34],[s*.925,v+.187*cos(a),.347+.187*sin(a)],[s*.925,v+.187*cos(a+.24),.347+.187*sin(a+.24)],[s*.924,v,.37]],silver,[s,0,0])
   }
   const front=j<0
   trim(s*.545,j*(front?2.124:2.103),front?.623:.723,.305,.039,.112,front?0xc6d9e0:0xce3633)
   trim(s*.545,j*(front?2.146:2.125),front?.651:.751,.305,.012,.026,front?0xfff0d0:0xff7771)
   trim(s*.55,j*2.101,.336,.16,.068,.023,silver)
  }
 }
}
function tree(g,x,y,seed){
 const {stick,box,ball}=g
 const z=3.58+.38*cos(seed*6.2)
 box([x,y,.129],[1.04,1.16,.03],0x655d53)
 stick([x,y,.12],[x+.08,y,2.34],.15,0x665249,.083,7)
 for(let k=0;k<5;k++){
  const angle=k*2.4+seed,u=cos(angle),v=sin(angle)
  const branch=[x+.64*u,y+.65*v,z-.56+.22*cos(seed+k)]
  stick([x+.068,y,1.6+k*.156],branch,.063,0x5b4a3d,.027,5)
  ball(branch,[.64,.7,.55],k%2?0x395649:0x46583d,angle,5)
  ball([x+.78*u,y+.78*v,branch[2]+.45],[.64,.68,.6],[0x58734b,0x567655,0x576e48,0x72915a,0x49684a][k],angle,6)
 }
 ball([x,y,z+.48],[.89,.96,.74],0x78915d,seed,7)
}
export function street(g,{vehicles=4,scene=0,lesson}={}){
 const {box,stick,quad}=g
 const flat=(x,y,w,h,z,c)=>quad([x-w,y-h,z],[x+w,y-h,z],[x+w,y+h,z],[x-w,y+h,z],c,[0,0,1])
 flat(0,2,17,46,-.003,0x59616c)
 for(let j=-6;j<11;j++)flat(.46,3*j,.041,.65,.001,0xe4c47b)
 for(let i=-4;i<5;i++)flat(i*.74,10,.206,1.42,.003,0xe6e6da)
 for(const s of sides){
  const x=s*4.7
  box([x,1,.057],[2.5,54,.13],0xb6afa8)
  flat(s*3.2,1,.04,26,.002,0xece9db)
  for(let j=-6;j<11;j++){
   const y=j*2.5
   box([s*3.47,y,.095],[.13,2.48,.16],j%4?0xc1b8ae:0xa65a47)
   flat(s*3.35,y,.052,1.245,.003,0x434850)
   if(j%3===0)for(let n=-3;n<=3;n++)flat(s*3.35,y+n*.054,.063,.011,.007,0x272c32)
   flat(x,y-1.23,1.25,.012,.125,0x8f8981)
  }
  for(let j=-3;j<6;j++){
   const y=j*5.5,h=6+((j+4)*7+s)%5*1.4
   const facade=[0xa6a19a,0xb89d88,0x8f8f88,0xe2d6c2][(j+5+s)%4]
   const trim=[0x2b5255,0x943f2d,0x37506a,0x495449][(j+4)%4]
   box([s*8.6,y,h/2],[5.5,5.49,h],facade)
   const wall=(a,b,w,height,col,d=5.835)=>quad([s*d,y+a-w,b-height],[s*d,y+a+w,b-height],[s*d,y+a+w,b+height],[s*d,y+a-w,b+height],col,[-s,0,0])
   wall(0,1.41,2.46,1.28,0x1f3142)
   for(let k=-2;k<=2;k++){
    wall(k*.944,1.35,.443,.987,k%2?0x435762:0x384757,5.82)
    wall(k*.944,1.89,.443,.16,j%2?0x5c757c:0x987e60,5.815)
    wall(k*.944,2.225,.385,.014,0xffedb2,5.809)
    wall(k*.944,1.01,.443,.015,0xa8a49b,5.806)
   }
   box([s*5.33,y,2.79],[1.14,5.34,.24],trim)
   box([s*4.739,y,2.738],[.032,5.24,.038],0xf1ce91)
   box([s*5.7,y,.275],[.3,4.91,.3],0x6b7174)
   if(scene===1){
    // Lightweight shop canopies and hanging signs.
    for(let k=-5;k<=5;k++)box([s*4.97,y+k*.47,2.59],[1.64,.46,.16],k%2?0xf5ebcf:trim)
    box([s*4.28,y,2.06],[.17,1.24,.68],trim)
    box([s*4.18,y,2.06],[.04,.94,.08],0xf5ebcf)
   }
   if(j%2===0){
    box([s*5.36,y+2.3,3.57],[.7,.25,1.47],trim)
    for(let k=0;k<3;k++)box([s*5.36,y+2.16,3.2+k*.34],[.38,.032,.16],0xffefd0)
   }
   for(let z=4.15;z<h;z+=2.57){
    for(let k=-1;k<=1;k++){
     const offset=k*1.58
     wall(offset,z,.64,.81,0x303d48)
     wall(offset,z,.59,.72,(j+k)%4===1?0xffda96:0x536877,5.815)
     wall(offset,z+.21,.58,.024,0x98a0a0,5.8)
     wall(offset-.19,z,.02,.72,0x42535e,5.795)
    }
    box([s*5.705,y,z-.85],[.355,5.23,.112],0xc7c1b7)
   }
  }
  for(let j=-2;j<=3;j++){
   const y=j*6.85+s*1.59
   tree(g,s*4.36,y,j*14+s)
   if(j%2===0){
    stick([s*3.72,y+2,.12],[s*3.72,y+2,4.6],.059,0x3c444d,.032)
    stick([s*3.72,y+2,4.6],[s*2.72,y+2,4.86],.044,0x414851,.04)
    box([s*2.72,y+2,4.83],[.54,.24,.1],0x373d49)
    box([s*2.72,y+2,4.756],[.485,.194,.052],0xffefbf)
   }
  }
  // A staggered skyline keeps the observer's rotating camera inside the scene.
  for(let k=-5;k<=5;k++){
   const h=6+((k+7)*11%9)*1.8
   const end=s*(32+sin(k)*3)
   box([k*4.5,end,h/2],[4.5,4,h],k%2?0x576070:0x939698)
   for(let z=2.6;z<h-.15;z+=2.25)for(let col=-1;col<=1;col++){
    const u=k*4.5+1.27*col
    const v=end-s*2.05
    quad([u-.43,v,z],[u+.43,v,z],[u+.43,v,z+1.15],[u-.43,v,z+1.15],k%2?0x344052:0x505963,[0,-s,0])
   }
  }
 }
 if(vehicles>=1)sedan(g,-2.38,4,0xa7b3bc,1)
 if(vehicles>=2)sedan(g,2.36,7.54,0xdddeda,-1)
 if(vehicles>2){sedan(g,-2.32,-7,0x425268,1);sedan(g,2.31,-7,0xe0dbcd,-1)}
 if(lesson==='traffic'){
  flat(0,4.85,1.44,.12,.005,0xf5f0dc)
  for(const side of sides){
   const x=side*1.44
   flat(x,1.1,.036,3.74,.005,0xf2c142)
   for(const y of [-2.4,3.25]){
    box([x,y,.04],[.28,.28,.08],0x333635)
    stick([x,y,.08],[x,y,.87],.062,0xeb641d,.061)
    for(const z of [.57,.71])stick([x,y,z],[x,y,z+.075],.064,0xfff7df,.064)
   }
  }
 }
 for(let j=-2;j<7;j++)for(const i of sides){
  const x=2.29*i,y=j*2+.32
  if(i<0&&j>0&&j<4||i>0&&j>=2&&j<6)continue
  flat(x-.035,y-.06,.19,.204,.004,0x383d43)
  box([x,y,.026],[.34,.34,.05],0x24292f)
  stick([x,y,.05],[x,y,.53],.149,0xe85c25,.024)
  stick([x,y,.27],[x,y,.367],.094,0xfff5e1,.069)
 }
}
