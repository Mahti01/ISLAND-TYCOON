import {ball,box,cyl,stick,node,ground,sin,cos,PI} from './island.js?v=042'
import {square} from './village.js?v=042'
const wood=0x9b5231,oak=0xd68948,dark=0x603926,cream=0xffefbf,
 blue=0x197695,aqua=0x4bd5d3,red=0xe9432c,gold=0xffba24,green=0x45ae56

export const lots=[
 {x:11,z:12,hx:2.08,hz:1.75,h:4.7,stage:1},
 {x:21,z:12,hx:2.08,hz:1.63,h:3.85,stage:2},
 {x:16,z:12,hx:2.25,hz:1.9,h:6.7,stage:3},
 {x:16,z:14.48,hx:1.16,hz:.33,h:2.56,stage:0},
 {x:10.8,z:18.06,hx:1.04,hz:.45,h:1,worker:0},
 {x:21.65,z:18.33,hx:.9,hz:.56,h:1,worker:1}
]
export const activeLots=s=>lots.filter(o=>o.worker===undefined?s.town.stage>=o.stage:s.town.workers[o.worker])

function roof(g,y,w,z,tint){
 for(let side of [-1,1]){
  const slope=node(g,side*w*.5,y,0)
  slope.rotation.z=-side*.48
  for(let j=0;j<7;j++)box(slope,j%2?tint:tint===red?0xfc6836:0x269ea7,side*(j-3)*w*.16,j*-.009,0,w*.178,.174,z)
  for(const k of [-1,1])box(slope,cream,0,.02,z*.5*k,w*1.18,.215,.159)
 }
 box(g,wood,0,y+.275*w,0,.28,.237,z+.21)
}
function windowFrame(g,x,y){
 box(g,wood,x,y,1.53,.92,.99,.127)
 box(g,0x68d8f6,x,y,1.615,.81,.82,.057)
 box(g,cream,x,y,1.658,.06,.86,.06)
 box(g,cream,x,y,1.659,.86,.058,.06)
 box(g,oak,x,y-.54,1.64,1.01,.22,.33)
 for(let i=0;i<5;i++){
  const u=x+(i-2)*.178
  ball(g,green,u,y-.4,1.7,.136)
  ball(g,i%2?red:gold,u,y-.34,1.8,.079)
 }
}
function house(g,hall){
 const top=hall?3.62:2.49
 box(g,0x887663,0,.22,0,4,.48,3.31)
 box(g,hall?0xffdfa0:0xffc36e,0,top*.5+.2,0,3.74,top-.24,3.01)
 for(let k of [-1,1]){
  for(let j of [-1,1])box(g,wood,k*1.79,top*.5,j*1.46,.21,top,.18)
  windowFrame(g,k*1.16,1.51)
  for(let i=0;i<4;i++)box(g,oak,0,top+i*.221,k*1.42,3.86-i*.79,.23,.157)
 }
 box(g,wood,0,1.14,1.562,1.033,1.92,.17)
 box(g,hall?red:blue,0,1.09,1.67,.82,1.77,.079)
 ball(g,gold,.272,1.17,1.745,.078)
 box(g,oak,0,.166,1.75,1.22,.33,.41)
 roof(g,top+.398,2.1,3.74,hall?red:blue)
 if(hall){
  box(g,wood,0,2.4,1.55,3.79,.16,.185)
  for(let j=-3;j<=3;j++)box(g,blue,j*.46,2.98,1.54,.337,.646,.13)
  box(g,cream,0,4.35,.31,1.33,2.39,1.56)
  roof(g,5.61,.969,1.98,blue)
  for(let [c,r,z] of [[dark,.55,1.11],[gold,.48,1.18],[cream,.414,1.235]])cyl(g,c,0,4.78,z,r,r,.1,18).rotation.x=PI/2
  stick(g,dark,[0,4.78,1.31],[.209,4.973,1.31],.041)
  stick(g,dark,[0,4.78,1.31],[-.256,4.7,1.31],.033)
  ball(g,red,0,4.78,1.345,.06)
  cyl(g,wood,0,6.51,.3,.04,.05,1.5)
  box(g,red,.45,6.9,.31,.89,.49,.06)
  box(g,gold,.477,6.9,.352,.239,.239,.043,.78)
 }else{
  box(g,0xb46034,-1.23,3.16,0,.55,1.49,.62)
  box(g,dark,-1.23,3.92,0,.696,.22,.74)
 }
}
function market(g){
 for(let k of [-1,1])for(let n of [-1,1])box(g,wood,k*1.78,1.3,n*1.23,.152,2.62,.16)
 for(let j=-4;j<=4;j++){
  const color=j%2?0xff6532:cream
  for(let k of [-1,1])box(g,color,.475*j,2.9,.872*k,.48,.12,1.91).rotation.x=k*.406
  box(g,color,.475*j,2.419,1.743,.47,.29,.12)
  ball(g,color,.475*j,2.29,1.74,.239,.146,.069)
 }
 for(let i=0;i<4;i++)box(g,i%2?oak:wood,0,.12+i*.22,.86,3.88,.209,1.23)
 box(g,dark,0,.91,.86,4,.13,1.32)
 for(let i=-1;i<=1;i++){
  const x=i*1.2
  box(g,0xffbc63,x,1.05,.96,1.11,.206,.9)
  for(let j=0;j<12;j++)ball(g,[green,red,gold][i+1],x+(j%4-1.5)*.24,1.2+.11*sin(j*2.7)**2,.66+Math.floor(j/4)*.26,.154)
 }
 for(let k=0;k<4;k++)box(g,oak,0,.38+k*.457,-1.17,3.41,.4,.32)
}
function board(g){
 for(let k of [-1,1])box(g,dark,.865*k,1.03,0,.147,2.12,.149)
 for(let k=0;k<4;k++)box(g,k%2?wood:oak,0,.796+k*.346,0,2.11,.34,.145)
 box(g,blue,0,2.083,0,2.4,.182,.53)
 box(g,gold,0,2.152,0,2.495,.075,.57)
 for(let j=-1;j<2;j++){
  const b=node(g,j*.583,1.354+.082*sin(j*2),.093)
  b.rotation.z=j*.165
  box(b,cream,0,0,0,.503,.79,.05)
  for(let k=0;k<3;k++)box(b,oak,0,k*.093-.25,.031,.336,.037,.021)
  ball(b,[green,red,blue][j+1],0,.123,.039,.127,.144,.034)
  ball(b,dark,0,.341,.047,.045)
 }
}
function lights(g,x1,x2,z,y){
 const at=t=>[x1+t*(x2-x1),y-.7*sin(t*PI),z]
 for(let j=1;j<=16;j++){
  let [x,h]=at((j-.5)/16)
  stick(g,dark,at((j-1)/16),at(j/16),.017)
  const c=[red,gold,aqua,0xff79ad][j%4]
  if(j%2){
   cyl(g,c,x,h-.18,z,.173,.173,.312,8)
   cyl(g,cream,x,h-.172,z,.18,.18,.053,8)
   ball(g,gold,x,h-.38,z,.079)
  }else cyl(g,c,x,h-.19,z,.216,.013,.387,4)
 }
}
export function buildPlaza(g,s){
 const stage=s.town.stage,y=ground(square.x,square.z)
 const at=(x,z)=>node(g,x,y,z)
 board(at(16,14.48))
 if(stage>=1)house(at(11,12),false)
 if(stage>=2)market(at(21,12))
 if(stage>=3)house(at(16,12),true)
 if(s.town.workers[0]){
  const pile=at(10.8,18.06)
  for(let i=0;i<6;i++){
   const h=i<3?0:i<5?1:2,z=(i-(h?4.5:1)+h*.5)*.33
   const a=h===2?0:z
   stick(pile,wood,[-.93,.183+h*.309,a],[.93,.183+h*.309,a],.183,.183)
   for(let k of [-1,1])ball(pile,0xffc77d,.937*k,.183+h*.309,a,.024,.153,.153)
  }
 }
 if(s.town.workers[1]){
  const pile=at(21.65,18.33)
  for(let i=0;i<8;i++)ball(pile,i%2?0x929baa:0x737882,.53*cos(i*2.4),.23+i*.077,.25*sin(i*2.4),.466,.397,.376)
 }
 if(s.home){
  for(let i=-3;i<=3;i++)for(let j=0;j<3;j++)
   box(g,(i+j)%2?0xf9d89a:0xffe6af,16+i*.7,y+.108,15.17+.54*j,.673,.208,.51)
  for(const x of [9.05,22.94]){
   const k=at(x,16)
   cyl(k,dark,0,1.19,0,.057,.118,2.37)
   box(k,0xffd350,0,2.4,0,.33,.472,.326)
   cyl(k,blue,0,2.75,0,.05,.444,.299,6)
   for(let j=0;j<5;j++)ball(k,j%2?green:0x79b642,sin(j*2.4)*.24,.249,cos(j*2.4)*.23,.245)
  }
 }
 if(stage===4){
  for(const x of [9,23]){
   cyl(g,wood,x,y+2.55,16.3,.069,.089,5.13)
   ball(g,gold,x,y+5.23,16.3,.17)
  }
  lights(g,9,23,16.3,y+5.06)
  lights(g,9,23,13.95,y+5.75)
 }
}
