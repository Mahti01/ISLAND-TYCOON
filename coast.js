// Island Tycoon 0.4. Fishing, island projects and their separate inventory.
export const locations={
 shore:{x:-12.1,z:4.15,title:'Рыбацкий пирс',icon:'fish'},
 reef:{x:65,z:24.6,title:'Янтарная отмель',icon:'fish'},
 hut:{x:-6.6,z:7.85,title:'Рыбацкая хижина',icon:'home'},
 span:{x:37.2,z:4.7,title:'Восточный мост',icon:'hammer'},
 forge:{x:60.5,z:1.55,title:'Кузница',icon:'hammer'},
 shoppe:{x:69.5,z:1.55,title:'Янтарная мастерская',icon:'amber'},
 mine:{x:73,z:11,title:'Медный рудник',icon:'ore'},
 boat:{x:-9,z:4.15,title:'Лодочная станция',icon:'ship'}
}
export const projects={
 hut:{level:2,steps:[['Дом рыбака', {wood:22,rock:12,fish:4,coin:40}]],info:'В каждом улове на одну рыбу больше. На подсечку будет 2,3 секунды вместо 1,7. Хижина покупает рыбу по 12 монет.'},
 span:{level:6,steps:[['Сваи',{wood:28,rock:38}],['Пролёты',{wood:52,rock:16}],['Подвесные канаты',{wood:32,rock:14,coin:210}]],info:'Открывает путь на Янтарный остров. Там растут кедры, а в скалах встречаются медь и янтарь.'},
 forge:{level:6,steps:[['Горн и наковальня',{ore:15,cedar:12,rock:18,coin:120}]],info:'Улучшает инструменты навсегда. +2 к добыче дерева и камня, +1 к добыче меди, кедра и янтаря.'},
 boat:{level:6,steps:[['Корпус',{wood:22,cedar:14,ore:6}],['Парус и снасти',{fish:10,amber:3,coin:140}]],info:'Открывает бесплатные рейсы между рыбацким пирсом и Янтарной отмелью.'},
 shoppe:{level:7,steps:[['Прилавок мастера',{cedar:24,ore:14,amber:9,coin:175}]],info:'Собирай украшения из янтаря, меди и кедра. Мастер сразу выкупает каждое за 125 монет.'},
 mine:{level:9,steps:[['Выработка',{rock:35,cedar:20,ore:14}],['Подъёмник',{ore:30,amber:12,coin:315}]],info:'Даёт одну медь за 18 секунд игры. В руднике можно накопить до 24 единиц.'}
}
export const materials={fish:'Рыба',ore:'Медь',cedar:'Кедр',amber:'Янтарь',wood:'Дерево',rock:'Камень',coin:'Монеты'}
export const specials=['ore','cedar','amber']
export const species=[
 ['Серебристая сельдь','Бухта'],['Морской окунь','Бухта'],['Лунная камбала','Бухта'],
 ['Лазурная форель','Отмель'],['Золотой карп','Отмель'],['Янтарный скат','Отмель']
]
export const newSea=()=>({fish:0,ore:0,cedar:0,amber:0,album:[0,0,0,0,0,0],steps:{},paid:{},pin:'',output:0,progress:0,jewels:0})
export const built=(s,k)=>(s.sea.steps[k]||0)===projects[k].steps.length
export const count=(s,k)=>s.sea[k]??s[k]
export function restriction(s,k,level){
 if(level<projects[k].level)return 'Нужен уровень героя '+projects[k].level
 if(!['hut','span'].includes(k)&&!built(s,'span'))return 'Сначала дострой Восточный мост'
 if(k==='mine'&&!built(s,'forge'))return 'Сначала построй кузницу'
 return ''
}
export function plan(s,k){
 if(!Object.hasOwn(projects,k)||built(s,k))return null
 const job=projects[k],stage=s.sea.steps[k]||0
 const [name,cost]=job.steps[stage],paid=s.sea.paid[k]||{}
 const keys=Object.keys(cost),offer={},due={}
 for(const key of keys){
  due[key]=cost[key]-(paid[key]||0)
  offer[key]=Math.min(count(s,key),due[key])
 }
 return {stage,name,keys,cost,offer,due,any:keys.some(q=>offer[q]>0),done:keys.every(q=>offer[q]===due[q])}
}
export function contribute(s,k,stage,level){
 const order=plan(s,k)
 if(!order||order.stage!==stage||!order.any||restriction(s,k,level))return null
 const deposit=s.sea.paid[k]??={}
 for(const n of order.keys){
  const inv=n in s.sea?s.sea:s
  inv[n]-=order.offer[n];deposit[n]=(deposit[n]||0)+order.offer[n]
 }
 if(!order.done)return {paid:true,xp:0}
 delete s.sea.paid[k]
 s.sea.steps[k]=stage+1
 const complete=built(s,k)
 if(complete&&s.sea.pin===k)s.sea.pin=''
 return {paid:true,complete,xp:complete?100:38}
}
export function cast(s,place,random=Math.random){
 if(place!=='shore'&&(place!=='reef'||!built(s,'span')))return null
 const bite=1.65+random()*2.2
 return {place,elapsed:0,bite,end:bite+(built(s,'hut')?2.3:1.7),used:false}
}
export const nibble=t=>!t.used&&t.elapsed>=t.bite&&t.elapsed<t.end
export function hook(s,t,random=Math.random){
 if(!t||t.used)return null
 const strike=nibble(t)
 t.used=true
 if(!strike||t.place==='reef'&&!built(s,'span'))return null
 const sea=s.sea,east=t.place==='reef',r=random()
 const id=(east?3:0)+(r<.53?0:r<.85?1:2)
 const first=!sea.album[id],qty=(east?2:1)+(built(s,'hut')?1:0)+(id%3===2?1:0)
 sea.fish+=qty;sea.album[id]++
 const complete=first&&sea.album.every(Boolean)
 return {id,qty,first,xp:(east?10:6)+(first?18:0),bonus:complete?350:0}
}
export function sellFish(s,atHut=false){
 if(!s.sea.fish||atHut&&!built(s,'hut'))return 0
 const value=s.sea.fish*(atHut?12:8)
 s.sea.fish=0;s.coin+=value
 return value
}
export function craft(s){
 const a=s.sea
 if(!built(s,'shoppe')||a.amber<3||a.ore<2||a.cedar<1)return false
 a.amber-=3;a.ore-=2;a.cedar--;a.jewels++;s.coin+=125
 return true
}
export function produce(s,dt){
 const a=s.sea
 if(!built(s,'mine')||a.output>=24||dt<=0)return
 a.progress+=dt
 a.output=Math.min(24,a.output+Math.floor(a.progress/18))
 a.progress=a.output===24?0:a.progress%18
}
export function unload(s){
 const n=s.sea.output
 s.sea.ore+=n;s.sea.output=0
 return n
}
export function specialWork(s,o){
 if(!specials.includes(o.type))return null
 const hard=o.type!=='cedar'
 return {key:o.type,amount:(o.type==='amber'?2:3)+Math.floor(s.tool/2)+(built(s,'forge')?1:0),period:(hard?.62:.55)*(1-s.tool*.08)*(1-.05*(s.perks.swing||0)),hits:hard?5:4}
}
