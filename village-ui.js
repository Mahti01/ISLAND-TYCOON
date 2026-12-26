import {bill} from './panels.js?v=122'
import * as V from './village.js?v=120'
import {icon} from './icons.js?v=122'
import {names,room,award} from './progress.js?v=120'

const tally=obj=>V.resources.filter(k=>obj[k]).map(k=>'<span>'+icon(k)+obj[k]+'</span>').join('')
const banner=(photo,kicker,main,extra='')=>'<div class="v-banner">'+icon(photo)+'<div><small>'+kicker+'</small><h3>'+main+'</h3>'+extra+'</div></div>'
const nextName={hire:'Выбрать жителя',build:'Открыть стройку',story:'К первой главе',master:'Задания жителей',done:'Посмотреть праздник'}
export function villageSummary(s){
 const m=V.milestone(s),j=V.project(s)
 let text=m.kind==='hire'?'Жители '+V.population(s)+' / '+V.beds(s):m.kind==='master'?'Мастера '+V.masters(s)+' / 3':m.kind==='done'?'Праздник начался':m.kind==='story'?'Открой главу 1':''
 if(j&&m.kind==='build'){
  const total=V.resources.reduce((v,k)=>v+j.total[k],0)
  text='Внесено '+Math.floor(100*V.resources.reduce((v,k)=>v+s.town.paid[k],0)/total)+'%'
 }
 return '<div class="qnumber">Поселение · Ур. '+V.rank(s)+'</div><strong>'+icon('town')+m.label+'</strong><span>'+text+'</span>'
}

