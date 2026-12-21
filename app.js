const $=s=>document.getElementById(s),esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),box=$('box'),key='inna.daily.1'
const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'),now=()=>iso(new Date()),dt=s=>new Date(s+'T12:00:00'),num=s=>Date.parse(s)/86400000,plus=(s,n)=>{let d=dt(s);d.setDate(d.getDate()+n);return iso(d)},clock=()=>new Date().toTimeString().slice(0,5)
let S={start:now(),days:{},fav:[],med:[],notes:{},periods:[],low:false},date=now(),tab=0,D,i,last=now(),to
try{S=JSON.parse(localStorage.getItem(key))||S}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(S));return true}catch{$('alert').textContent='Хранилище недоступно. Скачай копию в меню перед закрытием.'}}
function say(t){clearTimeout(to);$('toast').textContent=t;to=setTimeout(()=>$('toast').textContent='',2500)}
function modal(h,b){box.innerHTML='<button class="x" aria-label="Закрыть" onclick="box.close()">×</button><h2>'+h+'</h2>'+b;if(!box.open)box.showModal();box.scrollTop=0}
const btn=(s,a,c='pill')=>`<button class="${c}" onclick="${a}">${s}</button>`,go=(s,a)=>btn(s,a,'go'),link=(s,url)=>`<a rel="noopener noreferrer" target="_blank" href="${url}">${s} ↗</a>`,panel=(s,b)=>`<section class="panel"><h2>${s}</h2>${b}</section>`,tools=(...b)=>'<div class="tools">'+b.join('')+'</div>',field=(id,label,v='',type='text')=>`<label>${label}<input type="${type}" id="${id}" value="${esc(v)}"></label>`,val=id=>$(id).value.trim()
function note(k,label,global=false){return `<label>${label}<textarea onchange="${global?'S.notes':'D'}['${k}']=this.value;save()" oninput="this.onchange()">${esc((global?S.notes:D)[k])}</textarea></label>`}
function move(n){date=plus(S.start,Math.max(0,Math.min(89,n)));box.close();render()}
function home(){tab=0;move(num(now())-num(S.start));scrollTo(0,0)}
function page(n){tab=n;box.close();render();scrollTo(0,0)}
const icons=['M4 4L20 3L21 20L3 21L4 3M7 12Q9 13 11 17Q16 9 22 5','M12 2Q11 11 3 12Q11 13 12 22Q13 13 21 12Q13 11 12 2ZM19 2v5m-2.5-2.5h5','M2 14Q8 13 12 7C16 1 8 1 8 9S15 24 20 16Q22 11 17 9Q13 9 11 15L8 21','M4 14Q2 5 12 5C24 4 24 23 11 20C1 18 2 7 12 7C20 7 21 17 14 17C7 18 7 10 13 10Q16 11 14 13','M2 19Q7 18 9 11Q10 9 11 14Q13 18 21 4M14 6L21 4L22 11']
const stages=['Идеи','Черновики','В плане','Выложено'],formats=['Пост','Карусель','Reels','Сторис','Threads']
let section=0
icons.push('M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4')
function blog(){
 return `<style>nav button{width:16.66%;font-size:clamp(9px,2.65vw,13px)}.posts{display:flex;justify-content:space-between;margin:20px 0}.posts button{font-size:14px;padding:8px 0;border-bottom:2px solid transparent}.posts .chosen{color:var(--a);border-color:currentColor}.entry{display:block;width:100%;text-align:left;overflow-wrap:anywhere}.entry b{display:block;margin:8px 0;font-size:19px}.entry span{white-space:pre-line}#copyText{height:30vh;resize:vertical}#blogForm select{color:inherit;background:var(--w)}</style>
 <div class="line"><h1>Мой блог</h1>${go('+ Запись','postEdit()')}</div>
 <div class="posts">${stages.map((s,k)=>btn(s,'section='+k+';page(5)',section===k?'chosen':'')).join('')}</div>
 <input id="queryPosts" type="search" placeholder="Искать во всех записях" oninput="postList()"><div id="entries"></div>`
}
function postList(){
 let q=val('queryPosts').toLowerCase()
 let list=(S.blog||[]).map((p,k)=>({...p,k})).filter(p=>q?[p.title,p.text,p.notes,p.format].join(' ').toLowerCase().includes(q):p.stage===section)
 list.sort((a,b)=>!q&&section===2?(a.day||'z').localeCompare(b.day||'z'):b.updated-a.updated)
 $('entries').innerHTML=list.map(p=>`<button class="panel entry" onclick="postEdit(${p.k})"><small>${esc(p.format)} · ${stages[p.stage]}${p.day?' · '+dt(p.day).toLocaleDateString('ru',{day:'numeric',month:'long',year:'numeric'}):''}</small><b>${esc(p.title||p.text.split('\n')[0].slice(0,75)||'Без названия')}</b><span>${esc((p.title?p.text:p.text.split('\n').slice(1).join('\n')||p.notes).slice(0,120))}</span></button>`).join('')||'<p>'+(q?'Ничего не нашлось':[ 'Запиши мысль, пока не забыла. Заголовок можно придумать потом.','Сюда можно вставить готовый текст или дописать идею.','Здесь будут посты по датам. Публикуешь их сама.','Здесь будут записи, которые ты отметишь как выложенные.'][section])+'</p>'
}
function postEdit(k){
 let p=S.blog?.[k]||{stage:section,format:'Пост',day:section>=2?now():''}
 const pick=(id,label,items,n)=>`<label>${label}<select id="${id}">${items.map((s,j)=>'<option '+(j===n?'selected':'')+'>'+s+'</option>').join('')}</select></label>`
 modal('Запись',`<div id="blogForm">${field('postTitle','Заголовок · по желанию',p.title)}
 <label>Идея или текст публикации<textarea id="copyText">${esc(p.text)}</textarea></label>
 ${btn('Скопировать текст','copyPost()')} <small id="saved"></small>
 ${pick('kindPost','Формат',formats,formats.indexOf(p.format))}${pick('statePost','Раздел',stages,p.stage)}
 ${field('postDay','Дата публикации',p.day,'date')}
 <label>Заметки, кадры, ссылки<textarea id="extraPost">${esc(p.notes)}</textarea></label>
 ${tools(go('Готово','box.close()'),btn('Удалить','', 'pill removePost'))}</div>`)
 const state=$('statePost'),day=$('postDay')
 $('blogForm').oninput=e=>{
  if(e.target===day&&day.value&&state.selectedIndex<2)state.selectedIndex=2
  if(e.target===state&&state.selectedIndex>=2&&!day.value)day.value=now()
  let entry={title:val('postTitle'),text:$('copyText').value,notes:$('extraPost').value,stage:state.selectedIndex,day:day.value,format:$('kindPost').value,updated:Date.now()}
  if(k==null&&!entry.title&&!entry.text.trim()&&!entry.notes.trim())return
  S.blog??=[]
  k??=S.blog.length
  S.blog[k]=entry
  section=entry.stage
  $('saved').textContent=save()?'Сохранено':'Не сохранено!'
 }
 box.querySelector('.removePost').onclick=()=>{
  if(k!=null){if(!confirm('Удалить запись из блога?'))return;S.blog.splice(k,1);save()}
  box.close()
 }
 box.addEventListener('close',()=>{if(tab===5)render()},{once:true})
}
async function copyPost(){
 try{await navigator.clipboard.writeText($('copyText').value);$('saved').textContent='Скопировано'}
 catch{$('copyText').select();$('saved').textContent='Выбери «Скопировать»'}
}

