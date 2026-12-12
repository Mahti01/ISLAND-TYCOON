// The settlement ledger is independent of the scene and uses the existing save slot.
export const square={x:16,z:15.5}
export const crew=[
 {name:'Тим',role:'Лесоруб',item:'wood',icon:'axe',fee:65,amount:2,period:20,goal:8,
  task:'Сруби 8 деревьев',line:'Для новых домов нужны доски. Я возьму на себя заготовку леса.',color:'#68e0b0'},
 {name:'Рада',role:'Каменотёс',item:'rock',icon:'pick',fee:80,amount:2,period:25,goal:8,
  task:'Разработай 8 залежей камня',line:'Я нашла камень для фундамента. Буду приносить его на площадь.',color:'#9bd8ff'},
 {name:'Ника',role:'Торговка',item:'coin',icon:'coin',fee:150,amount:12,period:30,goal:4,
  task:'Выполни 4 заказа порта',line:'Открой рынок, и я возьму на себя торговлю с моряками. Твои запасы останутся у тебя.',color:'#ffcb73'}
]
export const works=[
 {name:'Дом поселенцев',cost:[42,24,90],reward:'Ещё одно место для жителя и склад на 30 ед.',xp:85},
 {name:'Торговые ряды',cost:[64,46,210],reward:'Третье место, наём Ники и склад на 46 ед.',xp:120},
 {name:'Ратуша',cost:[100,90,480],reward:'Склад на 70 ед. и подготовка к празднику.',xp:180},
 {name:'Праздник огней',cost:[145,105,850],reward:'Праздничная площадь, склад на 95 ед. и ещё +10% к прямой продаже.',xp:260}
]
export const ranks=['Будущая площадь','Хутор','Деревня','Торговый посёлок','Городок','Город огней']
export const resources=['wood','rock','coin']
export const offlineLimit=7200
const empty=()=>({wood:0,rock:0,coin:0})
export function newTown(){
 return {stage:0,workers:[0,0,0],goals:[0,0,0],timers:[0,0,0],paid:empty(),stock:empty(),seen:0,track:false}
}
export const rank=s=>s.home?1+s.town.stage:0
export const population=s=>s.town.workers.filter(Boolean).length
export const beds=s=>Math.min(3,rank(s))
export const limit=(s,key)=>[0,18,30,46,70,95][rank(s)]*(key==='coin'?6:1)
export const masters=s=>s.town.workers.filter(v=>v===2).length
export const festival=s=>s.town.stage===works.length
export function canJoin(s,i){
 if(!crew[i]||s.town.workers[i])return 'Уже в команде'
 if(!s.home)return 'Сначала построй свой дом'
 if(i===2&&s.town.stage<2)return 'Сначала построй торговые ряды'
 if(population(s)>=beds(s))return 'Нет свободных мест'
 if(s.coin<crew[i].fee)return 'Нужно ещё '+(crew[i].fee-s.coin)+' мон.'
 return ''
}
export function hire(s,i){
 if(canJoin(s,i))return false
 s.coin-=crew[i].fee
 s.town.workers[i]=1
 return true
}
export function record(s,i){
 const t=s.town
 if(t.workers[i]===1)t.goals[i]=Math.min(crew[i].goal,t.goals[i]+1)
}
export const ready=(s,i)=>s.town.workers[i]===1&&s.town.goals[i]>=crew[i].goal
export function promote(s,i){
 if(!ready(s,i))return false
 s.town.workers[i]=2
 return true
}
export function loadSize(s,i){
 return crew[i].amount*(s.town.workers[i]===2?1.5:1)
}
export function advance(s,seconds){
 if(!s.home||!(seconds>0))return
 const t=s.town
 for(let i=0;i<crew.length;i++){
  if(!t.workers[i])continue
  const {item,period}=crew[i],max=limit(s,item)
  if(t.stock[item]>=max)continue
  const time=t.timers[i]+seconds
  const turns=Math.floor(time/period)
  t.stock[item]=Math.min(max,t.stock[item]+turns*loadSize(s,i))
  t.timers[i]=t.stock[item]>=max?0:time%period
 }
}
export function resume(s,now=Date.now()){
 const t=s.town,seconds=t.seen>0?Math.min(offlineLimit,Math.max(0,(now-t.seen)/1000)):0
 t.seen=Math.max(t.seen,now)
 const before={...t.stock}
 if(seconds>0)advance(s,seconds)
 const gain=empty()
 for(const k of resources)gain[k]=t.stock[k]-before[k]
 return gain
}
export function collect(s,k,space){
 if(!resources.includes(k))return 0
 const n=Math.min(s.town.stock[k],k==='coin'?Infinity:Math.max(0,Math.floor(space)))
 if(!(n>0))return 0
 s[k]+=n;s.town.stock[k]-=n
 return n
}
export function milestone(s){
 const t=s.town,n=population(s),need=beds(s)
 if(!s.home)return {kind:'story',label:'Построй свой дом',hint:'Выполни задание «Первый дом» в первой главе.'}
 if(n<need)return {kind:'hire',label:n===0?'Первый житель':n===1?'Второй житель':'Пригласи Нику',hint:'Выбери работника на площади или поговори с ним на острове.'}
 if(t.stage===1&&!s.mill)return {kind:'story',label:'Запусти лесопилку',hint:'Для строительства рынка нужна лесопилка из первой главы.'}
 if(t.stage===2&&!s.beacon)return {kind:'story',label:'Зажги маяк',hint:'Чтобы основать город, верни корабли в бухту. Заверши первую главу.'}
 if(t.stage===3&&masters(s)<3)return {kind:'master',label:'Три мастера',hint:'Выполни личные задания жителей и повысь каждого до мастера.'}
 if(festival(s))return {kind:'done',label:'Город огней',hint:'Праздник начался! Все жители стали мастерами. Прямая продажа приносит ещё на 10% больше.'}
 return {kind:'build',label:works[t.stage].name,hint:'Доставь материалы на площадь. Запасы со склада идут в дело первыми.'}
}
export function project(s){
 const t=s.town,w=works[t.stage]
 if(!w)return null
 const total=empty(),amount=empty(),fromStock=empty(),due=empty()
 for(const [i,k] of resources.entries()){
  total[k]=w.cost[i];due[k]=total[k]-t.paid[k]
  fromStock[k]=Math.min(due[k],t.stock[k])
  amount[k]=Math.min(due[k],fromStock[k]+s[k])
 }
 return {...w,stage:t.stage,total,amount,fromStock,due,complete:resources.every(k=>due[k]===amount[k]),any:resources.some(k=>amount[k]>0)}
}
export function invest(s,stage){
 const t=s.town
 if(stage!==t.stage||milestone(s).kind!=='build')return null
 const job=project(s)
 if(!job.any)return null
 for(const k of resources){
  t.stock[k]-=job.fromStock[k]
  s[k]-=job.amount[k]-job.fromStock[k]
  t.paid[k]+=job.amount[k]
 }
 if(job.complete){t.stage++;t.paid=empty()}
 return {done:job.complete,xp:job.complete?job.xp:0}
}
