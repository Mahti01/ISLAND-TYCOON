import {abs,node,box,ball,cyl,stick,bake,sin,cos,PI,mix} from './island.js?v=02'
// Rig faces local -Z. Independent shins and forearms give each stride a planted phase.
export function explorer(scene){
 let root=node(scene),hip=node(root,0,.68,0),body=node(hip),head=node(body,0,.69,-.036)
 let skin=0xf5a163,cloth=0x00a5a9,navy=0x20344b,leather=0x693720,hair=0x49271e,red=0xe13722
 let torso=node(body)
 cyl(torso,cloth,0,.313,0,.295,.25,.546,10).scale.z*=.74
 cyl(torso,navy,0,.024,0,.245,.232,.17).scale.z*=.8
 cyl(torso,leather,0,.095,0,.26,.26,.086).scale.z*=.8
 box(torso,0xffbb39,0,.095,-.193,.12,.08,.037)
 cyl(torso,skin,0,.606,0,.155,.145,.22)
 let back=node(torso,0,.335,.245)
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
 cyl(torso,red,0,.594,0,.235,.284,.124).scale.z*=.964
 cyl(torso,0xff5334,0,.65,0,.227,.259,.074)
 ball(torso,red,.21,.631,.211,.098,.079,.086)
 bake(torso)
 let scarf=node(body,.225,.625,.228)
 stick(scarf,red,[0,0,0],[.177,-.233,.092],.066,.054,5)
 stick(scarf,0xff502c,[0,0,0],[.271,-.078,.104],.056,.035,5)
 bake(scarf)
 ball(head,skin,0,.241,0,.335,.366,.323,true)
 ball(head,hair,0,.36,.044,.384,.359,.374,true)
 ball(head,0x51281b,0,.187,.178,.324,.24,.209,true)
 for(let i=0;i<11;i++){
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
 ball(head,0xf39b61,0,.166,-.324,.039,.037,.036)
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
 function update(time,phase,speed,inAir,act,equip){
 const stride=sin(phase),step=cos(phase),walking=speed
 hip.position.y=.69+(.018-.037*abs(stride))*walking+.008*sin(time*3)
 body.rotation.x=-walking*.19-.19*act
 body.rotation.y=.098*stride*walking+.27*act
 head.rotation.x=walking*.104+.024*sin(time*1.98)
 head.rotation.y=.075*cos(time*1.73)-body.rotation.y*.7
 scarf.rotation.x=-.088*sin(time*4)-walking*(.81+.14*stride)
 for(let {thigh,shin,k} of legs){
 thigh.rotation.x=inAir?.36+k*.44:walking*(k*.78*stride+.21)+act*.073
 shin.rotation.x=inAir?-.68:-walking*(.078+.91*Math.max(0,k*step))
 }
 for(let {arm,fore,k} of arms){
 arm.rotation.x=inAir?.41:-k*stride*walking*.72+.068
 arm.rotation.z=k*(.121+(inAir?.97:0)+walking*.082)
 fore.rotation.x=.18+walking*.5
 if(k==1&&equip>=0){
 arm.rotation.x=mix(arm.rotation.x,.168,.53)+act*1.97
 fore.rotation.x=.25+act*.49
 }
 }
 tools.forEach((g,i)=>g.visible=equip==i)
 }
 return {root,update}
}
