import {metrics} from './panels.js?v=122'
import * as U from './union.js?v=123'
import {icon} from './icons.js?v=122'
import {built} from './coast.js?v=120'

const svg=(p)=>'<svg viewBox="0 0 320 147" class="interior" aria-label="Интерьер дома">'+p+'</svg>'
const colors=['#128e95','#ce5a34','#63528f']
function interior(u){
 const f=u.flags
 return svg(`<rect width="320" height="147" fill="#ffdc97"/><path fill="#ae613c" d="M0 94H320V147H0z"/>
 <path stroke="#85482e" stroke-width="3" d="M0 112H320M0 134H320M80 94L52 147M176 94V147M240 94L267 147"/>
 <path fill="${colors[u.style]}" d="M100 106H211L232 137H83z"/><path fill="none" stroke="#ffd889" stroke-width="3" d="M118 114H198L211 130H103z"/>
 <path fill="#83d7ef" stroke="#83482c" stroke-width="5" d="M20 22H89V77H20z"/><path fill="#339fab" d="M23 51H86V74H23z"/>
 <path stroke="#fff4cc" stroke-width="4" d="M55 22V77M21 47H89"/>
 <path fill="${colors[u.style]}" d="M10 15H44L30 49L40 82H10zM98 15H66L82 49L73 82H98z"/>
 ${f.bed?'<path fill="#632e26" d="M13 68H26V114H13zM115 82H126V114H115z"/><rect x="17" y="77" width="100" height="28" rx="8" fill="#fff5d8"/><path fill="#fa6546" d="M47 77H117V104H47z"/><path stroke="#ffc879" stroke-width="6" d="M62 77V104M101 77V104"/>':''}
 ${f.kitchen?'<rect x="216" y="68" width="97" height="38" fill="#1c5961"/><path stroke="#f59a4c" stroke-width="8" d="M211 68H316"/><rect x="225" y="78" width="36" height="21" fill="#ff883d"/><path fill="#565465" d="M226 48H264L258 65H232z"/><path stroke="#f8ffff" stroke-width="3" fill="none" d="M239 42q-10 -7 0 -18M250 41q-10 -8 0 -18"/><circle cx="285" cy="56" r="10" fill="#ffc222"/>':''}
 ${f.display?'<rect x="126" y="16" width="74" height="61" fill="#116078" stroke="#935437" stroke-width="6"/><path fill="#ffca4b" d="M162 24l5 14 18 6 -18 6 -5 19 -6 -19 -18 -6 18 -6z"/><circle cx="162" cy="44" r="6" fill="#f35a32"/>':''}
 </svg>`.replace('</svg>',''))
}
const hints={
 grotto:'Найди семена, которые старый капитан спас после шторма.',
 hollow:'Здесь спрятан звёздный атлас. Изучи его дома, чтобы найти оптиков.',
 farm:'Семена бесплатны. Пшеницу и томаты покупает порт. Манго идёт на сок. Загружай экспорт на ферме и вези его торговцу.',
 depot:'Электрокар перевозит груз и ускоряет поездки. Сесть или сойти можно в меню архипелага.',
 mill:'Тара нужна для вывоза еды и хрупких изделий. Бери доски из рюкзака или со склада лесопилки.',
 room:'Выбери цвет комнаты и поставь мебель. Кухня кормит гостей, спальня открывает проживание, витрина привлекает оптиков.',
 hotel:'На каждую группу нужны два обеда и сок. Проведи гостей по двум точкам и вернись за оплатой. Чередуй группы и дари сувениры для лучшей оценки.',
 port:'Продавай урожай, закупай стройматериалы и отправляй корабли. Выбери партию на ферме, затем привези её сюда.',
 sky:'Оптики присылают линзы за обеды и сувениры. Собери здесь телескоп, чтобы пригласить астрономов.',
 quay:'Вокзал соединит бухту с двумя новыми островами. У каждого будет своя роль в союзе.',
 town:'В ратуше представители трёх островов подпишут хартию. Праздник огней добавляет звезду каждому туру.',
 coral:'Остров бирюзовых лагун. Выбери специализацию. Второму острову достанется оставшаяся роль.',
 mist:'Остров хвойных лесов. Выбери специализацию. Второму острову достанется оставшаяся роль.'
}
export function panel(id,ui){
 const {s,btn,title,heading,add,p,open,here,pin,commit,travel,ride,meters}=ui
 const u=s.union,f=u.flags,q=U.points,t=u.tour
 const [next,hint]=U.next(s)
 const go=k=>open(({shore:'shore',sea:'sea',village:'town',story:'quest'})[k]||'journey-'+k)
 const back=()=>btn('К архипелагу',()=>open('union'))
 const banner=(pic,small,name,sub)=>add('<div class="v-banner">'+icon(pic)+'<div><small>'+small+'</small><h3>'+name+'</h3>'+sub+'</div></div>')
 const stock=()=>add('<div class="cargo">'+[...U.goods,'fish','coin'].filter(k=>U.count(s,k)||k==='coin').map(k=>'<span>'+U.names[k]+' <b>'+U.count(s,k)+'</b></span>').join('')+'</div>')
 const timer=end=>'<span data-until="'+end+'">'+U.remaining(end)+' с</span>'
 const rideButton=()=>{if(f.cart)btn(icon('car')+(u.ride?'Выйти из электрокара':'Сесть в электрокар'),ride)}
 const passage=()=>{
  if(!U.ready(s))return
  for(const k of ['quay',...U.partners])if(!here(k))btn(icon('ship')+'Отплыть · '+q[k].title,()=>travel(k),true)
 }
 if(id==='union'){
  title('Архипелаг')
  const rows=U.chapters(s),n=rows.filter(a=>a[3]).length
  if(f.union)charter()
  else banner('ship',U.rank(u)+' · '+n+'/8','Союз трёх островов','★ '+u.fame+' · Группы '+u.guests+' · Рейсы '+u.trades.reduce((a,b)=>a+b,0))
  if(!n)p('Верни жизнь в бухту и объедини три острова. Начни с поиска клада. Первую главу и ферму можно проходить параллельно.')
  btn(icon(q[next]?.icon||'map')+hint,()=>go(next),true)
  if(u.pin)btn('Убрать метку · '+q[u.pin].title,()=>pin(''))
  if(u.cargo!==null)p('В кузове · '+U.routes[u.cargo][0])
  if(u.ship)p('Рейс · '+U.routes[u.ship.i][0]+' · '+(U.remaining(u.ship.end)?timer(u.ship.end):'В порту'))
  rideButton()
  btn('Все места и запасы',()=>open('atlas'))
  heading('quest','Путь к союзу')
  for(const [i,[name,desc,k,done]] of rows.entries())btn('<b class="badge '+(done?'won':'')+'">'+(done?'✓':i+1)+'</b><div class="skill"><b>'+name+'</b><small>'+desc+'</small></div>',()=>go(k))
  btn('Первая глава · Огни архипелага',()=>open('quest'))
  btn('Поселение и жители',()=>open('town'))
  return
 }
 if(id==='recipes'){
  title('Где взять товары')
  for(const [k,label,descr] of [
   ['farm','Урожай и сок','Семена из грота → грядки. На ферме выжми сок из манго.'],
   ['mill','Тара','Четыре дерева с собой или на складе → три ящика для экспорта.'],
   ['room','Обеды','Кухня дома превращает овощи, пшеницу и рыбу в обеды. Другие варианты — коптильня и консервная линия.'],
   ['port','Стекло, ткань и линзы','Выбери рейс на ферме. У торговца отправь груз и забери импорт после возвращения судна.'],
   ['shoppe','Сувениры','Мастерская на Янтарном острове делает их из янтаря и кедра.'],
   ['forge','Механизмы','Отнеси медь и камень в кузницу или используй запас вагонетки у рудника.'],
   ['sea','Рыба, медь, кедр и янтарь','Лови рыбу на пирсах. Добывай редкие материалы за Восточным мостом.']
  ])btn('<div class="skill"><b>'+label+'</b><small>'+descr+'</small></div>',()=>go(k))
  back();return
 }
 if(id==='atlas'){
  title('Места и запасы')
  stock()
  btn('Где взять товары',()=>open('recipes'))
  for(const [k,v] of Object.entries(q))btn(icon(v.icon)+v.title+'<strong>'+(here(k)?'Здесь':meters(v))+'</strong>',()=>go(k))
  btn('Рыбалка и стройки',()=>open('sea'))
  back();return
 }
 const k=id.slice(8),loc=q[k],near=here(k)
 title(loc.title)
 const direct=U.partners.includes(k)
 const old=['forge','shoppe','mine','hut'].includes(k)
 const locked=k==='hollow'&&!built(s,'span')||old&&!built(s,k)?'sea':(k==='room'&&!s.home||k==='mill'&&!s.mill||k==='sky'&&!s.crossing||k==='beacon'&&!s.beacon)?'story':null
 if(U.mazes[k]&&near&&!locked&&!f[k]){
  const m=U.mazes[k],a=U.cave(s,k)
  const total=m.join('').match(/[KD]/g).length
  p('Собери ключ и все печати, затем дойди до сундука. Нажимай соседние клетки или стрелки.')
  let html='<div class="maze" style="--n:'+m.length+'">'
  for(let y=0;y<m.length;y++)for(let x=0;x<m.length;x++){
   const j=y*m.length+x,v=m[y][x],d=Math.abs(a.x-x)+Math.abs(a.y-y),dark=d>2&&!a.seen.includes(j)
   const tile=!d?icon('hero'):dark?'':a.found.includes(j)?'✓':v==='D'?icon('amber'):v==='K'?'🔑':v==='X'?icon('chest'):''
   html+='<button aria-label="Клетка '+(x+1)+' '+(y+1)+'" data-cell="'+j+'" class="'+(dark?'dark':v==='#'?'wall':d===1?'step':'')+'" '+(d===1&&v!=='#'?'':'disabled')+'>'+tile+'</button>'
  }
  add(html+'</div>')
  add('<div class="cave-count">Ключ и печати · '+a.found.length+' / '+total+(m[a.y][a.x]==='X'?' · Замок закрыт':'')+'</div>')
  back();return
 }
 if(k==='hotel'&&f.hotel)add(metrics(['Рейтинг','★ '+u.fame],['Группы',u.guests],['Дни сезона',Math.min(7,u.days.length)+' / 7']))
 if(k==='depot'&&f.cart)add(metrics(['Электрокар',u.ride?'В пути':'Готов'],['Места',u.tour?'2 / 2':'1 / 2'],['Кузов',u.cargo===null?'Пуст':'Загружен']))
 if(k==='farm'&&f.farm)add(metrics(['Грядки',u.beds.filter(Boolean).length+' / 3'],['Созрело',u.beds.filter(b=>b&&!U.remaining(b.end)).length],['Продажи',u.sales]))
 if(k==='room'&&s.home)add(interior(u))
 if(f[k]&&U.mazes[k])banner('chest','Клад найден',k==='grotto'?'Семена капитана':'Звёздный атлас',k==='grotto'?'Теперь можно разбить ферму.':'Выставь атлас дома.')
 else if(hints[k]&&!(k==='town'&&f.union))p(hints[k])
 if(k==='grotto'&&f.grotto)btn('К ферме',()=>go('farm'))
 if(k==='hollow'&&f.hollow)btn('К витрине',()=>go('room'))
 if(locked)btn(locked==='sea'?'Открыть стройки побережья':'Открыть первую главу',()=>go(locked),true)
 else if(!near){
  if(U.remote(s)||direct){
   const landing=U.remote(s)||'quay'
   if(here(landing))passage()
   else btn('К причалу · '+q[landing].title,()=>pin(landing),true)
  }else btn(icon('map')+'Отметить на карте · '+meters(loc),()=>pin(k),true)
 }
 if(near&&(k==='quay'||direct))passage()
 if(direct&&u.partners[k])p(u.partners[k]==='inn'?'Гостевой посёлок · +110 монет за тур':'Колония мастеров · обмен изделий на импорт')
 if(t&&(k==='hotel'||t.stops.includes(k))){
  banner('people',U.visitors[t.i][0],t.step+'/2 остановки',t.step<2?q[t.stops[t.step]].title:'Возвращайся в отель')
  if((t.stops[t.step]||'hotel')!==k)btn('Дальше · '+q[t.stops[t.step]||'hotel'].title,()=>go(t.stops[t.step]||'hotel'),true)
 }
 if(k==='hotel'&&u.reviews.length){
  heading('people','Последний отзыв')
  const last=u.reviews[0]
  p('«'+['Спасибо за прогулку!','Отличные впечатления!','Лучший отпуск на островах!'][last.stars-3]+'» '+U.visitors[last.i][0]+' · '+'★'.repeat(last.stars)+' · '+last.revenue+' мон.')
 }
 if(k==='port'){
  for(const [i,[name,items,gain,delay]] of U.routes.entries())add('<div class="route"><b>'+name+'</b><strong>'+delay+' с</strong><small>'+U.format(items)+'</small><span>Взамен · '+U.format(gain)+'</span></div>')
  if(u.cargo!==null)rideButton()
 }
 if(k==='depot')rideButton()
 if(k==='town'&&f.union)charter()
 function charter(){
  banner('beacon','Хартия подписана · 8 из 8','Союз основан!','После шторма маяк снова светит. Бухта, Коралловый риф и Остров туманов теперь вместе.')
  add('<div class="cargo"><span>★ '+u.fame+'</span><span>Групп · '+u.guests+'</span><span>Рейсов · '+u.trades.reduce((a,b)=>a+b,0)+'</span></div>')
  p('История завершена. Продолжай играть свободно. Фестиваль путешественников — по желанию.')
 }
 const list=U.actions(s,k).sort((a,b)=>(b.id==='stamp')-(a.id==='stamp'))
 if(list.length)stock()
 if(k==='hotel'&&f.hotel&&!t)heading('people','Выбери группу')
 if(k==='farm'&&f.farm)heading('cedar','Посев и сбор · по 5 единиц')
 for(const a of list){
  if(a.id==='juice')heading('hammer','Переработка и экспорт')
  const disabled=!near||!!locked||a.lock||!U.enough(s,a.cost)
  const needs=Object.entries(a.cost).map(([m,n])=>'<span class="'+(U.count(s,m)>=n?'ready':'missing')+'">'+U.names[m]+' '+U.count(s,m)+'/'+n+'</span>').join(' ')
  const gain=U.format(a.gain)
  if(a.id.startsWith('plant')){
   const i=+a.id[5]
   if(a.id==='plant'+i+'grain'){
    add('<div class="seedRow"><b>'+(i+1)+'</b>'+list.filter(v=>v.id.startsWith('plant'+i)).map(v=>'<button data-seed="'+v.id+'" '+(disabled?'disabled':'')+'>'+U.names[v.id.slice(6)]+'<small>'+v.note.split(' · ')[0]+'</small></button>').join('')+'</div>')
   }
   continue
  }
  const end=a.id.startsWith('reap')?u.beds[+a.id[4]].end:a.id==='unload'?u.ship.end:0
  const reason=end&&a.lock?timer(end):a.lock
  const line=(a.note||'')+(needs?'<span class="requirements">'+needs+'</span>':'')+(gain?'<span class="payout">Получишь · '+gain+'</span>':'')+(reason?'<span class="constraint">'+reason+'</span>':'')
  btn('<div class="skill"><b>'+a.label.replace(/^Грядка . · (?=П|М|Т)/,'')+'</b><small>'+line+'</small></div>',()=>commit(k,a.id),!disabled&&['stamp','ship','finish','union','hotel','cart','farm','quay','sky','unload'].includes(a.id),!!disabled)
 }
 const original={port:'shop',room:'home',mill:'mill',beacon:'beacon',town:'town'}
 if(near&&(original[k]||old))btn(k==='port'?'К торговцу':'Управление · '+loc.title,()=>open(original[k]||k))
 if(list.some(a=>!U.enough(s,a.cost)))btn('Где взять товары',()=>open('recipes'))
 if(loc.id==='beacon')p('Маяк ведёт грузовые суда в бухту и служит остановкой на маршрутах гостей.')
 btn(icon('map')+'Все места и запасы',()=>open('atlas'))
 back()
}
