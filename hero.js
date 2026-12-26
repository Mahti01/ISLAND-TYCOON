import {abs,node,box,ball,cyl,stick,bake,sin,cos,PI,mix} from './island.js?v=120'
// Rig faces local -Z. Independent shins and forearms give each stride a planted phase.
export function explorer(scene,npc=-1,tourist=false){
 let root=node(scene),hip=node(root,0,.68,0),body=node(hip),head=node(body,0,.69,-.036)
 let skin=0xf5a163,cloth=0x00a5a9,navy=0x20344b,leather=0x693720,hair=0x49271e,red=0xe13722
 const villager=npc>=0
 if(villager){
  skin=[0xd8824e,0xffb378,0xb76945][npc]
  cloth=[0x3e9a47,0x356bd2,0xee5266][npc]
  hair=[0x573225,0xaf4118,0x2a2330][npc]
  red=[0xffbd30,0x52e0da,0xffd469][npc]
  root.scale.setScalar([.96,.89,.93][npc])
 }
 if(tourist){cloth=0x2488b6;red=0xff754b}
 let torso=node(body),pack
 cyl(torso,cloth,0,.313,0,.295,.25,.546,10).scale.z*=.74
 cyl(torso,navy,0,.024,0,.245,.232,.17).scale.z*=.8
 cyl(torso,leather,0,.095,0,.26,.26,.086).scale.z*=.8
 box(torso,0xffbb39,0,.095,-.193,.12,.08,.037)
 cyl(torso,skin,0,.606,0,.155,.145,.22)
 if(villager){
  for(const k of [-1,1]){
   box(torso,leather,k*.184,.352,-.17,.052,.455,.049,-k*.078)
   ball(torso,0xffd156,k*.18,.396,-.204,.037)
  }
  box(torso,npc===2?0xffde8a:navy,0,.261,-.19,.31,.294,.041)
  box(torso,leather,0,.24,-.21,.179,.088,.024)
  if(tourist){
   box(torso,navy,0,.25,-.237,.325,.207,.104)
   box(torso,0xc0e0df,0,.34,-.24,.317,.044,.11)
   cyl(torso,0x93c8d8,0,.24,-.304,.083,.083,.058,10).rotation.x=PI/2
   cyl(torso,0x183a56,0,.24,-.339,.06,.06,.023,10).rotation.x=PI/2
  }
 }else{
 let back=pack=node(body,0,.335,.245)
 box(back,0x793c1b,0,0,0,.484,.505,.218)
 box(back,0xe68b22,0,-.01,.028,.459,.465,.246)
 box(back,0xffbd36,0,.116,.107,.49,.19,.139)
 box(back,0xad571d,0,-.117,.157,.341,.169,.063)
 box(back,0xf9a631,0,-.11,.171,.326,.153,.064)
 box(back,0x8c471b,0,.045,.193,.065,.132,.029)
 box(back,0xffde76,0,.017,.209,.081,.055,.021)
 stick(back,0x187577,[-.3,-.252,.091],[.3,-.252,.091],.09)
 for(let k of [-1,1]){
 let a=k*.19
 box(back,leather,a,.034,-.22,.066,.489,.432,k*-.16)
 box(back,leather,a*.85,-.262,.093,.043,.169,.19)
 box(back,0x99481d,a*.95,.14,.18,.036,.189,.023)
 box(back,0xffd675,a*.95,.091,.19,.047,.046,.026)
 stick(back,0x65ded4,[k*.295,-.252,.091],[k*.307,-.252,.091],.068)
 }
 }
 if(pack)bake(pack)
 cyl(torso,red,0,.594,0,.235,.284,.124).scale.z*=.964
 cyl(torso,villager?red:0xff5334,0,.65,0,.227,.259,.074)
 ball(torso,red,.21,.631,.211,.098,.079,.086)
 bake(torso)
 let scarf=node(body,.225,.625,.228)
 stick(scarf,red,[0,0,0],[.177,-.233,.092],.066,.054,5)
 stick(scarf,0xff502c,[0,0,0],[.271,-.078,.104],.056,.035,5)
 bake(scarf)
 ball(head,skin,0,.241,0,.335,.366,.323,true)
 ball(head,hair,0,.36,.044,.384,.359,.374,true)
 ball(head,0x51281b,0,.187,.178,.324,.24,.209,true)
 if(villager){
  for(let i=0;i<7;i++){
   const a=i*.9
   ball(head,hair,.28*sin(a),.34+.035*cos(i*3),.25*cos(a),.124,.13,.109)
  }
  if(npc===0){
   cyl(head,0xb52f22,0,.6,0,.24,.397,.287,11)
   cyl(head,0xe04428,0,.494,0,.414,.421,.13,11)
   ball(head,0xfec861,0,.76,0,.091)
   ball(head,hair,0,.02,-.131,.23,.123,.14)
  }else if(npc===1){
   ball(head,0xffb323,0,.526,0,.417,.263,.402)
   cyl(head,0xffd547,0,.479,-.036,.453,.45,.071,12)
   box(head,0x2d4556,0,.54,-.411,.241,.15,.082)
   ball(head,0xfff6b6,0,.54,-.466,.078,.073,.023)
   ball(head,hair,0,.26,.38,.187,.241,.18)
  }else{
   cyl(head,0xffca64,0,.477,0,.588,.605,.085,14)
   cyl(head,0xfeb447,0,.628,0,.261,.356,.254,12)
   cyl(head,tourist?0x008998:0xe74a46,0,.554,0,.34,.373,.108,12)
   ball(head,0xffefe3,.312,.561,-.172,.083)
   for(let k of [-1,1])ball(head,hair,.273,.117,.17,.106,.27,.15)
  }
 }else for(let i=0;i<11;i++){
 let a=i*2.399
 let tuft=ball(head,[0x41221c,0x5b2e20,0x69331d,0x512719][i%4],sin(a)*.247,.482+.049*sin(i*3.1),cos(a)*.236,.161,.175+.052*cos(i),.171)
 tuft.rotation.set(.1,i,.29)
 }
 for(let k of [-1,1]){
 ball(head,skin,k*.308,.153,0,.075,.103,.071)
 ball(head,hair,k*.289,.242,-.077,.059,.139,.111)
 ball(head,0x2d1f24,k*.127,.218,-.301,.032,.055,.029)
 ball(head,0xffffff,k*.122,.241,-.321,.011)
 box(head,hair,k*.124,.304,-.289,.091,.025,.023,-k*.1)
 stick(head,0x8b3a24,[0,.089,-.294],[k*.058,.105,-.291],.01,.009)
 }
 ball(head,villager?skin:0xf39b61,0,.166,-.324,.039,.037,.036)
 bake(head)
 const legs=[],arms=[]
 for(let k of [-1,1]){
 let thigh=node(hip,k*.146,0,0),shin=node(thigh,0,-.298,0),arm=node(body,k*.316,.504,0),fore=node(arm,0,-.251,0)
 let sleeve=node(arm),short=node(thigh)
 cyl(short,navy,0,-.139,0,.139,.127,.326,8)
 cyl(short,0x35546a,0,-.28,0,.134,.134,.058,8)
 box(short,0x284058,k*.118,-.145,0,.052,.143,.177)
 bake(short)
 cyl(shin,skin,0,-.093,0,.098,.088,.212,9)
 cyl(shin,0xffeed3,0,-.19,0,.104,.097,.083,9)
 cyl(shin,leather,0,-.274,0,.117,.117,.158,9)
 cyl(shin,0xa85324,0,-.225,0,.126,.126,.054,9)
 ball(shin,0x834326,0,-.313,-.047,.139,.082,.182)
 box(shin,0x3c2b25,0,-.363,-.033,.239,.05,.308)
 bake(shin)
 cyl(sleeve,cloth,0,-.067,0,.128,.116,.218)
 ball(sleeve,cloth,0,0,0,.13,.119,.13)
 cyl(sleeve,0x76ece0,0,-.167,0,.12,.12,.043)
 cyl(sleeve,skin,0,-.216,0,.09,.08,.109)
 bake(sleeve)
 cyl(fore,skin,0,-.105,0,.089,.073,.253)
 cyl(fore,leather,0,-.192,0,.087,.089,.066)
 ball(fore,skin,0,-.269,-.008,.097,.111,.094)
 ball(fore,skin,k*-.05,-.252,-.078,.052,.06,.044)
 bake(fore)
 legs.push({thigh,shin,k});arms.push({arm,fore,k})
 }
 const tool=node(arms[1].fore,0,-.26,0),tools=[]
 for(let i=0;i<3;i++){
 let g=node(tool);g.visible=false;tools.push(g)
 stick(g,0x8b4623,[0,0,.159],[0,0,-.655],.035,.04)
 if(i==0){box(g,0x405365,0,-.06,-.55,.085,.224,.165)
 box(g,0xc3e2e2,0,-.20,-.556,.096,.075,.215)}
 else if(i==1){for(let k of [-1,1])stick(g,0x6a8596,[0,0,-.58],[0,k*.363,-.48],.067,.01,6)}
 else box(g,0x708291,0,0,-.55,.149,.384,.139)
 bake(g)
 }
 let tip
 if(!villager){
  const rod=node(tool)
  tools.push(rod)
  stick(rod,0x603824,[0,0,.24],[0,0,-.52],.059,.047)
  stick(rod,0xd89533,[0,0,-.51],[0,0,-1.69],.045,.032)
  stick(rod,0x4c3b2b,[0,0,-1.68],[0,-.12,-2.61],.033,.021)
  stick(rod,0xff9635,[0,-.12,-2.6],[0,-.22,-2.96],.022,.017)
  for(const z of [-.24,-.56,-1.69])cyl(rod,0xffca4e,0,0,z,.052,.052,.065).rotation.x=PI/2
  cyl(rod,0x1e5566,0,-.1,-.28,.116,.116,.102).rotation.z=PI/2
  bake(rod);tip=node(rod,0,-.22,-2.96);rod.visible=false
 }
 function update(time,phase,speed,inAir,act,equip,wave=false){
 if(pack)pack.visible=true
 hip.position.x=hip.position.z=0
 const stride=sin(phase),step=cos(phase),walking=tourist?Math.sqrt(speed)*.88:speed
 hip.position.y=.69+(.018-.037*abs(stride))*walking+.008*sin(time*3)
 body.rotation.x=-walking*.19-.19*act
 body.rotation.y=.098*stride*walking+.27*act
 head.rotation.x=walking*.104+.024*sin(time*1.98)
 head.rotation.y=.075*cos(time*1.73)-body.rotation.y*.7
 if(villager){
  head.rotation.y+=(1-walking)*.25*sin(time*1.28+npc)
  head.rotation.x+=wave?.098*sin(time*4):.028*sin(time*2.2)
 }
 scarf.rotation.x=-.088*sin(time*4)-walking*(.81+.14*stride)
 for(let {thigh,shin,k} of legs){
 thigh.rotation.x=inAir?.36+k*.44:walking*(k*.78*stride+.21)+act*.073
 shin.rotation.x=inAir?-.68:-walking*(.078+.91*Math.max(0,k*step))
 }
 for(let {arm,fore,k} of arms){
 arm.rotation.x=inAir?.41:-k*stride*walking*.72+.068
 arm.rotation.z=k*(.121+(inAir?.97:0)+walking*.082)
 fore.rotation.x=.18+walking*.5
 if(k===-1&&wave){
  arm.rotation.z=-1.05;arm.rotation.x=.64
  fore.rotation.x=1.79+.27*sin(time*6)
 }
 if(k==1&&equip>=0){
 arm.rotation.x=mix(arm.rotation.x,.168,.53)+act*1.97
 fore.rotation.x=.25+act*.49
 }
 }
 tools.forEach((g,i)=>g.visible=equip==i)
 }
 // Bend the rig at the hips, knees and elbows. Coordinates are local to the chassis.
 function sit(t,passenger=false){
  if(pack)pack.visible=false
  tools.forEach(g=>g.visible=false)
  const scale=root.scale.x
  hip.position.set((passenger?.445:-.445)/scale,.965/scale,0)
  body.rotation.set(passenger?.065:-.065,0,0)
  head.rotation.set(.035+.016*sin(t*2),passenger?.21*sin(t*1.6):.04*sin(t),0)
  scarf.rotation.x=-.26
  for(const {thigh,shin} of legs){
   thigh.rotation.x=1.49
   shin.rotation.x=-1.24
  }
  for(const {arm,fore,k} of arms){
   arm.rotation.set(passenger?.23:.62,0,-k*.17)
   fore.rotation.x=passenger?.54:1.04
  }
 }
 return {root,update,tip,sit}
}