function render(){
 if(alertsReady)scheduleSync()
 i=Math.max(0,Math.min(89,num(date)-num(S.start)));date=plus(S.start,i)
 D=S.days[date]??={ok:{},skip:{},edit:{},food:{},extra:[],water:0}
 save()
 $('nav').innerHTML=['Сегодня','Внешность','Тело','Состояние','Прогресс','Блог'].map((n,k)=>btn(`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.7"><path d="${icons[k]}"/></svg>${n}`,k?'page('+k+')':'home()',k===tab?'active':'')).join('')
 if(tab===5){$('main').innerHTML=blog();postList();return}
 let d=dt(date),w=(d.getDay()+6)%7
 $('main').innerHTML=`<div class="date"><button class="arr" aria-label="Назад" onclick="move(i-1)" ${!i?'disabled':''}>‹</button><button onclick="calendar()"><h1>${d.toLocaleDateString('ru',{day:'numeric',month:'long'})}</h1><small>${date===now()?'Сегодня ·  ':''}День ${i+1} из 90</small></button>${date!==now()?btn('Сегодня','home()','text'):''}<button class="arr" aria-label="Вперёд" onclick="move(i+1)" ${i===89?'disabled':''}>›</button></div><div class="week">${['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map((n,k)=>`<button class="${k===w?'sel':''}" ${i+k-w<0||i+k-w>89?'disabled':''} onclick="move(${i+k-w})"><small>${n}</small><span>${dt(plus(date,k-w)).getDate()}</span></button>`).join('')}</div>`+[today,look,body,mind,progress][tab]()
 tick()
}
function calendar(){modal('90 дней',grid()+btn('К сегодняшнему дню','home()'))}
function grid(){return '<p>Номер дня · зелёным отмечены дни с галочками</p><div class="cal">'+Array.from({length:90},(_,n)=>btn(n+1,'move('+n+');page(0)',n===i?'sel':Object.values(S.days[plus(S.start,n)]?.ok||{}).some(Boolean)?'has':'')).join('')+'</div>'}
const mealname=['Завтрак','Перекус','Обед','Полдник','Ужин'],aud=()=>[3,0,4,6,1,5,2][i%7],eat=n=>D.food[n]??i%7
function tasks(){return plannedTasks(D,i)}
function plannedTasks(D,i){
 let r=[['water','07:15','Вода','Налей стакан к завтраку'],['face','08:30','Уход за лицом','Умывание и привычный крем'],['hair','09:00','Волосы',beauty[(i%4)*2][0]],['make','09:15','Макияж',beauty[1+2*(i%4)][0]],['move','10:00','Движение','Выбрать занятие по самочувствию'],['work','11:00','Блог','Таймер для одного дела'],['pause','12:00','Вода и пауза','Смени позу, дай рукам опору'],['walk','14:00','Прогулка','В привычном спокойном темпе, если комфортно'],['mission','17:00','Задание дня',missions[i]],['care','21:15','Вечерний уход',care[i%7]],['audio','21:30','Практика',practice[aud()]],['off','22:30','Отложить телефон','Оставь его заряжаться подальше от кровати']]
 mealname.forEach((n,k)=>r.push(['f'+k,['08:00','10:30','13:00','16:00','19:00'][k],n,meals[k][eat(k)]]))
 S.med.forEach((m,n)=>r.push(['m'+n,m.time,m.title,m.desc]))
 D.extra.forEach((x,n)=>r.push(['x'+n,x.time,x.title,'']))
 return r.map(([k,t,h,b])=>[k,D.edit[k]||t,h,b]).sort((a,b)=>a[1].localeCompare(b[1]))
}
const ismed=k=>/^m\d+$/.test(k),core=k=>ismed(k)||['water','off','audio'].includes(k)||/^f[0-4]$/.test(k)
function medCard(){
 const list=tasks().filter(([k])=>ismed(k))
 const count=list.filter(([k])=>D.ok[k]).length,paused=list.filter(([k])=>D.skip[k]&&!D.ok[k]).length
 const here=date===now()
 return '<section id="medCard" class="panel" style="overflow-wrap:anywhere"><div class="line"><h2>Таблетница</h2>'+btn('Настроить','meds()','text')+'</div>'+
 (!list.length?'<p style="margin:8px 0 12px">Загрузи личное расписание один раз. Дальше только ставь галочки.</p>'+go('Загрузить расписание',"$('file').click()"):
 '<div class="line"><small>Отмечено '+count+' из '+(list.length-paused)+(paused?' · Перерыв '+paused:'')+'</small>'+btn('Напоминания','reminders()','text')+'</div>'+
 '<div class="bar"><div style="width:'+100*count/Math.max(1,list.length-paused)+'%"></div></div>'+
 '<div id="medNext" style="color:var(--a);font-size:14px" aria-live="polite">'+medHint()+'</div>'+
 list.map(([k,t,h,b])=>{
 const done=D.ok[k],pause=!done&&D.skip[k]
 return `<div class="row ${done?'done':''}" style="min-height:52px"><time>${esc(t)}</time><button class="detail" style="min-width:0;overflow-wrap:anywhere" onclick="detail('${k}')">${esc(h)}<small>${done?'Отмечено в '+esc(done):pause?'Перерыв':esc(String(b||'').replace('«Пропустить»','«Перерыв»'))}</small></button>
 ${here?(pause?btn('Вернуть',"resumeMed('"+k+"')","text"):
 `<button style="min-width:44px;min-height:44px" aria-pressed="${!!done}" aria-label="${done?'Снять отметку':'Выпила'} · ${esc(h)} · ${esc(t)}" onclick="checkMed('${k}',${!!done})"><span class="check" style="display:inline-flex;align-items:center;justify-content:center;pointer-events:none">${done?'<svg class="ink" viewBox="0 0 32 32"><path d="M3 15Q8 17 12 25Q20 11 30 4"/></svg>':''}</span></button>`):''}</div>`
 }).join('')+'<small>Галочка — уже выпила. Нажми на название, чтобы отметить перерыв.</small>')+'</section>'
}
function medHint(){
 if(date!==now())return date<now()?'Отметки за этот день':'План на этот день'
 const open=tasks().filter(([k])=>ismed(k)&&!D.ok[k]&&!D.skip[k])
 if(!open.length)return 'На сегодня всё отмечено'
 const due=open.filter(x=>x[1]<=clock())
 return due.length?'Без отметки · '+due.map(x=>esc(x[1])).join(' · '):'Ближайшая отметка · '+esc(open[0][1])
}
function freshMed(){
 if(date!==now()){home();say('Открыт сегодняшний день. Проверь отметки.');return false}
 try{
 const stored=JSON.parse(localStorage.getItem(key))
 if(!stored)throw Error()
 if(JSON.stringify(stored)!==JSON.stringify(S)){S=stored;home();say('Данные изменились. Проверь отметки.');return false}
 return true
 }catch{say('Не удалось проверить сохранённые отметки.');return false}
}
function resumeMed(k){if(freshMed()){delete D.skip[k];finish()}}
function checkMed(k,marked){
 if(!freshMed()||!!D.ok[k]!==marked||D.skip[k])return
 if(marked&&!confirm('Снять отметку за '+D.ok[k]+'? Это не напоминание о повторном приёме.'))return
 if(!freshMed())return
 const before=D.ok[k]
 D.ok[k]=marked?null:clock()
 try{localStorage.setItem(key,JSON.stringify(S))}
 catch{D.ok[k]=before;say('Отметка не сохранена');return}
 box.close();render()
 if(pref.on){clearTimeout(syncTimer);pending=pending.then(async()=>{try{await syncAlerts();pref.error=false}catch{pref.error=true;say('Не удалось обновить уведомления')}storeAlerts()})}
}
function toggle(k){
 if(ismed(k)){
 if(!freshMed())return
 if(date!==now())return modal('Отметка по времени','Отмечать приём можно только за сегодня.')
 if(!confirm(D.ok[k]?'Снять отметку? Это не указание принять ещё раз.':'Ты уже приняла эту дозу? Подтверди только фактический приём.'))return
 }
 D.ok[k]=D.ok[k]?null:clock();delete D.skip[k];box.close();render()
}
function row([k,t,h,b]){let ok=D.ok[k],skip=D.skip[k]
return `<div class="row ${ok?'done':skip?'skip':''}"><time>${esc(t)}</time><button class="detail" onclick="detail('${k}')">${esc(h)}<small>${skip?'Пропущено':ok?'Отмечено в '+esc(ok):esc(b)}</small></button><button class="check" aria-label="Отметить · ${esc(h)}" aria-pressed="${!!ok}" onclick="toggle('${k}')">${ok?'<svg class="ink" viewBox="0 0 32 32"><path d="M3 15Q8 17 12 25Q20 11 30 4"/></svg>':skip?'–':''}</button></div>`}
function today(){
 let r=tasks().filter(([k])=>!ismed(k)&&(!D.low||core(k))),done=r.filter(([k])=>D.ok[k]).length,total=r.filter(([k])=>!D.skip[k]).length
 return medCard()+(S.buy&&S.buy<=date?panel("Проверить запас",btn("Таблетница","meds()")+btn("Уже купила","S.buy=null;render()")):"")+`<div class="cols"><div><div class="hero"><div class="photo"><img src="journal.jpg" alt=""></div><div class="ey">${D.low?'Без спешки':'Задание дня · '+String(i+1).padStart(2,'0')}</div><h2>${D.low?'Сегодня попроще':i===0?'Утро под музыку':themes[Math.floor(i/7)]}</h2><p>${D.low?'Оставила еду, воду, лекарства и вечернюю паузу. Всё остальное подождёт.':missions[i]}</p>${D.low?go('Вернуть весь день','light()'):go(D.ok.mission?'Готово':'Отметить','toggle(\'mission\')')}</div>
 ${tools(btn(D.low?'Весь день':'Мало сил','light()'),btn('Меня накрыло','help()'),btn('Таймер','timer()'))}
 <p class="quote">${words[i%7]}</p>${water()}</div>
 <section class="panel"><div class="line"><h2>План на день</h2><small>${done} из ${total}</small></div><div class="bar"><div style="width:${100*done/(total||1)}%"></div></div><div>${r.map(row).join('')}</div>${btn('+ Добавить дело','add()','text')}</section></div>${panel('На полях',note('win','Что сегодня получилось')+note('ideas','Идеи, которые жалко забыть',true))}`
}
function light(){D.low=!D.low;render()}
function water(){return `<div class="panel line"><div><h3>Вода</h3><small>Стаканов за день</small></div>${btn('−','D.water=Math.max(0,D.water-1);render()')}<b>${D.water}</b>${btn('+','D.water++;render()')}</div>`}
function detail(k){
 let [,t,h,b]=tasks().find(x=>x[0]===k),n=+k[1],med=ismed(k)
 let more=/^f[0-4]$/.test(k)?meal(n):k==='audio'?player(aud()):k==='move'?btn('Выбрать движение','page(2)'):k==='work'?btn('Начать','timer()'):['hair','make'].includes(k)?tutorial(beauty.findIndex(x=>x[0]===b)):med?'<p>Сверяйся с назначением. Если приём уже отмечен, повторять его не нужно.</p>':''
 modal(esc(h),(!/^f[0-4]$/.test(k)?'<p>'+esc(b)+'</p>':'')+more+(med?'<p>Время по расписанию · '+esc(t)+'</p>':field('time','Время на этот день',t,'time')+btn('Перенести',`if(val('time')){D.edit['${k}']=val('time');finish()}`))+tools(go(D.ok[k]?'Снять отметку':med?'Уже приняла':'Сделано',`toggle('${k}')`),D.ok[k]?'':btn(D.skip[k]?'Вернуть':med?'Перерыв':'Пропустить',`if(!ismed('${k}')||freshMed()){D.skip['${k}']=!D.skip['${k}'];finish()}`)))
}
function finish(){box.close();render()}
function add(){modal('Своё дело',field('task','Что сделать')+field('time','Когда','18:00','time')+go('Добавить',"if(val('task')&&val('time')){D.extra.push({time:val('time'),title:val('task')});D.low=false;finish()}"))}
function bookmark(k){return `<button class="fav" aria-label="В избранное" aria-pressed="${S.fav.includes(k)}" onclick="like('${k}',this)"><svg class="ink" aria-hidden="true" viewBox="0 0 32 32"><path d="M6 28Q9 21 15 3Q19 10 26 27Q19 21 3 12Q16 13 29 10Q19 19 6 28Z"/></svg></button>`}
function like(k,el){let y=S.fav.includes(k);S.fav=y?S.fav.filter(x=>x!==k):S.fav.concat(k);el.setAttribute('aria-pressed',String(!y));save();render();if(box.open&&box.querySelector('#favs'))favList()}
function meal(n){return `<div class="line"><b>${meals[n][eat(n)]}</b>${bookmark('f'+n+eat(n))}</div>`+tools(btn('Другой вариант',`D.food[${n}]=(eat(${n})+1)%7;render();detail('f${n}')`),btn('За пять минут',`quick(${n})`))}
function quick(n){modal('Когда лень готовить',['Хлеб с сыром и маслом, яблоко','Банан с ряженкой','Лаваш с творогом, зеленью и огурцом','Йогурт с вареньем и хлопьями','Омлет с сыром и хлебом'].map((s,j)=>btn(s,`chooseQuick(${n},${j})`,'text')).join('<br>'))}
const quickies=['Хлеб с сыром и маслом, яблоко','Банан с ряженкой','Лаваш с творогом, зеленью и огурцом','Йогурт с вареньем и хлопьями','Омлет с сыром и хлебом']
meals.forEach(m=>m.push(...quickies))
function chooseQuick(n,j){D.food[n]=7+j;finish()}

