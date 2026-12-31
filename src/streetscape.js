import {sedan} from './vehicles.js'

// All lengths are metres. A fixed seed keeps foliage and window lights identical
// for the two cameras, and when replaying the exercise with a different sky.
const {sin,cos,PI}=Math
const sides=[-1,1]
const skyGlass=0x384e5c, windowLight=0xffcc83, lamp=0xffefbf, red=0xff5735, green=0x59ffd4
const iron=0x303b42, zinc=0x929a99, concrete=0xb6afa8
const leaf=[0x284537,0x365338,0x4a6037,0x597243,0x678348,0x829456]
const random=seed=>{const f=sin(seed*719.641+37)*19237.12;return f-Math.floor(f)}
function floor(g,x,y,w,h,z,c){
 g.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],c,[0,0,1])
}
function disc(g,x,y,z,r,c,ratio=1,n=16){
 const point=i=>[x+r*cos(2*PI*i/n),y+r*ratio*sin(2*PI*i/n),z]
 for(let j=0;j<n;j+=2)g.quad([x,y,z],point(j),point(j+1),point(j+2),c,[0,0,1])
}
function trunk(g,x,y,seed){
 // Raised edging, a tree well, two bends in the trunk and several uneven
 // secondary branches. Clusters of overlapping leaf planes break the silhouette.
 const {box,stick,quad}=g
 const bark=0x5a483a
 const scale=.84+.18*random(seed),top=3.02+random(seed+4)*.61
 box([x,y,.139],[.93,1.06,.044],0x817a6e)
 floor(g,x,y,.85,.96,.166,0x50493f)
 const lean=cos(seed*17)*.09
 stick([x,y,.16],[x+lean,y-.02,1.25],.15*scale,bark,.104*scale,7)
 stick([x+lean,y-.02,1.24],[x,y+.06,top+.39],.108*scale,bark,.036,6)
 for(let k=0;k<9;k++){
  const ang=seed+2.4*k,dx=cos(ang),dy=sin(ang)
  const radius=k>6?.32:.72*scale
  const bx=x+radius*dx,by=y+radius*dy,bz=top+.12*k+sin(k*.74)*.28
  const mid=[x+.36*dx,y+.36*dy,bz-.76]
  if(k<7){
   stick([x+lean*.58,y,1.45+.11*k],mid,.056,bark,.036,5)
   stick(mid,[bx,by,bz],.037,bark,.014,4)
  }
  const count=Math.abs(y)<10?92:47
  for(let j=0;j<count;j++){
   const seed2=seed+k*113+j*3.1
   const a=j*2.4+seed,r=.65*scale*Math.sqrt(random(seed2))
   const u=bx+r*cos(a),v=by+r*sin(a)
   const h=(random(seed2+1)-.5)*1.35*(1-r*.83)
   const w=.14+.175*random(seed2+3),d=w*(.416+.287*random(seed2+5))
   const ox=w*cos(a+.4),oy=w*sin(a+.4),z=bz+h
   const dz=w*(random(seed2+2)-.37)
   const col=leaf[Math.max(0,Math.min(5,Math.floor(1+.26*k+2.8*h+random(seed2+4)*2.1)))]
   quad([u-ox,v-oy,z-dz],[u-d*sin(a),v+d*cos(a),z+.09],[u+ox,v+oy,z+dz],[u+d*sin(a),v-d*cos(a),z-.13],col,[.5*cos(a),.5*sin(a),.6+h])
  }
 }
}
function planter(g,x,y,h){
 disc(g,x,y,.126,.29,0x70695e)
 g.stick([x,y,.13],[x,y,.44],.156,0x986553,.222,8)
 g.stick([x,y,.41],[x,y,.474],.24,0xb78069,.245,8)
 disc(g,x,y,.48,.208,0x514942)
 for(let j=0;j<29;j++){
  const a=j*2.4,r=.12+random(j)*.25,dx=r*cos(a),dy=r*sin(a)
  const z=.48+h*(1-.72*r)*(.42+.64*random(j+3))
  g.quad([x,y,.47],[x+dx*.58-dy*.31,y+dy*.58+dx*.31,z],[x+dx,y+dy,z-.14],[x+dx*.48+dy*.31,y+dy*.48-dx*.31,z-.05],leaf[j%6],[dx,dy,.34])
 }
}
function scooter(g,x,y,a,paint,helmet){
 const {box,quad,ball,stick}=g
 const c=cos(a),s=sin(a),rubber=0x21242a
 const pt=(u,v,z)=>[x+c*u-s*v,y+s*u+c*v,z+.126]
 const block=(u,v,z,w,d,h,col)=>box(pt(u,v,z),[w,d,h],col,a)
 // Two-wheeler wheelbase, fenders and sculpted fairings under the seat.
 disc(g,x,y,.1265,.38,0x756f65,2.32)
 for(const k of sides){
  const hub=k*.56
  stick(pt(-.073,hub,.235),pt(.073,hub,.235),.236,rubber,.236,14)
  stick(pt(-.077,hub,.235),pt(.077,hub,.235),.163,zinc,.163,12)
  stick(pt(-.08,hub,.235),pt(.08,hub,.235),.12,iron,.12,10)
  stick(pt(-.089,hub,.235),pt(.089,hub,.235),.049,zinc,.049,7)
  stick(pt(.097*k,.565,.245),pt(.097*k,.346,.875),.027,zinc,.042,6)
 }
 const body=(levels,mat)=>{
  let prev
  for(const [z,middle,width,depth] of levels){
   const row=[]
   for(let i=0;i<12;i++){
    const b=i*PI/6
    row.push(pt(width*cos(b),middle+depth*sin(b),z))
   }
   if(prev)for(let i=0;i<12;i++){
    const j=(i+1)%12
    quad(prev[i],prev[j],row[j],row[i],mat)
   }
   prev=row
  }
 }
 block(0,.076,.206,.386,.64,.086,rubber)
 body([[.22,-.215,.133,.234],[.4,-.342,.209,.367],[.563,-.384,.224,.453],[.67,-.398,.182,.384]],paint)
 body([[.65,-.383,.199,.407],[.71,-.37,.214,.39],[.762,-.382,.165,.316],[.776,-.36,.001,.001]],rubber)
 body([[.216,.298,.164,.084],[.564,.484,.221,.129],[.764,.392,.228,.141],[.852,.354,.133,.086],[.863,.354,.001,.001]],paint)
 ball(pt(0,.577,.494),[.118,.239,.063],paint,a,7)
 block(0,-.753,.474,.24,.023,.119,0xe2ded1)
 block(0,-.826,.582,.277,.035,.068,0xa63426)
 stick(pt(.176,-.122,.22),pt(.222,-.757,.31),.062,iron,.074,7)
 stick(pt(-.356,.327,.896),pt(.356,.327,.896),.026,rubber,.026,6)
 ball(pt(0,.34,.913),[.195,.136,.109],paint,a,8)
 ball(pt(0,.425,.916),[.144,.062,.078],0xc7d1d0,a,8)
 for(const k of sides){
  stick(pt(k*.138,.342,.912),pt(k*.286,.369,1.128),.011,iron,.01,5)
  ball(pt(k*.288,.369,1.128),[.085,.022,.047],rubber,a,6)
  block(k*.16,.554,.73,.052,.034,.065,0xd2923f)
 }
 if(helmet){
  ball(pt(0,-.523,.884),[.142,.17,.144],0xe2dfce,a,9)
  ball(pt(0,-.407,.877),[.142,.08,.089],skyGlass,a,8)
 }
}
function lightPost(g,s,y){
 const {stick,box}=g,x=s*3.68
 stick([x,y,.122],[x,y,.53],.126,iron,.09,7)
 stick([x,y,.42],[x,y,4.18],.075,0x545f63,.044,7)
 stick([x,y,4.16],[s*3.42,y,4.62],.046,0x545f63,.043,6)
 stick([s*3.42,y,4.62],[s*2.55,y,4.82],.044,0x545f63,.035,6)
 box([s*2.55,y,4.79],[.68,.232,.115],iron)
 box([s*2.55,y,4.722],[.626,.19,.05],lamp)
 for(let i=0;i<3;i++)stick([x,y,.51+i*.16],[x,y,.58+i*.16],.081,0xc8974a,.08,7)
}
function junction(g){
 const {box,stick}=g
 const y=16.65
 for(const s of sides){
  const x=s*3.78
  stick([x,y,.12],[x,y,5.6],.087,0x506068,.065,7)
  stick([x,y,5.48],[s*.68,y,5.48],.063,0x506068,.061,6)
  stick([x,y,5.13],[s*2.03,y,5.48],.038,zinc,.034,5)
  box([s*1.08,y,5.391],[.135,.086,.204],iron)
  box([s*1.08,y,5.096],[1.33,.233,.47],0x21272c)
  for(let i=-1;i<=1;i++){
   const u=s*1.08+i*.397
   stick([u,y-.12,5.1],[u,y-.154,5.1],.168,i===-1?red:0x343638,.166,10)
   box([u,y-.206,5.279],[.366,.206,.043],iron)
  }
  box([x,y,2.46],[.31,.248,.572],0x262c2a)
  box([x,y-.135,2.573],[.115,.043,.18],green)
 }
 box([2.841,y-.025,4.043],[1.849,.113,.53],0x296853)
 g.sign?.([1.941,y-.093,3.81],[1.8,0,0],[0,0,.466],'松林路',0x246658,0xf4efdf)
 // Utility lines sag slightly across the junction.
 for(let i=0;i<3;i++)for(let j=-5;j<5;j++){
  const p=k=>[k*1.24,y+.91+i*.29,6.27+i*.09+.034*k*k]
  g.stick(p(j),p(j+1),.012,iron,.012,4)
 }
}

