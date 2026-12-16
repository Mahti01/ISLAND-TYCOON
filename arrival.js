import {room} from './progress.js?v=120'
const pages=[
 ['Ночь в море','Последний рейс','Ты вёз припасы на острова, когда налетел шторм. Вспышка молнии осветила скалы прямо по курсу. А потом погас маяк.'],
 ['На рассвете','Незнакомый берег','Волна выбросила тебя на песок. От шхуны остались обломки, а в кармане куртки — размокшая карта. На ней ещё видны три острова и пометка капитана возле водопада.'],
 ['Бухта • День первый','Огонь на мысе','С причала тебе машет торговец. «Эй, моряк! Без маяка сюда не зайдёт ни один корабль. Ставь палатку у красного флага и приходи. У меня есть план!»']
]
function scene(i){
 const sky=['#263353','#f88363','#47b9ed'][i],light=['#6195a6','#ffe9ac','#ffefba'][i]
 return `<svg class="arrivalArt" viewBox="0 0 400 170" aria-hidden="true">
 <defs>
 <linearGradient id="skyline" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="${light}"/></linearGradient>
 <pattern id="rain" width="47" height="42" patternUnits="userSpaceOnUse"><path d="M12 2L4 18M40 23L32 39" stroke="#dcf4ff" stroke-width="1.5" opacity=".4"/></pattern>
 </defs>
 <rect width="400" height="170" fill="url(#skyline)"/>
 ${!i?'<path fill="#f3ffff" d="M253 0L212 42L233 39L202 86L251 32L230 34L273 0Z"/><path fill="#1e334e" d="M0 0H212L182 20L146 17L97 42L48 31L0 48Z"/>':'<circle cx="185" cy="82" r="37" fill="#fff5c9"/><path d="M87 36l10 5 10-7m8 16 7 3 8-6m94-20 8 4 9-6" fill="none" stroke="#34526b" stroke-width="3"/>'}
 <path d="M0 104L85 72L134 91L164 85L212 105L344 71L400 75V143H0Z" fill="#425b77" opacity=".55"/>
 <path fill="#233e53" d="M219 121L267 89L309 79L360 81L400 60V130Z"/>
 <path fill="#28736c" d="M235 109L267 89L310 76L354 81L400 55V76L354 92L304 86Z"/>
 <g transform="translate(309 18)">
 <path d="M-9 12H9L15 64H-15Z" fill="#fff1cd"/><path fill="#ea573d" d="M-10 21H10L12 32H-12ZM-13 43H13L14 54H-14ZM-15 4L0-6L15 4Z"/>
 <path d="M-10 4H10V15H-10Z" fill="#112839"/><path d="M-15 16H15M0-6V-12" stroke="#112839" stroke-width="4"/></g>
 <path fill="${i?'#188eaa':'#164560'}" d="M0 99L55 87L130 113L201 100L243 113L331 98L400 114V170H0Z"/>
 ${i===0?`<g transform="translate(117 105) rotate(13)">
 <path d="M-63-9H59L39 26H-39Z" fill="#743b30"/><path stroke="#f4b65b" stroke-width="5" d="M-66-9H63"/><path stroke="#342430" stroke-width="5" d="M-6-88V0"/>
 <path fill="#ffe1a1" d="M0-77L49-18H0ZM-13-65V-18H-50Z"/><path fill="#f45d39" d="M-6-88L-42-78L-6-73Z"/></g>`:''}
 <path fill="${i?'#28c5bd':'#0a3248'}" stroke="#9ce6ea" stroke-width="4" d="M-5 119L39 110L103 137L172 118L196 125L281 116L349 134L406 123V180H-5Z"/>
 ${i?`<path fill="#ffda87" d="M0 104Q65 147 222 147L400 130V170H0Z"/>
 <path d="M27 150L53 79L54 45L63 76L47 150Z" fill="#7f4636"/><path d="M57 55Q13 20-12 72L28 50L14 65ZM54 52Q64 1 124 48L85 38L100 50ZM57 49Q114 51 108 99L84 71L87 84ZM55 52Q14 62 12 100Z" fill="#116956"/>
 ${i===1?'<g transform="translate(142 121) rotate(-12)"><path fill="#9a4e2c" d="M0 0H41V36H0Z"/><path stroke="#fbbc60" stroke-width="5" fill="none" d="M2 2H39V34H2ZM2 2L39 34M2 34L39 2"/></g>':'<path stroke="#633728" stroke-width="5" d="M226 156V70"/><path fill="#f83d39" d="M227 70L278 85L227 98Z"/><path stroke="#88472b" stroke-width="7" d="M285 131H401M302 113V155M383 114V148"/>'}`:'<rect width="400" height="170" fill="url(#rain)"/>'}
 </svg>`
}
export function prologue(i){
 const [time,name,text]=pages[i]
 return scene(i)+'<div class="arrivalText"><small>'+time+' · '+(i+1)+'/3</small><h3>'+name+'</h3><p>'+text+'</p></div>'
}
export function lesson(s,touch){
 const g=s.lesson
 if(!g||s.intro)return null
 if(!g.walk)return ['walk','Первые шаги',touch?'Потяни джойстик слева и пройди пару шагов.':'Пройди пару шагов с помощью WASD или стрелок.','hero']
 if(!g.look)return ['look','Осмотрись',touch?'Проведи пальцем по миру справа.':'Зажми кнопку мыши и поверни камеру.','map']
 const use=touch?'Жми жёлтую кнопку':'Нажми E'
 if(s.tent)return ['shop','На причал',use+' у торговца и прими первый заказ.','coin']
 const {wood=0,rock=0}=s.paid.tent||{}
 if((s.wood+wood<6||s.rock+rock<3)&&!room(s))return ['site','Рюкзак полон','Отнеси часть запасов к флагу и нажми «Передать часть».','bag']
 if(s.wood+wood<6)return ['wood','Дерево · '+(wood+s.wood)+'/6',use+' один раз у брёвен или дерева. Дождись сбора.','wood']
 if(s.rock+rock<3)return ['rock','Камень · '+(rock+s.rock)+'/3',use+' у валуна. Герой сам возьмёт кирку.','rock']
 return ['site','Разбей лагерь',use+' у красного флага и поставь палатку.','tent']
}
