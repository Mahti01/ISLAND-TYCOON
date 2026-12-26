import {metrics,bill} from './panels.js?v=122'
import * as C from './coast.js?v=120'
import {level,award} from './progress.js?v=120'
import {icon} from './icons.js?v=122'

const stock=a=>Object.entries(a).filter(([,v])=>v).map(([k,v])=>'<span>'+icon(k)+v+'</span>').join('')
export function net(s){
 return '<div class="net">'+['fish',...C.specials].map(k=>'<div>'+icon(k)+'<b>'+s.sea[k]+'</b><small>'+C.materials[k]+'</small></div>').join('')+'</div>'
}
export function coastMenu(id,ui){
 const {s,open,close,add,title,btn,p,heading,changed,tone,near,meters,refresh,pin,fish,sail}=ui
 const a=s.sea,l=level(s),done=k=>C.built(s,k),boat=done('boat')
 const albumCount=a.album.filter(Boolean).length
 const back=()=>btn('Рыбалка и стройки',()=>open('sea'))
 const route=k=>btn(icon('map')+'Отметить на карте <strong>'+meters(C.locations[k])+'</strong>',()=>pin(k))
 const ferry=()=>btn(icon('ship')+(near('reef')?'В бухту':'На Янтарный остров'),sail)
 const album=()=>btn(icon('fish')+'Альбом рыболова <strong>'+albumCount+' / 6</strong>',()=>open('album'))
 function catalog(){
  title('Рыбалка и стройки')
  add(net(s))
  if(a.pin)btn('Убрать метку и вернуться к заданию',()=>pin(''))
  for(const k of ['shore','reef']){
   const q=C.locations[k]
   btn(icon('fish')+q.title+'<strong>'+(near(k)?'Ловить':k==='reef'&&!done('span')?'Мост':meters(q))+'</strong>',()=>open(k),near(k))
  }
  if(boat&&(near('reef')||near('boat')||near('shore')))ferry()
  album()
  heading('hammer','Постройки · Ур. '+l)
  for(const [k,item] of Object.entries(C.projects)){
   const q=C.locations[k],locked=C.restriction(s,k,l)
   const status=done(k)?'Готово':item.level>l?'Ур. '+item.level:locked?'Закрыто':item.steps.length>1?(a.steps[k]||0)+' / '+item.steps.length:'Доступно'
   btn(icon(q.icon)+'<div class="skill"><b>'+q.title+'</b></div><strong>'+status+'</strong>',()=>open(k))
  }
  p('Рыба и материалы Янтарного острова хранятся отдельно и не занимают места в рюкзаке.')
  btn('Карта островов',()=>open('map'))
 }
 function bank(k){
  const q=C.locations[k],east=k==='reef'
  title(q.title)
  heading('fish',east?'Янтарный остров':'Бухта Новикса')
  p('Удочка уже у тебя. Забрось леску и дождись сигнала «Клюёт!». Нажми «Подсечь» или E, пока зелёная полоска не исчезла.')
  if(east&&!done('span')){
   p('Сюда можно попасть после строительства Восточного моста.')
   btn('Восточный мост',()=>open('span'),true)
  }else if(near(k)){
   btn('Забросить удочку',()=>fish(k),true)
   if(boat)ferry()
  }else route(k)
  add(metrics(['Улов',a.fish+' шт.'],['Торговец','8 мон.'],['Хижина','12 мон.']))
  album()
  if(!east)btn(done('hut')?'К хижине':'Построить хижину',()=>open('hut'))
  back()
 }
 function book(){
  title('Альбом рыболова')
  p('Открыто <strong>'+albumCount+' из 6</strong>. '+(albumCount===6?'Коллекция собрана. Ты получил 350 монет.':'Найди все виды и получи 350 монет.'))
  C.species.forEach(([name,water],i)=>{
   if(i%3===0)heading('fish',i===0?'Бухта Новикса':'Янтарная отмель')
   add('<div class="catch-row c'+i+(a.album[i]?'':' mystery')+'">'+icon('fish')+'<span>'+(a.album[i]?name:'Неизвестный вид')+'</span><b>'+(a.album[i]?'× '+a.album[i]:'?')+'</b></div>')
  })
  back()
 }
 function site(k){
  const q=C.locations[k],proj=C.projects[k],j=C.plan(s,k),lock=C.restriction(s,k,l)
  const here=near(k)
  title(q.title)
  heading(q.icon,j?(proj.steps.length>1?'Этап '+(j.stage+1)+' из '+proj.steps.length+' · ':'')+j.name:'Построено')
  if(k==='hut'){
   add(metrics(['Улов',a.fish+' шт.'],['Цена рыбы','12 мон.'],['Подсечка','2,3 с']))
   p(j?'После постройки получишь <strong>ещё одну рыбу</strong> за улов. Здесь за неё заплатят на 4 монеты больше, чем в порту.':'С каждого заброса с уловом ты получаешь <strong>на одну рыбу больше</strong>. Часть улова можно закоптить для гостей.')
  }else p(proj.info)
  if(j){
   add(bill(j.keys,j.due,j.cost,n=>C.count(s,n),C.materials))
   if(lock){
    add('<div class="constraint"><b>'+lock+'</b> · Твой уровень '+l+'</div>')
    if(l>=proj.level)btn('К нужной постройке',()=>open(!done('span')?'span':'forge'))
   }else if(here){
    if(j.any)add('<div class="v-cost">Внести <div class="stock">'+stock(j.offer)+'</div></div>')
    btn(!j.any?'Собери материалы':!j.done?'Внести часть':j.stage+1===proj.steps.length?'Завершить стройку':'Завершить этап',()=>{
     if(!near(k))return
     const receipt=C.contribute(s,k,j.stage,level(s))
     if(!receipt)return
     if(receipt.xp)refresh()
     tone(590);close()
     const msg=receipt.complete?(k==='span'?'Мост открыт!':q.title+' · готово'):receipt.xp?'Этап завершён':'Вклад принят'
     changed(msg+(receipt.xp?' · +'+receipt.xp+' опыта':''),award(s,receipt.xp))
    },true,!j.any)
   }
   add('<small>Материалы можно приносить частями. Взносы сохраняются.</small>')
  }else if(here){
   if(k==='boat')ferry()
   if(k==='hut'){
    btn(a.fish?'Продать улов за '+(a.fish*12)+' мон.':'Пока нет улова',()=>{
     if(!near('hut'))return
     const total=C.sellFish(s,true)
     if(total){tone();changed('+'+total+' монет');open(k)}
    },true,!a.fish)
    btn('Рыбацкий пирс',()=>open('shore'))
   }
   if(k==='shoppe'){
    add(net(s))
    p('Янтарное ожерелье · 3 янтаря, 2 меди, 1 кедр. Продано украшений · '+a.jewels+'.')
    btn('Изготовить и продать · 125 мон.',()=>{
     if(near(k)&&C.craft(s)){tone(720);changed('Ожерелье продано · +125 монет',award(s,18));open(k)}
    },true,a.amber<3||a.ore<2||!a.cedar)
   }
   if(k==='mine'){
    add(metrics(['В вагонетке',a.output+' / 24'],['В запасе',a.ore]))
    btn('Забрать медь · '+a.output,()=>{
     if(!near(k))return
     const amount=C.unload(s)
     if(amount){tone();changed('Медь +'+amount);open(k)}
    },true,!a.output)
   }
  }
  if(!here&&(!lock||k==='span'||k==='hut'))route(k)
  if(k==='span'&&done(k))btn('Найти отмель',()=>open('reef'))
  back()
 }
 if(id==='sea')catalog()
 else if(id==='album')book()
 else if(id==='shore'||id==='reef')bank(id)
 else site(id)
}
