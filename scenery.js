// Decorative geometry has a private random stream so saved resource IDs stay stable.
import {node,ball,box,cyl,stick,bake,ground,coast,trail,PI,sin,cos} from './island.js?v=120'
const oak=0xa65b32,cream=0xffefc6,iron=0x304354,teal=0x098887
export function garden(scene){
 let seed=42708
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const decor=node(scene),patch=(x,z)=>node(decor,x,ground(x,z),z)
 function bush(x,z,size){
  const g=patch(x,z);g.scale.setScalar(size)
  for(let i=0;i<5;i++){
   const a=i*2.4,r=i?.39:0
   ball(g,[0x57b541,0x218349,0x2a9c51,0x459e34,0x247458][i],cos(a)*r,i?.19:.4,sin(a)*r,.47,i?.32:.44,.43)
  }
  for(let i=0;i<11;i++){
   const a=i*2.4
   ball(g,i%3?0xff5945:0xffae22,cos(a)*.56,.43+rnd()*.16,sin(a)*.56,.076)
  }
 }
 for(const [x,z] of [[-2.7,.1],[2.5,-1.6],[1.84,5.48],[-2.2,6.35],[-4.5,-5.7],[5.75,-6.8],[8,2],[13,3],[15,8.15],[55,6.6],[61,6.9],[69,5.9],[7,50]])bush(x,z,.72+rnd()*.41)
 for(let i=0;i<3800;i++){
  const x=rnd()*105-23,z=rnd()*95-26,c=coast(x,z),l=trail(x,z)
  if(c<.32||Math.abs(x-16)<8&&Math.abs(z-14)<5)continue
  if(c>4&&l>1.85){
   if(i%29===0)bush(x,z,.5+rnd()*.65)
   if(i%47===0){
    const g=patch(x,z)
    cyl(g,oak,0,.18,0,.2,.3,.49,8)
    cyl(g,0xffcb81,0,.43,0,.17,.17,.021,8)
    cyl(g,0xb67546,0,.445,0,.08,.08,.017,8)
    stick(g,oak,[.18,.06,.22],[.84,.086,-.27],.065,.024,5)
   }
  }else if(c<1.6&&i%3===0){
   const g=patch(x,z)
   g.rotation.y=rnd()*6.28
   if(i%2){
    for(let j=0;j<5;j++)stick(g,0xff6541,[0,.06,0],[.22*cos(j*1.257),.03,.22*sin(j*1.257)],.085,.019,5)
    ball(g,0xffad39,0,.104,0,.05)
   }else{
    for(let j=-2;j<=2;j++)stick(g,j%2?0xffa77e:cream,[0,.04,0],[j*.062,.086,.21-.018*j*j],.021,.052,5)
   }
  }else if(l<1.37&&c>2&&i%2){
   for(let j=0;j<4;j++){
    const u=x+rnd()*.54,v=z+rnd()*.38,r=.04+rnd()*.117
    cyl(decor,[0xe3aa64,0xffecba,0xd59756,0xf6c783][j],u,ground(u,v)+.008,v,r*.87,r,.034,6).scale.z*=.65
   }
  }
 }
 for(const [x,z] of [[-6,2],[-8,-5],[-4,13],[5,-23],[14,-23],[60,19],[70,19],[2,43]]){
  for(let j=0;j<13;j++){
   const g=patch(x+rnd()*1.5,z+rnd()),h=.48+rnd()*.78
   stick(g,0x799827,[0,-.08,0],[.09,h,0],.025,.012,4)
   cyl(g,0x9a5430,.09,h,0,.041,.045,.24,5)
   for(let k of [-1,1])stick(g,0x56a339,[0,0,0],[k*.22,h*.75,.2],.062,.003,4)
  }
 }
 // Faded paint on the wayfinding posts. Fish to the west, bridge to the east.
 for(const [x,z] of [[-1.6,2.98],[20.6,6.62]]){
  const g=patch(x,z)
  cyl(g,oak,0,.83,0,.077,.11,1.76,7)
  for(const d of [-1,1]){
   const b=node(g,0,1.24-d*.21,.13)
   b.rotation.z=d*.06
   const c=d<0?teal:0xde5c29
   box(b,c,0,0,0,1.08,.354,.112)
   box(b,c,d*.54,0,0,.25,.25,.101,PI/4)
   for(let k of [-1,1])box(b,cream,d*.38,k*.055,.068,.181,.045,.026,-d*k*.75)
   if(d<0){
    ball(b,cream,.014,0,.07,.159,.079,.026)
    cyl(b,cream,.201,0,.07,.01,.095,.105,4).rotation.z=PI/2
   }else{
    for(const k of [-1,1])box(b,cream,k*.165,0,.07,.036,.234,.03)
    box(b,cream,0,-.045,.07,.465,.038,.03)
    for(const k of [-1,1])box(b,cream,k*.08,.05,.07,.19,.031,.03,k*.42)
   }
  }
 }
 // Split rails on the outside of the paths.
 for(const [x,z,axis] of [[5.9,-13,1],[1.5,-13,1],[23,7,0],[56,3,0],[66.7,17,1],[1.85,50,1]]){
  let last
  for(let i=0;i<4;i++){
   const X=x+(axis?0:i*1.22),Z=z+(axis?i*1.22:0),y=ground(X,Z)
   box(decor,oak,X,y+.39,Z,.14,1.04,.14)
   box(decor,cream,X,y+.837,Z,.148,.11,.148)
   if(last)for(const h of [.31,.66])stick(decor,0xd78e50,[last.X,last.y+h,last.Z],[X,y+h,Z],.067,.067,5)
   last={X,y,Z}
  }
 }
 const batch=bake(decor);batch.userData.detail=true
 const moving=g=>{const m=bake(g);m.castShadow=false;m.userData.dynamic=true;return g}
 const butterflies=[[-2.85,1.57],[2.1,4.2],[5.8,-7.3],[13,15],[59,6],[65,13],[4,48]].map(([x,z],i)=>{
  const g=node(scene),w=[]
  for(let k of [-1,1]){
   const a=node(g)
   ball(a,iron,.087*k,0,0,.107,.019,.106)
   ball(a,[0xffb521,0x35e8ff,0xff7655][i%3],.09*k,.012,0,.087,.015,.082)
   w.push(moving(a))
  }
  return {x,z,y:ground(x,z)+1.1,g,w}
 })
 const spray=Array.from({length:22},(_,i)=>{
  const g=node(scene)
  ball(g,i<14?0xf9ffff:0x84e8ff,0,0,0,.12,.19,.12)
  return moving(g)
 })
 return (t,p)=>{
  for(let [i,{g,w,x,y,z}] of butterflies.entries()){
   g.visible=!p||Math.hypot(p.x-x,p.z-z)<18
   if(!g.visible)continue
   const a=t*1.3+i
   g.position.set(x+sin(a),y+.25*sin(2.6*a),z+.63*sin(a*2))
   g.rotation.y=a
   w[0].rotation.z=.87*sin(t*16+i);w[1].rotation.z=-w[0].rotation.z
  }
  spray.forEach((g,i)=>{
   const f=(t*1.25+i*.237)%1
   g.visible=!p||p.z<4
   g.position.set(9.2+3.7*(i%9)/9+sin(i*17)*f,.31+4*f*(1-f)*(1.2+.49*sin(i)), -26.6+f*1.83)
   g.scale.setScalar(.3+.59*sin(f*PI))
  })
 }
}

