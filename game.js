import {connect,rewardButton} from './platform.js'
import {panelHeader,metrics,bill} from './panels.js?v=122'
import {prologue,lesson} from './arrival.js?v=121'
import * as U from './union.js?v=123'
import {panel as journeyPanel} from './union-ui.js?v=123'
import {offshore,buildDestinations,vehicles} from './union-world.js?v=122'
import {garden} from './scenery.js?v=120'
import * as C from './coast.js?v=120'
import {coastMenu,net} from './coast-ui.js?v=122'
import {coastLots,equipment} from './harbor.js?v=120'
import {eastBridge,connectEast} from './island.js?v=120'
import * as V from './village.js?v=120'
import {villagers} from './villagers.js?v=122'
import {activeLots} from './plaza.js?v=120'
import {villagePanel,villageSummary} from './village-ui.js?v=122'
import {landmarks} from './landmarks.js?v=120'
import {fresh,saveKey as key,upgradeSave,capacity,level,xpFloor,points,keys as keysList,names,sites,story,current,request,permitted,deliver,supplies,saleValue,sell,upgrades,buy,skills,train,voyages,dailyReady,dayCode,award,work,harvest,room,sawSeconds,production,speedFactor,saleBonus} from './progress.js?v=120'
import * as T from './lib/three.js'
import {icon} from './icons.js?v=122'
import {world,site,crossing,beacon,plans,onBridge,shop,mill,ground,coast,trail,floor,pier,clamp,sin,cos,min,max,hypot,PI,TAU,mix,box} from './island.js?v=120'
import {explorer} from './hero.js?v=122'
const $=s=>document.querySelector(s), set=(id,fn)=>$(id).onclick=fn
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const canvas=$('#screen'),scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.055,220)
const newAdventure=()=>({...fresh(),arrival:1})
const touch=!!window.matchMedia?.('(pointer:coarse)').matches
let state=newAdventure(),canSave=true,jobActive=null,scenery,lastDay=dayCode(),panoramaUntil=0
try{
 const raw=localStorage.getItem(key)
 if(raw){
  const parsed=JSON.parse(raw)
  state=upgradeSave(parsed)
  const backup=key+(parsed?.version===4&&!parsed.union?'-042-backup':parsed?.version===3?'-v03-backup':parsed?.version===2?'-v02-backup':'-backup')
  if(parsed&&!parsed.union&&!localStorage.getItem(backup))localStorage.setItem(backup,raw)
 }
}catch{canSave=false}
const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'})
let renderer
if(gl){
 renderer=new T.WebGLRenderer({canvas,context:gl,alpha:false,antialias:true})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false
 renderer.outputColorSpace=T.SRGBColorSpace
}else{
 const {software}=await import('./software.js?v=120');renderer=software(canvas)
}
const sun=new T.DirectionalLight(0xffe6bf,2.32);sun.position.set(-23,39,19);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-36,right:36,top:36,bottom:-36,near:1,far:110});sun.shadow.camera.updateProjectionMatrix()
sun.shadow.radius=2.4;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00032;sun.shadow.normalBias=.019
scene.add(sun,sun.target,new T.HemisphereLight(0xcceaff,0xffdba8,1.72))
const worldData=world(scene),{resources,obstacles}=worldData
offshore(scene,obstacles)
const transport=vehicles(scene)
let destinations3D
const animateGarden=garden(scene)
const hero=explorer(scene),player=hero.root
player.traverse(o=>{o.castShadow=false;o.userData.hero=true})
const shadowImg=document.createElement('canvas');shadowImg.width=shadowImg.height=64
let ctx=shadowImg.getContext('2d'),grad=ctx.createRadialGradient(32,32,1,32,32,32)
grad.addColorStop(0,'rgba(28,21,24,0.65)');grad.addColorStop(.52,'rgba(28,25,26,0.35)');grad.addColorStop(1,'rgba(23,35,38,0)')
ctx.fillStyle=grad;ctx.fillRect(0,0,64,64)
const shade=new T.Mesh(new T.PlaneGeometry(1.48,1.02),new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(shadowImg),depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}))
scene.add(shade)
const residents=villagers(scene,shade)
const gear=equipment(scene,hero)
let castLine=null,trip=null
let buildings=[],panoramaTown=false,sleeping=false
const townGoal=()=>state.town.track||state.beacon
const inSquare=()=>dist(player.position,V.square)<=4.45
const nearWorker=i=>dist(player.position,residents.people[i].position)<2.4
let target,tool=0,held=0,modal='',toastTime=0,time=0,phase=0,actionTime=0,air=0,vY=0,speed=0,dx=0,dz=0,yaw=state.yaw,pitch=.218,first=state.first,zoom=5.94,turn=null,stick=null,audio,pinch=0
let keys={},joystick={x:0,z:0},taps=new Map(),particles=[],autoSave=0,lastRadar=0,frameTimes=0,frames=0,resFactor=1
const cap=()=>capacity(state)
function save(){
 if(!canSave)return
 if(!sleeping)state.town.seen=Math.max(state.town.seen,Date.now())
 state.x=player.position.x;state.z=player.position.z;state.yaw=yaw;state.first=first
 try{localStorage.setItem(key,JSON.stringify(state));canSave=true}catch{canSave=false}
}
const stops=new Set()
function stopFor(reason,on){
 if(on)stops.add(reason)
 else stops.delete(reason)
 document.body.inert=!!stops.size
 if(stops.size){resetInput();audio?.suspend().catch(()=>{})}
 else if(modal!=='pause'&&state.sound&&document.hasFocus())audio?.resume().catch(()=>{})
}
let sdk,watch,adMessage=''
function tone(hz=580,duration=.13,wait=0){
 if(stops.size||modal==="pause"||!state.sound||!audio||!document.hasFocus())return
 const o=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+wait
 o.type='sine';o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(hz*1.35,t+duration)
 gain.gain.setValueAtTime(.052,t);gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
 o.connect(gain);gain.connect(audio.destination);o.start(t);o.stop(t+duration)
}
function enableAudio(){
 if(stops.size||modal==="pause"||!state.sound||!document.hasFocus())return
 try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}
}
function notify(text,secs=2.2){
 $('#toast').innerHTML=text;$('#toast').classList.add('up');toastTime=time+secs
}
function refreshShadow(){renderer.shadowMap.needsUpdate=true}
function spawn(){
 residents.reset(state)
 replaceScenery()
 player.position.set(state.x,floor(state.x,state.z),state.z);player.rotation.y=state.yaw
 for(let o of resources){
 o.ready=state.gathered[o.id]||0;o.g.visible=o.ready<Date.now()
 }
}
function replaceScenery(){
 scenery?.dispose()
 scenery=landmarks(scene,state)
 connectEast(C.built(state,'span'))
 destinations3D?.dispose()
 destinations3D=buildDestinations(scene,state)
 buildings=[...activeLots(state),...coastLots(state),...destinations3D.lots]
 refreshShadow()
}
spawn()
function resize(){
 let w=innerWidth,h=innerHeight,a=w/h
 camera.aspect=a;camera.fov=a<1?min(80,53+29*(1-a)):a>1.95?61:55;camera.updateProjectionMatrix()
 const ratio=state.quality=='low'?.78:state.quality=='high'?min(devicePixelRatio,2):min(devicePixelRatio,1.65,Math.sqrt(2350000/(w*h)))*resFactor
 renderer.setPixelRatio(ratio);renderer.setSize(w,h,false)
 renderer.shadowMap.enabled=state.quality!='low'&&!!gl
 refreshShadow()
}
addEventListener('resize',resize);resize()
const bar=[['axe','Топор'],['pick','Кирка'],['hammer','Строительство'],['bag','Рюкзак'],['map','Карта']]
for(let id of ['pause','camera','jump','close','town','fish'])$('#'+id).innerHTML=icon(id)
$('#avatar').innerHTML=icon('hero')
$('#tools').innerHTML=bar.map(([name,label],i)=>'<button aria-label="'+label+'" class="slot" title="'+label+' ('+(i+1)+')">'+icon(name)+'<small>'+(i+1)+'</small></button>').join('')
const slotEls=[...document.querySelectorAll('.slot')]
slotEls.forEach((b,i)=>b.onclick=()=>select(i))
function select(i){
 cancelWork();nearest()
 if(i===3)return open('bag')
 if(i===4)return open('map')
 tool=held=i;actionTime=0;updateHUD()
 if(i==2){if(sites[target?.kind]||C.projects[target?.kind])open(target.kind);else open(C.projects[state.sea.pin]?state.sea.pin:'quest')}
 else if(target?.o&&fitting(target.o)==i)act()
 else notify(icon(bar[i][0])+bar[i][1],1)
}
const destinations={shop,home:site,tent:site,mill,crossing,beacon}
const symbols={tent:'tent',home:'home',mill:'hammer',crossing:'hammer',beacon:'beacon',plans:'chest',tools:'axe',intro:'coin',order:'quest',freight:'ship',free:'ship'}
const meters=q=>Math.round(dist(player.position,q))+' м'
const inventory=()=>keysList.map(n=>'<span class="plate">'+icon(n)+'<b>'+state[n]+'</b></span>').join('')
const items=(obj,plus=false)=>keysList.filter(k=>obj[k]).map(k=>'<span>'+icon(k)+(plus?'+':'')+obj[k]+'</span>').join('')
const actualSite=k=>k==='home'&&!state.tent?'tent':k
function journeyHere(k){
 const q=U.points[k]
 if(k==='port')return nearSite('shop')
 return dist(q,player.position)<(k==='town'?4.45:3.64)
}
function coaching(){
 if(!state.lesson||state.union.pin||state.sea.pin||state.town.track||onSea())return null
 return lesson(state,touch)
}
let focus=null
function lessonTarget(){
 const step=coaching()?.[0]
 if(!step)return null
 if(step==='shop')return shop
 if(step==='site')return site
 if(step!=='rock'&&step!=='wood')return null
 const fits=o=>o.g.visible&&(step==='rock'?o.type==='rock':['tree','palm','log'].includes(o.type))
 if(focus&&fits(focus)&&dist(focus,player.position)<7)return focus
 let best=Infinity
 focus=null
 for(const o of resources){
  if(!fits(o)||o.z>36||o.x>44)continue
  const d=dist(o,player.position)
  if(d<best){best=d;focus=o}
 }
 return focus
}
function questPanel(){
 if(coaching())return 'training'
 return state.union.pin?'journey-'+state.union.pin:state.sea.pin||(townGoal()?'town':'quest')
}
function waypoint(){
 const goal=lessonTarget()
 if(goal)return goal
 if(state.union.pin)return U.points[state.union.pin]
 if(state.sea.pin)return C.locations[state.sea.pin]
 if(townGoal())return V.square
 const g=current(state)
 if(g=='plans'){
  let best=null
  for(let [i,q] of plans.entries())if(!state.plans.includes(i)&&(!best||dist(player.position,q)<dist(player.position,best)))best=q
  return best
 }
 if(g==='free')return shop
 if(sites[g]){
  const j=request(state,g)
  if(j.due.coin>state.coin&&!j.offer.wood&&!j.offer.rock)return shop
  return destinations[g]
 }
 return shop
}
function nearSite(kind){
 const q=destinations[kind],p=player.position
 if(!q)return false
 if(kind==='shop')return dist(q,p)<3.15&&pier(p.x,p.z)
 if(kind==='crossing'||kind==='beacon')return dist(q,p)<3.95
 return hypot(max(0,Math.abs(p.x-q.x)-2.38),max(0,Math.abs(p.z-q.z)-1.96))<1.65
}
function goalRows(g){
 let line=(txt,b='',img='',ratio=null)=>'<span'+(ratio==null?'':' class="goalFill" style="--done:'+100*ratio+'%"')+'>'+(img?icon(img):'')+txt+'<b>'+b+'</b></span>'
 if(g==='plans')return line('Сундуки',state.plans.length+' / 3','chest')
 if(g==='intro')return line('Найди торговца','','coin')
 if(g==='tools')return line('Инструменты',min(state.coin,60)+' / 60','coin')
 if(g==='free')return line('Заказы порта',state.orders,'ship')
 let job=request(state,g==='freight'?'order':g)
 if(job.complete)return '<span class="ready">'+(sites[g]?'Пора строить!':'Сдай заказ на причале')+'</span>'
 let html=g==='freight'?line('Заказы',state.orders+' / 4','quest'):''
 return html+keysList.filter(k=>job.total[k]).map(k=>{
  const have=job.total[k]-job.due[k]+job.offer[k]
  return line(names[k],'<em class="'+(have==job.total[k]?'ready':'')+'">'+have+' / '+job.total[k]+'</em>',k,have/job.total[k])
 }).join('')
}
let pinTarget
function updateHUD(){
 $('#wallet').innerHTML=inventory()
 const l=level(state),part=state.xp-xpFloor(l),next=xpFloor(l+1)-xpFloor(l)
 $('#lvl').textContent='Ур. '+l
 $('.meter i').style.width=(l===50?100:part/next*100)+'%'
 $('.meter b').textContent=l===50?'МАКС.':part+' / '+next
 $('#profile').classList.toggle('hasPoint',points(state)>0)
 let g=current(state),idx=story.findIndex(x=>x[0]===g),steps=sites[g]?.length
 $('#quest').innerHTML='<div class="qnumber">'+(idx<10?'Глава 1 · '+(idx+1)+' из 10':'Глава пройдена')+'</div><strong>'+icon(symbols[g])+story[idx][1]+'</strong>'+(steps>1?'<div class="phase">'+request(state,g).name+' · '+((state.stages[g]||0)+1)+'/3</div>':'')+goalRows(g)
 if(townGoal()){
  $('#quest').innerHTML=villageSummary(state)
  $('#quest').setAttribute('aria-label','Развитие поселения')
 }else $('#quest').setAttribute('aria-label','Задачи острова')
 $('#town').classList.toggle('available',V.crew.some((_,i)=>V.ready(state,i)||!V.canJoin(state,i)))
 if(state.sea.pin){
  const q=C.locations[state.sea.pin]
  $('#quest').innerHTML='<div class="qnumber">Путь отмечен</div><strong>'+icon(q.icon)+q.title+'</strong><span>Открыть подробности</span>'
  $('#quest').setAttribute('aria-label',q.title)
 }
 const u=state.union
 $('#union').innerHTML=icon('ship')+(u.tour?'Тур '+u.tour.step+'/2':u.ride?'Электрокар':'Архипелаг')
 if(u.pin){
  const q=U.points[u.pin]
  $('#quest').innerHTML='<div class="qnumber">Архипелаг</div><strong>'+icon(q.icon)+q.title+'</strong><span>Открыть подробности</span>'
  $('#quest').setAttribute('aria-label',q.title)
 }
 const hint=coaching()
 if(hint){
  $('#quest').innerHTML='<div class="qnumber">Обучение · '+({walk:1,look:2,wood:3,rock:4,site:5,shop:6})[hint[0]]+'/6</div><strong>'+icon(hint[3])+hint[1]+'</strong><span>'+hint[2]+'</span>'
  $('#quest').setAttribute('aria-label','Обучение. '+hint[1]+'. '+hint[2])
 }
 $('#mail').hidden=!state.orders
 $('#mail').innerHTML=icon('ship')+'Рейсы '+state.stamps+'/7'
 $('#mail').classList.toggle('available',dailyReady(state))
 slotEls.forEach((b,i)=>b.classList.toggle('active',tool==i))
 $('#reticle').hidden=!first;pinTarget=null
}
function fitting(o){return ['rock','ore','amber'].includes(o.type)?1:0}
function nearest(){
 const p=player.position
 let answer=null,range=3.2
 for(let kind of ['shop','home','mill','crossing','beacon']){
  if(kind=='crossing'&&state.crossing||!nearSite(kind))continue
  kind=actualSite(kind)
  let text=kind=='shop'?(current(state)==='intro'?'Поговорить':'Торговать'):kind=='tent'?'Поставить палатку':kind==='home'&&!state.home?'Лагерь':names[kind]
  answer={kind,text,img:kind=='shop'?'coin':symbols[kind]}
  range=kind==='shop'||current(state)===kind?-.8:.94
 }
 if(state.intro&&!state.home){
  for(const [i,q] of plans.entries())if(!state.plans.includes(i)&&dist(q,p)<2.82){
   answer={kind:'chest',i,text:'Открыть сундук',img:'chest'};range=-2
  }
 }
 for(const o of resources){
  if(!o.g.visible)continue
  const distance=dist(o,p),r=distance-o.r
  const front=((o.x-p.x)*-sin(yaw)+(o.z-p.z)*-cos(yaw))/max(.1,distance)
  if(r>2.42||r>1.35&&front<-.5)continue
  let score=r-front*.45
  if(score<range){
   range=score
   answer={kind:'item',o,text:C.specials.includes(o.type)?({ore:'Добыть медь',cedar:'Срубить кедр',amber:'Добыть янтарь'})[o.type]:o.type=='log'?'Взять брёвна':o.type=='rock'?'Добыть камень':'Срубить дерево',img:bar[fitting(o)][0]}
  }
 }
 if(inSquare()&&(!answer||range>.25)){
  answer={kind:'town',img:'town',text:'Поселение'};range=1.86
 }
 if(!answer||answer.kind==='town'||answer.kind==='item'){
  for(const a of residents.people){
   const r=dist(a.position,p)
   if(r<2.35&&r<range){
    answer={kind:'member'+a.i,img:'people',text:'Поговорить · '+V.crew[a.i].name}
    range=r
   }
  }
 }
 for(const [k,q] of Object.entries(C.locations)){
  if(!nearCoast(k)||k==='span'&&C.built(state,'span'))continue
  if(k==='boat'&&nearCoast('shore'))continue
  const score=dist(p,q)-3.39
  if(score<range||k===state.sea.pin){
   range=score
   answer={kind:k,text:k==='reef'||k==='shore'?(C.built(state,'boat')?'Рыбалка и лодка':'Рыбачить'):q.title,img:q.icon}
  }
 }
 for(const [k,q] of Object.entries(U.points)){
  const tracked=state.union.pin===k
  if(!tracked&&!['farm','depot','hotel','sky','grotto','hollow','quay','coral','mist'].includes(k))continue
  if(!journeyHere(k))continue
  if(tracked||!answer||range>.3&&dist(q,p)<2.78){
   answer={kind:'journey-'+k,img:q.icon,text:q.title}
   if(tracked)break
  }
 }
 const goal=lessonTarget()
 if(goal?.g&&(!answer||answer.kind==='item'||answer.kind==='tent'&&room(state))&&dist(p,goal)-goal.r<=2.42){
  answer={kind:'item',o:goal,text:goal.type==='log'?'Взять брёвна':goal.type==='rock'?'Добыть камень':'Срубить дерево',img:bar[fitting(goal)][0]}
 }
 if(jobActive)answer={kind:'working',text:'Отменить',img:'close'}
 if(target?.kind===answer?.kind&&target?.o===answer?.o&&target?.i===answer?.i&&target?.text===answer?.text&&target!==undefined)return
 target=answer
 $('#near').innerHTML=target?'<button><kbd>E</kbd>'+icon(target.img)+target.text+'</button>':''
 if(target)set('#near button',act)
 $('#action').innerHTML=icon(target?.img||'hand')
}
function burst(x,y,z,c,count=10){
 for(let j=0;j<count;j++){
  const m=box(scene,c,x,y,z,.092,.113,.077);m.castShadow=false;m.userData.dynamic=true
  particles.push({m,vx:Math.random()*4-2,vz:Math.random()*4-2,vy:1+3*Math.random(),life:.75})
 }
}
function changed(message,levels=0){
 if(levels){tone(820,.2,.13);message+=' · Ур. '+level(state)+' · +'+levels*10+icon('coin')}
 if(message)notify(message,levels?3.7:2.05)
 save();updateHUD();nearest();drawMap()
}
function cancelWork(){
 if(jobActive){
  const g=jobActive.o.g
  g.rotation.x=g.rotation.z=0;g.children[0].userData.dynamic=false
  jobActive=null;actionTime=0;$('#work').hidden=true
  refreshShadow()
 }
}
function beginWork(o){
 state.union.ride=false
 if(!C.specials.includes(o.type)&&!room(state))return open('bag')
 const meta=work(state,o)
 jobActive={o,...meta,elapsed:0,hit:0}
 const p=player.position
 player.rotation.y=Math.atan2(p.x-o.x,p.z-o.z)
 held=tool=fitting(o)
 o.g.children[0].userData.dynamic=true
 $('#work').hidden=false
 $('#work span').textContent=C.specials.includes(o.type)?C.materials[o.type]:o.type==='log'?'Сбор брёвен':meta.key==='rock'?'Добыча камня':'Рубка дерева'
 $('#work i').style.width='0%'
 refreshShadow();updateHUD();nearest()
}
function doWork(dt){
 if(!jobActive)return
 const task=jobActive,{o,period,hits,key}=task
 if(dist(player.position,o)>o.r+2.85||air>.04||!o.g.visible){cancelWork();return}
 task.elapsed+=dt
 const step=task.elapsed/period,frac=step%1
 $('#work i').style.width=min(100,step*100/hits)+'%'
 actionTime=.44*(1-frac)
 const wood=key==='wood'||key==='cedar',c=wood?0xe9a557:key==='amber'?0xffc900:key==='ore'?0xef7651:0xaab4bf
 o.g.rotation.z=sin(frac*TAU)*(wood?.03:.053)
 if(step<task.hit+1)return
 task.hit++
 tone(wood?175:320)
 burst(o.x,o.g.position.y+.63,o.z,c,step>=hits?14:4)
 if(step<hits)return
 cancelWork()
 const result=harvest(state,o)
 if(!result)return
 o.ready=state.gathered[o.id];o.g.visible=false
 tone(730,.19,.09)
 changed('+'+result.count+icon(key)+' &nbsp; +'+result.xp+' опыта'+(!C.specials.includes(key)&&!room(state)?' · Рюкзак полон':''),result.levels)
}
function act(){
 if(modal||trip)return
 if(castLine)return hookFish()
 if(jobActive){cancelWork();nearest();return}
 nearest()
 if(!target){notify('Подойди к дереву, камню или постройке');return}
 if(target.kind==='chest'){
  const i=target.i,q=plans[i]
  if(state.plans.includes(i))return
  state.plans.push(i);const gained=award(state,25,15)
  replaceScenery();burst(q.x,ground(q.x,q.z)+.6,q.z,0xffdb44)
  tone(760);changed('Чертёж '+state.plans.length+' из 3 · +15'+icon('coin'),gained)
  return
 }
 if(target.kind==='shore'||target.kind==='reef')return C.built(state,'boat')?open(target.kind):startFish(target.kind)
 if(!target.o)return open(target.kind)
 beginWork(target.o)
}
function give(k,stage,order=false){
 const loc=sites[k]?destinations[k]:shop
 if(!nearSite(sites[k]?k:'shop'))return
 const result=deliver(state,k,stage,dayCode(),order)
 if(!result)return
 if(!result.done){
  tone(460);close();changed('Материалы приняты');return
 }
 let title='Этап завершён'
 if(sites[k]){
  if(k!=='crossing'&&Math.abs(player.position.x-loc.x)<2.79&&Math.abs(player.position.z-loc.z)<2.61){
   const z=loc.z+(k==='beacon'?-3.2:3.1)
   player.position.set(loc.x,floor(loc.x,z),z);yaw=k==='beacon'?PI:0;player.rotation.y=yaw
   air=vY=0;camY=camDist=null
  }
  title=state[k]?({tent:'Лагерь готов',home:'Дом построен',mill:'Лесопилка работает',crossing:'Мост открыт',beacon:'Маяк зажжён!'})[k]:sites[k][stage][0]+' · готово'
  replaceScenery()
  burst(loc.x,floor(loc.x,loc.z)+1.4,loc.z,0xffbf21)
 }else title=k==='daily'?'Печать '+state.stamps+' из 7':'Заказ выполнен'
 for(let i=0;i<4;i++)tone(382+i*118,.23,i*.09)
 close()
 changed(title+' · +'+result.xp+' опыта'+(result.bonus?' · +'+result.bonus+icon('coin'):''),result.levels)
 if(k==='home'&&state.home)open('welcome')
 else if(k==='beacon'&&state.beacon)open('victory')
 else if(k==='daily'&&state.stamps===7)open('daily')
}