// These names are fictional. An arcade under the upper storeys leaves the
// ground floor open, so the trainee sees genuinely recessed shop fronts.
const city=[
 ['沐光藥局',0x176453,0xf7f1dc],['日和超商',0x13545e,0xfff0cb],
 ['東興車業',0x293c52,0xffe7bc],['永安診所',0x32798a,0xf5eedf],
 ['新禾書局',0x9e4535,0xf4e4bf],['晨風洗衣',0x41625f,0xf4edd1],
 ['清川茶行',0x284935,0xf1cf86],['金和五金',0xae543b,0xffdf94]
]
const market=[
 ['明月麵館',0x923629,0xffefd2],['老街豆花',0xf4cf8c,0x663721],
 ['拾穗烘焙',0xba602d,0xffefd6],['山丘咖啡',0x28493e,0xf9dec0],
 ['山水茶坊',0x376357,0xfff1ce],['日光花店',0x425561,0xffe6ba],
 ['禾豐米行',0x985b3e,0xf1eaad],['福來飯店',0x974033,0xfaf0cc]
]
function shophouse(g,s,j,isMarket){
 const {quad,box}=g,y=j*6
 const i=(j+7+(s>0?3:0))%8,near=j>=-1&&j<=2
 const [name,trim,fg]=(isMarket?market:city)[i]
 const plaster=[0xceb599,0xc6b9a7,0xae9b8c,0xb5b8b3,0xd2cbc0,0xbd9e86,0x98877a,0xa9a097][i]
 const stories=isMarket?2+i%2:2+(i*7%4)
 const height=stories*2.95
 const wall=(x,u,z,w,h,col)=>{
  const p=(a,b)=>[s*x,y+u+a*w*.5,z+b*h*.5]
  quad(p(-1,-1),p(1,-1),p(1,1),p(-1,1),col,[-s,0,0])
 }
 const build=(x,u,z,d,w,h,col)=>box([s*x,y+u,z],[d,w,h],col)
 build(8.52,0,1.68,4.24,5.99,3.36,0x766e61)
 build(7.84,0,3.32+height*.5,5.82,5.98,height,plaster)
 build(7.804,0,3.4+height,6,6.012,.185,0x807c75)
 build(5.567,0,3.07,1.87,5.99,.55,0x8a7e6d)
 build(4.979,-2.77,1.48,.434,.42,2.72,plaster)
 build(4.98,-2.77,.35,.463,.451,.447,0x776f64)
 floor(g,s*5.52,y,1.84,5.99,.125,0x847a6e)
 build(6.192,0,.194,.52,5.56,.15,0x948474)
 build(4.798,0,2.757,.254,4.61,.048,lamp)
 // Lit window bays, posters, product shelving and an occasional shutter.
 wall(6.38,0,1.49,5.48,2.53,0x202d30)
 const closed=i===2||!isMarket&&i===5
 if(closed){
  wall(6.354,0,1.46,5.16,2.23,0x6c7777)
  for(let n=0;n<19;n++)wall(6.344,0,.45+n*.112,5.14,.021,0x4e5857)
  wall(6.334,0,.375,5.24,.065,iron)
 }else for(let k=-2;k<=2;k++){
  const u=k*1.039
  wall(6.347,u,1.483,.996,2.26,k===0||k===-1?skyGlass:0x614e3f)
  wall(6.332,u,2.264,.968,.564,windowLight)
  wall(6.319,u,2.366,.803,.034,lamp)
  wall(6.315,u,1.969,.99,.049,iron)
  wall(6.292,u,1.097,.993,.075,trim)
  wall(6.291,u,.964,.993,.051,fg)
  if(k===0||k===-1){
   build(6.269,u+(k===0?-.378:.378),1.22,.082,.039,.463,zinc)
   wall(6.28,u,1.608,.316,.203,0xe6d8be)
   continue
  }
  if(near){
   for(let n=0;n<=3;n++){
    const z=.55+n*.378
    wall(6.316,u,z,.983,.043,iron)
    for(let b=0;b<5;b++){
     const h=.096+.132*random(b*3+n+k)
     wall(6.31,u+(b-2)*.184,z+h/2+.035,.134,h,[0xd9b675,0xd8ceb2,0x8a4930,0x8b8966,0xa46a3d][(b*3+n*2+3+k)%5])
    }
   }
   if(k===1){
    wall(6.28,u,1.575,.62,.694,0xf0ddbe)
    wall(6.275,u,1.784,.609,.254,trim)
    wall(6.272,u,1.497,.361,.057,0x9f6a4a)
    wall(6.268,u,1.361,.467,.032,0xb99363)
   }
  }
 }
 // Cover the fascia with a horizontal shop sign. The small perpendicular
 // blades are also readable when approaching in the direction of travel.
 wall(4.607,0,3.082,5.919,.537,trim)
 wall(4.597,0,2.856,5.917,.045,lamp)
 wall(4.594,0,3.299,5.918,.039,i===1?0xf98048:fg)
 g.sign?.([s*4.59,y+s*1.177,2.889],[0,-s*2.354,0],[0,0,.381],name,trim,fg)
 if(j!==-3){
  const u=j<0?-2.35:j===1&&s<0?.978:2.27
  const z=isMarket?2.065:2.106
  const w=.63,h=1.645
  build(4.062,u,z+h*.5,.678,.167,h+.06,iron)
  for(const dir of sides){
   g.sign?.([s*4.062+dir*w*.5,y+u+dir*.092,z],[-dir*w,0,0],[0,0,h],name,trim,fg)
  }
  for(const dz of [.685,1.59])build(4.646,u,z+dz,.601,.066,.065,iron)
  if(i===0&&!isMarket){
   // Luminous pharmacy cross on a bracket above the entrance.
   build(5.59,-1.238,2.562,1.23,.079,.044,iron)
   build(5.044,-1.238,2.49,.032,.471,.156,green)
   build(5.044,-1.238,2.49,.036,.155,.478,green)
  }
 }
 if(isMarket){
  // Alternating canvas panels and paper lanterns are confined to the arcade.
  for(let k=-5;k<=5;k++){
   const a=y+k*.48,b=a+.466,col=i%2&&k%2?0xebd6ac:trim
   quad([s*4.64,a,2.79],[s*4.64,b,2.79],[s*3.862,b,2.421],[s*3.862,a,2.421],col,[-s*.46,0,.88])
   wall(3.862,a-y+.233,2.347,.466,.148,col)
  }
  if(near)for(let n=-1;n<2;n++){
   build(4.174,n*1.326,2.263,.025,.025,.482,iron)
   g.ball([s*4.174,y+n*1.326,2.03],[.156,.156,.211],i%2?windowLight:red,0,8)
   build(4.174,n*1.326,1.831,.135,.135,.05,iron)
  }
 }
 for(let n=0;n<stories;n++){
  const h=3.363+2.95*n,balcony=n===0||((n+i)%2===0)
  const windowY=h+1.537
  for(let k=-1;k<=1;k++){
   const u=k*1.762
   const lit=random(i+72*n+14*k)>.617
   wall(4.913,u,windowY,1.485,1.85,iron)
   wall(4.901,u,windowY,1.369,1.734,lit?windowLight:skyGlass)
   wall(4.888,u,windowY+.469,1.366,.049,iron)
   wall(4.881,u+.133,windowY,.048,1.718,iron)
   if(lit&&near){
    wall(4.859,u-.428,windowY-.18,.417,1.283,0xbf946c)
    wall(4.854,u+.571,windowY-.18,.109,1.283,0xcb9a6e)
   }
  }
  if(balcony){
   build(4.592,0,h+.071,.784,5.897,.146,plaster)
   build(4.243,0,h+.497,.115,5.871,.745,plaster)
   build(4.228,0,h+1.029,.081,5.837,.056,iron)
   for(let k=-3;k<=3;k++)wall(4.206,k*.946,h+.937,.047,.165,iron)
   if(near&&n===0){
    for(let b=0;b<7;b++)build(4.49,-2.467+b*.17,h+.877+random(i+b)*.113,.173,.166,.295,leaf[(i+b)%5])
   }
  }else build(4.87,0,h+.521,.227,5.134,.096,plaster)
  if(near&&n===0){
   build(4.628,1.796,h+1.076,.469,.906,.603,0xd7d1c4)
   g.stick([s*4.395,y+1.675,h+1.076],[s*4.367,y+1.675,h+1.076],.227,0x6c706e,.227,11)
   for(let k=-3;k<=3;k++)wall(4.362,1.675,h+1.076+k*.054,.391,.017,0xb6b4ae)
   build(4.786,2.674,h+1.427,.105,.105,2.911,zinc)
  }
 }
}
function skyline(g,s){
 for(let k=-5;k<=5;k++){
  const h=8+((k+7)*11%9)*1.82
  const end=s*(35+sin(k)*3)
  g.box([k*4.5,end,h/2],[4.476,5,h],k%2?0x64717d:0x999d99)
  g.box([k*4.5,end,h+.52],[2.5,3,1.044],0x6f797d)
  for(let z=2.6;z<h-.15;z+=2.62)for(let col=-1;col<=1;col++){
   const u=k*4.5+1.27*col
   const v=end-s*2.532
   g.quad([u-.43,v,z],[u+.43,v,z],[u+.43,v,z+1.32],[u-.43,v,z+1.32],random(s*z+col*7+k*2)>.85?windowLight:skyGlass,[0,-s,0])
  }
 }
}

