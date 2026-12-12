import * as T from './lib/three.js'
import {icon} from './icons.js'
import {world,node,structure,site,shop,mill,ground,coast,trail,floor,pier,clamp,sin,cos,min,max,hypot,PI,TAU,mix,box} from './island.js'
import {explorer} from './hero.js'
const $=s=>document.querySelector(s), set=(id,fn)=>$(id).onclick=fn
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const canvas=$('#screen'),scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.055,220)
const key='novix-island-01',base=()=>({wood:0,rock:0,coin:0,xp:0,home:false,mill:false,tool:0,bag:0,x:0,z:4,yaw:0,first:false,gathered:{},sound:true,quality:'auto',milled:0})
let state=base(),canSave=true
try{Object.assign(state,JSON.parse(localStorage.getItem(key))||{})}catch{canSave=false}
const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'})
let renderer
if(gl){
 renderer=new T.WebGLRenderer({canvas,context:gl,alpha:false,antialias:true})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false
 renderer.outputColorSpace=T.SRGBColorSpace
}else{
 const {software}=await import('./software.js');renderer=software(canvas)
}
const sun=new T.DirectionalLight(0xffefd8,2.18);sun.position.set(-23,39,19);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-36,right:36,top:36,bottom:-36,near:1,far:110});sun.shadow.camera.updateProjectionMatrix()
sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00032;sun.shadow.normalBias=.028;sun.shadow.radius=2
scene.add(sun,new T.HemisphereLight(0xfffaff,0xffddb5,1.67))
const worldData=world(scene),{resources,obstacles}=worldData
const hero=explorer(scene),player=hero.root
player.traverse(o=>{o.castShadow=false;o.userData.hero=true})
const shadowImg=document.createElement('canvas');shadowImg.width=shadowImg.height=64
let ctx=shadowImg.getContext('2d'),grad=ctx.createRadialGradient(32,32,1,32,32,32)
grad.addColorStop(0,'rgba(28,21,24,0.65)');grad.addColorStop(.52,'rgba(28,25,26,0.35)');grad.addColorStop(1,'rgba(23,35,38,0)')
ctx.fillStyle=grad;ctx.fillRect(0,0,64,64)
const shade=new T.Mesh(new T.PlaneGeometry(1.48,1.02),new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(shadowImg),depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}))
scene.add(shade)
let houses={},target,tool=0,held=0,modal='',toastTime=0,time=0,phase=0,actionTime=0,air=0,vY=0,speed=0,dx=0,dz=0,yaw=state.yaw,pitch=.218,first=state.first,zoom=5.94,turn=null,stick=null,audio,pinch=0
let keys={},joystick={x:0,z:0},taps=new Map(),particles=[],lag=0,autoSave=0,lastRadar=0,frameTimes=0,frames=0,resFactor=1
const labels={wood:'Дерево',rock:'Камень',coin:'Монеты',home:'Первый дом',mill:'Лесопилка',shop:'Торговец'}
const need={home:{wood:6,rock:4,coin:0},mill:{wood:10,rock:6,coin:30}}
const cap=()=>24+state.bag*12,level=()=>1+Math.floor(state.xp/40)
function save(){
 state.x=player.position.x;state.z=player.position.z;state.yaw=yaw;state.first=first
 try{localStorage.setItem(key,JSON.stringify(state));canSave=true}catch{canSave=false}
}
function tone(hz=580,duration=.13,wait=0){
 if(!state.sound||!audio)return
 const o=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+wait
 o.type='sine';o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(hz*1.35,t+duration)
 gain.gain.setValueAtTime(.052,t);gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
 o.connect(gain);gain.connect(audio.destination);o.start(t);o.stop(t+duration)
}
function enableAudio(){
 if(!state.sound)return
 try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}
}
function notify(text,secs=2.2){
 $('#toast').innerHTML=text;$('#toast').classList.add('up');toastTime=time+secs
}
function refreshShadow(){renderer.shadowMap.needsUpdate=true}
function spawn(){
 player.position.set(state.x,floor(state.x,state.z),state.z);player.rotation.y=state.yaw
 for(let o of resources){
 o.ready=state.gathered[o.id]||0;o.g.visible=o.ready<Date.now()
 }
 for(let k of ['home','mill']){
 if(houses[k])scene.remove(houses[k])
 houses[k]=structure(scene,k,state[k])
 }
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
for(let id of ['pause','camera','jump','close'])$('#'+id).innerHTML=icon(id)
$('#avatar').innerHTML=icon('hero')
$('#tools').innerHTML=bar.map(([name,label],i)=>'<button aria-label="'+label+'" class="slot" title="'+label+' ('+(i+1)+')">'+icon(name)+'<small>'+(i+1)+'</small></button>').join('')
const slotEls=[...document.querySelectorAll('.slot')]
slotEls.forEach((b,i)=>b.onclick=()=>select(i))
function select(i){
 if(i===3)return open('bag')
 if(i===4)return open('map')
 tool=held=i;actionTime=0;updateHUD()
 if(i==2){if(target?.kind=='home'||target?.kind=='mill')open(target.kind);else open('quest')}
 else if(target?.o&&fitting(target.o)==i)act()
 else notify(icon(bar[i][0])+bar[i][1],1)
}
const enough=k=>Object.keys(need[k]).every(n=>state[n]>=need[k][n])
const progress=k=>Object.keys(need[k]).filter(n=>need[k][n]).map(n=>'<span>'+icon(n)+labels[n]+'<b class="'+(state[n]>=need[k][n]?'ready':'')+'">'+Math.min(state[n],need[k][n])+' / '+need[k][n]+'</b></span>').join('')
const inventory=()=>['wood','rock','coin'].map(n=>'<span class="plate">'+icon(n)+'<b>'+state[n]+'</b></span>').join('')
function goal(){return !state.home?'home':!state.mill?'mill':'shop'}
function waypoint(){let g=goal();return g=='home'?site:g=='mill'&&(state.coin>=30)?mill:shop}
function updateHUD(){
 $('#wallet').innerHTML=inventory()
 $('#lvl').textContent='Ур. '+level()
 $('.meter i').style.width=(state.xp%40)*2.5+'%'
 $('.meter b').textContent=state.xp%40+' / 40'
 let g=goal()
 $('#quest').innerHTML='<strong>'+icon('quest')+(g=='shop'?'Поселение':labels[g])+'</strong>'+(g=='shop'?'<span>Лесопилка работает</span>':enough(g)?'<span class="ready">Пора строить!</span>':progress(g))
 slotEls.forEach((b,i)=>b.classList.toggle('active',tool==i))
 $('#reticle').hidden=!first
 const dest=waypoint()
 $('#pin').innerHTML='<i>'+icon(dest==site?'home':dest==mill?'hammer':'coin')+'</i><span></span>'
}
function fitting(o){return o.type=='rock'?1:0}
function nearest(){
 const p=player.position
 let answer=null,range=3.2
 for(let [kind,q] of [['shop',shop],['home',site],['mill',mill]]){
 let x=max(0,Math.abs(p.x-q.x)-2.38),z=max(0,Math.abs(p.z-q.z)-1.96)
 if((kind=='shop'?dist(q,p)<3.05&&pier(p.x,p.z):hypot(x,z)<1.76)){
 answer={kind,text:kind=='shop'?'Торговать':state[kind]?labels[kind]:kind=='home'?'Построить дом':'Лесопилка',img:kind=='shop'?'coin':'hammer'}
 range=1.38
 }
 }
 for(const o of resources){
 if(!o.g.visible)continue
 let r=dist(o,p)-o.r,front=((o.x-p.x)*-sin(yaw)+(o.z-p.z)*-cos(yaw))/max(.1,dist(o,p))
 if(r>2.42||r>1.35&&front<-.5)continue
 let score=r-front*.45
 if(score<range){
 range=score
 answer={kind:'item',o,text:o.type=='log'?'Взять брёвна':o.type=='rock'?'Добыть камень':'Срубить дерево',img:bar[fitting(o)][0]}
 }
 }
 if(target?.kind===answer?.kind&&target?.o===answer?.o&&target?.text===answer?.text&&target!==undefined)return
 target=answer
 $('#near').innerHTML=target?'<button><kbd>E</kbd>'+target.text+'</button>':''
 if(target)set('#near button',act)
 $('#action').innerHTML=icon(target?.img||'hand')
}
function burst(x,y,z,c){
 for(let j=0;j<14;j++){
 const m=box(scene,c,x,y,z,.092,.113,.077);m.castShadow=false;m.userData.dynamic=true
 particles.push({m,vx:Math.random()*4-2,vz:Math.random()*4-2,vy:1+3*Math.random(),life:.75})
 }
}
function earn(n){
 let was=level();state.xp+=n
 if(level()!=was){state.coin+=10;tone(820,.2,.13);notify('Уровень '+level()+'! &nbsp; +10 '+icon('coin'))}
 save();updateHUD()
}
function act(){
 if(modal||actionTime>.18)return
 nearest()
 if(!target){notify('Подойди ближе к дереву, камню или постройке');return}
 if(!target.o)return open(target.kind)
 const o=target.o,k=fitting(o)?'rock':'wood'
 const space=cap()-state.wood-state.rock
 if(space<=0)return open('bag')
 let count=min(space,(o.type=='log'?2:3)+state.tool)
 const x=o.x,z=o.z
 player.rotation.y=Math.atan2(player.position.x-x,player.position.z-z)
 actionTime=.44;held=tool=fitting(o)
 o.ready=Date.now()+55000;state.gathered[o.id]=o.ready;o.g.visible=false
 state[k]+=count;refreshShadow()
 burst(x,o.g.position.y+.49,z,k=='rock'?0xaab4bf:0xe9a557)
 tone(k=='rock'?320:175);tone(730,.19,.09)
 notify('+'+count+icon(k)+' &nbsp; +5 опыта',1.45)
 earn(5);nearest();drawMap()
}
function build(k){
 if(state[k]||!enough(k))return
 const q=k=='home'?site:mill
 if(Math.abs(player.position.x-q.x)<2.78&&Math.abs(player.position.z-q.z)<2.59){
 player.position.set(q.x,floor(q.x,q.z+3.03),q.z+3.03);yaw=0;player.rotation.y=0
 }
 for(let n in need[k])state[n]-=need[k][n]
 state[k]=true;scene.remove(houses[k]);houses[k]=structure(scene,k,true)
 refreshShadow();close();burst(q.x,q===site?4:5,q.z+1.89,0xffbf21)
 notify((k=='home'?'Дом построен!':'Лесопилка работает!')+' &nbsp; +25 опыта',3)
 for(let i=0;i<4;i++)tone(382+i*118,.23,i*.09)
 earn(25);nearest();drawMap()
}
function resetInput(){
 keys={};turn=stick=null;joystick.x=joystick.z=0;dx=dz=0
 $('#stick i').style.transform='none';taps.clear();pinch=0
}
function close(){modal='';$('#veil').hidden=true;resetInput();save();updateHUD();nearest()}
function open(id){
 modal=id;resetInput();$('#veil').hidden=false
 let block=$('#content');block.replaceChildren();$('#panel').scrollTop=0
 const title=t=>$('#heading').textContent=t
 const add=(html)=>{let el=document.createElement('div');el.innerHTML=html;block.append(...el.childNodes)}
 const p=t=>add('<p>'+t+'</p>')
 function btn(t,fn,primary=false,disabled=false){
 let b=document.createElement('button');b.innerHTML=t;b.onclick=fn;b.disabled=disabled
 if(primary)b.className='primary';block.append(b)
 }
 const showItems=()=>add('<div class="items">'+inventory()+'</div>')
 if(id=='pause'){
 title('Пауза')
 btn('Вернуться в игру',close,true)
 btn('Управление',()=>open('help'))
 btn('Камера <strong>'+(first?'От первого лица':'От третьего лица')+'</strong>',()=>{view();open(id)})
 btn('Звук <strong>'+(state.sound?'Вкл.':'Выкл.')+'</strong>',()=>{state.sound=!state.sound;enableAudio();tone();save();open(id)})
 if(gl)btn('Графика <strong>'+({auto:'Авто',low:'Экономная',high:'Высокая'})[state.quality]+'</strong>',()=>{state.quality=({auto:'high',high:'low',low:'auto'})[state.quality];resize();save();open(id)})
 btn('Вернуться на пляж',()=>{player.position.set(0,floor(0,4),4);air=vY=0;yaw=0;pitch=.218;zoom=5.94;first=false;player.rotation.y=0;camY=camDist=null;close()})
 btn('Начать заново',()=>open('reset'))
 add('<small>Island Tycoon • Novix • v0.1<br>'+(canSave?'Прогресс сохраняется в этом браузере':'Автосохранение недоступно')+'</small>')
 }else if(id=='reset'){
 title('Новая игра');p('Твои постройки, ресурсы и улучшения на острове будут удалены.')
 btn('Продолжить текущую игру',close,true);btn('Сбросить прогресс',()=>{state=base();first=false;pitch=.218;zoom=5.94;yaw=0;tool=held=0;air=vY=lag=0;camY=camDist=null;spawn();resize();close();drawMap()})
 }else if(id=='help'){
 title('Управление')
 p('<strong>Телефон</strong><br>Слева двигай джойстик. Для бега отклони его до края. Веди пальцем по миру, чтобы осмотреться. Двумя пальцами меняй расстояние до героя.')
 p('Жёлтая кнопка выполняет действие рядом с объектом. Кнопка со стрелкой отвечает за прыжок.')
 p('<strong>Компьютер</strong><br>WASD или стрелки — движение, Shift — бег, пробел — прыжок, E — действие. Вращай камеру с зажатой кнопкой мыши. Колёсико меняет расстояние.')
 p('V — сменить вид, B — рюкзак, M — карта, Esc — пауза. Инструмент при добыче выбирается автоматически.')
 btn('В игру',close,true)
 }else if(id=='map'){
 title('Карта острова')
 add('<canvas width="560" height="560" id="large"></canvas>');drawMap(true)
 p('Твоя метка показывает направление камеры. Зелёные точки — деревья, серые — камни.')
 add('<div class="items"><span>'+icon('home')+'Дом</span><span>'+icon('coin')+'Торговец</span><span>'+icon('hammer')+'Лесопилка</span></div>')
 }else if(id=='bag'){
 title('Рюкзак')
 showItems()
 p('Занято <strong>'+(state.wood+state.rock)+' из '+cap()+'</strong> мест. Монеты места не занимают.')
 if(state.wood+state.rock>=cap())p('Рюкзак полон. Продай излишки торговцу на причале или освободи место.')
 p('Топор и кирка • Ур. '+(state.tool+1)+'<br>За добычу получаешь '+(3+state.tool)+' ед. ресурса.')
 p('Улучшения продаются у торговца на причале.')
 for(let k of ['wood','rock'])if(state[k]>0)btn('Выложить 1 ед. '+(k=='wood'?'дерева':'камня')+icon(k),()=>{state[k]--;save();updateHUD();open(id)})
 btn('Посмотреть карту',()=>open('map'),true)
 }else if(id=='shop'){
 title('Торговец');showItems()
 p('Пристань Новикса • Продажа ресурсов')
 for(let [n,v] of [['wood',3],['rock',5]]){
 let trade=(qty)=>{if(qty>0&&state[n]>=qty){state[n]-=qty;state.coin+=qty*v;tone(624);save();updateHUD();open(id)}}
 btn(icon(n)+'Продать 1 <strong>+'+v+' мон.</strong>',()=>trade(1),false,!state[n])
 }
 let val=state.wood*3+state.rock*5
 btn('Продать всё за '+val+' мон.',()=>{state.wood=state.rock=0;state.coin+=val;tone(670);save();updateHUD();open(id)},true,!val)
 p('<strong>Улучшения</strong>')
 for(let [k,label,price] of [['tool','Добыча +1',25+state.tool*30],['bag','Рюкзак +12',20+state.bag*25]]){
 btn(label+'<strong>'+(state[k]>=3?'Максимум':price+' мон.')+'</strong>',()=>{if(state.coin>=price&&state[k]<3){state.coin-=price;state[k]++;tone(770);save();updateHUD();open(id)}},false,state[k]>=3||state.coin<price)
 }
 }else if(id=='quest'||id=='home'||id=='mill'){
 let k=id=='quest'?goal():id
 if(k=='shop')k='mill'
 title(labels[k])
 const at=target?.kind==k
 if(state[k]){
 if(k=='home'){
 p('Твой дом на острове уже построен. Следующая цель — наладить производство древесины.')
 btn('Лесопилка',()=>open('mill'),true)
 }else{
 p('Рабочие заготавливают 1 ед. дерева каждые 15 секунд в игре. На складе помещается 12 ед.')
 p('На складе <strong>'+state.milled+' / 12</strong>')
 let count=min(cap()-state.wood-state.rock,state.milled)
 if(at)btn('Забрать древесину',()=>{state.wood+=count;state.milled-=count;save();updateHUD();open(id)},true,!count)
 else btn('Показать карту',()=>open('map'),true)
 }
 }else{
 if(k=='home')p('Собери брёвна или сруби пальмы, затем добудь камень из валунов. Подойди к табличке с домиком на поляне.')
 else p('Построй лесопилку на востоке острова. Она будет производить древесину. Монеты можно получить у торговца на причале.')
 add('<div class="items">'+progress(k).replaceAll(/Дерево|Камень|Монеты/g,'')+'</div>')
 if(k=='mill'&&!state.home)p('Сначала построй свой дом.')
 else if(at)btn(enough(k)?'Построить':'Пока не хватает ресурсов',()=>build(k),true,!enough(k))
 else p('До площадки '+Math.round(dist(player.position,k=='home'?site:mill))+' м.')
 btn('Открыть карту',()=>open('map'),!at)
 btn('Управление',()=>open('help'))
 }
 }
}

const mapPic=document.createElement('canvas')
mapPic.width=mapPic.height=560
{
 const c=mapPic.getContext('2d')
 for(let j=0;j<560;j+=2)for(let i=0;i<560;i+=2){
 let x=(i-280)/7+6,z=(j-280)/7-3,f=coast(x,z)
 c.fillStyle=f< -4?'#199bbd':f< -1.4?'#2ac0cf':f<0?'#84e5e0':f<3.6||trail(x,z)<1.17?'#ffe39c':ground(x,z)>2.43?'#5baf4e':'#8acc5b'
 c.fillRect(i,j,2,2)
 }
 c.fillStyle='#986340';c.fillRect(141,214,89,25)
}
function drawMap(big=false){
 let el=$(big?'#large':'#radar'),c=el.getContext('2d'),n=el.width/2,p=player.position
 let scale=big?7:7.6,ox=big?6:p.x,oz=big?-3:p.z
 let mx=x=>n+(x-ox)*scale,my=z=>n+(z-oz)*scale
 c.fillStyle='#199bbd';c.fillRect(0,0,n*2,n*2)
 c.drawImage(mapPic,mx(-34),my(-43),80*scale,80*scale)
 for(let r of resources)if(r.g.visible){
 c.fillStyle=r.type=='rock'?'#757d89':r.type=='log'?'#b77134':'#308544'
 c.beginPath();c.arc(mx(r.x),my(r.z),r.type=='rock'?5:4,0,TAU);c.fill()
 }
 for(let q of [shop,site,mill]){
 let x=mx(q.x),y=my(q.z),r=big?16:18
 if(!big&&hypot(x-n,y-n)>n-r){let a=Math.atan2(y-n,x-n);x=n+(n-r-2)*cos(a);y=n+(n-r-2)*sin(a)}
 c.save();c.translate(x,y)
 c.fillStyle=q==shop?'#ee9221':q==site?'#df633e':'#734633'
 c.strokeStyle='white';c.lineWidth=3.2;c.beginPath();c.arc(0,0,r,0,TAU);c.fill();c.stroke()
 c.fillStyle='white'
 if(q==site){c.fillRect(-8,-3,16,12);c.beginPath();c.moveTo(-12,-2);c.lineTo(0,-12);c.lineTo(12,-2);c.fill();c.fillStyle='#df633e';c.fillRect(-3,1,6,8)}
 else if(q==mill){c.rotate(.65);c.fillRect(-2,-6,5,18);c.fillRect(-10,-9,21,8)}
 else{c.beginPath();for(let i=0;i<10;i++){let a=PI*.2*i,r=i%2?6.6:13;c.lineTo(sin(a)*r,-cos(a)*r)}c.fill()}
 c.restore()
 }
 c.save();c.translate(mx(p.x),my(p.z));c.rotate(-yaw)
 c.beginPath();c.moveTo(0,-25);c.lineTo(-16,17);c.lineTo(0,11);c.lineTo(16,17);c.closePath()
 c.strokeStyle='#123549';c.lineJoin='round';c.lineWidth=6;c.stroke();c.fillStyle='#fff';c.fill();c.restore()
}
const v=new T.Vector3()
function mark(){
 let q=waypoint(),r=dist(player.position,q)
 v.set(q.x,floor(q.x,q.z)+(q==shop?3.7:2.99)+.12*sin(time*2.7),q.z).project(camera)
 let pin=$('#pin')
 pin.hidden=r<3.45||v.z>=1||v.z<=-1||Math.abs(v.x)>.92||v.y>.72||v.y<-.72
 if(!pin.hidden){
 pin.style.left=(50+50*v.x)+'%';pin.style.top=(50-50*v.y)+'%'
 let t=Math.round(r)+' м'
 if(pin.lastChild.textContent!=t)pin.lastChild.textContent=t
 }
}
function view(){first=!first;pitch=first?.08:.218;notify(first?'Вид от первого лица':'Вид от третьего лица',1.25);save();updateHUD()}
function jump(){if(!modal&&air<=0&&vY==0){vY=6.5;tone(240,.12)}}
set('#pause',()=>open('pause'));set('#close',close);set('#mini',()=>open('map'));set('#quest',()=>open('quest'));set('#profile',()=>open('bag'))
set('#action',act);set('#camera',view);set('#jump',jump)
$('#veil').onclick=e=>{if(e.target==$('#veil'))close()}
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return
 let k=e.code
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k))e.preventDefault()
 if(e.repeat)return
 if(k=='Escape')return modal?close():open('pause')
 if(modal){if(k=='KeyM'&&modal=='map'||k=='KeyB'&&modal=='bag')close();return}
 enableAudio();keys[k]=true
 if(k=='Space')jump()
 if(k=='KeyE')act()
 if(k=='KeyV')view()
 if(k=='KeyB')open('bag')
 if(k=='KeyM')open('map')
 if(/^Digit[1-5]$/.test(k))select(+k.slice(-1)-1)
})
document.addEventListener('keyup',e=>keys[e.code]=false)
window.addEventListener('blur',()=>{resetInput();save()})
window.addEventListener('pagehide',save)
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();resetInput()}})
document.addEventListener('contextmenu',e=>e.preventDefault())
document.addEventListener('pointerdown',enableAudio,{capture:true})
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
 let f=(keys.ShiftLeft||keys.ShiftRight||hypot(joystick.x,joystick.z)>.86?6.6:3.64)/max(1,hypot(x,z))
 let k=1-Math.exp(-dt*19)
 dx=mix(dx,(cos(yaw)*x+sin(yaw)*z)*f,k);dz=mix(dz,(-sin(yaw)*x+cos(yaw)*z)*f,k)
 let p=player.position,tx=p.x+dx*dt,tz=p.z+dz*dt
 if(!pier(tx,tz)&&coast(tx,tz)<-.41){
 if(pier(tx,p.z)||coast(tx,p.z)>=-.41)tz=p.z
 else if(pier(p.x,tz)||coast(p.x,tz)>=-.41)tx=p.x
 else{tx=p.x;tz=p.z}
 }
 if(!pier(tx,tz)&&pier(p.x,p.z)&&floor(p.x,p.z)-floor(tx,tz)>.7){tx=p.x;tz=p.z}
 for(let o of obstacles){
 if(o.g&&!o.g.visible)continue
 let r=o.r+.28,l=hypot(tx-o.x,tz-o.z)
 if(o.x==shop.x&&o.z==shop.z){
 const cx=cos(.62),sx=sin(.62),a=(tx-shop.x)*cx-(tz-shop.z)*sx,b=(tx-shop.x)*sx+(tz-shop.z)*cx
 if(Math.abs(a)<1.64&&Math.abs(b)<1.11){
 const u=1.64-Math.abs(a),v=1.11-Math.abs(b)
 if(u<v){tx+=Math.sign(a)*cx*u;tz-=Math.sign(a)*sx*u}
 else{tx+=Math.sign(b)*sx*v;tz+=Math.sign(b)*cx*v}
 }
 continue
 }
 if(l<r&&l>.00001&&!(o.type=='log'&&air>.69)){
 tx=o.x+(tx-o.x)*r/l;tz=o.z+(tz-o.z)*r/l
 }
 }
 for(let [n,q] of [['home',site],['mill',mill]])if(state[n]){
 let a=tx-q.x,b=tz-q.z
 if(Math.abs(a)<2.57&&Math.abs(b)<2.26){
 if(2.57-Math.abs(a)<2.26-Math.abs(b))tx=q.x+Math.sign(a)*2.57
 else tz=q.z+Math.sign(b)*2.26
 }
 }
 if(!pier(tx,tz)&&coast(tx,tz)<-.44){tx=p.x;tz=p.z}
 let velocity=hypot(tx-p.x,tz-p.z)/dt
 if(!x&&!z&&velocity<.02){dx=dz=0}
 if(velocity>.08&&!first){
 let a=Math.atan2(-dx,-dz)-player.rotation.y
 player.rotation.y+=Math.atan2(sin(a),cos(a))*(1-Math.exp(-dt*16))
 }
 if(first)player.rotation.y=yaw
 phase+=dt*(velocity*1.73+min(1,velocity)*2.58)
 speed=mix(speed,clamp(velocity/5.86),k)
 let old=floor(p.x,p.z),base=floor(tx,tz)
 air=max(0,air+dt*vY+(air>0?old-base:0));vY=air>0?vY-dt*17.9:0
 p.set(tx,base+air,tz)
 shade.position.set(tx,base+.048,tz)
 shade.rotation.order='ZXY'
 shade.rotation.x=-PI/2-Math.atan((floor(tx,tz+.14)-floor(tx,tz-.14))/.28)
 shade.rotation.y=0;shade.rotation.z=Math.atan((floor(tx+.14,tz)-floor(tx-.14,tz))/.28)
 shade.material.opacity=clamp(1.05-air*.48,.18,1)
 actionTime=max(0,actionTime-dt)
 hero.update(time,phase,speed,air>0,sin(actionTime/.44*PI),held)
}
function blocksView(o,x,y,z){
 if(!o.g?.visible||o.type=='log'||Math.abs(x-o.x)>3.4)return false
 const h=y-o.g.position.y
 if(o.type=='palm'){
 const sweep=o.lean*sin(clamp(h/o.scale)*1.7)
 const r=h>o.scale-.9?o.scale*.46:o.r+.44
 return h<o.scale+1.6&&hypot(x-o.x-sweep*cos(o.angle),z-o.z-sweep*sin(o.angle))<r
 }
 if(o.type=='tree')return h<o.scale*1.3&&hypot(x-o.x,z-o.z)<(h>o.scale*.42?o.scale*.54:o.r+.35)
 return h<o.scale*1.28&&hypot(x-o.x,z-o.z)<o.r+.25
}
let camY,camDist
function follow(dt){
 let p=player.position,h=p.y+(first?1.58:1.855)
 camY=camY==null||Math.abs(camY-h)<.0001?h:mix(camY,h,1-Math.exp(-dt*16))
 let r=first?0:zoom*(camera.aspect<1?1.16:1),sx=sin(yaw)*cos(pitch),sz=cos(yaw)*cos(pitch),dy=sin(pitch)
 if(!first){
 for(let q=.38;q<r;q+=.22){
 let x=p.x+sx*q,z=p.z+sz*q,y=camY+dy*q
 if(y<max(.32,floor(x,z)+.29)||obstacles.some(o=>blocksView(o,x,y,z))||
 [[site,'home'],[mill,'mill'],[shop,'shop']].some(([v,k])=>(state[k]||k=='shop')&&Math.abs(x-v.x)<(k=='shop'?1.7:2.65)&&Math.abs(z-v.z)<(k=='shop'?1.6:2.4)&&y<floor(v.x,v.z)+(k=='shop'?3:4.7))){r=max(.12,q-.19);break}
 }
 }
 camDist=camDist==null||r<camDist||r-camDist<.001?r:mix(camDist,r,1-Math.exp(-dt*6))
 player.visible=!first&&camDist>2.8
 camera.position.set(p.x+sx*camDist,camY+dy*camDist,p.z+sz*camDist)
 camera.rotation.order='YXZ';camera.rotation.set(-pitch,yaw,0)
 camera.updateMatrixWorld()
}
function step(dt){
 time+=dt;autoSave+=dt
 if(autoSave>3){save();autoSave=0}
 if(state.mill&&state.milled<12){lag+=dt;if(lag>=15){state.milled++;lag=0;save()}}
 if(toastTime>0&&time>toastTime){$('#toast').classList.remove('up');toastTime=0}
 for(let o of resources)if(!o.g.visible&&o.ready<=Date.now()&&dist(player.position,o)>o.r+.55){
 o.g.visible=true;delete state.gathered[o.id];refreshShadow()
 }
 particles=particles.filter(o=>{
 o.life-=dt;o.vy-=11*dt;o.m.position.x+=o.vx*dt;o.m.position.z+=o.vz*dt;o.m.position.y+=o.vy*dt;o.m.rotation.z+=dt*8
 if(o.life<0){scene.remove(o.m);return false}return true
 })
 move(dt)
}
let previous=performance.now(),pausedFrame=false
function loop(now){
 const elapsed=(now-previous)/1000,dt=clamp(elapsed,.001,gl ? .1 : .24);previous=now
 if(!modal||!pausedFrame){
 if(!modal){let left=dt;while(left>.00001){let t=min(left,1/40);step(t);left-=t}}
 worldData.animate(time);nearest()
 if(time-lastRadar>.07){drawMap();lastRadar=time}
 follow(dt);mark();renderer.render(scene,camera)
 pausedFrame=!!modal
 if(!modal&&elapsed<.5&&state.quality=='auto'&&gl){
 frames++;frameTimes+=elapsed
 if(frameTimes>=3){if(frames/frameTimes<31&&resFactor>.66){resFactor*=.82;resize()}frames=frameTimes=0}
 }
 }
 requestAnimationFrame(loop)
}
updateHUD();nearest();drawMap()
loop(performance.now())
$('#start').hidden=true
canvas.addEventListener('webglcontextrestored',()=>location.reload())