const onSea=()=>castLine||trip
function nearCoast(k){
 const p=player.position,q=C.locations[k]
 if(k==='shore'||k==='reef'||k==='boat'){
  return pier(p.x,p.z)&&dist(q,p)<(k==='boat'?1.87:2.26)
 }
 return dist(q,p)<(k==='span'?3.57:3.49)
}
function pinCoast(k){
 state.union.pin=''
 state.sea.pin=k
 close();drawMap()
 notify(k?'На карте · '+C.locations[k].title:'Снова показано текущее задание')
}
function enterWater(text){
 state.union.ride=false
 close()
 $('#hud').classList.add('panorama');$('#hud').inert=true
 $('#waterUI').hidden=false
 $('#dockTitle').textContent=text
 $('#angler').hidden=!!trip;$('#endCast').hidden=!!trip
 air=vY=0;speed=0;camY=camDist=null
}
function exitWater(){
 castLine=null;trip=null
 gear.showCast(null);shade.visible=true
 $('#waterUI').hidden=true
 $('#hud').classList.remove('panorama')
 camY=camDist=null
 player.rotation.y=yaw
 hero.update(time,phase,0,false,0,held)
 close();drawMap()
}
function startFish(k){
 if(onSea()||!nearCoast(k))return
 const t=C.cast(state,k)
 if(!t)return
 const q=C.locations[k]
 castLine=t
 if(state.sea.pin===k)state.sea.pin=''
 player.position.set(q.x,floor(q.x,q.z),q.z)
 enterWater(q.title)
 player.rotation.y=k==='shore'?PI/2:PI
 $('#angler').classList.remove('strike')
 $('#bite').textContent='Следи за поплавком…'
 $('#hooktime i').style.width='0%'
 $('#pull').textContent='Подсечь'
 tone(330,.16)
}
function hookFish(){
 if(!castLine)return
 const t=castLine,early=t.elapsed<t.bite
 const result=C.hook(state,t)
 exitWater()
 if(!result){tone(190);notify(early?'Слишком рано! Дождись сигнала «Клюёт!»':'Рыба сорвалась. Попробуй ещё раз.');return}
 const {id,qty,xp,bonus,first:newKind}=result
 tone(690);tone(890,.17,.12)
 changed(C.species[id][0]+' +'+qty+' '+icon('fish')+(bonus?' · Альбом собран! +350 мон.':newKind?' · Новый вид!':'')+' · +'+xp+' опыта',award(state,xp,bonus))
}
function embark(){
 if(onSea()||!C.built(state,'boat')||!['shore','boat','reef'].some(nearCoast))return
 const west=!nearCoast('reef')
 trip={origin:west,west,elapsed:0,distance:0,arriving:false}
 enterWater(west?'К Янтарному острову':'В бухту Новикса')
 shade.visible=false;tone(310)
}
function land(){
 const k=trip.origin?'reef':'shore',q=C.locations[k]
 player.position.set(q.x,floor(q.x,q.z),q.z)
 yaw=k==='reef'?0:-PI/2;pitch=.21
 if([k,'boat'].includes(state.sea.pin))state.sea.pin=''
 exitWater();notify(q.title);tone(610)
}
function stepWater(dt){
 if(trip){
  trip.elapsed+=dt
  if(trip.elapsed>=3.8)return land()
  trip.arriving=trip.elapsed>=1.9
  trip.west=trip.arriving?!trip.origin:trip.origin
  trip.distance=8*(trip.arriving?3.8-trip.elapsed:trip.elapsed)
  hero.update(time,phase,0,false,0,-1)
  return
 }
 const t=castLine
 t.elapsed+=dt
 if(t.elapsed>=t.end)return hookFish()
 const biting=C.nibble(t)
 if(biting&&!t.signal){
  t.signal=true;tone(790,.13);tone(1090,.13,.11)
  $('#angler').classList.add('strike');$('#bite').textContent='Клюёт!'
  $('#pull').textContent='Подсечь!'
 }
 if(biting)$('#hooktime i').style.width=(t.end-t.elapsed)*100/(t.end-t.bite)+'%'
 hero.update(time,phase,0,false,(1-clamp(t.elapsed/.39))*.41+(biting?.023*sin(time*17):0),3)
}
function waterView(){
 player.visible=true
 if(trip){
  const b=gear.ferry.position
  camera.position.set(b.x+(trip.west?1.5:5),b.y+3.01,b.z+(trip.west?5:-1))
  camera.lookAt(b.x,b.y+1.24,b.z)
 }else{
  const west=castLine.place==='shore',p=player.position
  camera.position.set(p.x+(west?4.15:3.47),p.y+3.8,p.z+(west?3.47:-4.15))
  camera.lookAt(p.x+(west?-1.47:.18),p.y+.55,p.z+(west?.18:1.47))
 }
 camera.updateMatrixWorld()
}
function companionSpace(x,z,px,pz){
 if(!pier(x,z)&&!onBridge(x,z)&&!eastBridge(x,z)&&coast(x,z)<.57)return false
 if(Math.abs(floor(x,z)-floor(px,pz))>.45)return false
 if(obstacles.some(o=>o.g?.visible!==false&&(x-o.x)**2+(z-o.z)**2<(o.r+.4)**2))return false
 if(buildings.some(b=>Math.abs(x-b.x)<b.hx+.4&&Math.abs(z-b.z)<b.hz+.4))return false
 return ![[site,'tent'],[mill,'mill'],[beacon,'beacon']].some(([q,k])=>(state[k]||state.stages[k])&&Math.abs(x-q.x)<2.78&&Math.abs(z-q.z)<2.47)
}
function displayWorld(dt){
 destinations3D.animate(Date.now())
 const driving=state.union.ride&&!onSea()&&!jobActive

 animateGarden(time,player.position)
 gear.sail(state,time,trip);gear.showCast(castLine,time)
 if(!onSea()){
  follow(dt);mark()
  if(driving){hero.sit(time);player.rotation.copy(transport.car.rotation)}
  renderer.render(scene,camera)
  if(driving)player.rotation.set(0,player.rotation.y,0,'YXZ')
  return
 }
 updateCameraTrees(new Set())
 waterView()
 if(!trip){renderer.render(scene,camera);return}
 const b=gear.ferry,point=player.position.clone(),a=player.rotation.y
 player.position.copy(b.position);player.position.y+=.688
 player.rotation.y=b.rotation.y
 renderer.render(scene,camera)
 player.position.copy(point);player.rotation.y=a
}

