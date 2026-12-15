import {initial} from './union.js?v=120'
import {newSea,built,specialWork} from './coast.js?v=120'
import {newTown,record,festival} from './village.js?v=120'
// Island Tycoon 1.2 — persistent rules shared by the client and the tests.
export const saveKey='novix-island-01'
export const names={wood:'Дерево',rock:'Камень',coin:'Монеты',tent:'Палатка',home:'Дом',mill:'Лесопилка',shop:'Торговец',crossing:'Мост',beacon:'Маяк'}
export const sites={
 tent:[['Лагерь на поляне',6,3,0]],
 home:[['Фундамент',12,18,0],['Стены и пол',24,6,0],['Крыша и окна',16,8,55]],
 mill:[['Площадка',18,24,0],['Каркас цеха',32,12,0],['Оборудование',24,16,140]],
 crossing:[['Каменные опоры',24,32,0],['Настил',48,12,0],['Канаты и перила',28,8,165]],
 beacon:[['Основание',20,42,0],['Башня',40,36,0],['Оптика и фонарь',16,14,290]]
}
export const story=[
 ['tent','Первый лагерь','После шторма остров остался без связи. Собери брёвна, наруби дерево и добудь камень. На поляне у флажка поставь палатку.'],
 ['intro','На причале','Торговец укрылся под полосатым навесом. Выйди на причал и узнай, что случилось с маяком.'],
 ['order','Первый заказ','Принеси торговцу материалы для ремонта причала. Заказ можно сдать частями.'],
 ['tools','Мастерская','На заработанные монеты улучши топор и кирку у торговца. Заказы и продажа лишних материалов приносят монеты.'],
 ['plans','Три чертежа','Вода унесла сундуки мастера. Ищи их возле водопада, на восточном склоне и в южной роще. Золотая метка ведёт к ближайшему сундуку.'],
 ['home','Первый дом','Построй дом на месте палатки. Приноси материалы по частям. После каждого этапа постройка будет меняться.'],
 ['freight','Дела порта','Закрой четыре заказа, включая первый. Вместо нового заказа можно сдать торговцу овощной набор с фермы.'],
 ['mill','Лесопилка','Построй лесопилку на востоке острова. Здесь делают тару для экспорта. После запуска откроется гараж.'],
 ['crossing','Южный мост','Отремонтируй мост у южного пляжа. На другом берегу тебя ждут богатые залежи камня и густые рощи.'],
 ['beacon','Огонь на мысе','Перейди по мосту и восстанови сигнальную башню на Южном мысе. Её огонь поможет кораблям найти бухту.'],
 ['free','Огни архипелага','Маяк снова горит! Суда заходят в бухту. Торговец платит на 20% больше за обычную продажу. Продолжай выполнять заказы, улучшать навыки и собирать печати капитана.']
]
export const cargo=[
 ['Ремонт причала',8,4],['Скамьи для пристани',12,3],['Каменная лестница',4,10],
 ['Склад у воды',11,8],['Трап для судна',14,5],['Дорога к рынку',6,13],['Рыбацкий дом',13,9],
 ['Южная верфь',18,6],['Погрузочная рампа',10,14]
]
export const voyages=[
 ['Шхуна «Лира»',10,6],['Почтовый катер',16,8],['Баржа с севера',9,20],
 ['Строители верфи',25,10],['Экспедиция в горы',12,25],['Паром «Волна»',24,18],['Флагман капитана',30,24]
]
export const skills={
 swing:['Добыча','На 5% меньше времени на удар','pick'],
 carry:['Рюкзак','Ещё 2 места для ресурсов','bag'],
 legs:['Скорость','На 3% быстрее ходьба и бег','jump'],
 prices:['Торговля','Ещё 5% к цене прямой продажи','coin'],
 saw:['Производство','Лесопилке нужно на 5% меньше времени','hammer']
}
export const upgrades={tool:[60,180,420,950,1800],bag:[45,130,320,680,1400]}
export const keys=['wood','rock','coin']
export function fresh(){
 return {version:4,union:initial(),sea:newSea(),town:newTown(),wood:0,rock:0,coin:0,xp:0,home:false,mill:false,tent:false,intro:false,
 crossing:false,beacon:false,plans:[],orders:0,stamps:0,day:'',paid:{},stages:{},perks:{},
 tool:0,bag:0,x:0,z:4,yaw:0,first:false,gathered:{},sound:true,quality:'auto',milled:0,lag:0}
}
export const xpFloor=l=>(l-1)*(40+7*(l-2))
export function level(s){
 let l=1
 while(l<50&&s.xp>=xpFloor(l+1))l++
 return l
}
export function upgradeSave(data){
 if(!data)return fresh()
 const s={...fresh(),...data,version:4}
 if(!data.version){
  const rank=Math.min(50,1+Math.floor(s.xp/40))
  s.xp=xpFloor(rank)+s.xp%40
  s.legacyCapacity=8+4*s.bag
  if(s.mill)s.home=true
  if(s.home){
   s.tent=s.intro=true;s.plans=[0,1,2];s.orders=s.mill?4:1
   s.xp=Math.max(s.xp,xpFloor(s.mill?5:3))
  }
 }
 return s
}
export function capacity(s){return 16+s.bag*8+(s.legacyCapacity||0)+2*(s.perks.carry||0)}
export const room=s=>Math.max(0,capacity(s)-s.wood-s.rock)
export const sawSeconds=s=>15*(1-.05*(s.perks.saw||0))
export const speedFactor=s=>1+.03*(s.perks.legs||0)
export const points=s=>level(s)-1-Object.values(s.perks).reduce((a,b)=>a+b,0)
export function train(s,k){
 if(!Object.hasOwn(skills,k)||points(s)<1||s.perks[k]>=10)return false
 s.perks[k]=(s.perks[k]||0)+1;return true
}
export function award(s,xp,coins=0){
 const l=level(s)
 s.xp+=xp
 const n=level(s)-l
 s.coin+=coins+10*n
 return n
}
export function saleBonus(s){return (festival(s)?10:0)+(s.beacon?20:0)+(s.stamps>=7?15:0)+(s.perks.prices||0)*5}
// Keep fractions between trades so selling one item at a time has the same payout.
const proceeds=(s,wood,rock)=>(wood*3+rock*5)*(100+saleBonus(s))+(s.change||0)
export function saleValue(s,wood,rock){
 return Math.floor(proceeds(s,wood,rock)/100)
}
export function sell(s,wood,rock){
 if(!Number.isInteger(wood)||!Number.isInteger(rock)||wood<0||rock<0||wood>s.wood||rock>s.rock)return 0
 const value=saleValue(s,wood,rock)
 s.change=proceeds(s,wood,rock)%100
 s.wood-=wood;s.rock-=rock;s.coin+=value;return value
}
export function buy(s,k){
 const price=upgrades[k]?.[s[k]]
 if(!price||s.coin<price)return false
 s.coin-=price;s[k]++;return true
}
export function dayCode(d=new Date()){
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
export const dailyReady=(s,day=dayCode())=>s.orders>0&&s.stamps<7&&s.day<day
export function current(s){
 if(!s.tent)return 'tent'
 if(!s.intro)return 'intro'
 if(!s.orders)return 'order'
 if(!s.home){
  if(!s.tool)return 'tools'
  if(s.plans.length<3)return 'plans'
  return 'home'
 }
 if(s.orders<4)return 'freight'
 if(!s.mill)return 'mill'
 if(!s.crossing)return 'crossing'
 return s.beacon?'free':'beacon'
}
export function request(s,k){
 let spec,xp,bonus=0,stage=0
 if(k=='order'){
  stage=s.orders
  const i=stage===0?0:1+(stage-1)%(cargo.length-1)
  spec=cargo[i];xp=stage?24:28
  bonus=stage?Math.ceil((spec[1]*3+spec[2]*5)*1.6):70
 }else if(k=='daily'){
  stage=s.stamps
  spec=voyages[stage]
  if(!spec)return null
  bonus=100+stage*40;xp=50+stage*5
 }else{
  if(s[k]||!sites[k])return null
  stage=s.stages[k]||0
  spec=sites[k][stage];xp=k=='tent'?32:stage==2?65:30
 }
 const [name,wood,rock,coin=0]=spec
 const total={wood,rock,coin},paid=s.paid[k]||{}
 const due={},offer={}
 for(const n of keys){
  due[n]=Math.max(0,total[n]-(paid[n]||0));offer[n]=Math.min(s[n],due[n])
 }
 const complete=keys.every(n=>offer[n]===due[n])
 const canGive=keys.some(n=>offer[n]>0)
 return {k,stage,name,total,due,offer,complete,canGive,xp,bonus}
}
export function permitted(s,k,day=dayCode()){
 if(k==='daily')return dailyReady(s,day)
 if(k==='order')return s.intro
 return k===current(s)&&Boolean(sites[k])
}
// All on-site transactions are atomic. A stale button cannot pay for the next stage.
export function supplies(s,k){
 if(!sites[k]||!s.union.sales||!permitted(s,k))return null
 const job=request(s,k)
 if(!job)return null
 const wood=job.due.wood-job.offer.wood,rock=job.due.rock-job.offer.rock
 const fee=wood*4+rock*6
 return fee?{wood,rock,fee,total:fee+job.due.coin}:null
}
export function deliver(s,k,stage,day=dayCode(),order=false){
 if(!permitted(s,k,day))return null
 let job=request(s,k)
 if(!job||job.stage!==stage)return null
 if(order){
  const q=supplies(s,k)
  if(!q||s.coin<q.total)return null
  s.coin-=q.fee;s.wood+=q.wood;s.rock+=q.rock
  job=request(s,k)
 }
 if(!job.canGive)return null
 s.paid[k]??={}
 for(let n of keys){
  s[n]-=job.offer[n];s.paid[k][n]=(s.paid[k][n]||0)+job.offer[n]
 }
 if(!job.complete)return {done:false}
 delete s.paid[k]
 if(k=='daily'){s.day=day;s.stamps++}
 else if(k=='order'){s.orders++;record(s,2)}
 else{
  s.stages[k]=stage+1
  if(stage+1===sites[k].length)s[k]=true
 }
 const levels=award(s,job.xp,job.bonus)
 return {done:true,levels,xp:job.xp,bonus:job.bonus}
}
export function work(s,o){
 const extra=specialWork(s,o)
 if(extra)return extra
 const log=o.type==='log',rock=o.type==='rock'
 const hits=log?1:rock?5:4
 const period=log?.4:(rock?.68:.62)*(1-.05*(s.perks.swing||0))*(1-s.tool*.08)
 const amount=log?2:((o.south?6:3)+s.tool+(built(s,'forge')?2:0))
 return {hits,period,amount,key:rock?'rock':'wood'}
}
export function harvest(s,o,now=Date.now()){
 if(s.gathered[o.id]>now)return null
 const extra=specialWork(s,o)
 if(extra){
  if(!built(s,'span'))return null
  const {amount:count,key}=extra,xp=key==='amber'?14:10
  s.sea[key]+=count;s.gathered[o.id]=now+(key==='amber'?105000:78000)
  record(s,key==='cedar'?0:1)
  return {count,key,xp,levels:award(s,xp)}
 }
 if(!room(s))return null
 const {amount,key}=work(s,o)
 const count=Math.min(room(s),amount)
 const xp=o.type==='log'?3:o.south?9:6
 s[key]+=count
 if(o.type!=='log')record(s,key==='wood'?0:1)
 s.gathered[o.id]=now+(o.type==='log'?95000:70000)
 return {count,key,xp,levels:award(s,xp)}
}
export function production(s,dt){
 if(!s.mill||s.milled>=12)return
 s.lag+=dt
 const period=sawSeconds(s)
 if(s.lag>=period){
  s.milled=Math.min(12,s.milled+Math.floor(s.lag/period))
  s.lag=s.milled===12?0:s.lag%period
 }
}