export function villagePanel(id,ui){
 const {s,open,close,add,title,btn,p,heading,changed,tone,near,meters,atPerson,refresh,celebrate,guide}=ui
 const t=s.town,here=near(),m=V.milestone(s),rank=V.rank(s),n=V.population(s)
 const back=()=>btn('К поселению',()=>open('town'))
 const route=()=>{
  const text=here?'Ты на площади':('До площади '+meters(V.square))
  if(here)p(text)
  else btn(icon('map')+text+'<strong>Путь</strong>',()=>guide(true))
 }
 function action(){
  if(m.kind==='story')return guide(false)
  if(m.kind==='done')return here?celebrate():guide(true)
  open(m.kind==='build'?'vwork':'people')
 }
 function overview(){
  title('Люди бухты')
  add(banner('town',rank?'Поселение · Ур. '+rank+' из 5':'Восток острова',V.ranks[rank],
   '<div class="v-steps">'+[1,2,3,4,5].map(i=>'<i class="'+(rank>=i?'lit':'')+'"></i>').join('')+'</div>'))
  if(!s.home){
   p('Построй свой дом в первой главе, чтобы пригласить первого жителя. Познакомиться с будущими работниками можно уже сейчас.')
  }else{
   heading(m.kind==='build'?'hammer':'quest',m.label)
   p(m.hint)
  }
  btn(m.kind==='done'&&!here?'Путь к празднику':nextName[m.kind],action,true)
  const ready=V.crew.filter((_,i)=>V.ready(s,i)).length
  if(m.kind!=='hire'&&m.kind!=='master')btn(icon('people')+(s.home?'Жители <strong>'+(ready?'Повысить · '+ready:n+' / '+V.beds(s))+'</strong>':'Познакомиться с жителями'),()=>open('people'))
  if(s.home)btn(icon('chest')+'Склад <div class="stock">'+(tally(t.stock)||'Пусто')+'</div>',()=>open('supply'))
  if(!here&&m.kind!=='done')route()
  btn('Этапы развития',()=>open('ranks'))
  if(!s.beacon&&t.track)btn('Вернуть цель первой главы',()=>guide(false))
  btn(icon('map')+'Карта острова',()=>open('map'))
 }
 function list(){
  title('Жители бухты')
  p(s.home?'Занято мест <strong>'+n+' из '+V.beds(s)+'</strong>. За наём платишь один раз. Каждый житель работает по своей профессии.':'Первое место для жителя откроется после постройки дома.')
  V.crew.forEach((v,i)=>{
   const hired=t.workers[i],status=!hired?(i===2&&t.stage<2?'Нужен рынок':v.fee+' мон.'):hired===2?'Мастер':V.ready(s,i)?'Повысить':t.goals[i]+' / '+v.goal
   btn('<span class="v-icon" style="border-color:'+v.color+'">'+icon(v.icon)+'</span><div class="skill"><b>'+v.name+'</b><small>'+v.role+'</small></div><strong>'+status+'</strong>',()=>open('member'+i))
  })
  if(s.home&&!here)route()
  back()
 }
 function member(i){
  const v=V.crew[i],employed=t.workers[i],at=here||atPerson(i)
  title(v.name)
  add(banner(v.icon,v.role,employed===2?'Мастер':employed?'В команде':'Готов к найму'))
  if(!employed){
   p('«'+v.line+'»')
   if(!at)p('Где искать · '+['на тропе между пляжем и причалом','у дороги к лесопилке','на восточной площади'][i]+'.')
  }
  add('<div class="v-yield">'+icon(v.item)+'<b>+'+V.loadSize(s,i)+'</b> каждые '+v.period+' сек.</div>')
  if(!employed){
   const reason=V.canJoin(s,i)
   p('Разовая плата <strong>'+v.fee+' мон.</strong> У тебя '+s.coin+' мон.')
   if(reason)p(reason+'.')
   else if(!at)p('Подойди к жителю или на площадь, чтобы договориться о работе.')
   btn('Нанять за '+v.fee+' мон.',()=>{
    if(!(near()||atPerson(i))||!V.hire(s,i))return
    const levels=award(s,35);refresh();tone(690)
    changed(v.name+' в команде',levels);open(id)
   },true,!!reason||!at)
   if(!at)route()
  }else{
   heading('quest',employed===2?'Личное задание выполнено':'Личное задание')
   p(v.task+' после найма. <strong>'+t.goals[i]+' / '+v.goal+'</strong>')
   if(employed===1){
    p('Мастер приносит на 50% больше за то же время. Повышение даёт 80 опыта.')
    if(V.ready(s,i))btn('Повысить до мастера',()=>{
     if(!V.promote(s,i))return
     tone(780);changed(v.name+' теперь мастер',award(s,80));open(id)
    },true)
   }else p('Мастер приносит на 50% больше.')
   btn('Открыть склад',()=>open('supply'))
  }
  btn('Все жители',()=>open('people'))
  back()
 }
 function storage(){
  title('Склад поселения')
  if(!n)p('Найми первого жителя, чтобы получать ресурсы.')
  p('Свободно в рюкзаке <strong>'+room(s)+'</strong>. Монеты места не занимают.')
  V.crew.forEach((v,i)=>{
   const k=v.item,qty=t.stock[k],max=V.limit(s,k),take=Math.min(qty,k==='coin'?Infinity:room(s))
   const detail=!t.workers[i]?'Работник не нанят':qty===max?'Заполнено':v.name+' · +'+V.loadSize(s,i)+' через '+Math.ceil(v.period-t.timers[i])+' сек.'
   add('<div class="store-row"><div>'+icon(k)+names[k]+'<strong>'+qty+' / '+max+'</strong></div><small>'+detail+'</small></div>')
   if(here&&qty)btn(take?'Забрать · '+take:'Рюкзак полон',()=>{
    if(!near())return
    const count=V.collect(s,k,room(s))
    if(count){tone();changed('+'+count+icon(k));open(id)}
   },true,!take)
  })
  if(!here)route()
  p('Забрать запасы можно на площади. Пока игра закрыта, жители работают до двух часов. Полный склад останавливает добычу, поэтому забирай запасы. В меню игра на паузе.')
  if(m.kind==='build')btn('На стройку',()=>open('vwork'))
  back()
 }
 function construction(){
  const job=V.project(s)
  if(!job||m.kind!=='build')return overview()
  title('Стройка на площади')
  add(banner('hammer','Следующий уровень · '+(rank+1),job.name))
  p(job.reward)
  add(bill(V.resources.filter(k=>job.total[k]),job.due,job.total,k=>s[k]+t.stock[k],names,'Всего'))
  add('<small>Всего — в рюкзаке и на складе поселения.</small>')
  if(here){
   const pocket=Object.fromEntries(V.resources.map(k=>[k,job.amount[k]-job.fromStock[k]]))
   if(tally(job.fromStock))add('<div class="v-cost">Со склада <div class="stock">'+tally(job.fromStock)+'</div></div>')
   if(tally(pocket))add('<div class="v-cost">С собой <div class="stock">'+tally(pocket)+'</div></div>')
   btn(!job.any?'Нужны материалы':job.complete?(job.stage===3?'Начать праздник':'Завершить постройку'):'Внести часть',()=>{
    if(!near())return
    const receipt=V.invest(s,job.stage)
    if(!receipt)return
    if(receipt.done)refresh()
    close();tone(590)
    changed(receipt.done?V.ranks[V.rank(s)]+' · Ур. '+V.rank(s)+' · +'+receipt.xp+' опыта':'Вклад принят',award(s,receipt.xp))
    if(receipt.done){tone(770,.22,.12);tone(890,.24,.28);celebrate()}
   },true,!job.any)
  }else route()
  p('Можно приносить материалы частями. Сначала спишутся запасы со склада, затем ресурсы из рюкзака и монеты.')
  back()
 }
 function steps(){
  title('Развитие поселения')
  add('<div class="v-ranks">'+['Твой дом',...V.works.map(w=>w.name)].map((name,i)=>'<div class="'+(rank>i?'lit':i===rank?'next':'')+'"><b>'+(rank>i?'✓':i+1)+'</b><div><h3>'+V.ranks[i+1]+'</h3><small>'+name+' · '+['Первый житель','Второй житель','Лесопилка и третий житель','Маяк и три жителя','Все жители стали мастерами'][i]+'</small></div></div>').join('')+'</div>')
  back()
 }
 if(id==='town')overview()
 else if(id==='people')list()
 else if(id==='supply')storage()
 else if(id==='ranks')steps()
 else if(id==='vwork')construction()
 else if(id.startsWith('member'))member(Number(id.slice(-1)))
}