function resetInput(){
 cancelWork()
 keys={};turn=stick=null;joystick.x=joystick.z=0;dx=dz=0
 $('#stick i').style.transform='none';taps.clear();pinch=0
}
function close(){
 if(modal==='pause'&&!stops.size&&state.sound&&document.hasFocus())audio?.resume().catch(()=>{})
 if(modal==='arrival'&&state.arrival){delete state.arrival;state.lesson={}}
 modal='';$('#hud').inert=false;$('#veil').hidden=true;resetInput();save();updateHUD();nearest()}
function journeyPin(k){
 state.sea.pin='';state.union.pin=k
 close();drawMap()
 notify(k?'Путь · '+U.points[k].title:'Метка снята')
}
function rideCar(){
 if(!state.union.flags.cart)return
 state.union.ride=!state.union.ride
 if(state.union.ride){first=false;air=vY=0;pitch=max(pitch,.29)}
 close();notify(state.union.ride?'Электрокар · управление как при ходьбе':'Ты вышел из электрокара')
}
function travelTo(k){
 if(!U.ready(state)||!['quay','coral','mist'].includes(k)||!['quay','coral','mist'].some(journeyHere))return
 const q=U.points[k],z=q.z+(k==='quay'?-3.02:3.05)
 state.union.ride=false
 player.position.set(q.x,floor(q.x,z),z)
 yaw=k==='quay'?PI:0;pitch=.21;camDist=camY=null;air=vY=0
 player.rotation.y=yaw
 journeyPin(k);tone(720)
}
function tradeAction(k,id){
 if(!journeyHere(k)||modal!=='journey-'+k)return
 const result=U.transact(state,k,id)
 if(!result)return
 const u=state.union
 if(u.pin===k)u.pin=''
 if(u.tour)u.pin=u.tour.stops[u.tour.step]||'hotel'
 else if(id.startsWith('load')){u.pin='port';first=false;pitch=max(pitch,.29)}
 if(['farm','hotel','cart','press','sky','quay','inn','art','season'].includes(id)||id.startsWith('plant')||id.startsWith('reap'))refreshTown()
 tone(680)
 close();changed(result.label,result.levels)
 if(id==='union'||id==='finish'||id==='unload'||id==='cancel'||id==='style'||id==='reap'||id==='abort'||id==='ship'||id==='season'||['kitchen','bed','display','extra'].includes(id))open('journey-'+k)
 else if(id.startsWith('plant')||id.startsWith('reap')||['buywood','buyrock','sell','cook','juice','gift','gear','boxes','smoke','auto','barter','can','extract','dine'].includes(id))open('journey-'+k)
}
function walkCave(x,y){
 const k=modal.slice(8)
 if(k==='hollow'&&!C.built(state,'span'))return
 if(!journeyHere(k)||!U.explore(state,k,x,y))return
 if(state.union.flags[k]){
  state.union.pin=''
  replaceScenery()
  tone(800);changed(k==='grotto'?'Найдены семена · +80 монет':'Найден атлас · +250 монет')
 }
 save();open(modal)
}