function streetFurniture(g){
 const {box,stick}=g
 // Electrical cabinet with a cap, louvres, hinges and a caution decal.
 box([-4.083,.837,.21],[.675,1.071,.166],0x797c76)
 box([-4.083,.837,.924],[.583,.988,1.295],0x597464)
 box([-4.083,.837,1.588],[.617,1.042,.059],0x496053)
 for(let k=-1;k<=1;k++)box([-3.788,.837+k*.453,.908],[.014,.015,1.214],0x334b40)
 for(let k=0;k<6;k++)box([-4.083,.338,.499+k*.064],[.367,.025,.024],0x344439)
 box([-4.083,.331,1.248],[.266,.024,.165],0xe8be5d)
 // Red fire hydrant, divided recycling bin, delivery cartons and umbrella stand.
 const x=3.836,y=7.25
 stick([x,y,.123],[x,y,.845],.108,0xb24230,.095,9)
 for(const [z,r] of [[.14,.17],[.382,.122],[.772,.127]])stick([x,y,z],[x,y,z+.047],r,0x9e392c,r,9)
 stick([x,y-.236,.619],[x,y+.236,.619],.073,0xc85341,.073,8)
 g.ball([x,y,.818],[.114,.114,.086],0xb94636,0,9)
 box([5.204,1.455,.576],[.571,.847,.906],0x485a55)
 for(const s of sides)box([5.204,1.455+.207*s,1.032],[.387,.32,.025],0x1b2929)
 for(let k=0;k<3;k++){
  const p=[-5.55,5.82+(k%2)*.44,.323+Math.floor(k/2)*.404]
  box(p,[.45,.423,.4],k===0?0xb48957:0xab8058)
  box(p,[.084,.428,.404],0xceaa77)
 }
 box([5.506,6.81,.363],[.294,.393,.481],0x4b5152)
 for(let k=0;k<3;k++)stick([5.506,6.69+k*.11,.461],[5.506+k*.053,6.639+k*.16,1.045+k*.077],.044,[0x985640,iron,0x415661][k],.023,6)
}
function lane(g,traffic){
 const {box,stick}=g
 const flat=(x,y,w,h,z,col)=>floor(g,x,y,w,h,z,col)
 // Short road strips keep interpolated depth stable for the headset and overhead views.
 for(let i=-9;i<9;i++)for(let j=-33;j<33;j++)flat((i+.5)*.8,(j+.5)*.875,.8,.875,.0001,0x555960)
 for(const s of sides)flat(s*18.6,0,22.8,58,.0001,0x555960)
 // A lower continuous road bed covers tile boundaries on reduced-precision GPUs.
 for(let j=-5;j<=5;j++)flat(0,j*4.1+1.13,8.8,4.102,-.009,0x555960)
 for(const s of sides){
  // Interrupted double centre lines and a flush side street at the crossing.
  for(let y=-21;y<=7;y+=4)flat(s*.081,y,.078,4,.001,0xd5ab51)
  flat(s*.081,22,.078,11,.001,0xd5ab51)
  for(const [y,len] of [[-7,34],[22.36,15.28]]){
   box([s*5.116,y,.057],[3.332,len,.13],concrete)
   flat(s*3.192,y,.082,len,.002,0xe0dfca)
   flat(s*3.351,y,.143,len,.002,0x40474b)
   flat(s*3.427,y,.062,len,.002,0x7a7c75)
  }
  // Facing cross-street curbs turn into the arcade blocks.
  for(const edge of [10,14.72]){
   box([s*14.25,edge,.071],[21.59,.116,.142],0xaf4b3d)
   flat(s*14.25,edge+(edge===10?.212:-.212),21.59,.083,.001,0xe1decc)
  }
  for(let j=-8;j<=11;j++){
   const y=j*2.5+1.25
   if(y>10&&y<15)continue
   box([s*3.493,y,.072],[.111,2.486,.144],y>5||y<-.5?0xb6483b:0xc1b9ac)
   if(j%2===0){
    flat(s*3.349,y,.161,.569,.003,0x20272c)
    for(let n=-4;n<=4;n++)flat(s*3.35,y+n*.065,.154,.023,.005,0x76746c)
   }
  }
 }
 flat(0,9.18,6.34,.226,.002,0xebe6d3)
 for(let i=-4;i<5;i++)flat(i*.741,10.778,.386,2.18,.003,0xe6e6da)
 for(const [x,y] of [[1.773,4.633],[-1.984,-1.625],[2.169,18.357]]){
  disc(g,x,y,.002,.314,0x353941,1,24)
  disc(g,x,y,.003,.277,0x777977,1,24)
  disc(g,x,y,.004,.257,0x4a5054,1,24)
  for(let n=-3;n<=3;n++)flat(x,y+n*.064,Math.sqrt(.05-(n*.064)**2)*2,.012,.005,0x696b66)
 }
 if(traffic){
  flat(0,4.85,2.88,.231,.005,0xf5f0dc)
  for(const side of sides){
   const x=side*1.44
   flat(x,1.1,.072,7.48,.005,0xf2c142)
   // Leave clear room for the hinged roadside door.
   for(const y of [-2.4,side===-1?1.44:3.25]){
    box([x,y,.04],[.28,.28,.08],0x333635)
    stick([x,y,.08],[x,y,.87],.062,0xeb641d,.061)
    for(const z of [.57,.71])stick([x,y,z],[x,y,z+.075],.064,0xfff7df,.064)
   }
  }
 }
 for(const [x,y] of [[-2.673,-2.39],[-2.411,.52],[-2.197,7.68],[2.73,-2.455],[2.482,.092],[2.265,3.494]]){
  disc(g,x,y,.003,.27,0x36383b)
  box([x,y,.026],[.34,.34,.05],0x24292f)
  stick([x,y,.05],[x,y,.576],.147,0xe66a2c,.028,11)
  for(const h of [.208,.361])stick([x,y,h],[x,y,h+.08],.164-.225*h,0xf3ede0,.146-.225*h,11)
 }
}
export function street(g,{vehicles=4,scene=0,lesson,door=0,lamps=false,omitMain=false}={}){
 const isMarket=scene===1
 lane(g,lesson==='traffic')
 for(const s of sides){
  for(const j of [-3,-2,-1,0,1,3,4])shophouse(g,s,j,isMarket)
  for(const k of [-1,0,1])lightPost(g,s,(s>0?1.8:8.3)+13*k)
  skyline(g,s)
 }
 junction(g)
 for(let i=-2;i<=2;i++){
  const x=i*3.52
  g.box([x,27.86,1.835],[3.517,2.4,3.67],0x6d6863)
  g.box([x,26.53,2.921],[3.48,.478,.246],i%2?0x994f39:0x285054)
  g.box([x,26.27,2.809],[3.32,.03,.036],lamp)
  for(let n=-1;n<=1;n++){
   g.box([x+n*1.056,26.622,1.441],[1.01,.082,2.18],n===0?skyGlass:0x594f49)
   g.box([x+n*1.056,26.57,1.96],[1.006,.025,.798],(i+n)%3?windowLight:0x878379)
   g.box([x+n*1.056,26.551,1.449],[1.02,.016,.094],0xbab6a1)
  }
  if(i%2)trunk(g,x,24.58,25+i)
 }
 for(const s of sides){
  g.box([s*1.99,19.5,.194],[.698,2.34,.388],0x8b8781)
  for(let i=0;i<6;i++)g.ball([s*2,18.66+i*.33,.63],[.38,.306,.314],leaf[i],.41*i,6)
 }
 streetFurniture(g)
 for(const [x,y,h] of [[-4.94,-2.11,.77],[4.96,2.52,.68],[-5.144,4.323,.871],[4.898,8.494,1.145],[4.989,-4.877,.619],[-4.871,8.379,.619]])planter(g,x,y,h)
 for(const [x,y] of [[-4.042,-8.6],[4.093,-7.34],[-4.071,17.968],[4.03,19.261]])trunk(g,x,y,x+y)
 if(isMarket){
  for(const s of sides)for(let i=-2;i<=2;i++)planter(g,s*5.44,i*.58-6,.61+random(i)*.85)
  scooter(g,-4.147,6.633,-.13,0x2e5265,true)
 }else{
  planter(g,-4.1,6.135,1.056)
  for(const [x,y] of [[-4.096,-1.123],[4.078,-1.984],[4.1,5.908]])trunk(g,x,y,x+y)
 }
 scooter(g,4.106,3.452,.256,0x9f433b,true)
 scooter(g,-4.138,3.891,2.938,0xabb9bc,false)
 scooter(g,4.131,-4.331,.194,0x32494e,false)
 if(vehicles>=1&&!omitMain)sedan(g,-2.38,4,0xa7b3bc,1,{door,lamps})
 if(vehicles>=2)sedan(g,2.36,7.54,0xdddeda,-1,{patrol:lesson==='traffic'})
 if(vehicles>2){sedan(g,-2.32,-7,0x425268,1);sedan(g,2.31,-7,0xe0dbcd,-1)}
}
