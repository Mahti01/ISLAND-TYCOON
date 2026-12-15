import * as T from './lib/three.js'
import {box,ball,cyl,stick,node,bake,ground,eastDeck,sin,cos,PI,TAU,clamp} from './island.js?v=120'
import {built,locations,nibble} from './coast.js?v=120'
const brown=0x8c4522,oak=0xd98b49,dark=0x613121,ivory=0xffedc4,sea=0x008d9c,red=0xf45027,gold=0xffba24,iron=0x42546a

export function coastLots(s){
 return ['hut','forge','shoppe','mine'].filter(k=>built(s,k)).map(k=>{
  const q=locations[k]
  return {...q,hx:1.88,hz:1.48,h:4.7,y:ground(q.x,q.z)}
 })
}
function pennant(g,x,y,z,c){
 cyl(g,brown,x,y+1.4,z,.047,.061,2.8)
 ball(g,gold,x,y+2.86,z,.11)
 box(g,c,x+.48,y+2.43,z,.91,.54,.06,-.075)
 box(g,ivory,x+.46,y+2.43,z,.225,.225,.067,.78)
}
function jetty(g){
 for(let j=0;j<20;j++){
  const z=j*.355
  box(g,j%2?0xd69451:0xc07a3d,0,-.074,z,3,.143,.342)
  if(j%6===1)for(let k of [-1,1]){
   cyl(g,brown,1.42*k,-.73,z,.118,.145,2.49)
   cyl(g,ivory,1.42*k,.32,z,.127,.13,.16)
  }
 }
 pennant(g,1.32,0,.54,sea)
 const p=node(g,1.01,0,2.73)
 cyl(p,oak,0,.395,0,.36,.33,.79)
 for(const h of [.12,.66])cyl(p,iron,0,h,0,.371,.36,.085)
 cyl(p,sea,0,.801,0,.31,.31,.046)
 for(const k of [-1,1])stick(p,brown,[0,.78,0],[.27*k,2.1,-.32],.04,.02)
}
function easternBridge(g,stage){
 const z=4.7
 for(let j=0;j<49;j++){
  if(stage===0&&j>3&&j<45||stage===1&&j>9&&j<39||stage===2&&j>21&&j<27)continue
  const x=37+j*.338
  box(g,j%2?0xba6335:0xec9959,x,eastDeck(x)-.098,z,.327,.19,3.39)
 }
 for(const k of [-1,1]){
  const side=z+k*1.67
  for(let i=0;i<9;i++){
   if(!stage&&i!==0&&i!==8)continue
   const x=37+2*i,y=eastDeck(x),tall=i===1||i===7,h=tall?3.5:1.08
   box(g,tall?red:brown,x,(y+h-2)*.5,side,.225,y+h+2,.232)
   box(g,gold,x,y+h,side,.31,.183,.32)
   if(stage===3&&i){
    for(let offset of [.42,.87])stick(g,ivory,[x-2,eastDeck(x-2)+offset,side],[x,y+offset,side],.047)
   }
  }
  if(stage===3)for(let j=0;j<24;j++){
   const h=i=>eastDeck(39+i*.5)+3.42-2.14*sin(i*PI/24)
   stick(g,brown,[39+j*.5,h(j),side],[39.5+j*.5,h(j+1),side],.064)
   if(j%2===0)stick(g,ivory,[39+j*.5,h(j),side],[39+j*.5,eastDeck(39+j*.5)+.19,side],.027)
  }
 }
 if(stage<3){
  box(g,red,37.46,3.14,z,.14,.41,3.18)
  for(let i=-2;i<=2;i++)box(g,ivory,37.36,3.14,z+i*.62,.039,.41,.237).rotation.x=.4
 }
 pennant(g,37,2.44,6.37,stage===3?sea:gold)
}
function unit(g,k){
 const color={forge:0xb63b28,shoppe:0x9a4396,hut:sea,mine:iron}[k]
 for(let j=0;j<10;j++)box(g,j%2?oak:0xab6233,0,.12,(j-4.5)*.303,3.92,.47,.29)
 for(let side of [-1,1])for(let n of [-1,1])box(g,brown,side*1.59,1.42,n*1.28,.162,2.62,.17)
 for(let i=0;i<10;i++)box(g,i%2?0xd78d43:0xe6a24b,0,.42+i*.224,-1.27,3.18,.21,.156)
 for(let side of [-1,1]){
  const r=node(g,side*.995,2.96,0)
  r.rotation.z=-side*.48
  box(r,color,0,0,0,2.29,.19,3.71)
  for(let i=-3;i<=3;i++)box(r,ivory,0,.107,i*.562,2.29,.061,.05)
  for(let n of [-1,1])box(r,ivory,0,0,n*1.81,2.35,.233,.126)
 }
 box(g,dark,0,3.54,0,.196,.181,3.74)
 if(k==='mine'){
  ball(g,0x53566a,0,.83,-.2,1.54,1.45,.84)
  box(g,0x20273a,0,1.24,.57,1.83,1.93,.11)
  for(let j of [-1,1]){
   box(g,brown,j*.934,1.24,.68,.197,1.98,.253)
   box(g,iron,j*.45,.366,.71,.095,.105,1.78)
  }
  box(g,brown,0,2.14,.68,2.394,.25,.263)
  box(g,iron,0,.794,1.08,1.14,.651,.823)
  for(let i=0;i<7;i++)ball(g,i%2?0xff9a53:0xc96121,.4*sin(i*2),1.18,.998+.23*cos(i*3),.17)
 }else if(k==='forge'){
  for(let j=0;j<7;j++)box(g,j%2?0x815b51:0x9c7564,-.79,.477+j*.228,0,1.28,.217,1.49)
  box(g,iron,-.79,1.19,.759,.92,.89,.137)
  for(let i=0;i<5;i++)cyl(g,i%2?gold:red,-1.16+i*.18,1.105,.94,.015,.167,.55+.23*cos(i*3),6)
  box(g,iron,-.79,2.79,0,.695,2.33,.79)
  box(g,0x743c26,-.79,4.03,0,.95,.247,.98)
  box(g,iron,.79,.74,1,.81,.808,.57)
  box(g,0x839da2,.79,1.23,1,1.44,.242,.69)
 }else{
  box(g,brown,0,.735,.963,3.24,.88,.782)
  box(g,0xffcb70,0,1.241,.963,3.55,.14,.957)
  for(let j=0;j<5;j++){
   let x=(j-2)*.594
   if(k==='shoppe'){
    cyl(g,iron,x,1.36,1,.221,.24,.14)
    cyl(g,j%2?gold:0xff8325,x,1.639,1,.018,.182,.449,6)
   }else{
    ball(g,j%2?0x7dcadd:0x409db7,x,1.417,1,.173,.131,.368)
    ball(g,iron,x+.067,1.469,1.31,.029)
    cyl(g,sea,x,1.426,.63,.156,.036,.276,5).rotation.x=-PI/2
   }
  }
  for(let i=0;i<9;i++){
   const x=(i-4)*.394,c=i%2?ivory:color
   box(g,c,x,2.39,1.528,.407,.54,.12)
   ball(g,c,x,2.14,1.534,.198,.136,.065)
  }
 }
}
export function buildHarbor(g,s){
 const west=node(g,-6.27,.94,4.15);west.rotation.y=-PI/2
 jetty(west);jetty(node(g,65,.94,18.79))
 easternBridge(g,s.sea.steps.span||0)
 for(let k of ['hut','forge','shoppe','mine']){
  const {x,z}=locations[k],site=node(g,x,ground(x,z),z)
  if(built(s,k))unit(site,k)
  else{
   for(let i of [-1,1])for(let j of [-1,1]){
    cyl(site,brown,i*1.43,.284,j*1.178,.082,.102,.896)
    box(site,gold,i*1.43,.718,j*1.178,.17,.13,.169)
   }
   for(let i of [-1,1]){
    box(site,oak,0,.46,i*1.178,2.88,.085,.094)
    box(site,oak,i*1.43,.46,0,.094,.085,2.36)
   }
   pennant(site,-.48,.06,0,k==='hut'?sea:gold)
  }
 }
 if(built(s,'boat')){
  for(let i of [-1,1])box(west,brown,i*1.13,1.19,1.88,.136,2.49,.136)
  box(west,sea,0,2.45,1.88,2.61,.473,.19)
  box(west,ivory,0,2.487,1.762,1.55,.076,.061)
 }
}
function markDynamic(g){
 const m=bake(g);m.userData.dynamic=true;m.castShadow=false
 return g
}
export function equipment(scene,hero){
 const float=node(scene),ring=node(scene),line=node(scene),ferry=node(scene)
 cyl(float,red,0,.164,0,.061,.081,.34)
 ball(float,ivory,0,.037,0,.168,.13,.168)
 ball(float,red,0,.329,0,.078)
 for(let i=0;i<22;i++){
  const a=i*TAU/22,b=(i+1)*TAU/22
  stick(ring,ivory,[cos(a),0,sin(a)],[cos(b),0,sin(b)],.018)
 }
 cyl(line,ivory,0,0,0,.012,.012,1,5)
 const hull=cyl(ferry,0x96462a,0,.23,0,.937,.586,.608,10)
 hull.scale.z*=2.02
 const rail=cyl(ferry,sea,0,.575,0,.984,.951,.123,10);rail.scale.z*=2
 const deck=cyl(ferry,oak,0,.64,0,.856,.83,.089,10);deck.scale.z*=2.05
 for(const i of [-1,1]){
  box(ferry,ivory,0,.739,i*.95,1.35,.186,.344)
  stick(ferry,brown,[i*.44,.65,-.66],[i*1.34,.27,1.35],.048)
  box(ferry,oak,i*1.316,.239,1.35,.21,.074,.62).rotation.y=i*.4
 }
 cyl(ferry,dark,0,1.99,-.828,.051,.07,2.99)
 for(let j=0;j<14;j++){
  const w=(j+1)*.086
  box(ferry,j<3||j===8?0xff5532:ivory,w*.5,3.27-j*.142,-.82-.21*sin(j*.228),w,.155,.05)
 }
 pennant(ferry,0,.819,-.828,red)
 for(const part of [float,ring,line,ferry]){markDynamic(part);part.visible=false}
 const up=new T.Vector3(0,1,0),tip=new T.Vector3(),v=new T.Vector3()
 function showCast(t,time){
  float.visible=ring.visible=line.visible=!!t
  if(!t)return
  const q=locations[t.place],west=t.place==='shore',d=4.7*clamp(t.elapsed/.39)
  const hit=nibble(t)
  float.position.set(q.x-(west?d:.36),.128+.056*sin(time*6)+(hit?-.154+.14*cos(time*23):0),q.z+(west?.36:d))
  ring.position.copy(float.position);ring.position.y=.097
  ring.scale.setScalar(hit?.88+.39*sin(time*15):.41+.101*sin(time*4))
  hero.tip.getWorldPosition(tip)
  v.subVectors(float.position,tip)
  line.position.copy(tip).addScaledVector(v,.5)
  line.scale.y=v.length();line.quaternion.setFromUnitVectors(up,v.normalize())
 }
 function sail(s,time,trip){
  ferry.visible=built(s,'boat')
  if(!ferry.visible)return
  const west=trip?trip.west:s.x<45
  const distance=trip?trip.distance:0
  ferry.position.set(west?-10.54-distance:67.65,.042*sin(time*2.35),west?1.52:23.28+distance)
  ferry.rotation.set(.022*sin(time*2.8),(west?PI*.5:PI)+(trip?.arriving?PI:0),.058*cos(time*2))
 }
 return {showCast,sail,ferry}
}