let replayPage=1
function open(id){
 modal=id;$('#hud').inert=true;resetInput();$('#veil').hidden=false
 let block=$('#content');block.replaceChildren();$('#panel').scrollTop=0
 $('#heading').innerHTML=panelHeader($('#panel'),id)
 const title=t=>$('#panelTitle').textContent=t
 const add=(html)=>{let el=document.createElement('div');el.innerHTML=html;block.append(...el.childNodes)}
 const p=t=>add('<p>'+t+'</p>')
 function btn(t,fn,primary=false,disabled=false){
 let b=document.createElement('button');b.innerHTML=t;b.onclick=fn;b.disabled=disabled
 b.className=primary?'primary':'option'
 if(/^(Выбросить|Сбросить|Начать заново)/.test(t))b.className='destructive'
 else if(!primary&&/^(Вернуться|В игру$|К (архипелагу|поселению|торговцу)|В рюкзак$|Рыбалка и стройки$)/.test(t))b.className='backLink'
 block.append(b)
 }
 const heading=(sym,text)=>add('<div class="sectionLabel">'+icon(sym)+text+'</div>')
 const showItems=()=>add('<div class="items">'+inventory()+'</div>')
 const journey=k=>btn(icon(U.points[k].icon)+({mill:'Тара для экспорта',town:'Хартия и туры',room:'Обустройство и кухня',port:'Урожай и морская торговля',beacon:'Экскурсии'}[k]||'Архипелаг'),()=>open('journey-'+k))
 if(id==='union'||id==='atlas'||id==='recipes'||id.startsWith('journey-')){
  journeyPanel(id,{s:state,btn,title,heading:(sym,text)=>add('<div class="sectionLabel">'+icon(sym)+text+'</div>'),add,p,open,here:journeyHere,pin:journeyPin,commit:tradeAction,travel:travelTo,ride:rideCar,meters})
  return
 }
 if(id==='arrival'){
  const page=(state.arrival||replayPage)-1
  title('После шторма')
  add(prologue(page))
  if(page<2)btn('Дальше →',()=>{
   if(state.arrival){state.arrival++;save()}else replayPage++
   open('arrival')
  },true)
  else btn(state.arrival?'Начать обучение':'К обучению',()=>state.arrival?close():open('training'),true)
  if(state.arrival){
   if(page<2)btn('Сразу к обучению',close)
   btn('Играть без подсказок',()=>{delete state.arrival;close()})
  }else btn('В игру',close)
  return
 }
 if(id==='training'){
  title('Первые шаги')
  p('Твоя цель — зажечь маяк и снова связать три острова. Начни с лагеря и первого заказа.')
  for(const [sym,name,hint] of [
   ['hero','Движение и обзор',touch?'Слева двигай джойстик, справа веди пальцем по миру.':'Двигайся на WASD или стрелках. Для обзора зажми кнопку мыши и веди в сторону.'],
   ['wood','6 дерева и 3 камня','Подойди к брёвнам, пальме или валуну. '+(touch?'Нажми жёлтую кнопку':'Нажми E')+' один раз и дождись конца сбора. Инструмент выбирается сам.'],
   ['tent','Красный флаг','Поставь палатку. Если рюкзак заполнится, передай часть материалов у флага.'],
   ['coin','Торговец','На причале под полосатым навесом прими первый заказ. Золотая метка на мини-карте указывает путь.'],
   ['ship','Карта капитана','Открой «Архипелаг» и отметь грот, чтобы найти семена для фермы.']
  ]){heading(sym,name);p(hint)}
  if(!state.intro){
   btn(state.lesson?'Продолжить обучение':'Включить обучение',()=>{
    state.lesson??={};state.union.pin=state.sea.pin='';state.town.track=false;close()
   },true)
   if(state.lesson){
    if(!state.lesson.look||!state.lesson.walk)btn('Перейти к сбору',()=>{state.lesson={walk:true,look:true};close()})
    btn('Выключить обучение',()=>{delete state.lesson;close()})
   }
  }else btn('Открыть архипелаг',()=>open('union'),true)
  btn('Управление',()=>open('help'))
  return
 }
 if(id=='pause'){
 audio?.suspend().catch(()=>{})
 title('Пауза')
 btn('Вернуться в игру',close,true)
 if(watch){
  btn('Смотреть рекламу · <strong>+30 монет</strong>',watch)
  if(adMessage)p(adMessage)
 }
 btn(icon('ship')+'Предыстория · После шторма',()=>{replayPage=1;open('arrival')})
 btn(icon('hero')+'Обучение · Первые шаги',()=>open('training'))
 btn(icon('ship')+'Союз трёх островов',()=>open('union'))
 btn('Рыбалка и стройки',()=>open('sea'))
 btn('Люди бухты · Поселение',()=>open('town'))
 btn('Дневник острова',()=>open('chapter'))
 btn('Управление',()=>open('help'))
 btn('Камера <strong>'+(first?'От первого лица':'От третьего лица')+'</strong>',()=>{view();open(id)})
 btn('Звук <strong>'+(state.sound?'Вкл.':'Выкл.')+'</strong>',()=>{state.sound=!state.sound;enableAudio();tone();save();open(id)})
 if(gl)btn('Графика <strong>'+({auto:'Авто',low:'Экономная',high:'Высокая'})[state.quality]+'</strong>',()=>{state.quality=({auto:'high',high:'low',low:'auto'})[state.quality];resize();save();open(id)})
 btn('Вернуться на пляж',()=>{state.union.ride=false;player.position.set(0,floor(0,4),4);air=vY=0;yaw=0;pitch=.218;zoom=5.94;first=false;player.rotation.y=0;camY=camDist=null;close()})
 btn('Начать заново',()=>open('reset'))
 add('<small>Island Tycoon • Novix • v1.2.3<br>'+(canSave?'Прогресс сохраняется в этом браузере':'Автосохранение недоступно')+'</small>')
 }else if(id=='reset'){
 title('Новая игра');p('<strong>Прогресс будет удалён.</strong> Ты потеряешь постройки, ресурсы и улучшения на острове.')
 btn('Продолжить текущую игру',close,true);btn('Сбросить прогресс',()=>{state=newAdventure();particles.forEach(o=>scene.remove(o.m));particles=[];first=false;pitch=.218;zoom=5.94;yaw=0;tool=held=0;air=vY=0;camY=camDist=null;spawn();resize();close();drawMap();open('arrival')})
 }else if(id=='help'){
 title('Управление')
 p('<strong>Телефон</strong><br>Слева двигай джойстик. Для бега отклони его до края. Веди пальцем по миру, чтобы осмотреться. Двумя пальцами меняй расстояние до героя.')
 p('Жёлтая кнопка выполняет действие рядом с объектом. Кнопка со стрелкой отвечает за прыжок.')
 p('<strong>Компьютер</strong><br>WASD или стрелки — движение, Shift — бег, пробел — прыжок, E — действие. Вращай камеру с зажатой кнопкой мыши. Колёсико меняет расстояние.')
 add('<div class="keyGrid">'+[['V','Камера'],['B','Рюкзак'],['M','Карта'],['J','Задание'],['G','Архипелаг'],['P','Навыки'],['N','Поселение'],['F','Рыбалка'],['Esc','Пауза']].map(([key,label])=>'<span><kbd>'+key+'</kbd>'+label+'</span>').join('')+'</div>')
 p('Нажми действие один раз. Герой сам сделает серию ударов. Повторное нажатие или отход от цели отменяет добычу.')
 btn('В игру',close,true)

 }
 function orderCard(k){
  const job=request(state,k)
  if(!job)return
  const allowed=permitted(state,k),place=sites[k]?k:'shop',here=nearSite(place)
  heading(sites[k]?symbols[k]:'ship',job.name)
  if(sites[k]?.length>1)add('<div class="stageRail">'+sites[k].map((x,i)=>'<i class="'+(i<=job.stage?'filled':'')+'"></i>').join('')+'</div>')
  add(bill(keysList.filter(n=>job.total[n]),job.due,job.total,n=>state[n],names))
  add('<div class="reward">Награда <strong>+'+job.xp+' опыта</strong>'+(job.bonus?'<strong>+'+job.bonus+' мон.</strong>':'')+'</div>')
  if(!allowed){p('Сначала выполни задание «'+story.find(x=>x[0]===current(state))[1]+'».');return}
  if(!here){
   p((place==='shop'?'До торговца на причале ':'До места строительства ')+meters(destinations[place])+'.')
   return
  }
  if(job.canGive)add('<div class="items"><span>Внести</span>'+items(job.offer)+'</div>')
  const label=!job.canGive?'Собери материалы':!job.complete?'Передать часть':!sites[k]?'Сдать заказ':k==='tent'?'Поставить палатку':k==='beacon'&&job.stage===2?'Зажечь маяк':'Завершить этап'
  btn(label,()=>give(k,job.stage),true,!job.canGive)
  const delivery=supplies(state,k)
  if(delivery){
   add('<small>Порт доставит недостающее прямо на стройку. Дерево × '+delivery.wood+' · Камень × '+delivery.rock+'. Цена включает оплату этапа.</small>')
   btn('Заказать и завершить · '+delivery.total+' мон.',()=>give(k,job.stage,true),false,state.coin<delivery.total)
  }
  if(!job.complete)add('<small>Можно приносить материалы частями. Сданное хранится на месте.</small>')
 }
 function storyCard(){
  const g=current(state),idx=story.findIndex(x=>x[0]===g)
  title('Огни архипелага')
  add('<div class="storyLead"><div>'+icon(symbols[g])+'</div><div><small>'+(idx<10?'Глава 1 · Задание '+(idx+1)+' из 10':'Глава 1 завершена')+'</small><h3>'+story[idx][1]+'</h3></div></div>')
  p(story[idx][2])
  if(!state.beacon&&(state.union.pin||state.town.track||state.sea.pin))btn('Следить за первой главой',()=>guide(false),true)
  if(sites[g])orderCard(g)
  if(g==='plans'){
   for(let [i,q] of plans.entries())add('<div class="listLine">'+q.name+'<strong>'+(state.plans.includes(i)?'Найден':meters(q))+'</strong></div>')
  }
  if(g==='order'||g==='freight')orderCard('order')
  if(['tools','intro','free'].includes(g)){
   if(nearSite('shop'))btn('К торговцу',()=>open('shop'),true)
   else p('До торговца '+meters(shop)+'.')
  }
  btn(icon('fish')+'Рыбалка и стройки',()=>open('sea'))
  btn(icon('ship')+'Архипелаг · 8 глав',()=>open('union'))
  btn(icon('map')+'Карта островов',()=>open('map'))
  btn(icon('town')+'Поселение',()=>open('town'))
  btn(icon('quest')+'Все задания главы',()=>open('chapter'))
  if(state.orders)btn(icon('ship')+'Рейсы капитана',()=>open('daily'))
  btn('Управление',()=>open('help'))
 }
 if(id==='welcome'){
  title('Дом готов!')
  heading('people','Теперь можно нанимать жителей')
  p('В доме есть свободная комната. Пригласи Тима или Раду. Они помогут собрать материалы для новых построек.')
  btn('Знакомство с жителями',()=>open('people'),true)
  btn('Поселение',()=>open('town'))
  btn('Продолжить первую главу',()=>guide(false))
 }else if(id==='sea'||id==='album'||Object.hasOwn(C.locations,id)){
  coastMenu(id,{s:state,open,close,add,title,btn,p,heading,changed,tone,near:nearCoast,meters,refresh:refreshTown,pin:pinCoast,fish:startFish,sail:embark})
  if(['forge','hut','mine','shoppe'].includes(id)&&C.built(state,id))btn('Производство и туры',()=>open('journey-'+id))
 }else if(['town','people','supply','ranks','vwork'].includes(id)||id.startsWith('member')){
  villagePanel(id,{s:state,open,close,add,title,btn,p,heading,changed,tone,near:inSquare,meters,atPerson:nearWorker,
   refresh:refreshTown,celebrate:showTown,guide})
  if(id==='town')journey('town')
 }else if(id==='quest'){
  storyCard()
 }else if(id==='chapter'){
  title('Дневник острова')
  const idx=story.findIndex(x=>x[0]===current(state))
  add(metrics(['Задания',idx+' / 10'],['Глава','Огни архипелага']))
  add('<ol class="chapters">'+story.slice(0,10).map(([k,t],i)=>'<li class="'+(i<idx?'complete':i===idx?'active':'')+'"><i>'+(i<idx?'✓':i+1)+'</i>'+icon(symbols[k])+t+'</li>').join('')+'</ol>')
  btn('Текущее задание',()=>open('quest'),true)
  btn('Развитие поселения',()=>open('town'))
 }else if(id==='map'){
  title('Карта островов')
  btn('Архипелаг · выбрать место',()=>open('atlas'))
  add('<canvas width="620" height="760" id="large"></canvas>');drawMap(true)
  p('Золотое кольцо отмечает цель. Белая стрелка показывает направление взгляда.')
  add('<div class="legend">'+[['town','Площадь'],['home','Лагерь'],['coin','Торговец'],['hammer','Стройка'],['chest','Чертёж'],['beacon','Маяк'],['rock','Камни'],['fish','Рыбалка'],['ore','Медь'],['amber','Янтарь'],['cedar','Кедр']].map(([k,t])=>'<span>'+icon(k)+t+'</span>').join('')+'</div>')
  add('<div class="crew-key">'+V.crew.map(v=>'<span style="color:'+v.color+'">● '+v.name+'</span>').join('')+'</div>')
  btn('Рыбалка и стройки',()=>open('sea'))
  btn('Поселение',()=>open('town'))
  btn('К заданию',()=>open(townGoal()?'town':'quest'))
 }else if(id==='bag'){
  title('Рюкзак')
  btn('Урожай и товары',()=>open('atlas'))
  showItems()
  add(net(state))
  btn(icon('fish')+'Рыбалка и стройки',()=>open('sea'))
  const filled=state.wood+state.rock
  add('<div class="capacity"><div><b>Занято '+filled+' из '+cap()+'</b><span>Уровень '+(state.bag+1)+'</span></div><i><em style="width:'+min(100,filled/cap()*100)+'%"></em></i></div>')
  if(!room(state))p('Рюкзак полон. Отнеси ресурсы на стройку или торговцу. Материалы можно сдавать частями.')
  btn(icon('hero')+'Навыки <strong>'+points(state)+' очк.</strong>',()=>open('skills'),!!points(state))
  p('Топор и кирка • Ур. '+(state.tool+1)+'<br>Обычная добыча даёт '+(3+state.tool+(C.built(state,'forge')?2:0))+' ед. На Южном мысе можно добыть '+(6+state.tool+(C.built(state,'forge')?2:0))+' ед. Брёвна дают 2 ед.')
  btn(icon('map')+'Посмотреть карту',()=>open('map'))
  for(let k of ['wood','rock'])if(state[k]>0)btn('Выбросить 1 ед. '+(k=='wood'?'дерева':'камня')+icon(k),()=>{state[k]--;save();updateHUD();open(id)})
 }else if(id==='skills'){
  title('Навыки героя')
  add(metrics(['Уровень',level(state)+' / 50'],['Свободные очки',points(state)]))
  p('За каждый уровень ты получаешь 1 очко навыков и 10 монет.')
  for(const [k,[label,info,img]] of Object.entries(skills)){
   const n=state.perks[k]||0
   btn(icon(img)+'<div class="skill"><b>'+label+' · '+n+'/10</b><small>'+info+'</small></div><strong>'+(n===10?'✓':'+1')+'</strong>',()=>{
    if(train(state,k)){tone(680);changed('Навык улучшен');open(id)}
   },false,!points(state)||n===10)
  }
  btn('В рюкзак',()=>open('bag'))
 }else if(id==='daily'){
  title('Рейсы капитана')
  add('<div class="stamps">'+voyages.map((v,i)=>'<i class="'+(i<state.stamps?'sealed':i===state.stamps?'today':'')+'">'+(i<state.stamps?'✓':i+1)+'</i>').join('')+'</div>')
  if(state.stamps>=7){
   heading('ship','Почётный капитан')
   p('Семь рейсов завершены! За прямую продажу ресурсов ты навсегда получаешь на 15% больше монет.')
  }else{
   p('Собери семь печатей и получи постоянную надбавку 15% к цене продажи. Торговец даёт одну печать за рейс в день. Пропущенные дни ничего не обнуляют.')
   if(!state.orders)p('Сначала выполни первый заказ на причале.')
   else if(dailyReady(state))orderCard('daily')
   else p('Сегодняшняя печать получена. Следующий рейс откроется завтра по времени устройства.')
  }
  if(nearSite('shop'))btn('Обычные заказы',()=>open('order'))
  else btn('На карте',()=>open('map'))
 }else if(id==='shop'){
  title('Торговец')
  add(metrics(['Кошелёк',state.coin+' мон.'],['Заказы',state.orders],['Надбавка','+'+saleBonus(state)+'%']))
  journey('port')
  if(!state.tent)p('«Сначала разбей лагерь у флага. Я придержу для тебя заказ на ремонт причала».')
  if(state.tent&&!state.intro){
   p('«Шторм погасил огонь на Южном мысе. Без него суда обходят бухту. Поможешь починить причал? Я заплачу за работу и отмечу на карте сундуки мастера».')
   btn('Принять первый заказ',()=>{const trained=!!state.lesson;delete state.lesson;state.intro=true;replaceScenery();changed('Сундуки отмечены на карте',award(state,12));open('order')
    if(trained){
     title('Обучение пройдено!')
     p('«Спасибо, моряк! Починим причал — сможем принять первый груз. А если пойдёшь к водопаду, загляни в грот. Капитан прятал там семена».')
     btn('Отметить грот на карте',()=>journeyPin('grotto'))
    }},true)
  }
  if(state.intro){
   heading('quest','Дела порта')
   btn(icon('quest')+(state.orders?'Заказ порта':'Первый заказ')+'<span>+'+request(state,'order').bonus+' мон.</span>',()=>open('order'),current(state)!=='tools')
   if(state.orders)btn(icon('ship')+'Рейсы капитана <strong>'+state.stamps+'/7</strong>',()=>open('daily'))
  }
  heading('bag','Обмен и снаряжение')
  showItems()
  btn(icon('axe')+'Улучшения',()=>open('upgrades'),current(state)==='tools')
  if(state.sea.fish)btn(icon('fish')+'Продать рыбу · '+state.sea.fish+' шт. <strong>+'+(state.sea.fish*8)+' мон.</strong>',()=>{
   if(!nearSite('shop'))return
   const earned=C.sellFish(state)
   if(earned){tone(580);changed('+'+earned+' монет');open('shop')}
  })
  heading('coin','Дерево и камень'+(saleBonus(state)?' · +'+saleBonus(state)+'%':''))
  const trade=(w,r)=>{let value=sell(state,w,r);if(value){tone(620);changed('+'+value+icon('coin'));open(id)}}
  for(let k of ['wood','rock']){
   let w=k=='wood'?1:0,r=1-w
   btn(icon(k)+'Продать 1 <strong>+'+saleValue(state,w,r)+' мон.</strong>',()=>trade(w,r),false,!state[k])
  }
  const value=saleValue(state,state.wood,state.rock)
  btn('Продать всё дерево и камень <strong>+'+value+' мон.</strong>',()=>trade(state.wood,state.rock),false,!value)
 }else if(id==='order'){
  title('Заказ порта')
  add(metrics(['Выполнено',state.orders],['Кошелёк',state.coin+' мон.']))
  orderCard('order')
  btn('Вернуться к торговцу',()=>open('shop'))
 }else if(id==='upgrades'){
  title('Мастерская');showItems()
  for(let [k,label,info,im] of [['tool','Топор и кирка','+1 к добыче и ускорение работы','axe'],['bag','Рюкзак','Ещё 8 мест для материалов','bag']]){
   const price=upgrades[k][state[k]],required=1+state[k]*2
   heading(im,label+' · Ур. '+(state[k]+1))
   if(price)p(info+'.')
   btn(!price?'Максимальный уровень':level(state)<required?'Доступно с уровня '+required:'Улучшить за '+price+' мон.',()=>{
    if(level(state)>=required&&buy(state,k)){tone(740);changed(label+' · Ур. '+(state[k]+1));open(id)}
   },true,!price||state.coin<price||level(state)<required)
  }
  btn('Вернуться к торговцу',()=>open('shop'))
 }else if(id==='victory'){
  title('Маяк зажжён!')
  heading('beacon','Огни архипелага')
  p('Ты восстановил переправу и вернул свет на Южный мыс. Теперь торговец платит на 20% больше за продажу ресурсов.')
  btn('Посмотреть на маяк',showBeacon,true)
  btn('Развивать поселение',()=>open('town'))
  btn('Рейсы капитана',()=>open('daily'))
 }else if(sites[id]){
  const k=id
  title(k==='home'&&!state.home?'Лагерь':names[k])
  if(state[k]){
   if(['home','mill','beacon'].includes(k))journey(k==='home'?'room':k)
   if(k==='mill'){
    p('Лесопилка выпускает 1 ед. дерева каждые '+Number(sawSeconds(state).toFixed(2)).toLocaleString('ru-RU')+' сек. игры.')
    const count=min(room(state),state.milled)
    p('На складе <strong>'+state.milled+' / 12</strong>')
    if(nearSite('mill'))btn(!room(state)?'Рюкзак полон':'Забрать древесину · '+count,()=>{
     const take=min(room(state),state.milled)
     if(!take)return
     state.wood+=take;state.milled-=take;changed('+'+take+icon('wood'));open(id)
    },true,!count)
   }else if(k==='home'){
    p('Твой дом · Жители '+V.population(state)+' / '+V.beds(state))
    btn(icon('town')+'Поселение',()=>open('town'),true)
   }
   else if(k==='beacon'){
    p('Сигнальная башня действует. Прямая продажа ресурсов приносит на 20% больше.')
    btn('Посмотреть на маяк',showBeacon,true)
   }
  }else if(k==='home'&&current(state)!=='home'){
   p('Палатка установлена. Для строительства дома нужно выполнить заказ, улучшить инструменты и найти три чертежа.')
   p(story.find(x=>x[0]===current(state))[2])
  }else orderCard(k)
  btn('Текущее задание',()=>open('quest'))
  btn('Открыть карту',()=>open('map'))
 }
}