function item(h,sub,act,key){return `<div class="row"><button class="detail" onclick="${act}">${esc(h)}<small>${esc(sub)}</small></button>${key?bookmark(key):'›'}</div>`}
function tutorial(j){return beauty[j][2]?link('Смотреть на Rutube','https://rutube.ru/video/'+beauty[j][2]+'/'):''}
function demo(j){modal(beauty[j][0],'<p>'+beauty[j][1]+'</p>'+tutorial(j)+bookmark('b'+j))}
function look(){return '<h1>Внешность</h1>'+panel('Сегодня вечером','<p>'+care[i%7]+'</p>'+btn(D.ok.care?'Готово':'Отметить уход',"toggle('care')"))+'<div class="cols">'+[0,1].map(j=>panel(j?'Макияж':'Волосы',beauty.map(([h,b,url],n)=>n%2===j?item(h,url?'Урок и видео':'Как сделать дома','demo('+n+')','b'+n):'').join(''))).join('')+'</div>'+panel('Моя шпаргалка',note('kit','Любимые средства и оттенки',true)+note('outfits','Комплекты, которые мне нравятся',true)+note('hair','Что подошло моим волосам',true))}
function body(){return '<h1>Тело</h1>'+water()+`<div class="cols"><div>${panel('Меню',mealname.map((h,n)=>item(h,meals[n][eat(n)],`detail('f${n}')`,'f'+n+eat(n))).join('')+tools(btn('На скорую руку','quick(4)'),btn('Таблетница','meds()'))+note('list','Купить на неделе',true))}</div><div>${panel('Движение','<p>Сегодня можно оставить привычную активность в комфортном темпе. При головокружении остановись. Новые тренировки и увеличение нагрузки — после согласования с врачом.</p>'+['Пока сидишь, дай предплечьям опору и подними телефон до удобной высоты.','Оставь на прогулке привычный маршрут и удобный шаг.','Если долго сидишь, поменяй позу. Плечам не обязательно быть отведёнными назад весь день.'][i%3]+tools(btn(D.ok.move?'Готово':'Отметить движение',"toggle('move')"))+'<details><summary>Видео на потом · NHS</summary><p>Разбор движений для ног, спины и рук на английском. Выбирай только согласованные упражнения.</p>'+link('Сила и подвижность','https://www.nhs.uk/live-well/exercise/strength-and-flex-exercise-plan-how-to-videos/')+'<p>'+link('Отжимания от стены','https://www.southtees.nhs.uk/resources/combined-press-ups/')+'</p></details>'+training()+note('exercise','Мой согласованный план',true))}</div></div>`+panel('Цикл и здоровье',btn(S.periods.includes(date)?'Убрать отметку начала':'Отметить начало цикла','period()')+'<p>Начало цикла · '+(S.periods.map(x=>esc(x)).join(', ')||'пока нет отметок')+'</p>'+note('cycle','Заметка за этот день')+note('doc','Вопросы врачу и даты обследований',true))}
function period(){S.periods=S.periods.includes(date)?S.periods.filter(d=>d!==date):S.periods.concat(date).sort();render()}
function player(n){return `<p class="muted">Аудио ВОЗ на русском · нужен интернет</p><audio controls preload="none" src="${urls[n]}"></audio><div class="line">${link('Открыть отдельно',urls[n])}${bookmark('a'+n)}</div>`}
box.addEventListener('close',()=>{box.querySelector('audio')?.pause()})
function play(n){modal(practice[n],player(n)+go(D.ok.audio?'Практика отмечена':'Отметить практику',"if(!D.ok.audio)toggle('audio');else box.close()"))}
function mind(){return '<h1>Состояние</h1>'+tools(go('Меня накрыло','help()'),btn('Таймер','timer()'),btn('Избранное','favList()'))+panel('Аудиопрактики',practice.map((s,n)=>item('▷  '+s,n===aud()?'На сегодня':'ВОЗ · на русском','play('+n+')','a'+n)).join(''))+panel('Темы по неделям',themes.map((s,n)=>item(n+1+' · '+s,n===Math.floor(i/7)?'Текущая тема':'Дни '+(n*7+1)+'–'+Math.min(n*7+7,90),'move('+n*7+');page(0)')).join(''))+panel('Мои записи',note('win','Маленькая победа дня')+note('ideas','Идеи для себя и блога',true))}
const support=[['Знакомая тревога','Назови мысль словами «Я сейчас волнуюсь о здоровье». Оглянись, найди три разных цвета и два звука. Выбери одно дело, к которому вернёшься через минуту.',1],['Задел комментарий','Отдели слова человека от того, что ты додумала потом. Можно закончить разговор фразой «Я сегодня не хочу обсуждать внешность».',4],['Застряла у зеркала','Отойди от зеркала. Вспомни, куда собиралась и что там хотелось сделать. Начни с этого.',6],['Хочу закрыться от всех','Дай себе немного тишины. Если захочется общения, можно начать с черновика короткого сообщения близкому человеку.',5]]
function help(){modal('Меня накрыло',support.map(([h],n)=>item(h,'Открыть практику','calm('+n+')')).join('')+'<small>Для знакомых переживаний. При новых или резких симптомах нужна медицинская помощь.</small>')}
function calm(n){let [h,b,j]=support[n];modal(h,'<p>'+b+'</p>'+player(j))}
function favList(){let b='';for(let k of S.fav){let j=+k[1],n=+k.slice(2);if(k[0]==='a')b+=item(practice[j],'Аудио','play('+j+')',k);if(k[0]==='b')b+=item(beauty[j][0],'Внешность','demo('+j+')',k);if(k[0]==='f')b+=item(meals[j][n],'Выбрать на '+mealname[j].toLowerCase(),`D.food[${j}]=${n};finish()`,k)}
modal('Избранное','<div id="favs">'+(b||'Нажми на звёздочку рядом с блюдом, укладкой или аудио. Всё соберётся здесь.')+'</div>')}
function timer(){modal('Одно дело',`<div id="left" class="huge"></div>${tools(...[10,15,25].map(n=>btn(n+' мин','S.end=Date.now()+'+n+'*60000;save();tick()')),btn('Сбросить','S.end=0;save();tick()'))}<p>Можно закрыть это окно. Когда вернёшься, здесь будет оставшееся время. Без фонового звонка.</p>`);tick()}
function tick(){if($('medNext')&&window.medMinute!==clock()){window.medMinute=clock();$('medNext').innerHTML=medHint()}if($('left')){let n=Math.max(0,Math.ceil(((S.end||0)-Date.now())/1000));$('left').textContent=n?Math.floor(n/60)+':'+String(n%60).padStart(2,'0'):S.end?'Готово':'00:00'}}
setInterval(()=>{tick();if(now()!==last&&!box.open){if(date===last)date=now();last=now();render()}},1000)
function progress(){let a=Array.from({length:i%7+1},(_,n)=>plus(date,n-i%7)),records=a.map(s=>S.days[s]).filter(Boolean),cnt=k=>records.filter(d=>d.ok[k]).length
return '<h1>Прогресс</h1>'+panel('Неделя '+(Math.floor(i/7)+1),'<p>По выбранную дату включительно</p>'+['walk','move','audio','care','mission'].map((s,n)=>`<div class="line"><p>${['Прогулки','Движение','Практики','Вечерний уход','Задания дня'][n]}</p><b>${cnt(s)}</b></div>`).join('')+'<p>Приёмов пищи отмечено · '+mealname.reduce((r,x,n)=>r+cnt('f'+n),0)+'</p>'+a.map(s=>S.days[s]?.win?'<p>'+esc(s)+' · '+esc(S.days[s].win)+'</p>':'').join('')+note('week'+Math.floor(i/7),'Что оставить на следующую неделю',true))+panel('Дневник',note('win','Маленькая победа')+['Сон','Настроение','Энергия'].map((s,n)=>`<label>${s}<input value="${esc(D['mood'+n])}" onchange="D.mood${n}=this.value;save()"></label>`).join('')+'<details><summary>Вес · по желанию</summary><input inputmode="decimal" placeholder="кг" value="'+esc(D.weight)+'" onchange="D.weight=this.value;save();render()">'+Object.keys(S.days).sort().filter(s=>S.days[s].weight).map(s=>'<p>'+esc(s)+' · '+esc(S.days[s].weight)+' кг</p>').join('')+'</details>')+panel('Календарь',grid())}
function meds(){modal('Таблетница','<p>Галочки сохраняются только на этом устройстве. Уведомления настраиваются отдельно в меню «Напоминания». Сверяйся с назначением и блистером. В дни перерыва открой нужный пункт и нажми «Перерыв».</p>'+tasks().filter(x=>ismed(x[0])).map(row).join('')+tools(btn('Загрузить мой файл',"$('file').click()"),btn('+ Приём','newMed()'))+S.med.map((m,j)=>`<details><summary>${esc(m.title)} · ${esc(m.time)}</summary>${field('tm'+j,'Время',m.time,'time')}${field('nm'+j,'Название',m.title)}${field('ds'+j,'Описание',m.desc)}${btn('Сохранить','changeMed('+j+')')}</details>`).join('')+supply())}
function newMed(){modal('Новый приём',field('t','Время','','time')+field('h','Название')+field('d','По назначению')+go('Сохранить',"if(val('t')&&val('h')){S.med.push({time:val('t'),title:val('h'),desc:val('d')});render();meds()}"))}
function changeMed(n){if(val('tm'+n)&&val('nm'+n)){S.med[n]={time:val('tm'+n),title:val('nm'+n),desc:val('ds'+n)};render();meds()}}
function settings(){modal('Inna Journal','<p>День 1 — '+esc(S.start)+'. Даты и время по часам устройства.</p>'+tools(btn('90 дней','calendar()'),btn('Таблетница','meds()'),btn('Таймер','timer()')) +go('Напоминания','reminders()')+'<h3>Мои данные</h3><p>Записи хранятся в этом браузере без шифрования. При удалении данных сайта они исчезнут. Перед сменой устройства скачай личную копию. Не выкладывай её на GitHub.</p>'+tools(go('Скачать копию','backup()'),btn('Загрузить JSON',"$('file').click()"))+'<p>Видео и аудио требуют интернета.</p>'+btn('Начать новые 90 дней','reset()'))}
function reset(){if(confirm('Начать с сегодняшнего дня? Записи по датам сохранятся. Сначала скачай копию.')){S.start=now();home()}}
function backup(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='Inna-private-'+now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
$('file').onchange=async e=>{let f=e.target.files[0];if(!f)return;e.target.value=''
try{let x=JSON.parse(await f.text());if(!Array.isArray(x.med)||x.med.some(m=>typeof m.title!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(m.time)))throw 1
if(x.kind==='med'){if(!confirm('Добавить расписание на это устройство?\n'+x.med.map(m=>m.time+' · '+m.title).join('\n')))return;if(S.med.length&&JSON.stringify(S.med)!==JSON.stringify(x.med)){alert('Список уже есть. Измени приёмы вручную, чтобы не перепутать отметки.');return}S.med=x.med;home();say('Расписание загружено')}
else{if(!x.days||!x.notes||!Array.isArray(x.periods)||!Array.isArray(x.fav)||x.fav.some(k=>!/^([a][0-6]|b([0-9]|1[01])|f[0-4]([0-9]|1[01]))$/.test(k))||iso(dt(x.start))!==x.start)throw 1
for(let d of Object.values(x.days)){if(!d.ok||!d.skip||!d.edit||!Array.isArray(d.extra)||!Number.isInteger(d.water)||!d.food||Object.values(d.food).some(n=>!Number.isInteger(n)||n<0||n>11))throw 1}
if(confirm('Заменить данные этой копией?')){if(!x.blog&&S.blog)x.blog=S.blog;let prev=S;try{S=x;home()}catch{S=prev;home();throw 1}}}
}catch{modal('Файл не подошёл','Выбери личную копию или файл расписания Inna Journal в формате JSON.')}}
render()
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>say('Офлайн-режим недоступен'))