export function fittings(g,home){
 for(const k of [-1,1]){
  const lamp=node(g,1.99*k,2.44,1.86)
  box(lamp,iron,0,.37,-.15,.077,.081,.47)
  cyl(lamp,iron,0,.24,0,.026,.026,.23)
  cyl(lamp,iron,0,.13,0,.064,.209,.151,6)
  cyl(lamp,0xffcc48,0,-.079,0,.147,.122,.29,6)
  cyl(lamp,iron,0,-.25,0,.159,.127,.067,6)
  for(const j of [-1,1])box(lamp,iron,.116*j,-.08,.06,.021,.3,.023)
  stick(g,oak,[k*1.95,2.4,1.64],[k*1.28,3.01,1.64],.084,.084,5)
  for(let i=0;i<4;i++)box(g,cream,k*(.43+.4*i),3.765-i*.211,1.597,.076,.31,.078,k*.46)
  if(home){
   const b=node(g,k*1.26,1.31,1.791)
   box(b,oak,0,0,0,1.14,.28,.35)
   box(b,0xf4a648,0,.105,0,1.2,.068,.405)
   for(let j=-2;j<=2;j++){
    ball(b,0x369448,j*.214,.2,.017,.155,.133,.16)
    ball(b,j%2?0xff5038:0xffc42b,j*.214,.3,.13,.099)
   }
   for(let j of [-1,1])box(g,teal,k*1.26+.529*j,1.989,1.699,.097,1.22,.13)
   box(g,cream,1.26*k,2.566,1.737,1.19,.093,.23)
   const side=node(g,2.07*k,1.91,0);side.rotation.y=k*PI/2
   box(side,oak,0,0,0,1.45,1.24,.088)
   box(side,0x65c1ce,0,0,.075,1.28,1.07,.098)
   for(let j=0;j<2;j++)box(side,cream,0,0,.14,j?.065:1.39,j?1.13:.068,.07)
  }
 }
 const dial=node(g,0,3.37,1.68);dial.rotation.x=PI/2
 for(let j=0;j<3;j++)cyl(dial,[oak,cream,teal][j],0,j*.052,0,.394-j*.072,.394-j*.072,.084,10)
 for(let j=0;j<2;j++)box(dial,cream,0,.169,0,j?.064:.53,.054,j?.53:.064)
 if(home){
  for(let i=-2;i<=2;i++)box(g,i%2?0x108984:0x219c95,i*.168,1.642,1.725,.158,1.926,.03)
  for(let y of [.89,2.39])box(g,0x075662,0,y,1.759,.84,.082,.043)
  box(g,cream,0,2.74,1.729,1.38,.11,.24)
 }
 const b=node(g,-1.81,.617,1.71)
 cyl(b,oak,0,.33,0,.296,.29,.68,10)
 for(let y of [.09,.52])cyl(b,iron,0,y,0,.314,.314,.069,10)
 cyl(b,0xe3a15e,0,.675,0,.267,.267,.03,10)
 const crate=node(g,1.81,.97,1.67)
 box(crate,0xbb7437,0,0,0,.688,.68,.68)
 for(const j of [-1,1]){
  box(crate,0xf5b462,j*.31,0,.353,.067,.68,.059)
  box(crate,0xe9a456,0,j*.31,.355,.68,.07,.05)
 }
 box(crate,0xf5b462,0,0,.36,.076,.79,.05,.78)
}