const mapPic=document.createElement('canvas'),unit=5.32
mapPic.width=620;mapPic.height=760
const mapX=x=>310+(x-29)*unit,mapZ=z=>380+(z-16)*unit
{
 const c=mapPic.getContext('2d')
 for(let j=0;j<760;j+=2)for(let i=0;i<620;i+=2){
  let x=(i-310)/unit+29,z=(j-380)/unit+16,f=coast(x,z)
  c.fillStyle=f< -4?'#199bbd':f< -1.4?'#2ac0cf':f<0?'#84e5e0':f<3.6||trail(x,z)<1.17?'#ffe39c':x>=45?'#a1a745':z>37?'#55b875':ground(x,z)>2.43?'#5baf4e':'#8acc5b'
  c.fillRect(i,j,2,2)
 }
 c.fillStyle='#986340';c.fillRect(mapX(-13.85),mapZ(shop.z-1.77),12.73*unit,3.54*unit)
 c.fillRect(mapX(-13.1),mapZ(2.72),6.8*unit,2.86*unit)
 c.fillRect(mapX(63.57),mapZ(18.79),2.86*unit,6.86*unit)
}
function drawMap(big=false){
 let el=$(big?'#large':'#radar'),c=el.getContext('2d'),n=el.width/2,h=el.height/2,p=player.position
 let scale=big?unit:7.6,ox=big?29:p.x,oz=big?16:p.z
 let mx=x=>n+(x-ox)*scale,my=z=>h+(z-oz)*scale
 c.fillStyle='#199bbd';c.fillRect(0,0,n*2,h*2)
 c.drawImage(mapPic,mx(29-310/unit),my(16-380/unit),620*scale/unit,760*scale/unit)
 if(state.crossing){
  c.fillStyle='#a3572b';c.fillRect(mx(2.5),my(31),3*scale,16*scale)
  for(let i=0;i<16;i++){c.fillStyle='#ffc777';c.fillRect(mx(2.6),my(31+i),2.8*scale,.78*scale)}
 }
 if(C.built(state,'span')){
  c.fillStyle='#ffbc64';c.fillRect(mx(37),my(3.1),16.4*scale,3.2*scale)
 }
 for(let r of resources)if(r.g.visible){
  c.fillStyle=r.type==='amber'?'#ffcd26':r.type==='ore'?'#bd5525':r.type==='cedar'?'#0c5d4c':r.type=='rock'?'#757d89':r.type=='log'?'#b77134':'#308544'
  c.beginPath();c.arc(mx(r.x),my(r.z),r.type=='rock'?5:4,0,TAU);c.fill()
 }
 const w=waypoint(),all=[shop,site,mill,V.square,state.crossing?beacon:crossing]
 for(let k of ['shore','hut','span','forge','shoppe','mine','reef']){
  if(k==='span'&&C.built(state,k))continue
  if(!['shore','hut','span'].includes(k)&&!C.built(state,'span')&&!big)continue
  all.push(C.locations[k])
 }
 for(const k of ['grotto','farm','depot','hollow','hotel','sky','quay','coral','mist'])if(big||dist(p,U.points[k])<20)all.push(U.points[k])
 if(state.intro)plans.forEach((q,i)=>{if(!state.plans.includes(i))all.push(q)})
 if(big&&!state.crossing)all.push(beacon)
 for(let q of [...all.filter(q=>q!==w),w]){
  let x=mx(q.x),y=my(q.z),r=q.title&&big?12:big?16:18
  if(!big&&hypot(x-n,y-n)>n-r){
   if(q!==w)continue
   let a=Math.atan2(y-n,x-n);x=n+(n-r-8)*cos(a);y=n+(n-r-8)*sin(a)
  }
  c.save();c.translate(x,y)
  if(q===w){
   c.fillStyle='#103d51';c.beginPath();c.arc(0,0,r+8,0,TAU);c.fill()
   c.fillStyle='#ffda47';c.beginPath();c.arc(0,0,r+6,0,TAU);c.fill()
  }
  c.fillStyle=q.icon==='fish'?'#027592':q.title?'#ae531e':q===V.square?'#116ba5':q==shop?'#ee9221':q==site?'#df633e':q==beacon?'#cb3b23':q.name?'#007986':'#78472b'
  c.strokeStyle='white';c.lineWidth=2.8;c.beginPath();c.arc(0,0,r,0,TAU);c.fill();c.stroke()
  c.fillStyle='white'
  if(q.id){
   c.fillStyle='#ffed9f';c.font='900 17px Nunito, sans-serif';c.textAlign='center'
   c.fillText(({grotto:'◆',hollow:'◆',farm:'Ф',hotel:'О',sky:'★',quay:'В',depot:'Г',coral:'К',mist:'Т'})[q.id]||'•',0,6)
  }else if(q.icon==='fish'){
   c.beginPath();c.ellipse(2,0,7.3,4.7,0,0,TAU);c.fill()
   c.beginPath();c.moveTo(-2,0);c.lineTo(-8,-5);c.lineTo(-8,5);c.fill()
  }else if(q===V.square){
   c.fillRect(-10,-2,20,10);c.fillRect(-4,-7,8,7)
   c.fillStyle='#ffcb31';c.beginPath();c.moveTo(-8,-5);c.lineTo(0,-12);c.lineTo(8,-5);c.fill()
   c.fillStyle='#116ba5';c.fillRect(-2,1,4,7)
  }else if(q==site){c.fillRect(-8,-3,16,12);c.beginPath();c.moveTo(-12,-2);c.lineTo(0,-12);c.lineTo(12,-2);c.fill();c.fillStyle='#df633e';c.fillRect(-3,1,6,8)}
  else if(q==mill||q==crossing||q.title){c.rotate(.65);c.fillRect(-2,-6,5,18);c.fillRect(-10,-9,21,8)}
  else if(q===beacon){c.fillRect(-6,-4,12,14);c.fillRect(-8,-10,16,4)}
  else if(q.name){c.fillRect(-10,-8,20,5);c.fillRect(-10,-1,20,9)}
  else{c.beginPath();for(let i=0;i<10;i++){let a=PI*.2*i,r=i%2?6.6:13;c.lineTo(sin(a)*r,-cos(a)*r)}c.fill()}
  c.restore()
 }
 for(const a of residents.people){
  const x=mx(a.position.x),y=my(a.position.z)
  if(!big&&hypot(x-n,y-n)>n-7)continue
  if(hypot(x-mx(w.x),y-my(w.z))<(big?19:22))continue
  c.beginPath();c.arc(x,y,big?6:7,0,TAU);c.fillStyle=V.crew[a.i].color;c.fill();c.strokeStyle='#163952';c.lineWidth=2;c.stroke()
 }
 if(big){
  c.fillStyle='white';c.font='900 22px Nunito, sans-serif';c.textAlign='center'
  c.fillText('Бухта Новикса',120,102)
  c.fillText('Янтарный остров',493,137)
  c.fillText('Южный мыс',191,707)
  c.font='900 16px Nunito, sans-serif';c.fillText('Коралловый риф',378,661);c.fillText('Остров туманов',522,661)
  c.fillText('С',583,36)
 }
 c.save();c.translate(mx(p.x),my(p.z));c.rotate(-yaw)
 c.beginPath();c.moveTo(0,-21);c.lineTo(-14,15);c.lineTo(0,10);c.lineTo(14,15);c.closePath()
 c.strokeStyle='#123549';c.lineJoin='round';c.lineWidth=5;c.stroke();c.fillStyle='#fff';c.fill();c.restore()
}
const v=new T.Vector3()
function mark(){
 let q=waypoint(),r=dist(player.position,q),pin=$('#pin')
 if(q!==pinTarget){
  pinTarget=q
  pin.innerHTML='<i>'+icon(q.icon|| (q.g?(q.type==='rock'?'rock':'wood'):q===V.square?'town':q===shop?'coin':q===site?(state.tent?'home':'tent'):q===beacon?'beacon':q.name?'chest':'hammer'))+'</i><span></span>'
 }
 v.set(q.x,floor(q.x,q.z)+(q===shop?3.7:q===beacon?6:3)+.12*sin(time*2.7),q.z).project(camera)
 pin.hidden=r<(q.g?1.5:3.1)||v.z>=1||v.z<=-1||Math.abs(v.x)>.92||v.y>.72||v.y<-.72
 if(!pin.hidden){
  pin.style.left=(50+50*v.x)+'%';pin.style.top=(50-50*v.y)+'%'
  const t=meters(q);if(pin.lastChild.textContent!=t)pin.lastChild.textContent=t
 }
}
function refreshTown(){
 replaceScenery()
 for(const b of buildings){
  if(Math.abs(player.position.x-b.x)<b.hx+.26&&Math.abs(player.position.z-b.z)<b.hz+.26){
   player.position.set(b.x,floor(b.x,b.z+b.hz+.65),b.z+b.hz+.65);air=vY=0;camY=camDist=null
  }
 }
}
function guide(on){
 state.union.pin=''
 state.sea.pin=''
 state.town.track=on;close();drawMap()
 notify(on?'Золотая метка ведёт на площадь':'Цель первой главы отмечена на карте')
}
function showTown(){
 close();panoramaTown=true;panoramaUntil=time+4.5
 $('#hud').classList.add('panorama')
}
function showBeacon(){
 panoramaTown=false
 close();panoramaUntil=time+5
 $('#hud').classList.add('panorama')
}
function endPanorama(){
 if(!panoramaUntil)return
 panoramaUntil=0;panoramaTown=false;$('#hud').classList.remove('panorama')
}
function view(){first=!first;pitch=first?.08:.218;notify(first?'Вид от первого лица':'Вид от третьего лица',1.25);save();updateHUD()}
function jump(){if(!state.union.ride&&!modal&&air<=0&&vY==0){vY=6.5;tone(240,.12)}}
set('#union',()=>open('union'))
$('#content').addEventListener('click',e=>{
 const seed=e.target.closest('[data-seed]')
 if(seed&&!seed.disabled&&modal==='journey-farm')return tradeAction('farm',seed.dataset.seed)
 const button=e.target.closest('[data-cell]')
 if(!button||button.disabled)return
 const n=U.mazes[modal.slice(8)]?.length
 if(n)walkCave(+button.dataset.cell%n,Math.floor(+button.dataset.cell/n))
})
set('#pause',()=>open('pause'));set('#close',close);set('#mini',()=>open('map'));set('#town',()=>open('town'));set('#quest',()=>open(questPanel()));set('#profile',()=>open('skills'));set('#mail',()=>open('daily'))
set('#fish',()=>open('sea'));set('#endCast',()=>{if(castLine)exitWater()});set('#pull',hookFish)
$('#endCast').innerHTML=icon('close')
set('#action',act);set('#camera',view);set('#jump',jump)
$('#veil').onclick=e=>{if(e.target==$('#veil'))close()}
document.addEventListener('keydown',e=>{
 if(stops.size)return
 if(panoramaUntil){endPanorama();return}
 if(e.ctrlKey||e.altKey||e.metaKey)return
 let k=e.code
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k))e.preventDefault()
 if(e.repeat)return
 if(trip){if(k==='Escape')land();return}
 if(castLine){
  if(k==='Escape')exitWater()
  if(k==='KeyE'||k==='Space')hookFish()
  return
 }
 if(k=='Escape')return modal?close():open('pause')
 if(modal&&U.mazes[modal.slice(8)]){
  const d={KeyW:[0,-1],KeyS:[0,1],KeyA:[-1,0],KeyD:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[k]
  if(d){const a=U.cave(state,modal.slice(8));walkCave(a.x+d[0],a.y+d[1]);return}
 }
 if(modal){if(k==='KeyG'&&modal==='union'||k==='KeyF'&&modal==='sea'||k=='KeyM'&&modal=='map'||k=='KeyB'&&modal=='bag'||k=='KeyJ'&&(modal=='quest'||modal=='town')||k=='KeyN'&&modal=='town'||k=='KeyP'&&modal=='skills')close();return}
 enableAudio();keys[k]=true
 if(k=='Space')jump()
 if(k=='KeyE')act()
 if(k=='KeyV')view()
 if(k==='KeyG')open('union')
 if(k=='KeyB')open('bag')
 if(k=='KeyM')open('map')
 if(k=='KeyJ')open(questPanel())
 if(k==='KeyF')open('sea')
 if(k=='KeyN')open('town')
 if(k=='KeyP')open('skills')
 if(/^Digit[1-5]$/.test(k))select(+k.slice(-1)-1)
})
document.addEventListener('keyup',e=>keys[e.code]=false)
window.addEventListener('blur',()=>{resetInput();audio?.suspend().catch(()=>{});save()})
window.addEventListener('focus',()=>{if(!stops.size&&state.sound&&modal!=='pause')audio?.resume().catch(()=>{})})
function sleep(){
 if(sleeping)return
 stopFor('hidden',true);save();sleeping=true
}
function returnToIsland(){
 const earnings=V.resume(state)
 sleeping=false;stopFor('hidden',document.hidden);save()
 if(keysList.some(k=>earnings[k])){
  if(modal&&['town','supply','vwork'].includes(modal))open(modal)
  notify('На складе '+items(earnings,true),4.4)
 }
}
window.addEventListener('pagehide',sleep)
window.addEventListener('pageshow',()=>{if(sleeping&&!document.hidden)returnToIsland()})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)sleep()
 else if(sleeping)returnToIsland()
})
document.addEventListener('contextmenu',e=>e.preventDefault())
document.addEventListener('pointerdown',enableAudio,{capture:true})
document.addEventListener('wheel',endPanorama)
const stickEl=$('#stick')
function joystickAt(e){
 let r=stickEl.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2
 let k=max(r.width*.326,hypot(x,z))
 joystick.x=x/k;joystick.z=z/k
 $('#stick i').style.transform='translate('+joystick.x*r.width*.29+'px,'+joystick.z*r.width*.29+'px)'
}
stickEl.onpointerdown=e=>{if(stick===null){stick=e.pointerId;stickEl.setPointerCapture(stick);joystickAt(e)}}
stickEl.onpointermove=e=>{if(e.pointerId===stick)joystickAt(e)}
stickEl.onpointerup=stickEl.onpointercancel=stickEl.onlostpointercapture=e=>{if(e.pointerId==stick){stick=null;joystick.x=joystick.z=0;$('#stick i').style.transform='none'}}
function gap(){const [a,b]=taps.values();return hypot(a.x-b.x,a.y-b.y)}
canvas.onpointerdown=e=>{
 if(onSea())return
 if(panoramaUntil){endPanorama();return}
 if(modal)return
 canvas.setPointerCapture(e.pointerId);taps.set(e.pointerId,{x:e.clientX,y:e.clientY,moved:0,at:time})
 if(taps.size==1)turn=e.pointerId
 else{pinch=gap();for(let t of taps.values())t.moved=99}
}
canvas.onpointermove=e=>{
 const b=taps.get(e.pointerId);if(!b)return
 const x=e.clientX-b.x,y=e.clientY-b.y
 b.x=e.clientX;b.y=e.clientY;b.moved+=hypot(x,y)
 if(taps.size>1){let l=gap();zoom=clamp(zoom+(pinch-l)*.017,3.4,8.5);pinch=l;return}
 if(e.pointerId===turn){
 let sens=(e.pointerType=='mouse'?.005:.007)
 if(coaching()&&b.moved>20&&!state.lesson.look){state.lesson.look=true;updateHUD();save()}
 yaw-=x*sens;pitch=clamp(pitch+y*sens*.7,first?-1.27:-.32,1.18)
 }
}
canvas.onpointerup=canvas.onpointercancel=e=>{
 let t=taps.get(e.pointerId)
 if(e.type=='pointerup'&&t?.moved<9&&time-t.at<.46&&target)act()
 taps.delete(e.pointerId);turn=taps.size?taps.keys().next().value:null
}
canvas.onwheel=e=>{zoom=clamp(zoom+e.deltaY*.005,3.4,8.5)}
function move(dt){
 const key=(a,b)=>keys[a]||keys[b]?1:0
 let x=key('KeyD','ArrowRight')-key('KeyA','ArrowLeft')+joystick.x,z=key('KeyS','ArrowDown')-key('KeyW','ArrowUp')+joystick.z
 let f=(state.union.ride?1.83:1)*speedFactor(state)*(keys.ShiftLeft||keys.ShiftRight||hypot(joystick.x,joystick.z)>.86?6.6:3.64)/max(1,hypot(x,z))
 let k=1-Math.exp(-dt*(state.union.ride?8:19))
 dx=mix(dx,(cos(yaw)*x+sin(yaw)*z)*f,k);dz=mix(dz,(-sin(yaw)*x+cos(yaw)*z)*f,k)
 let p=player.position,tx=p.x+dx*dt,tz=p.z+dz*dt
 if(!C.built(state,'span')&&tx>37.06&&tx<37.86&&Math.abs(tz-4.7)<1.86)tx=p.x<=37.46?37.06:37.86
 if(eastBridge(p.x,p.z)&&tx>37.45&&tx<52.6)tz=clamp(tz,3.35,6.05)
 if(state.crossing&&tz>31.5&&tz<45.15&&Math.abs(tx-4)<2.1&&onBridge(p.x,p.z)){
  tx=clamp(tx,2.65,5.35)
 }
 if(!onBridge(tx,tz)&&!eastBridge(tx,tz)&&!pier(tx,tz)&&coast(tx,tz)<-.41){
 if(pier(tx,p.z)||coast(tx,p.z)>=-.41)tz=p.z
 else if(pier(p.x,tz)||coast(p.x,tz)>=-.41)tx=p.x
 else{tx=p.x;tz=p.z}
 }
 if(!pier(tx,tz)&&pier(p.x,p.z)&&floor(p.x,p.z)-floor(tx,tz)>.7){tx=p.x;tz=p.z}
 for(let o of obstacles){
 if(o.g&&!o.g.visible)continue
 let r=o.r+(state.union.ride?.97:.28),l=hypot(tx-o.x,tz-o.z)
 if(o.x==shop.x&&o.z==shop.z){
 const cx=cos(.62),sx=sin(.62),a=(tx-shop.x)*cx-(tz-shop.z)*sx,b=(tx-shop.x)*sx+(tz-shop.z)*cx
 const pad=state.union.ride?.68:0
 if(Math.abs(a)<1.64+pad&&Math.abs(b)<1.11+pad){
 const u=1.64+pad-Math.abs(a),v=1.11+pad-Math.abs(b)
 if(u<v){tx+=Math.sign(a)*cx*u;tz-=Math.sign(a)*sx*u}
 else{tx+=Math.sign(b)*sx*v;tz+=Math.sign(b)*cx*v}
 }
 continue
 }
 if(l<r&&l>.00001&&!(o.type=='log'&&air>.69)){
 tx=o.x+(tx-o.x)*r/l;tz=o.z+(tz-o.z)*r/l
 }
 }
 for(const b of buildings){
  const pad=state.union.ride?1.06:.22,u=tx-b.x,w=tz-b.z,sx=b.hx+pad-Math.abs(u),sz=b.hz+pad-Math.abs(w)
  if(sx>0&&sz>0){
   if(sx<sz)tx+=(Math.sign(u)||1)*sx
   else tz+=(Math.sign(w)||1)*sz
  }
 }
 for(let [n,q] of [['tent',site],['mill',mill],['beacon',beacon]])if(state[n]||state.stages[n]){
 let a=tx-q.x,b=tz-q.z
 const rx=state.union.ride?3.29:2.57,rz=state.union.ride?3.05:2.26
 if(Math.abs(a)<rx&&Math.abs(b)<rz){
 if(rx-Math.abs(a)<rz-Math.abs(b))tx=q.x+Math.sign(a)*rx
 else tz=q.z+Math.sign(b)*rz
 }
 }
 if(!onBridge(tx,tz)&&!eastBridge(tx,tz)&&!pier(tx,tz)&&coast(tx,tz)<-.44){tx=p.x;tz=p.z}
 let velocity=hypot(tx-p.x,tz-p.z)/dt
 if(!x&&!z&&velocity<.02){dx=dz=0}
 if(velocity>.08&&!first&&!jobActive){
 let a=Math.atan2(p.x-tx,p.z-tz)-player.rotation.y
 player.rotation.y+=Math.atan2(sin(a),cos(a))*(1-Math.exp(-dt*(state.union.ride?9:16)))
 }
 if(first)player.rotation.y=yaw
 phase+=dt*(velocity*1.73+min(1,velocity)*2.58)
 speed=mix(speed,clamp(velocity/5.86),k)
 let old=floor(p.x,p.z),base=floor(tx,tz)
 air=max(0,air+dt*vY+(air>0?old-base:0));vY=air>0?vY-dt*17.9:0
 if(state.lesson&&!state.lesson.walk&&(x||z)&&coaching()){
  state.lesson.distance=(state.lesson.distance||0)+hypot(p.x-tx,p.z-tz)
  if(state.lesson.distance>=1.25){state.lesson.walk=true;updateHUD();save()}
 }
 p.set(tx,base+air,tz)
 shade.position.set(tx,base+.048,tz)
 shade.rotation.order='ZXY'
 shade.rotation.x=-PI/2-Math.atan((floor(tx,tz+.14)-floor(tx,tz-.14))/.28)
 shade.rotation.y=0;shade.rotation.z=Math.atan((floor(tx+.14,tz)-floor(tx-.14,tz))/.28)
 shade.material.opacity=clamp(1.05-air*.48,.18,1)
 if(jobActive)doWork(dt);else actionTime=max(0,actionTime-dt)
 if(state.union.ride&&!jobActive)hero.sit(time)
 else hero.update(time,phase,speed,air>0,sin(actionTime/.44*PI),held)
}
function blocksView(o,x,y,z){
 if(!o.g?.visible||o.type=='log'||Math.abs(x-o.x)>3.4)return false
 const h=y-o.g.position.y
 if(o.type=='palm'){
 const sweep=o.lean*sin(clamp(h/o.scale)*1.7)
 const r=h>o.scale-.9?o.scale*.46:o.r+.44
 return h<o.scale+1.6&&hypot(x-o.x-sweep*cos(o.angle),z-o.z-sweep*sin(o.angle))<r
 }
 if(o.type=='tree'||o.type==='cedar')return h<o.scale*1.3&&hypot(x-o.x,z-o.z)<(h>o.scale*.42?o.scale*.54:o.r+.35)
 return h<o.scale*1.28&&hypot(x-o.x,z-o.z)<o.r+.25
}
// Vegetation may occlude the hero, but must never force a first-person-like zoom.
const isCameraTree=o=>o.type==='tree'||o.type==='cedar'||o.type==='palm'
const fadedTrees=new Map(), fadedMaterials=new WeakMap()
function updateCameraTrees(next){
 let changed=false
 for(const [o,meshes] of fadedTrees){
  if(next.has(o))continue
  for(const [mesh,material] of meshes)mesh.material=material
  fadedTrees.delete(o);changed=true
 }
 for(const o of next){
  if(fadedTrees.has(o))continue
  const meshes=[]
  o.g.traverse(mesh=>{
   if(!mesh.isMesh||!mesh.material||Array.isArray(mesh.material))return
   const original=mesh.material
   let fade=fadedMaterials.get(original)
   if(!fade){
    fade=original.clone()
    fade.transparent=true;fade.opacity=.14;fade.depthWrite=false
    fadedMaterials.set(original,fade)
   }
   meshes.push([mesh,original]);mesh.material=fade
  })
  fadedTrees.set(o,meshes);changed=true
 }
 // The software renderer omits transparent static meshes; invalidate its cached view.
 if(changed&&!gl)refreshShadow()
}
function cameraTrees(p,cy,sx,dy,sz,distance){
 const next=new Set()
 for(const o of obstacles){
  if(!isCameraTree(o)||!o.g?.visible||hypot(o.x-p.x,o.z-p.z)>distance+4)continue
  for(let q=0;q<=distance+.16;q+=.16){
   const t=min(q,distance),x=p.x+sx*t,z=p.z+sz*t,y=cy+dy*t
   if(blocksView(o,x,y,z)||blocksView(o,x,y-.85*(1-t/Math.max(.001,distance)),z)){
    next.add(o);break
   }
  }
 }
 return next
}
let camY,camDist
function follow(dt){
 const zCenter=player.position.z>29?49:0
 const xCenter=player.position.x>36?61:0
 if(sun.target.position.z!==zCenter||sun.target.position.x!==xCenter){
  sun.position.x=xCenter-23;sun.target.position.x=xCenter
  sun.position.z=19+zCenter;sun.target.position.z=zCenter;refreshShadow()
 }
 if(panoramaTown&&panoramaUntil>time){
  updateCameraTrees(new Set())
  const angle=(panoramaUntil-time-2.25)*.153
  const distance=camera.aspect<1?22:11.5
  camera.position.set(16+distance*sin(angle),(camera.aspect<1?13:10.4)+angle,13.7+distance*cos(angle))
  camera.lookAt(16,5.1,13.1);camera.updateMatrixWorld()
  player.visible=true
  return
 }
 if(panoramaUntil>time){
  updateCameraTrees(new Set())
  const angle=(panoramaUntil-time-2.5)*.136
  camera.position.set(beacon.x+15.5*sin(angle),15.7+1.6*angle,beacon.z-15.5*cos(angle))
  camera.lookAt(beacon.x,7.8,beacon.z);camera.updateMatrixWorld()
  player.visible=true
  return
 }
 endPanorama()
 let p=player.position,h=p.y+(state.union.ride?(first?1.92:2.06):(first?1.58:1.855))
 camY=camY==null||Math.abs(camY-h)<.0001?h:mix(camY,h,1-Math.exp(-dt*16))
 let r=first?0:(zoom+(state.union.ride?1.05:0))*(camera.aspect<1?1.16:1),sx=sin(yaw)*cos(pitch),sz=cos(yaw)*cos(pitch),dy=sin(pitch)
 if(!first){
 for(let q=.38;q<r;q+=.22){
 let x=p.x+sx*q,z=p.z+sz*q,y=camY+dy*q
 if(y<max(.32,floor(x,z)+.29)||obstacles.some(o=>!isCameraTree(o)&&blocksView(o,x,y,z))||
 buildings.some(b=>Math.abs(x-b.x)<b.hx+.24&&Math.abs(z-b.z)<b.hz+.21&&y<(b.y??3.25)+b.h+.14)||
 [[site,'tent'],[mill,'mill'],[shop,'shop'],[beacon,'beacon']].some(([v,k])=>(state[k]||state.stages[k]||k=='shop')&&Math.abs(x-v.x)<(k=='shop'?1.7:2.65)&&Math.abs(z-v.z)<(k=='shop'?1.6:2.4)&&y<floor(v.x,v.z)+(k=='shop'?3:k=='beacon'?12:4.7))){r=max(.12,q-.19);break}
 }
 }
 camDist=camDist==null||r<camDist||r-camDist<.001?r:mix(camDist,r,1-Math.exp(-dt*6))
 player.visible=!first&&camDist>2.8
 updateCameraTrees(first?new Set():cameraTrees(p,camY,sx,dy,sz,camDist))
 camera.position.set(p.x+sx*camDist,camY+dy*camDist,p.z+sz*camDist)
 camera.rotation.order='YXZ';camera.rotation.set(-pitch,yaw,0)
 camera.updateMatrixWorld()
}
function step(dt){
 time+=dt;autoSave+=dt
 if(autoSave>3){save();autoSave=0;if(lastDay!==dayCode()){lastDay=dayCode();updateHUD()}}
 production(state,dt)
 C.produce(state,dt)
 V.advance(state,dt)
 residents.advance(state,player.position,dt,time)
 if(panoramaTown&&toastTime>time-dt)toastTime+=dt
 if(toastTime>0&&time>toastTime){$('#toast').classList.remove('up');toastTime=0}
 for(let o of resources)if(!o.g.visible&&o.ready<=Date.now()&&dist(player.position,o)>o.r+.55){
 o.g.visible=true;delete state.gathered[o.id];refreshShadow()
 }
 particles=particles.filter(o=>{
 o.life-=dt;o.vy-=11*dt;o.m.position.x+=o.vx*dt;o.m.position.z+=o.vz*dt;o.m.position.y+=o.vy*dt;o.m.rotation.z+=dt*8
 if(o.life<0){scene.remove(o.m);return false}return true
 })
 if(onSea())stepWater(dt);else move(dt)
 transport.update(state,player,time,onSea(),state.union.ride&&!onSea()&&!jobActive,dt,companionSpace)
}
let lastClock=0,previous=performance.now(),pausedFrame=false
function loop(now){
 const elapsed=(now-previous)/1000,dt=clamp(elapsed,.001,gl ? .1 : .24);previous=now
 if(!stops.size&&!sleeping&&now-lastClock>1000&&['journey-farm','journey-port','union'].includes(modal)){
  lastClock=now
  let ready=false
  for(const clock of document.querySelectorAll('#content [data-until]')){
   const seconds=U.remaining(+clock.dataset.until)
   if(!seconds)ready=true
   else clock.textContent=seconds+' с'
  }
  if(ready){
   const scroll=$('#panel').scrollTop
   open(modal);$('#panel').scrollTop=scroll
  }
 }
 if(!stops.size&&!sleeping&&(!modal||!pausedFrame)){
 if(!modal){let left=dt;while(left>.00001){let t=min(left,1/40);step(t);left-=t}}
 worldData.animate(time);scenery.animate(time);nearest()
 if(time-lastRadar>.07){drawMap();lastRadar=time}
 displayWorld(dt)
 pausedFrame=!!modal
 if(!modal&&elapsed<.5&&state.quality=='auto'&&gl){
 frames++;frameTimes+=elapsed
 if(frameTimes>=3){if(frames/frameTimes<31&&resFactor>.66){resFactor*=.82;resize()}frames=frameTimes=0}
 }
 }
 requestAnimationFrame(loop)
}
sdk=await connect(on=>stopFor('platform',on))
if(sdk?.adv)watch=rewardButton(sdk,on=>stopFor('video',on),
 ()=>{state.coin+=30;save();updateHUD()},
 ok=>{adMessage=ok?'Получено 30 монет':'Видео не завершено. Можно продолжать игру.';open('pause')})
updateHUD();nearest();drawMap();returnToIsland()
if(state.arrival)open('arrival')
loop(performance.now())
$('#start').hidden=true
sdk?.features.LoadingAPI.ready()
canvas.addEventListener('webglcontextrestored',()=>location.reload())