function supply(){return S.med.length?'<details><summary>Запас и напоминание о покупке</summary>'+note('stock','Осталось дома',true)+field('buy','Показать заметку на главной с даты',S.buy||'','date')+btn('Сохранить дату',"S.buy=val('buy');render();meds()")+'</details>':''}
function training(){
 let nhs='https://www.nhs.uk/live-well/exercise/strength-and-flex-exercise-plan-how-to-videos/'
 let plan=['Осанка · Posture','Руки и спина · Standing press-up','Подвижность · Chest stretch','Привычная прогулка','Ноги и ягодицы · Squat','Растяжка · Calf stretch','Свободный день']
 let m=Math.min(2,Math.floor(i/30))
 return '<details><summary>Мой план движения · 3 этапа</summary><p>'+['Первый месяц. Отметь комфортную привычную активность. Обсуди, с каких движений можно начать.','Второй месяц. Если получила разрешение, выбери один знакомый элемент и согласованный объём.','Третий месяц. Сохрани комфортный ритм. Расширяй программу только по согласованному плану.'][m]+'</p><p>Пример недели после допуска</p>'+plan.map((h,n)=>'<p>'+['Пн','Вт','Ср','Чт','Пт','Сб','Вс'][n]+' · '+h+'</p>').join('')+link('Демонстрации NHS по названиям',nhs)+'<p>'+link('Йога и пилатес · видеотека NHS','https://www.nhs.uk/live-well/exercise/pilates-and-yoga/')+'</p><p>При выборе видео пропускай положения, которые вызывают дискомфорт, и резкие смены поз.</p>'+note('dance','Мои заметки о походке, пластике и йоге',true)+'</details>'
}

