import {built} from './coast.js?v=120'
import {award,room,saleBonus} from './progress.js?v=120'
import {record} from './village.js?v=120'

export const places={
 grotto:[6.5,-21,'Грот у водопада','chest'],
 farm:[-1,10.7,'Солнечная ферма','wood'],
 depot:[10.3,1.3,'Гараж','hammer'],
 hollow:[71,-6.1,'Медные пещеры','chest'],
 hotel:[15.6,25.9,'Отель «Прибой»','people'],
 sky:[-3,51,'Обсерватория','beacon'],
 quay:[-.5,26.8,'Морской вокзал','ship'],
 coral:[42,54,'Коралловый риф','fish'],
 mist:[70,54,'Остров туманов','cedar'],
 port:[-4.8,-10.6,'Торговый порт','ship'],
 room:[4,-10,'Мой дом','home'],
 mill:[17,5,'Лесопилка','hammer'],
 town:[16,15.5,'Площадь','town'],
 beacon:[4,58,'Маяк','beacon'],
 hut:[-6.6,7.85,'Рыбацкая хижина','fish'],
 forge:[60.5,1.55,'Кузница','hammer'],
 shoppe:[69.5,1.55,'Янтарная мастерская','amber'],
 mine:[73,11,'Медный рудник','ore']
}
export const points=Object.fromEntries(Object.entries(places).map(([k,[x,z,title,icon]])=>[k,{x,z,title,icon,id:k}]))
export const fields=['grain','tomato','mango']
export const names={grain:'Пшеница',tomato:'Томаты',mango:'Манго',meal:'Обеды',juice:'Сок',crate:'Тара',gear:'Механизмы',glass:'Стекло',silk:'Ткань',lens:'Линзы',gift:'Сувениры',coin:'Монеты',wood:'Дерево',rock:'Камень',ore:'Медь',cedar:'Кедр',amber:'Янтарь',fish:'Рыба'}
export const goods=Object.keys(names).slice(0,11)
export const initial=()=>({stock:Object.fromEntries(goods.map(k=>[k,0])),beds:[null,null,null],flags:{},pin:'',caves:{},cargo:null,ship:null,trades:[0,0,0],reviews:[],guests:0,fame:0,tour:null,days:[],ride:false,style:0,partners:{},sales:0,profit:0})
const bag=(s,k)=>goods.includes(k)?s.union.stock:k in s.sea?s.sea:s
export const count=(s,k)=>bag(s,k)[k]
export const enough=(s,c)=>Object.entries(c).every(([k,n])=>count(s,k)>=n)
function move(s,items,m=1){
 for(const [k,n] of Object.entries(items))bag(s,k)[k]+=n*m
}
export const format=c=>Object.entries(c).map(([k,n])=>names[k]+' × '+n).join(' · ')
export const remaining=(when,now=Date.now())=>Math.max(0,Math.ceil((when-now)/1000))
export const partners=['coral','mist']
export const routes=[
 ['Порт стеклодувов',{grain:3,tomato:2},{glass:3,coin:170},38],
 ['Шёлковый берег',{juice:2,fish:2},{silk:3,coin:240},60],
 ['Гильдия оптиков',{gift:2,meal:2},{lens:2,coin:390},85]
]
export const visitors=[
 ['Семья Ветровых','Хотим узнать, как выращивают фрукты и делают ящики для урожая.','farm','mill'],
 ['Клуб ныряльщиков','Мечтаем увидеть грот капитана и огни маяка.','grotto','beacon'],
 ['Коллекционеры','Покажите, как руда превращается в украшения.','mine','shoppe'],
 ['Астрономы','Ищем лучшие виды звёздного неба.','beacon','sky'],
 ['Морские биологи','Сравним природу двух дальних островов.','coral','mist']
]
export const rank=u=>u.flags.union?'Союз островов':u.flags.quay?'Столица бухты':u.flags.hotel?'Курорт':u.trades.some(Boolean)?'Торговая гавань':u.flags.farm?'Фермерская бухта':'Посёлок у моря'
export const ready=s=>s.union.flags.quay&&s.union.flags.sky&&s.union.flags.hollow&&built(s,'boat')
export function chapters(s){
 const u=s.union,f=u.flags
 return [
 ['Карта капитана','Найди в гроте ключ, две печати и сундук с семенами.','grotto',!!f.grotto],
 ['Первый урожай','Разбей грядки, вырасти овощи и пшеницу. Продай урожай в порту.','farm',u.sales>0],
 ['Грузовой рейс','Построй дом и лесопилку. Выпусти тару, собери электрокар и привези груз с фермы в порт.','depot',!!f.delivery],
 ['За горизонтом','Зажги маяк. Отправь из порта грузы за стеклом и тканью.','port',!!(u.trades[0]&&u.trades[1])],
 ['Дом у моря','Поставь кухню, кровать и витрину для находок. Второй клад спрятан на Янтарном острове.','room',!!(f.kitchen&&f.bed&&f.display)],
 ['Гости бухты','Открой отель и проведи три экскурсии. Собери минимум 12 звёзд.','hotel',u.fame>=12&&u.guests>=3],
 ['Большая стройка','Построй обсерваторию на мысе и вокзал у южного пляжа. Для открытия линий нужна лодочная станция.','quay',!!ready(s)],
 ['Союз островов','Открой две колонии с разной специализацией. Проведи морскую экскурсию и подпиши хартию в ратуше.','town',!!f.union]
 ]
}
function shipmentHint(s,index){
  const [name,items]=routes[index]
  for(const [k,n] of Object.entries({crate:1,...items})){
   const missing=n-count(s,k)
   if(missing>0)return [k==='fish'?'shore':k==='crate'?'mill':'farm',
    name+' · для погрузки не хватает: '+names[k]+' × '+missing+(k==='fish'?' · К пирсу':'')]
  }
  return ['farm','Погрузи на ферме · '+name]
}
export function next(s){
 const u=s.union,f=u.flags
 if(u.tour)return [u.tour.stops[u.tour.step]||'hotel',u.tour.step===2?'Заверши тур в отеле':'Приведи гостей к следующей остановке']
 if(!f.grotto)return ['grotto','Открой сундук с семенами']
 if(!f.farm)return ['farm','Разбей ферму']
 if(!u.sales)return [u.stock.grain>=2&&u.stock.tomato>=2?'port':'farm','Нужны 2 пшеницы и 2 томата для порта']
 if(!s.mill)return ['story','Продолжай первую главу до запуска лесопилки']
 if(!f.cart)return ['depot','Собери электрокар в гараже']
 if(u.ship)return ['port','Встреть корабль с импортом']
 if(u.cargo!==null&&!s.beacon)return ['story','Зажги маяк, чтобы отправить груз']
 if(u.cargo!==null)return ['port','Доставь груз в порт на электрокаре']
 if(!f.delivery||!u.trades[0]||!u.trades[1]){
  if(!s.beacon)return ['story','Зажги маяк для международных рейсов']
  return shipmentHint(s,u.trades[0]?1:0)
 }
 if(!f.kitchen||(!f.bed&&built(s,'span')))return ['room','Обставь дом за счёт импорта']
 if(!built(s,'span'))return ['sea','Построй Восточный мост']
 if(!f.hollow)return ['hollow','Найди звёздный атлас в медных пещерах']
 if(!f.display)return ['room','Выставь находки капитана']
 if(!built(s,'hut'))return ['sea','Открой рыбацкую хижину для обедов']
 if(s.town.stage<2)return ['village','Рынок нужен для снабжения отеля']
 if(!f.hotel&&(!u.stock.glass||!u.stock.silk))return shipmentHint(s,u.stock.glass?1:0)
 if(!f.hotel)return ['hotel','Открой отель «Прибой»']
 if(u.guests<3||u.fame<12||(!f.cruise&&u.partners.mist&&u.partners.coral)){
  if(!u.stock.juice)return ['farm','Выжми сок манго для гостей']
  if(u.stock.meal<2)return ['room','Приготовь обеды для гостей']
 }
 if(u.guests<3||u.fame<12)return ['hotel','Пригласи гостей и проведи экскурсии']
 if(!built(s,'forge')||!built(s,'shoppe')||!built(s,'mine')||!built(s,'boat'))return ['sea','Построй кузницу, мастерскую, рудник и лодочную станцию']
 if(!f.sky){
  if(u.stock.lens<2)return [u.stock.gift<2?'shoppe':u.stock.meal<2?'room':!u.stock.crate?'mill':'farm','Обменяй сувениры и обеды на линзы в рейсе к оптикам']
  if(u.stock.gear<2)return ['forge','Собери два механизма из меди']
  return ['sky','Построй обсерваторию']
 }
 if(s.town.stage<3)return ['village','Заверши ратушу для открытия порта']
 if(!f.quay)return ['quay','Построй морской вокзал']
 for(const k of partners)if(!u.partners[k])return [remote(s)===k?k:'quay','Основать поселение · '+points[k].title]
 if(!f.cruise)return ['hotel','Проведи тур для морских биологов']
 if(!f.union)return ['town','Подпиши хартию союза']
 return ['hotel','Свободная игра · Фестиваль по желанию']
}
export function remote(s){return s.z>39&&s.x>28?s.x<56?'coral':'mist':''}
export const day=(now)=>{const d=new Date(now);return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')}
export function actions(s,loc,now=Date.now()){
 const u=s.union,f=u.flags,a=u.stock,has=k=>built(s,k),out=[]
 const add=(id,label,cost,gain,lock,run,note='',xp=10)=>out.push({id,label,cost,gain,lock:lock||'',run,note,xp})
 const build=(id,label,cost,lock,note)=>{
  if(!f[id])add(id,label,cost,{},lock,()=>f[id]=true,note,65)
 }
 if(loc==='farm'){
  build('farm','Разбить ферму',{wood:4,rock:2},!f.grotto&&'Семена в гроте у водопада','Три грядки с бесплатными семенами')
  if(f.farm){
   u.beds.forEach((b,i)=>{
    const prefix='Грядка '+(i+1)+' · '
    if(!b)fields.forEach((k,j)=>add('plant'+i+k,prefix+names[k],{},{},'',()=>u.beds[i]={k,end:now+[25,40,65][j]*1000},[25,40,65][j]+' с · урожай 5',0))
    else{
     const t=remaining(b.end,now)
     add('reap'+i,prefix+'собрать',{},{[b.k]:5},t&&'Ещё '+t+' с',()=>u.beds[i]=null)
    }
   })
   add('juice','Выжать сок',{mango:2},{juice:2})
   for(const [i,[name,items]] of routes.entries()){
    add('load'+i,'Погрузить · '+name,{crate:1,...items},{},!f.cart?'Собери электрокар в гараже':u.cargo!==null?'Кузов занят':u.ship?'Дождись возврата корабля':i===2&&!f.display?'Выставь клады в доме':'',()=>{u.cargo=i;u.ride=true},'Доставь в порт. Нужна тара с лесопилки.',0)
   }
  }
 }
 if(loc==='mill'&&s.mill){
  add('boxes','Распилить доски',{wood:4},{crate:3},null,null,'Тара для трёх рейсов')
  add('auto','Упаковать со склада',{},{crate:3},s.milled<4?'На лесопилке нужно 4 дерева':null,()=>s.milled-=4,'Использовать 4 дерева лесопилки')
 }
 if(loc==='depot'){
  build('cart','Собрать электрокар',{wood:6,rock:4,coin:80},!s.mill?'Запусти лесопилку':!u.sales?'Продай урожай торговцу':'','Быстрое передвижение и перевозка экспорта')
  build('press','Установить консервную линию',{gear:2,glass:1},!f.cart&&'Нужен электрокар','Консервы для туристов без похода на кухню')
  if(f.press)add('can','Выпустить консервы',{tomato:4,fish:2},{meal:6})
 }
 if(loc==='port'){
  add('sell','Продать овощной набор',{grain:2,tomato:2},{coin:s.town.workers[2]?105:80},null,()=>{
   u.sales++
   if(s.home&&s.orders<4&&!Object.values(s.paid.order||{}).some(Boolean)){s.orders++;record(s,2)}
  },s.home&&s.orders<4?'Заменяет один заказ порта без частичных взносов.':'Ника повышает цену до 105 монет.',22)
  for(const [i,[name,items,gain,delay]] of routes.entries()){
   if(u.ship?.i===i){
    const t=remaining(u.ship.end,now)
    add('unload','Принять · '+name,{},gain,t&&'Возврат через '+t+' с',()=>{u.trades[i]++;u.ship=null;u.profit+=gain.coin},'Забери товары и оплату',55)
   }else if(u.cargo===i){
    add('ship','Отправить · '+name,{},gain,!s.beacon?'Зажги маяк':!u.ride?'Сядь в электрокар':u.ship?'Судно в пути':null,()=>{
     u.ship={i,end:now+delay*1000};u.cargo=null;f.delivery=true;u.ride=false
    },delay+' с в пути · награда при возвращении',15)
    add('cancel','Вернуть груз',{}, {crate:1,...items},null,()=>u.cargo=null,'Вернуть содержимое в запасы',0)
   }
  }
  // Paid supplies make trade a viable alternative to repeated manual gathering.
  for(const [k,price] of [['wood',4],['rock',6]]){
   const unit=Math.max(price,Math.ceil((price-1)*(100+saleBonus(s))/100))
   const n=Math.min(8,room(s),Math.floor(s.coin/unit))
   add('buy'+k,'Купить · '+names[k],{coin:unit*n},{[k]:n},!n?'Нужны монеты и место в рюкзаке':null,null,'До 8 единиц по '+unit+' мон.',0)
  }
 }
 if(loc==='room'&&s.home){
  build('kitchen','Кухня',{glass:1,wood:4},null,'Готовь питание для туров и оптиков')
  build('bed','Гостевая спальня',{silk:2,cedar:4},null,'Размещение первых путешественников')
  build('display','Витрина капитана',{glass:1,amber:3},!f.hollow||!f.grotto?'Найди оба клада':null,'Звёздный атлас открывает торговлю с оптиками')
  if(f.kitchen)add('cook','Приготовить обеды',{grain:2,tomato:2,fish:1},{meal:has('hut')?5:3},null,null,'С рыбацкой хижиной выходит 5 порций')
  add('style','Сменить отделку',{},{},null,()=>u.style=(u.style+1)%3,'Лагуна, терракота или индиго',0)
 }
 if(loc==='forge'&&has('forge'))add('gear','Собрать механизм',{ore:4,rock:1},{gear:1},null,null,'Для техники, вокзала и телескопа')
 if(loc==='shoppe'&&has('shoppe'))add('gift','Изготовить сувениры',{amber:2,cedar:1},{gift:2},null,null,'Для гильдии оптиков и островных мастерских')
 if(loc==='hut'&&has('hut'))add('smoke','Закоптить рыбу',{fish:3},{meal:3})
 if(loc==='mine'&&has('mine'))add('extract','Отлить механизм из запаса',{},{gear:1},s.sea.output<6?'Нужно 6 меди в вагонетке':null,()=>s.sea.output-=6,'Расход 6 меди из вагонетки')
 if(loc==='hotel'){
  build('hotel','Открыть отель',{wood:6,silk:1,glass:1,coin:220},!f.display||!f.bed||!f.kitchen?'Обставь дом':!has('hut')?'Построй хижину рыбака':s.town.stage<2?'Построй торговые ряды':null,'Туристы оставляют отзывы и оплачивают туры')
  if(f.hotel&&!u.tour)visitors.forEach(([who,wish,x,y],i)=>{
   const locked=i===2&&(!has('mine')||!has('shoppe'))?'Нужны рудник и мастерская':i===3&&!f.sky?'Построй обсерваторию':i===4&&(!u.partners.coral||!u.partners.mist)?'Нужны оба поселения':null
   add('tour'+i,who,{meal:2,juice:1},{},locked,()=>u.tour={i,step:0,stops:[x,y],extra:false},wish+' '+points[x].title+' → '+points[y].title+'.')
  })
  if(u.tour){
   const t=u.tour
   if(!t.extra)add('extra','Подарить сувенир',{gift:1},{},null,()=>t.extra=true,'Ещё одна звезда')
   const stars=Math.min(5,3+(t.extra?1:0)+(s.town.stage===4?1:0)+(u.reviews[0]?.i!==t.i?1:0)+(t.i>=2?1:0))
   const revenue=stars*75+50*t.i+Object.values(u.partners).filter(x=>x==='inn').length*110
   add('finish','Завершить тур',{}, {coin:revenue},t.step<2?'Посети обе остановки':null,()=>{
    u.fame+=stars;u.guests++;u.profit+=revenue
    if(!u.days.includes(day(now)))u.days.push(day(now))
    if(t.i===4)f.cruise=true
    u.reviews.unshift({i:t.i,stars,revenue});u.reviews.length=Math.min(6,u.reviews.length);u.tour=null
   },'Оценка · '+stars+' из 5',70)
   add('abort','Отменить тур',{}, {meal:2,juice:1,...(t.extra?{gift:1}:{})},null,()=>u.tour=null,'Вернуть припасы',0)
  }
  build('season','Фестиваль путешественников',{},(!f.union?'Подпиши хартию':u.days.length<7?'Проведи туры в 7 разных дней':null),'Золотые паруса на вокзале')
 }
 if(loc==='sky')build('sky','Установить телескоп',{gear:2,lens:2,rock:8,coin:550},u.fame<12||u.guests<3?'Нужны 3 тура и 12 звёзд':!has('mine')?'Открой медный рудник':null,'Откроется тур для астрономов')
 if(loc==='quay')build('quay','Возвести морской вокзал',{gear:2,cedar:8,crate:3,coin:620},!f.sky?'Заверши обсерваторию':s.town.stage<3?'Нужна ратуша':!has('boat')?'Нужна лодочная станция':null,'Рейсы к двум дальним островам')
 if(partners.includes(loc)&&ready(s)){
  if(!u.partners[loc])for(const kind of ['inn','art']){
   const other=partners.find(k=>k!==loc)
   add(kind,kind==='inn'?'Гостевой посёлок':'Колония мастеров',kind==='inn'?{meal:4,juice:2,coin:450}:{gift:4,gear:2,coin:450},{},u.partners[other]===kind?'У соседа уже есть такая специализация':null,()=>u.partners[loc]=kind,kind==='inn'?'+110 монет за каждый тур':'Обмен с мастерами без ожидания судна',110)
  }else if(u.partners[loc]==='art')add('barter','Обменять изделия',{gift:1},{silk:1,glass:1,coin:95})
  else add('dine','Обслужить гостей',{meal:2,juice:1},{coin:350})
 }
 if(loc==='town')build('union','Подписать хартию',{},!f.cruise?'Проведи тур для морских биологов':!chapters(s).slice(0,7).every(c=>c[3])?'Заверши семь глав архипелага':null,'Объедини острова и открой фестиваль путешественников')
 if(u.tour?.stops[u.tour.step]===loc)add('stamp','Провести экскурсию',{}, {},null,()=>u.tour.step++,'Отметить остановку в путевом листе',15)
 return out
}
export function transact(s,loc,id,now=Date.now()){
 const a=actions(s,loc,now).find(v=>v.id===id)
 if(!a||a.lock||!enough(s,a.cost))return null
 move(s,a.cost,-1)
 if(id!=='ship')move(s,a.gain)
 a.run?.()
 return {levels:award(s,a.xp),label:a.label}
}

export const mazes={
 grotto:['...#..K','.#.#.##','.#...D.','...###.','##...#.','D..#...','#.###.X'],
 hollow:['..#D....#','..#.###.#','#...#...K','###.#.###','D...#...#','.#####..#','...#...#.','##.#.###.','...D....X']
}
export function cave(s,k){
 return s.union.caves[k]??={x:0,y:0,seen:[],found:[]}
}
export function explore(s,k,x,y){
 const m=mazes[k],u=s.union
 if(!m||u.flags[k])return false
 const a=cave(s,k),v=m[y]?.[x]
 if(!v||v==='#'||Math.abs(a.x-x)+Math.abs(a.y-y)!==1)return false
 const id=y*m.length+x
 a.x=x;a.y=y
 if(!a.seen.includes(id))a.seen.push(id)
 if('KD'.includes(v)&&!a.found.includes(id))a.found.push(id)
 if(v==='X'&&a.found.length===m.join('').match(/[KD]/g).length){
  u.flags[k]=true
  award(s,65,k==='grotto'?80:250)
 }
 return true
}