const remindersKey='inna.alerts.v1', groups=['Вода','Еда','Таблетница','Дела']
let pref=JSON.parse(localStorage.getItem(remindersKey)||'null')||{enabled:[true,true,false,false]}, syncTimer, pending=Promise.resolve()
function storeAlerts(){localStorage.setItem(remindersKey,JSON.stringify(pref))}
function slots(days=90){
 const start=now(),out=new Map()
 for(let n=0;n<90;n++){
  const day=plus(S.start,n)
  if(day<start||day>=plus(start,days))continue
  const d=S.days[day]||{ok:{},skip:{},extra:[],food:{},edit:{}}
  for(const [k,t,title] of plannedTasks(d,n)){
   const group=ismed(k)?2:/^f[0-4]$/.test(k)?1:['water','pause'].includes(k)?0:3
   if(!pref.enabled[group]||d.ok[k]||d.skip[k]||(d.low&&!core(k))||!/^([01]\d|2[0-3]):[0-5]\d$/.test(t))continue
   const ms=Date.parse(day+'T'+t+':00')
   if(!(ms>Date.now()))continue
   const label=group===2||k.startsWith('x')?'Открыть план':group===0?'Вода':title
   if(!out.has(ms))out.set(ms,new Set())
   out.get(ms).add(label)
  }
 }
 return [...out].map(([ms,names])=>[ms,[...names].join(' · ')]).sort((a,b)=>a[0]-b[0])
}
function reminders(){
 const enabled=pref.on
 modal('Напоминания','<p>Выбери, о чём напоминать. Время берётся из плана на день. На экране вместо названий лекарств и личных дел будет «Открыть план».</p>'+
 groups.map((g,n)=>'<label style="display:flex;gap:12px;align-items:center;padding:8px 0"><input style="width:21px;height:21px;margin:0;accent-color:#d59442" type="checkbox" '+(pref.enabled[n]?'checked':'')+' onchange="pref.enabled['+n+']=this.checked;storeAlerts();previewAlerts();scheduleSync()">'+g+(n===2&&!S.med.length?' · пока пусто':'')+'</label>').join('')+
 '<p id="nextAlert"></p><h3>Через календарь iPhone</h3><p>Сохрани файл и добавь события в отдельный календарь с уведомлениями. При изменении плана удали старый календарь и импортируй заново. Не дублируй те же события в push.</p>'+
 tools(btn('На 7 дней','exportAlerts(7)'),btn('До конца плана','exportAlerts(90)'))+
 '<h3>Push на экран блокировки</h3><p id="pushState" role="status">'+(enabled?'Подключено. '+(pref.error?'Не удалось обновить время. Проверь соединение.':''):'Выключены. На iPhone открой дневник с экрана «Домой» (iOS 16.4 или новее).')+'</p>'+
 (enabled?tools(btn('Проверить','testAlert()'),btn('Обновить','scheduleSync()'),btn('Отключить','stopAlerts()')):
 '<details><summary>Подключить отправку</summary><p>Один раз разверни сервер в своём аккаунте Cloudflare. Скопируй его адрес workers.dev сюда. Используй только свой сервер. Он получит адрес подписки, случайный идентификатор и время напоминаний без названий и записей.</p>'+link('Развернуть сервер','https://deploy.workers.cloudflare.com/?url=https://github.com/lanamilanain/inna-journal')+field('pushURL','Адрес сервера',pref.url||'','url')+go('Включить push','enableAlerts()')+'</details>')+
 '<p>Уведомления могут задерживаться. Сохрани важные будильники на телефоне.</p>')
 previewAlerts()
}
function previewAlerts(){
 const a=slots()
 $('nextAlert').textContent=a.length?'Ближайшее · '+new Date(a[0][0]).toLocaleString('ru',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+' · '+a[0][1]:'В выбранных разделах нет предстоящих дел.'
}
function exportAlerts(days){
 const a=slots(days)
 if(!a.length)return alert('Нет предстоящих событий на этот период.')
 const stamp=t=>new Date(t).toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Inna Journal//Reminders//RU','X-WR-CALNAME:Inna Journal']
 for(const [t,name] of a){
  lines.push('BEGIN:VEVENT','UID:inna-'+t+'@lanamilanain.github.io','DTSTAMP:'+stamp(Date.now()),'DTSTART:'+stamp(t),'DURATION:PT5M','TRANSP:TRANSPARENT','SUMMARY:'+name,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Inna Journal','TRIGGER:PT0S','END:VALARM','END:VEVENT')
 }
 lines.push('END:VCALENDAR')
 const data=lines.map(line=>Array.from(line).reduce((s,c,n)=>s+(n&&n%32===0?'\r\n ':'')+c,'')).join('\r\n')+'\r\n'
 const aLink=document.createElement('a')
 aLink.href=URL.createObjectURL(new Blob([data],{type:'text/calendar;charset=utf-8'}))
 aLink.download='Inna-Journal-'+days+'.ics';document.body.append(aLink);aLink.click();aLink.remove();setTimeout(()=>URL.revokeObjectURL(aLink.href),60000)
}
function statusPush(msg){if($('pushState'))$('pushState').textContent=msg;else say(msg)}
async function pushAPI(op,fields={}){
 const r=await fetch(pref.url,{method:'POST',redirect:'error',credentials:'omit',referrerPolicy:'no-referrer',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,id:pref.id,...fields}),signal:AbortSignal.timeout(12000)})
 if(!r.ok)throw Error()
 const data=await r.json()
 if(!data.ok&&!(op==='key'&&data.key))throw Error()
 return data
}
async function enableAlerts(){
 if(!/^https:\/\/[a-z0-9-]+\.[a-z0-9-]+\.workers\.dev\/?$/.test(val('pushURL')))return statusPush('Вставь адрес своего сервера с https://')
 if(!slots().length)return statusPush('Выбери разделы с предстоящими делами.')
 if(!('PushManager'in window&&'Notification'in window&&'serviceWorker'in navigator))return statusPush('Открой приложение с экрана «Домой» на поддерживаемом устройстве.')
 try{
  const url=val('pushURL')
  if(await Notification.requestPermission()!=='granted')return statusPush('Разреши уведомления в настройках телефона.')
  pref.url=url;pref.id=pref.id||crypto.randomUUID();storeAlerts()
  statusPush('Подключаю…')
  const reg=await navigator.serviceWorker.ready
  const {key}=await pushAPI('key')
  const bytes=Uint8Array.from(atob(key.replaceAll('-','+').replaceAll('_','/')+'='),c=>c.charCodeAt(0))
  let sub=await reg.pushManager.getSubscription()
  if(sub&&String(new Uint8Array(sub.options.applicationServerKey))!==String(bytes)){await sub.unsubscribe();sub=null}
  if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes})
  await syncAlerts(sub)
  pref.on=true;pref.error=false;storeAlerts();reminders()
 }catch{statusPush('Не удалось подключить push. Проверь адрес, интернет и разрешения.')}
}
async function syncAlerts(sub){
 const a=slots()
 if(!sub)sub=await (await navigator.serviceWorker.ready).pushManager.getSubscription()
 if(!sub)throw Error()
 const cache=await caches.open('inna-times')
 await cache.put('./reminder-labels',new Response(JSON.stringify(a)))
 await pushAPI('set',{times:a.map(x=>x[0]),endpoint:sub.endpoint})
}
function scheduleSync(){
 if(!pref.on)return
 clearTimeout(syncTimer)
 syncTimer=setTimeout(()=>{pending=pending.then(async()=>{
  if(!pref.on)return
  try{await syncAlerts();pref.error=false;if($('pushState'))statusPush('Расписание обновлено')}
  catch{pref.error=true;statusPush('Уведомления не обновлены. Проверь подключение.')}
  storeAlerts()
 })},600)
}
async function testAlert(){
 try{await pushAPI('test');statusPush('Пробное уведомление отправлено. Проверь экран телефона.')}
 catch{statusPush('Отправка не удалась. Проверь сервер и подписку.')}
}
async function stopAlerts(){
 clearTimeout(syncTimer);await pending
 try{
  const sub=await (await navigator.serviceWorker.ready).pushManager.getSubscription()
  if(sub&&!await sub.unsubscribe())throw Error()
  const deleted=await pushAPI('stop').then(()=>true,()=>false)
  await caches.delete('inna-times')
  pref.on=false;delete pref.id;storeAlerts();reminders()
  if(!deleted)statusPush('Подписка отключена. Сервер не подтвердил удаление расписания.')
 }catch{statusPush('Не удалось отключить подписку. Проверь разрешения телефона.')}
}
if('serviceWorker'in navigator)navigator.serviceWorker.addEventListener('message',e=>{if(e.data==='journal-today')home()})
window.addEventListener('online',scheduleSync)
scheduleSync()
var alertsReady=true

