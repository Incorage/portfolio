import './dialog-focus.js?v=overlay-focus-2';
import {fortuneButton,mountFortune} from './fortune.js?v=dismiss-1';
import {createObjectsView} from './objects.js?v=completion-2';
import {objectEditFields,mountObjectEdit} from './object-edit.js?v=save-on-edit-1';
import {chatScreen,chatPreviews,openChat} from './chat.js?v=responsive-forms-1';
import {storiesMarkup,mountStories} from './stories.js?v=home-update-2';
import './phone.js';
import {enablePanelMotion} from './panel-motion.js';
import {mountScheduleLayout} from './schedule-layout.js';
import './dates.js?v=completion-2';
import {demoRequestError,planRequests} from './request-batch.js?v=result-dialog-1';
import {mountUnplannedRequests,mountRequestCompletion,requestDurationText,requestIntervalMinutes} from './request-completion.js?v=14';
import './selects.js?v=search-fields-1';
import {createAccountUI} from './account.js?v=seasonal-theme-1';
import {enableMobileSheet,sheetHandle} from './mobile-sheets.js?v=responsive-forms-1';
import {assets} from './assets.js';
import {createVoiceAssistant} from './voice.js?v=ui-states-1';
const voiceAssistant=createVoiceAssistant();
const app=document.querySelector('#app'),dialog=document.querySelector('#dialog');
enableMobileSheet(dialog);
enablePanelMotion(dialog,()=>dialog.classList.contains('filters-panel'));
const A=assets.home;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=(name,group='home',size='')=>`<span class="icon ${size}" aria-hidden="true"><img src="${assets[group][name]}" alt=""></span>`;
const tintedIcon=(name,group)=>`<span class="icon tinted-icon" aria-hidden="true" style="--tinted-icon:url('${assets[group][name]}')"></span>`;
const ib=(name,label,action,cls='',group='home')=>`<button class="icon-btn ${cls}" type="button" aria-label="${label}" title="${label}" data-action="${action}">${icon(name,group)}</button>`;
const pages={home:'Главная',schedule:'Табель',employees:'Сотрудники',objects:'Объекты',jobs:'Должности',chat:'Чат'};
const FORTUNE_ENABLED = false;
let page='home',menuOpen=false,toastTimer;
let dashboardObserver;
function syncDashboardLayout(){
  dashboardObserver?.disconnect();
  const main=document.querySelector('#main');
  const summary=main.querySelector('.home-right');
  if(!summary)return;
  // A tall summary scrolls until its bottom reaches the viewport, then stays visible.
  const resize=()=>summary.style.setProperty('--summary-top',Math.min(0,main.clientHeight-summary.offsetHeight)+'px');
  dashboardObserver=new ResizeObserver(resize);
  dashboardObserver.observe(main);
  dashboardObserver.observe(summary);
  resize();
}
const state={requestPage:0,appealPage:0};
function notify(text){const t=document.querySelector('#toast');t.textContent=text;t.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('visible'),3500)}
function showDialog(title,body,footer='',width=500,mode=''){dialog.classList.toggle('filters-panel',mode==='filters');dialog.style.setProperty('--dialog-width',`${width}px`);const closeIcon=mode==='request-result'?requestResultIcon('close'):icon('imgIcon5','4647-10132');dialog.innerHTML=`${sheetHandle}<div class="dialog-header"><h2 id="dialog-title" tabindex="-1" autofocus>${esc(title)}</h2><button type="button" class="icon-btn" data-action="close" aria-label="Закрыть">${closeIcon}</button></div><div class="dialog-body">${body}</div><div class="dialog-footer">${footer||'<button type="button" class="text-btn" data-action="close">Закрыть</button>'}</div>`;if(!dialog.open)dialog.showModal();dialog.querySelector('#dialog-title').focus({preventScroll:true})}
function navigation(keys=Object.keys(pages)){const normal=['imgIcon9','imgIcon10','imgIcon11','imgIcon12','imgIcon13','imgIcon14'];const active={schedule:['imgIcon6','4647-8971'],employees:['imgIcon7','4647-9376'],objects:['imgIcon9','4647-9410'],jobs:['imgIcon10','4647-9337']};return keys.map(key=>{const label=pages[key],n=Object.keys(pages).indexOf(key);let name=normal[n],group='home';if(n===0&&page!=='home'){name='imgIcon5';group='4647-8971'}if(page===key&&active[key])[name,group]=active[key];return `<a href="#/${key}" class="nav-item ${page===key?'active':''}" ${page===key?'aria-current="page"':''} title="${label}">${tintedIcon(name,group)}<span>${label}</span></a>`}).join('')}
const mobilePages=['home','schedule','objects'];
const mobileMenu=document.createElement('dialog');
mobileMenu.id='mobile-navigation';
mobileMenu.className='mobile-menu';
mobileMenu.setAttribute('aria-labelledby','mobile-menu-title');
document.body.append(mobileMenu);
enableMobileSheet(mobileMenu);
function syncMenu(){
  menuOpen=mobileMenu.open;
  document.body.classList.toggle('mobile-menu-open',menuOpen);
  const trigger=document.querySelector('.mobile-menu-button');
  if(trigger){trigger.setAttribute('aria-expanded',String(menuOpen));trigger.classList.toggle('active',menuOpen||!mobilePages.includes(page))}
}
function closeMenu(){if(mobileMenu.open)mobileMenu.close();syncMenu()}
mobileMenu.addEventListener('close',syncMenu);
mobileMenu.addEventListener('cancel',e=>{e.preventDefault();closeMenu()});
mobileMenu.addEventListener('click',e=>{
  if(e.target.closest('a'))closeMenu();
  if(e.target===mobileMenu){const r=mobileMenu.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeMenu()}
});
window.matchMedia('(max-width:600px)').addEventListener('change',e=>{if(!e.matches)closeMenu()});
function mobileDock(){return `<div class="mobile-dock"><button type="button" class="mobile-voice" data-action="voice">${icon('imgIcon6')}<span>Голосовой помощник</span></button><nav class="mobile-tabs" aria-label="Быстрая навигация">${navigation(mobilePages)}<button type="button" class="nav-item mobile-menu-button ${!mobilePages.includes(page)?'active':''}" data-action="menu" aria-expanded="false" aria-haspopup="dialog" aria-controls="mobile-navigation"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg><span>Меню</span></button></nav></div>`}
function render(){
  closeSortMenu();
  const previousPage=page,scrollTop=document.querySelector('#main')?.scrollTop||0;
  const scheduleTop=document.querySelector('.schedule-panel')?.dataset.scheduleDate===`${state.month}-${state.day}`?document.querySelector('.schedule-scroll')?.scrollTop||0:0;
  closeMenu();
  page=location.hash.replace('#/','').split('?')[0]||'home';if(!pages[page])page='home';document.title=pages[page]+' — АУТ';
  const showFortune = FORTUNE_ENABLED && page === 'home';
  const showFortuneEntrance = showFortune && !app.querySelector('.fortune-trigger');
  app.innerHTML=`<div class="shell${page==='schedule'?' shell-wide':''}"><header class="header"><h1>${pages[page]}</h1><div class="header-tools">${ib('imgMaterialSymbolsVoiceChatOutline','История голосовых команд','voice-history','desktop-tool')}${ib('imgIcon4','Помощь','help','desktop-tool')}${ib('imgIcon5','Уведомления','notifications')}<button class="profile" data-action="profile" aria-label="Профиль">${accountUI.profileIdentity()}${icon('imgIcon8')}</button></div></header><div class="workspace"><aside class="sidebar" id="navigation"><nav aria-label="Основная навигация">${navigation()}</nav></aside><main id="main" class="${page==='home'?'home-main':page==='schedule'?'schedule-main':['employees','objects','jobs'].includes(page)?'records-main':''}" tabindex="-1">${page==='home'?home():pageView()}</main>${showFortune?fortuneButton:''}</div>${mobileDock()}${ib('imgIcon6','Голосовые команды','voice-preview','voice-launcher')}</div>`;
  mobileMenu.innerHTML=`${sheetHandle}<div class="mobile-menu-heading"><h2 id="mobile-menu-title">Меню</h2><button type="button" class="icon-btn" data-action="menu-close" aria-label="Закрыть меню">${icon('imgIcon5','4647-10132')}</button></div><div class="mobile-menu-content"><nav aria-label="Все разделы">${navigation()}</nav><div class="mobile-menu-tools"><button type="button" class="nav-item" data-action="voice-history">${icon('imgMaterialSymbolsVoiceChatOutline')}<span>История голосовых команд</span></button><button type="button" class="nav-item" data-action="help">${icon('imgIcon4')}<span>Помощь</span></button></div></div>`;
  objectsView.mount();
  mountStories();
  if (FORTUNE_ENABLED) mountFortune(notify, showFortuneEntrance);
  accountUI.updateHeader();
  syncDashboardLayout();
  mountScheduleLayout({scrollTop:page===previousPage?scheduleTop:0});
  if(page===previousPage)document.querySelector('#main').scrollTop=scrollTop;else document.querySelector('#main').classList.add('section-enter');
}

function title(text,action){return `<div class="section-title"><h3>${text}</h3><button class="text-btn" data-action="${action}">Все</button></div>`}
function chatRows(){const rows=chatPreviews();return rows.length?rows.map(c=>`<button type="button" class="chat-row" data-action="chat:${c.id}"><span class="avatar">${esc(c.initials)}</span><span class="chat-body"><span class="chat-name"><strong>${esc(c.name)}</strong><span class="chat-meta">${c.unread?`<span class="count" aria-label="Непрочитанных сообщений: ${c.unread}">${c.unread}</span>`:''}<time>${esc(c.time)}</time></span></span><p>${esc(c.preview)}</p></span>${icon('imgIcon20')}</button>`).join(''):'<p class="home-chat-empty">Пока нет чатов</p>'}
function requestLeadTime(s){
  const start=s.date&&s.time?new Date(`${s.date}T${s.time.split(' - ')[0]}:00`).getTime():NaN;
  return start-new Date(s.createdAt).getTime();
}
function staffEmployeeBadge(request){
  if(!request.staffEmployee) return '';
  return `<img class="request-staff-icon" src="assets/staff-employee.svg" width="16" height="16"
    alt="Штатный сотрудник" title="Штатный сотрудник">`;
}
function requestJob(s,headingId){
  return `<span class="request-job">${staffEmployeeBadge(s)}<strong${headingId?` id="${headingId}"`:''}>${esc(s.job)}</strong></span>`;
}
function requestCreatedDate(s){
  const date=new Date(s.createdAt);
  if(Number.isNaN(date.getTime())) return '<span class="request-created-date">Дата создания не указана</span>';
  return `<time class="request-created-date" datetime="${date.toISOString()}">Создана ${date.toLocaleDateString('ru-RU')}</time>`;
}
function requestAssignmentDate(s){
  if(!s.date) return '';
  const date=dateText(s.date);
  if(date===new Date(s.createdAt).toLocaleDateString('ru-RU')) return '';
  return `<time class="request-created-date" datetime="${esc(s.date)}">Назначена ${date}</time>`;
}
function requestWorkTime(request){
  const intervals=requestVisits(request).map(visit=>visit.actualTime||visit.time);
  const known=intervals.filter(time=>requestIntervalMinutes(time)>0);
  if((!known.length||known.length<intervals.length)&&requestIntervalMinutes(request.time)>0) return request.time;
  if(!known.length) return '—';
  const periods=known.map(time=>time.split(' - '));
  const start=periods.map(([from])=>from).sort()[0];
  const end=periods.map(([,to])=>to).sort().at(-1);
  return `${start} - ${end}`;
}
function requestWorkTimeLabel(request){
  return `<span class="request-work-time">${icon('imgMdiClockOutline','home','sm')}<span class="sr-only">Время работы </span>${esc(requestWorkTime(request))}</span>`;
}
function shiftMarkers(s){
  const markers=[];
  const lead=requestLeadTime(s);
  if(s.absent)markers.push({kind:'absent',label:'Прогул',description:'Зафиксирована неявка сотрудника на смену.',path:'<circle cx="9" cy="7" r="3"/><path d="M3 20v-2a6 6 0 0 1 9-5m3 2 6 6m0-6-6 6"/>'});
  if(lead<0)markers.push({kind:'unplanned',label:'Внеплановая заявка',description:'Создана после начала смены.',path:'<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6m3-3v5l3 2"/>'});
  else if(lead>=0&&lead<86400000)markers.push({kind:'irregular',label:'Нерегламент',description:'Заявка создана менее чем за 24 часа до начала смены.',path:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'});
  return markers;
}
function shiftMarkerBadges(s){
  const markers=shiftMarkers(s);
  return markers.length?`<span class="shift-markers">${markers.map(m=>`<span class="shift-marker ${m.kind}" role="img" aria-label="${m.label}. ${m.description}" title="${m.label} — ${m.description}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${m.path}</svg></span>`).join('')}</span>`:'';
}
function shiftMarkerDetails(s){return shiftMarkers(s).map(m=>`<p class="shift-marker-explanation">${m.kind==='unplanned'?`<strong>${m.label}.</strong> `:''}${m.description}</p>`).join('')}
function shiftCard(s={job:'Продавец',status:'Завершено'},id=0){
  const color=s.status==='Назначено'?'blue':s.status==='Завершено'?'':'yellow';
  return `<button class="shift-card ${color} ${s.featured?'featured':''}" data-action="shift:${id}">
    <span class="shift-card-header"><span class="pill ${color}">${s.status}</span>${shiftMarkerBadges(s)}</span>
    ${requestJob(s)}
    ${requestWorkTimeLabel(s)}
    ${requestCreatedDate(s)}
  </button>`;
}
function stats(items){return `<div class="stat-grid">${items.map(([name,label,action])=>`<button class="stat" data-action="${action}"><span class="stat-top">${icon(name)}${icon('imgIcon20')}</span><p>${label}</p><strong>-</strong></button>`).join('')}</div>`}
function pager(kind){return `<div class="pagination">${ib('imgIcon23','Предыдущая страница',kind+':prev')}<span>${state[kind+'Page']+1}/10</span>${ib('imgIcon24','Следующая страница',kind+':next')}</div>`}
function appealsRows(limit=3){return appeals.filter(a=>a.status==='Ждут ответа').slice(0,limit).map(a=>`<button class="appeal-row" data-action="appeal:${a.id}"><span class="avatar">${icon('imgIcon27')}</span><span class="appeal-copy"><p>${esc(a.title)}</p><small>${esc(a.date)}</small></span>${icon('imgIcon20')}</button>`).join('')||'<p class="home-chat-empty">Нет обращений, ожидающих ответа</p>'}
const activityEvents=[
 {title:'Добавлен новый объект',detail:'РЦ Кузнецк',time:'15:30',icon:'imgIcon12'},
 {title:'Назначен сотрудник на смену',detail:'Иванов С. А. · Василёк · 09:00–18:00',time:'15:12',icon:'imgIcon11'},
 {title:'Заявка принята в работу',detail:'Грузчик · РЦ Кузнецк',time:'14:48',icon:'imgIcon10'},
 {title:'Получен ответ на обращение',detail:'Уточнение графика работы · Василёк',time:'14:20',icon:'imgIcon14'},
 {title:'Добавлен новый сотрудник',detail:'Анна Морозова · Заместитель директора',time:'13:55',icon:'imgIcon11'},
 {title:'Обновлена должность',detail:'Оператор электропогрузчика · Права доступа',time:'13:10',icon:'imgIcon13'},
];
function activityRows(){return activityEvents.map((event,i)=>`<button class="timeline-item" data-action="activity:${i}">${icon(event.icon)}<span class="timeline-body"><span>${esc(event.title)}</span><p>${esc(event.detail)}</p></span><time>${event.time}</time></button>`).join('')}

function home(){return `<div class="dashboard"><div class="home-center"><section class="panel intro"><div class="actions"><button class="btn primary" data-action="create:request">${icon('imgIcon15')}Новая заявка</button><button class="btn secondary" data-action="create:appeal">${tintedIcon('imgIcon16','home')}Новое обращение</button></div><div class="location-row"><button class="location" data-action="location"><img class="location-bg" src="${A.imgFrame5572}" alt=""><span class="location-shade"></span><h3>Василек</h3><p>${icon('imgIcon17','home','sm')}г. Самара, ул. Пушкина, д. Колотушкина</p></button><button class="qr" data-action="qr" aria-label="QR-код объекта">${icon('imgIcon18')}</button></div></section>${storiesMarkup()}<section class="panel chats">${title('Чаты','chat:all')}${chatRows()}</section><section class="panel activity">${title('Активность','activity')}<div class="timeline">${activityRows()}</div></section></div><div class="home-right"><section class="panel summary">${title('Заявки','requests')}${stats([['imgIcon21','На модерации','requests:moderation'],['imgIcon22','Отклонено','requests:rejected']])}<div class="divider"></div><div class="subhead"><span class="row"><span class="summary-dot summary-dot--today" aria-hidden="true"></span>Заявки на сегодня</span>${pager('request')}</div>${shiftCard(state.requestPage?{name:'Смирнов В. А.',job:'Оператор хорошего настроения',status:'В процессе',warning:true}:undefined)}</section><section class="panel summary">${title('Обращения','appeals')}${stats([['imgIcon26','В работе','appeals:working'],['imgIcon27','Ждут ответа','appeals:waiting']])}<div class="divider"></div><div class="subhead"><span class="row"><span class="summary-dot summary-dot--waiting" aria-hidden="true"></span>Ждут ответа</span></div>${appealsRows(3)}</section></div></div>`}
const demoDate='05.08.2026, 14:07';
// Fictional records for exploring search, filtering and editing in the prototype.
const employees=[
 ['Глушаков','Олег','Дмитриевич','1990-08-03','ДМ','Директор магазина'],
 ['Морозова','Анна','Сергеевна','1994-02-18','АДМ','Заместитель директора'],
 ['Соколов','Дмитрий','Андреевич','1988-11-12','Менеджер заявок','Менеджер заявок'],
 ['Кузнецова','Мария','Игоревна','1997-06-24','Сотрудник','Продавец'],
 ['Смирнов','Виктор','Александрович','1992-04-09','Сотрудник','Грузчик'],
 ['Антропова','Валерия','Алексеевна','1996-09-15','Сотрудник','Диспетчер'],
 ['Петров','Алексей','Николаевич','1985-12-02','Сотрудник','Оператор электропогрузчика'],
 ['Волкова','Елена','Павловна','1998-03-27','Сотрудник','Комплектовщик'],
 ['Орлов','Никита','Олегович','1993-07-19','Сотрудник','Кассир'],
 ['Лебедева','Ольга','Викторовна','1991-10-05','ДМ','Директор магазина'],
 ['Белов','Артём','Сергеевич','1995-01-30','АДМ','Заместитель директора'],
 ['Захарова','Ирина','Дмитриевна','1989-05-14','Сотрудник','Уборщик помещений']
].map(([last,first,middle,birth,role,job],id)=>({id,name:[last,first,middle].join(' '),last,first,middle,birth,role,job,staff:[0,2,4,7,9].includes(id),phone:`+7 (900) 000-${String(id+1).padStart(4,'0').slice(0,2)}-${String(id+1).padStart(4,'0').slice(2)}`,updated:demoDate}));
const objectFixtures=[
 ['Магазин «Василёк»','Самара','ул. Ново-Садовая, д. 160','Самарская область',0],
 ['РЦ «Кузнецк»','Кузнецк','ул. Победы, д. 15','Пензенская область',9],
 ['Магазин «Волга»','Тольятти','ул. Юбилейная, д. 40','Самарская область',0],
 ['Склад «Северный»','Самара','Московское шоссе, д. 185','Самарская область',9],
 ['Магазин «Сокол»','Москва','Ленинградский проспект, д. 62','Московская область',0],
 ['РЦ «Восточный»','Самара','ул. Алма-Атинская, д. 29','Самарская область',9],
 ['Магазин «Центральный»','Тольятти','ул. Мира, д. 73','Самарская область',0],
 ['Склад «Заречный»','Кузнецк','ул. Рабочая, д. 8','Пензенская область',9]
].map(([name,city,street,region,director],id)=>({id,name,city,address:`г. ${city}, ${street}`,region,director:employees[director].name,updated:demoDate}));
const objectsView=createObjectsView(objectFixtures,{employees,esc,icon,filtered,activeFilters,notify,showDialog,dialog});
const {objects}=objectsView;
const jobs=[...new Set(employees.map(e=>e.job))].map((name,id)=>({id,name,count:employees.filter(e=>e.job===name).length,updated:demoDate,permissions:[]}));
// June fixtures: varied density, with four intentionally empty days.
const shifts=Array.from({length:30},(_,i)=>i+1).filter(day=>![4,11,18,28].includes(day)).flatMap(day=>
  Array.from({length:2+day%4},(_,index)=>{
    const employee=employees[(day+index*3)%employees.length];
    const reliefEmployee=employees.find(other=>other.job===employee.job&&other.id!==employee.id);
    const date=`2026-06-${String(day).padStart(2,'0')}`;
    const from=index%2?'10:00':'09:00';
    const startsAt=new Date(`${date}T${from}:00`);
    // Advance, short-notice, and backdated requests are all represented.
    const leadHours=[48,12,-1][(day+index)%3];
    const to=index%2?'19:00':'20:00';
    const extraObject=objects[(day-1)%objects.length];
    const visits=leadHours<0&&day%3!==0 ? [
      {time:`${from} - 14:00`,name:employee.name},
      {time:day%4===2?'':`15:00 - ${to}`,name:reliefEmployee?.name??employee.name}
    ] : undefined;
    const object=leadHours<0&&day%3===1 ? extraObject?.name : undefined;
    return {day,date,visits,month:'2026-06',object:object||'РЦ “Василёк”',name:employee.name,job:employee.job,
      staffEmployee:employee.staff&&(!visits||!reliefEmployee||reliefEmployee.staff),
      status:(day+index)%9===0?'На проверке':['Завершено','Назначено','В процессе','На проверке'][(day+index)%4],
      absent:(day+index)%9===0,
      time:`${from} - ${to}`,createdAt:new Date(startsAt.getTime()-leadHours*3600000).toISOString(),
      warning:(day+index)%7===0};
  })
).map((shift,id)=>({...shift,id}));
const appeals=[
 {id:0,title:'Опоздание сотрудника на смену',description:'Сотрудник опаздывает на смену. Просьба уточнить время прибытия.',status:'Ждут ответа',date:'06.11.2026 · 15:16'},
 {id:1,title:'Замена сотрудника на объекте',description:'Необходимо согласовать замену сотрудника на завтрашнюю смену на объекте «Василёк».',status:'Ждут ответа',date:'06.11.2026 · 14:35'},
 {id:2,title:'Уточнение графика работы',description:'Подтвердите время начала и окончания смен в выходные дни на объекте «РЦ Кузнецк».',status:'Ждут ответа',date:'06.11.2026 · 13:50'},
];
const messages=[[],[],[]];
Object.assign(state,{query:'',filters:{},month:'2026-06',day:23,chat:0,sorts:{},scheduleObject:'default'});
function dateText(s){return s?s.split('-').reverse().join('.'): '—'}
function monthText(){const d=new Date(state.month+'-01T12:00:00');const m=d.toLocaleDateString('ru-RU',{month:'long'});return m[0].toUpperCase()+m.slice(1)+', '+d.getFullYear()}
function appliedFilterCount(){return Object.values(state.filters).filter(value=>Array.isArray(value)?value.some(Boolean):typeof value==='string'?value.trim()!=='':Boolean(value)).length}
function toolbar(schedule=false){const count=appliedFilterCount();const placeholder=schedule?'Поиск по объекту, ФИО...':page==='employees'?'Поиск по сотруднику':page==='objects'?'Поиск по объекту':'Поиск по должности';return `<div class="toolbar"><div class="actions">${ib('imgIcon11','Обновить','refresh','bordered','4647-8971')}<button class="btn primary" data-action="create:${schedule?'request':page}">${icon('imgIcon15')}${page==='objects'?'Создать объект':'Создать'}</button>${schedule?`<button type="button" class="btn completion-trigger" data-action="complete-unplanned" aria-haspopup="dialog" aria-controls="dialog">${tintedIcon('imgMdiClockOutline','home')}Внеплановые заявки</button>`:''}</div><div class="toolbar-right">${schedule?`<div class="month-control">${ib('imgIcon13','Предыдущий месяц','month:prev','bordered','4647-8971')}<div class="month-label"><span>${monthText()}</span>${icon('imgIcon14','4647-8971')}<input id="month" type="month" value="${state.month}" aria-label="Выбрать месяц"></div>${ib('imgIcon15','Следующий месяц','month:next','bordered','4647-8971')}</div>`:''}<label class="search">${icon('imgIcon16','4647-8971')}<input id="search" type="search" value="${esc(state.query)}" placeholder="${placeholder}" aria-label="${placeholder}" autocomplete="off"></label><span class="toolbar-divider"></span><div class="toolbar-controls">${sortButton()}<button type="button" class="btn filter-button" data-action="filters" aria-haspopup="dialog" aria-controls="dialog" title="Фильтры" aria-label="Фильтры${count?`, применено: ${count}`:''}">${icon('imgIcon17','4647-8971')}<span class="filter-label">Фильтры</span>${count?`<span class="notification-badge filter-indicator" aria-hidden="true">${count}</span>`:''}</button></div></div></div>`}
function sortButton(){const sort=state.sorts[page]||'';return `<div class="sort-menu-wrap"><button type="button" class="btn sort-control ${sort?'is-active':''}" data-action="sort" aria-haspopup="menu" aria-expanded="false" aria-controls="sort-menu" aria-label="Сортировка: ${sort==='asc'?'А—Я':sort==='desc'?'Я—А':'по умолчанию'}" title="Сортировка"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4v16m-4-4 4 4 4-4M16 20V4m-4 4 4-4 4 4"/></svg><span class="sr-only">${sort==='asc'?'А—Я':sort==='desc'?'Я—А':'Сортировка'}</span></button><div id="sort-menu" class="sort-options" role="menu" aria-label="Порядок записей" hidden>${[['','По умолчанию'],['asc','По имени: А—Я'],['desc','По имени: Я—А']].map(([value,label])=>`<button type="button" class="sort-option" role="menuitemradio" aria-checked="${sort===value}" data-action="sort-order:${value}"><span>${label}</span><span aria-hidden="true">${sort===value?'<svg class="sort-check" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4 4L19 6"/></svg>':''}</span></button>`).join('')}</div></div>`}
function closeSortMenu(restoreFocus=false){const menu=document.querySelector('#sort-menu');const trigger=document.querySelector('.sort-control');if(!menu||menu.hidden)return;menu.hidden=true;trigger?.setAttribute('aria-expanded','false');trigger?.parentElement?.append(menu);if(restoreFocus)trigger?.focus({preventScroll:true})}
function toggleSortMenu(){const menu=document.querySelector('#sort-menu');const trigger=document.querySelector('.sort-control');if(!menu||!trigger)return;if(!menu.hidden){closeSortMenu();return}const rect=trigger.getBoundingClientRect();document.body.append(menu);menu.hidden=false;menu.style.left=Math.max(8,Math.min(rect.right-menu.offsetWidth,window.innerWidth-menu.offsetWidth-8))+'px';menu.style.top=Math.max(8,Math.min(rect.bottom+4,window.innerHeight-menu.offsetHeight-8))+'px';trigger.setAttribute('aria-expanded','true')}
function searchableNames(record){
  const names=page==='schedule'?requestVisits(record).map(visit=>visit.name):[record.name];
  return names.join(' ').toLocaleLowerCase('ru');
}
function filtered(items){const q=state.query.trim().toLocaleLowerCase('ru');let result=items.filter(x=>(searchableNames(x)+' '+(x.city||'')+' '+(x.address||'')+' '+(x.role||'')+' '+(x.job||'')+' '+(x.object||'')).toLocaleLowerCase('ru').includes(q));const f=state.filters;if(f.role)result=result.filter(x=>[].concat(f.role).includes(x.role));if(f.status)result=result.filter(x=>[].concat(f.status).includes(x.status));if(f.city)result=result.filter(x=>(x.city||'').toLocaleLowerCase('ru').includes(f.city.toLocaleLowerCase('ru')));if(f.name)result=result.filter(x=>searchableNames(x).includes(f.name.toLocaleLowerCase('ru')));if(f.min)result=result.filter(x=>x.count>=Number(f.min));if(f.updated)result=result.filter(x=>{const [day,month,year]=x.updated.split(',')[0].split('.');return `${year}-${month}-${day}`>=f.updated});if(f.birth)result=result.filter(x=>x.birth>=f.birth);if(f.job)result=result.filter(x=>[].concat(f.job).includes(x.job));if(f.date)result=result.filter(x=>x.date===f.date);if(f.warning)result=result.filter(x=>x.warning);const sort=state.sorts[page];if(sort)result=result.slice().sort((a,b)=>a.name.localeCompare(b.name,'ru')*(sort==='desc'?-1:1));return result}
function activeFilters(){const labels={role:'Роль',status:'Статус',city:'Город',name:'Название',min:'Сотрудников от',updated:'Обновлено после',birth:'Дата рождения от',job:'Должность',date:'Дата',warning:'С нарушениями',sort:'Сортировка'};return Object.entries(state.filters).filter(([,v])=>v).length?`<div class="filter-chips">${Object.entries(state.filters).filter(([,v])=>v).map(([k,v])=>`<span>${labels[k]}: ${esc(Array.isArray(v)?v.join(', '):v==='on'?'да':v==='asc'?'А—Я':v==='desc'?'Я—А':v)}</span>`).join('')}<button class="text-btn" data-action="reset-filters">Сбросить</button></div>`:''}
function listContent(){const items=filtered(page==='employees'?employees:jobs);const total=page==='jobs'?jobs.reduce((n,j)=>n+j.count,0):0;return `${activeFilters()}<p class="list-count">${page==='employees'?'Сотрудников':'Должностей'}: <strong>${items.length}</strong>${page==='jobs'?` &nbsp; Сотрудников: <strong>${total}</strong>`:''}</p><div class="records">${items.length?items.map(x=>`<button class="list-row ${page==='employees'?'employee-row':''}" data-action="edit:${page}:${x.id}"><span class="record-main"><span class="record-name">${esc(x.name)}</span><span class="record-sub">${page==='employees'?`${icon('imgIcon15','4647-9376','sm')}<span class="muted">Дата рождения: <span class="birth-value">${dateText(x.birth)}</span> · ${esc(x.job||'Должность не указана')}</span>`:`${icon('imgIcon','4647-9337','sm')}${x.count}`}</span></span>${page==='employees'?`<span class="role-tag ${x.role==='ДМ'?'cyan':x.role==='АДМ'?'violet':''}">${esc(x.role)}</span>`:''}<time class="updated">Обновлено: ${esc(x.updated)}</time></button>`).join(''):'<div class="empty"><h3>Ничего не найдено</h3><p>Измените поисковый запрос или сбросьте фильтры.</p><button class="text-btn" data-action="clear-search">Сбросить поиск</button></div>'}</div>`}
function requestVisits(s){
  const visits=s.visits||[{time:s.time,actualTime:s.actualTime}];
  return visits.map(visit=>({...visit,name:visit.name??s.name??''}));
}
function visitEmployeeName(visit){
  return visit.name||'Сотрудник не назначен';
}
function requestSector(s){
  const object=objects.find(item=>item.name===s.object);
  return objectsView.sectors.find(item=>item.id===object?.sectorId)?.name||'Без сектора';
}
function scheduleHours(items){
  const minutes=items.flatMap(requestVisits).reduce((sum,visit)=>{
    const duration=requestIntervalMinutes(visit.actualTime||visit.time);
    return duration>0?sum+duration:sum;
  },0);
  return (minutes/60).toLocaleString('ru-RU',{useGrouping:false,maximumFractionDigits:2});
}
function scheduleObjects(){return [{id:'default',name:'РЦ “Василёк”',address:'р-он Волжский, пгт Стройкерамика, ул. Производственная, д. 50'},...objects]}
function selectedScheduleObject(){return scheduleObjects().find(o=>String(o.id)===state.scheduleObject)||scheduleObjects()[0]}
function scheduleObjectButton(mobile=false){const o=selectedScheduleObject();return `<button type="button" class="${mobile?'mobile-object':'object-description'} schedule-object-button" data-action="schedule-object-picker" aria-haspopup="dialog" aria-controls="dialog" aria-label="Выбрать объект. Текущий объект: ${esc(o.name)}">${mobile?icon('imgIcon12'):''}<span class="schedule-object-copy"><strong>${esc(o.name)}</strong><span class="schedule-object-address" title="${esc(o.address||'Адрес не указан')}">${esc(o.address||'Адрес не указан')}</span></span><svg class="schedule-object-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>`}
function scheduleObjectPicker(){showDialog('Выберите объект',`<div class="schedule-object-options">${scheduleObjects().map(o=>`<button type="button" class="schedule-object-option" data-action="schedule-object:${esc(o.id)}" aria-current="${String(o.id)===state.scheduleObject?'true':'false'}"><span><strong>${esc(o.name)}</strong><small>${esc(o.address||'Адрес не указан')}</small></span>${String(o.id)===state.scheduleObject?'<span aria-hidden="true">✓</span>':''}</button>`).join('')}</div>`)}
function canCompleteRequest(s){
  return ['Назначено','В процессе','На проверке'].includes(s.status)&&requestVisits(s).some(shift=>!shift.actualTime);
}
function completionVisit(visit,index,id){
  const employee=`Смена ${index+1} · ${esc(visitEmployeeName(visit))}`;
  if(visit.actualTime) return `<fieldset class="completion-visit" data-actual-time="${esc(visit.actualTime)}" data-visit-employee="${esc(visit.name)}">
    <legend>${employee} <span class="pill completion-visit-status">Завершена</span></legend>
    <div class="completion-visit-time">${esc(visit.actualTime)}</div>
  </fieldset>`;
  const errorId=`completion-error-${id}-${index}`;
  const start=visit.time?.split(' - ')[0]||'';
  return `<fieldset class="completion-visit" data-shift-index="${index}" data-visit-employee="${esc(visit.name)}">
    <legend>
      ${employee}
      <span class="completion-visit-changed" hidden>Изменено</span>
    </legend>
    ${visit.time?'':'<div class="completion-visit-time">Плановое время —</div>'}
    <div class="completion-fields">
      <div class="completion-interval">
        ${[['Часы с','from'],['Часы по','to']].map(([label,key])=>`
          <label class="field completion-field">
            <span>${label}</span>
            <span class="completion-time-control">
              <input type="time" value="${key==='from'?esc(start):''}" data-completion-${key} aria-describedby="${errorId}">
              ${tintedIcon('imgIcon8','4647-10234')}
            </span>
          </label>`).join('')}
      </div>
      <div class="completion-actual">
        <label class="field completion-field"><span>Часы факт</span><input type="text" inputmode="decimal" data-completion-duration aria-describedby="${errorId}" maxlength="7"></label>
      </div>
    </div>
    <p class="completion-error" id="${errorId}" aria-live="polite"></p>
  </fieldset>`;
}
function completionRow(s,editable=false){
  const titleId=`completion-name-${editable?'edit-':''}${s.id}`;
  return `<section class="completion-row" data-completion-id="${s.id}" data-date="${s.date}" data-job="${esc(s.job)}" data-status="${esc(s.status)}" data-object="${esc(s.object)}" data-sector="${esc(requestSector(s))}" ${canCompleteRequest(s)?'data-completable':''} aria-labelledby="${titleId}">
    <div class="completion-row-header">
      <div class="completion-request-heading">
        ${requestJob(s,titleId)}
        ${requestWorkTimeLabel(s)}
        ${requestCreatedDate(s)}
        ${requestAssignmentDate(s)}
      </div>
      <span class="pill ${s.status==='Назначено'?'blue':s.status==='Завершено'?'':'yellow'}">${esc(s.status)}</span>
    </div>
    ${editable?requestVisits(s).map((visit,i)=>completionVisit(visit,i,s.id)).join(''):
      `<ul class="completion-visit-summary" role="list">${requestVisits(s).map((visit,index)=>`<li><span>Смена ${index+1} · ${esc(visitEmployeeName(visit))}${visit.actualTime&&s.status!=='Завершено'?' <span class="pill completion-visit-status">Завершена</span>':''}</span><span>${esc(visit.actualTime||visit.time||'—')}</span></li>`).join('')}</ul>`}
  </section>`;
}
function completionGroups(requests,editable=false){
  const grouped=new Map();
  for(const request of requests){
    if(!grouped.has(request.object)) grouped.set(request.object,[]);
    grouped.get(request.object).push(request);
  }
  const addresses=new Map(scheduleObjects().map(object=>[object.name,object.address]));
  return [...grouped].map(([name,group],index)=>{
    const headingId=`completion-object-${editable?'edit':'list'}-${index}`;
    const bodyId=`${headingId}-requests`;
    return `<section class="completion-group" aria-labelledby="${headingId}">
      <header class="completion-group-header">
        <h3 class="completion-group-heading">
          <button type="button" class="completion-object" data-toggle-completion-group
            aria-expanded="${index===0}" aria-controls="${bodyId}" aria-labelledby="${headingId} ${headingId}-count"
            aria-describedby="${headingId}-address">
            <img class="completion-object-preview" src="assets/completion-object.png" width="56" height="40" alt="">
            <span class="completion-object-copy">
              <span class="completion-object-name" id="${headingId}">${esc(name)}</span>
              <small id="${headingId}-address">${esc(addresses.get(name) || 'Адрес не указан')}</small>
            </span>
            <span class="completion-group-count" id="${headingId}-count" data-completion-group-count></span>
            <svg class="completion-group-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
          </button>
        </h3>
      </header>
      <div class="completion-group-body" id="${bodyId}" ${index===0?'':'hidden'}>
        ${group.map(request=>completionRow(request,editable)).join('')}
      </div>
    </section>`;
  }).join('');
}
function completionFilters(requests){
  const groups=[['Секторы','sector',requests.map(requestSector)],['Объекты','object',requests.map(s=>s.object)],
    ['Должности','job',requests.map(s=>s.job)],['Статусы','status',requests.map(s=>s.status)]];
  return `<div class="completion-sidebar">
    <button type="button" class="btn primary completion-open" data-open-completion>Можно завершить</button>
    <aside class="completion-filters" aria-label="Фильтры заявок">
      <h3>Фильтры</h3>
      <button type="button" class="btn completion-filter-toggle" aria-expanded="false" aria-controls="completion-options">Фильтры</button>
      <div id="completion-options">
        <div class="completion-facets">${groups.map(([label,key,values])=>select(key,label,[...new Set(values)].sort((a,b)=>a.localeCompare(b,'ru')),[],false,true)).join('')}</div>
        <div class="completion-dates">${[['since','Дата с'],['until','Дата по']].map(([key,label])=>`<div><label for="completion-${key}">${label}</label><div class="field"><input type="date" id="completion-${key}" name="${key}" data-initial-date="${requests[0].date}"></div></div>`).join('')}</div>
        <p class="completion-error" data-range-error role="alert"></p>
        <div class="completion-filter-actions">
          <button type="button" class="btn secondary" data-apply-filters>Применить фильтры</button>
          <button type="button" class="text-btn" data-clear-filters>Сбросить</button>
        </div>
      </div>
    </aside>
  </div>`;
}
function showRequestCompletion(){
  const requests=shifts.filter(request=>requestLeadTime(request)<0);
  if (!requests.length) {
    showDialog('Внеплановые заявки','<p>Нет внеплановых заявок.</p>');
    return;
  }
  showDialog('Внеплановые заявки',`<div class="unplanned-requests">
    <div class="unplanned-overview">
    ${completionFilters(requests)}
    <div class="completion-results" role="region" aria-label="Список внеплановых заявок">
    <span class="sr-only" data-completion-status role="status"></span>
    <div class="completion-list">${completionGroups(requests)}</div>
    <p class="empty" data-no-results hidden>По этим фильтрам заявок нет.</p>
    </div>
    </div>
    <form class="completion-editor completion-results" id="unplanned-completion" novalidate hidden>
      <span class="sr-only" data-completion-status role="status"></span>
      <p class="completion-notice" id="completion-notice">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>
        </svg>
        <span>Будут завершены смены с проставленным временем</span>
      </p>
      <div class="completion-list">${completionGroups(requests.filter(canCompleteRequest),true)}</div>
      <p class="empty" data-no-results hidden>В этом списке больше нет заявок, которые можно завершить.</p>
    </form>
  </div>`,`<button type="button" class="text-btn" data-action="close" data-close-unplanned>Закрыть</button>
    <button type="button" class="text-btn" data-back-unplanned hidden>Назад</button>
    <button type="submit" class="btn primary" data-submit-unplanned form="unplanned-completion" aria-describedby="completion-notice" hidden>Завершить</button>`,940);
  const refreshOverview=mountUnplannedRequests(dialog);
  mountRequestCompletion(dialog.querySelector('.completion-editor'),completions=>{
    const completed=completeUnplannedRequests(completions);
    if (!completed) return false;
    for (const {request,changes} of completed) {
      dialog.querySelector(`.unplanned-overview [data-completion-id="${request.id}"]`).outerHTML=completionRow(request);
      const editorRow=dialog.querySelector(`.completion-editor [data-completion-id="${request.id}"]`);
      if(request.status==='Завершено'){
        editorRow.remove();
      }else{
        for(const {index} of changes){
          const shift=editorRow.querySelector(`[data-shift-index="${index}"]`);
          shift.outerHTML=completionVisit(requestVisits(request)[index],index,request.id);
        }
      }
    }
    refreshOverview();
    return true;
  });
}
function completeUnplannedRequests(completions){
  const updates=completions.map(({id,changes})=>({request:shifts.find(item=>item.id===id),changes}));
  if (updates.some(({request,changes})=>!request||!(requestLeadTime(request)<0)
    ||!canCompleteRequest(request)||changes.some(({index})=>{
      const shift=requestVisits(request)[index];
      return !shift||shift.actualTime;
    }))) {
    notify('Не удалось завершить смены');
    return null;
  }
  const updated=new Date().toLocaleString('ru-RU',{dateStyle:'short',timeStyle:'short'});
  for (const {request,changes} of updates) {
    for (const {index,time} of changes) {
      if(request.visits) request.visits[index].actualTime=time;
      else request.actualTime=time;
    }
    request.updated=updated;
    if(requestVisits(request).every(shift=>shift.actualTime)) request.status='Завершено';
  }
  if(page==='schedule') refreshResults();
  const count=updates.reduce((sum,{changes})=>sum+changes.length,0);
  notify(`Завершено смен: ${count}`);
  return updates;
}
function scheduleControls(){return `<div class="schedule-summary"><div class="month-control">${ib('imgIcon13','Предыдущий месяц','month:prev','bordered','4647-8971')}<div class="schedule-date-label"><span>${monthText()}</span><input id="schedule-date" type="date" aria-label="Дата табеля" value="${state.month}-${String(state.day).padStart(2,'0')}"></div>${ib('imgIcon15','Следующий месяц','month:next','bordered','4647-8971')}</div><button class="icon-btn schedule-controls-toggle" type="button" aria-label="Скрыть панель управления" title="Скрыть панель управления" aria-expanded="true" aria-controls="schedule-controls" data-action="schedule-controls"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button></div><div class="schedule-controls" id="schedule-controls"><div class="schedule-controls-inner">${toolbar(true)}</div></div>${scheduleObjectButton(true)}`}
function scheduleContent(){
  const object=selectedScheduleObject();
  const items=filtered(shifts.filter(s=>s.month===state.month&&s.object===object.name));
  const last=new Date(Number(state.month.slice(0,4)),Number(state.month.slice(5)),0).getDate();
  const days=Array.from({length:last},(_,i)=>i+1);
  const weekday=day=>new Date(`${state.month}-${String(day).padStart(2,'0')}T12:00:00`).toLocaleDateString('ru-RU',{weekday:'short'}).replace(/^./,letter=>letter.toUpperCase());
  const total=`Заявки: ${items.length} &nbsp;·&nbsp; Часы: ${scheduleHours(items)}`;
  const selectedItems=items.filter(s=>s.day===state.day);
  return `${activeFilters()}<div class="day-tabs" role="group" aria-label="День табеля">${Array.from({length:last},(_,i)=>i+1).map(day=>`<button type="button" aria-pressed="${day===state.day}" aria-label="${day} ${new Date(state.month+'-01T12:00:00').toLocaleDateString('ru-RU',{month:'long'})}, ${weekday(day)}" data-action="day:${day}" class="${day===state.day?'active':''}"><span>${day}</span><small>${weekday(day)}</small></button>`).join('')}</div><div class="schedule-table"><div class="schedule-scroll" tabindex="0" role="region" aria-label="Заявки табеля"><div class="object-column"><div class="table-heading"><span>Объект</span></div>${scheduleObjectButton()}</div>${days.map(day=>`<section class="day-column ${day===state.day?'selected':''}" aria-label="${day} ${weekday(day)}"><div class="table-heading"><span class="${day===state.day?'day-selected':''}">${day} ${weekday(day)}</span></div><div class="day-cards">${items.filter(s=>s.day===day).map(s=>shiftCard(s,s.id)).join('')||'<p class="day-empty">Нет заявок на этот день</p>'}</div></section>`).join('')}</div><footer class="table-footer"><span class="schedule-total-desktop">${total}</span><span class="schedule-total-mobile">Заявки: ${selectedItems.length} &nbsp;·&nbsp; Часы: ${scheduleHours(selectedItems)}</span></footer></div>`
}
function pageView(){if(page==='chat')return chatView();if(page==='objects')return objectsView.markup(toolbar());return `<section class="panel data-panel ${page==='schedule'?'schedule-panel':'records-panel'}" ${page==='schedule'?`data-schedule-date="${state.month}-${state.day}"`:''}>${page==='schedule'?scheduleControls():toolbar()}<div id="results" class="${page==='schedule'?'schedule-results':''}">${page==='schedule'?scheduleContent():listContent()}</div></section>`}
function refreshResults(){document.querySelector('#results').classList.remove('results-enter');document.querySelector('#results').innerHTML=page==='schedule'?scheduleContent():page==='objects'?objectsView.results():listContent();mountScheduleLayout()}
function chatView(){return chatScreen(state.chat)}
const formTitles={employees:'Новый сотрудник',objects:'Новый объект',jobs:'Новая должность',request:'Новая заявка',appeal:'Новое обращение'};
const roles=['ДМ','АДМ','Менеджер заявок','Сотрудник'];
const jobNames=['Продавец','Диспетчер','Оператор хорошего настроения','Грузчик','Оператор электропогрузчика'];
function field(name,placeholder,value='',type='text',required=false){return `<${type==='date'?'div':'label'} class="field ${type==='date'?'date-field':''}"><${type==='date'?'label':'span'} ${type==='date'?`for="date-${name}"`: ''} class="${type==='date'?'date-label':'sr-only'}">${placeholder}</${type==='date'?'label':'span'}><input ${type==='date'?`id="date-${name}"`:''} name="${name}" type="${type}" placeholder="${placeholder}${required?'*':''}" value="${esc(value)}" ${required?'required':''} ${type==='text'?'maxlength="200"':''} ${name==='phone'?'pattern="[+0-9 ()-]{7,20}"':''}>${type==='date'?icon('imgIcon6','4647-10214'):type==='time'?icon('imgIcon8','4647-10234'):type==='email'?icon('imgIcon8','4647-10214'):''}</${type==='date'?'div':'label'}>`}
function select(name,placeholder,options,value='',required=false,multiple=false){const values=Array.isArray(value)?value:[value];return `<div class="field select-field"><select name="${name}" aria-label="${placeholder}" ${required?'required':''} ${multiple?'multiple':''}><option value="" ${multiple?'disabled':''}>${placeholder}${required?'*':''}</option>${[...new Set(options)].map(o=>`<option value="${esc(o)}" ${values.includes(o)?'selected':''}>${esc(o)}</option>`).join('')}</select></div>`}
function description(value=''){return `<label class="field description-field"><span class="sr-only">Описание</span><textarea name="description" placeholder="Описание" maxlength="5000" rows="3">${esc(value)}</textarea><small id="char-count">Осталось символов: ${5000-value.length}</small></label>`}
function permissionForm(selected=[]){const groups=[['Должности',['Просмотр договоров']],['Должности',['Администрирование должностей']],['Заявки',['Отклонение заявок','Отмена заявок при назначенном сотруднике','Подтверждение заявок','Редактирование заявок','Создание заявок','Удаление заявок']],['Обращения',['Создание обращений']],['Объекты',['Администрирование категорий','Просмотр категорий объектов','Просмотр тарифов']],['Сотрудники',['Администрирование АДМ','Администрирование ДМ']]];return `<div class="permissions-layout"><section class="subordinate"><h3>Подчиненные должности</h3><button class="btn primary" type="button" data-action="subordinate">${icon('imgIcon15')}Добавить</button><div id="subordinate-list"></div></section><section class="permissions"><h3>Доступы</h3><div class="permissions-grid">${groups.map(([title,children],n)=>`<fieldset class="permission-group"><legend><label><input type="checkbox" data-permission-group="${n}" ${children.some(v=>selected.includes(v))?'checked':''}><strong>${title}</strong></label></legend>${children.map(c=>`<label class="permission-item"><span class="permission-branch" aria-hidden="true"><img src="${assets['4647-10257'][c.length>40?'imgFrame5658':'imgFrame5657']}" alt=""></span><input type="checkbox" name="permission" value="${c}" data-group="${n}" ${selected.includes(c)?'checked':''} ${children.some(v=>selected.includes(v))?'':'disabled'}><span>${c}</span></label>`).join('')}</fieldset>`).join('')}</div></section></div>`}
function requestDateField(dates=[]){
  const initial=page==='schedule'?`${state.month}-${String(state.day).padStart(2,'0')}`:'';
  return `<div class="request-date-field"><span class="request-date-label">Даты назначения*</span><input type="hidden" data-date-multiple data-initial-date="${esc(initial)}" value="${esc(dates.join(','))}"><div class="request-date-values" hidden></div><small id="request-date-help">Можно выбрать несколько дней, в том числе в разных месяцах.</small></div>`;
}
function saveRequestBatch(form,data,fields){
  const dates=data.getAll('date').filter(Boolean), selectedJobs=data.getAll('job').filter(Boolean);
  const error=form.querySelector('.form-error');
  if(!dates.length){
    error.textContent='Выберите хотя бы одну дату назначения.';
    const trigger=form.querySelector('.request-date-field .crm-date-trigger');
    trigger?.setAttribute('aria-invalid','true');trigger?.focus();return;
  }
  if(!selectedJobs.length){error.textContent='Выберите хотя бы одну должность.';form.querySelector('[name="job"]')?.reportValidity();return}
  if(fields.to<=fields.from){error.textContent='Время окончания должно быть позже начала смены.';form.elements.to.focus();return}
  const time=`${fields.from} - ${fields.to}`;
  const {accepted,rejected}=planRequests(dates,selectedJobs,{object:fields.object,time,description:fields.description},demoRequestError);
  if(accepted.length){
    const now=new Date(), createdAt=now.toISOString(), updated=now.toLocaleString('ru-RU',{dateStyle:'short',timeStyle:'short'});
    let id=shifts.reduce((max,shift)=>Math.max(max,shift.id),-1)+1;
    for(const request of accepted){
      shifts.push({...request,id:id++,createdAt,updated,month:request.date.slice(0,7),day:Number(request.date.slice(-2)),name:'Сотрудник не назначен',status:'Назначено'});
    }
    const first=accepted[0];
    state.month=first.date.slice(0,7);state.day=Number(first.date.slice(-2));
    const object=scheduleObjects().find(o=>o.name===first.object);
    if(object)state.scheduleObject=String(object.id);
    state.query='';state.filters={};
    if(location.hash==='#/schedule')render();else location.hash='/schedule';
  }
  if(!rejected.length){
    dialog.close();
    notify(`Создано заявок: ${accepted.length}`);
    return;
  }
  showRequestResult(rejected,accepted.length,()=>createForm('request',null,{...fields,dates,jobs:selectedJobs,time}));
}
function requestResultIcon(name){
  return `<img class="request-result-icon request-result-icon--${name}" src="assets/request-result/${name}.svg" alt="">`;
}
function showRequestResult(rejected,acceptedCount,returnToDraft){
  const rows=rejected.map(({object,date,job,reason})=>`<li class="request-result-row">
    <strong class="request-result-object">${esc(object)}</strong>
    <time class="request-result-date" datetime="${esc(date)}">${requestResultIcon('calendar')}${esc(dateText(date))}</time>
    <span class="request-result-job">${esc(job)}</span>
    <span class="request-result-reason">${requestResultIcon('error')}<span>${esc(reason)}</span></span>
  </li>`).join('');
  showDialog(acceptedCount?'Не все заявки созданы':'Заявки не созданы',
    `<div class="request-batch-result">
      <div class="request-result-banner"><span class="request-result-art"><img src="assets/request-result/illustration.png" alt=""></span>Не создано ${rejected.length} из ${acceptedCount+rejected.length}</div>
      <div class="request-result-scroll" tabindex="0" role="region" aria-label="Несозданные заявки"><ul class="request-result-list" role="list">${rows}</ul></div>
    </div>`,
    `<button type="button" class="btn primary" ${acceptedCount?'data-action="close"':'id="request-batch-back"'}>Я понял</button>`,500,'request-result');
  dialog.querySelector('#request-batch-back')?.addEventListener('click',returnToDraft);
}
function requestFormFields(request,id){
  const isNew=id===null;
  const job=select('job',isNew?'Должности':'Должность',[...jobNames,...new Set(jobs.map(j=>j.name))],
    isNew?request.jobs:request.job,true,isNew);
  return `${select('object','Объект',['РЦ “Василёк”',...new Set(objects.map(o=>o.name))],request.object||(page==='schedule'?selectedScheduleObject().name:''),true)}
    ${isNew?requestDateField(request.dates):field('date','Дата назначения',request.date,'date',true)}
    <div class="request-job-field">${staffEmployeeBadge(request)}${job}</div>
    <div>
      <p class="field-heading">Время работы</p>
      <div class="form-row">
        ${field('from','Часы с',request.time?.split(' - ')[0],'time',true)}
        ${field('to','Часы по',request.time?.split(' - ')[1],'time',true)}
      </div>
    </div>
    ${description(request.description)}`;
}
function createForm(kind,id=null,draft=null){const arr={employees,objects,jobs,request:shifts,appeal:appeals}[kind];const x=id===null?(draft||{}):arr.find(v=>v.id===Number(id))||{};let body='';if(kind==='employees')body=`<div class="form-row thirds">${field('first','Имя',x.first,'text',true)}${field('last','Фамилия',x.last,'text',true)}${field('middle','Отчество',x.middle)}</div><div class="form-row">${field('phone','Телефон',x.phone,'tel')}${field('birth','Дата рождения',x.birth,'date',true)}</div>${field('email','Электронная почта',x.email,'email')}${select('job','Должность',jobs.map(j=>j.name),x.job,true)}${select('role','Роль',roles,x.role,true)}`;if(kind==='objects')body=`${field('name','Название',x.name,'text',true)}${field('address','Адрес',x.address,'text',true)}<div class="form-row">${select('region','Регион',['Самарская область','Московская область','Пензенская область'],x.region,true)}${select('city','Город',['Самара','Тольятти','Москва','Кузнецк'],x.city,true)}</div><small class="territory">Территория: <span>—</span> &nbsp; Зона: <span>—</span></small><div><h3 class="field-heading">Директор магазина</h3>${select('director','Сотрудник',[...new Set(employees.map(e=>e.name))],x.director)}<label class="check-label"><input type="checkbox" name="acting" ${x.acting?'checked':''}>Исполняющий обязанности</label></div>`;if(kind==='request')body=requestFormFields(x,id);if(kind==='appeal')body=`<div class="voice-prompt"><strong>Можно создать обращение<br>голосовой командой!</strong><button type="button" class="btn speak" data-action="speak">${icon('imgIcon6')}<span>Говорить</span></button></div><div class="form-row">${select('topic','Тема',['Сотрудники','График работы','Объекты','Другое'],x.topic,true)}${select('subtopic','Подтема',['Опоздание','Неявка','Изменение смены','Другой вопрос'],x.subtopic,true)}</div>${description(x.description)}<label class="dropzone">${icon('imgIcon7','4647-10132')}<span id="file-label">Прикрепить фото, видео или файл<small>Максимальный размер: 8 МБ</small></span><input type="file" name="attachment" aria-label="Прикрепить файл"></label>`;if(kind==='jobs')body=`${field('name','Название',x.name,'text',true)}${permissionForm(x.permissions)}`;
  const editObject=kind==='objects'&&id!==null;
  if(editObject)body=objectEditFields(body,x);
  const title=id===null?formTitles[kind]:({employees:'Редактировать сотрудника',objects:'Редактировать объект',jobs:'Редактировать должность',request:'Редактировать заявку',appeal:'Редактировать обращение'}[kind]);showDialog(title,`<form id="record-form" data-kind="${kind}" data-id="${id??''}" class="record-form">${body}<p class="form-error" role="alert"></p></form>`,`<button type="button" class="text-btn" data-action="close">${kind==='request'?'Отменить':'Закрыть'}</button><button class="btn primary" type="submit" form="record-form"${editObject?' hidden disabled':''}>${id===null?'Создать':'Сохранить'}</button>`,kind==='jobs'?1100:kind==='employees'?600:500)
  if(editObject)mountObjectEdit(dialog,x,objectsView.saveObject,notify);
}
function filterForm(){const f=state.filters;let fields='';if(page==='employees')fields=`${select('role','Все роли',roles,f.role,false,true)}${select('job','Все должности',jobs.map(j=>j.name),f.job,false,true)}${field('name','Имя сотрудника',f.name)}${field('birth','Дата рождения от',f.birth,'date')}${field('updated','Обновлено после',f.updated,'date')}`;if(page==='objects')fields=`${field('name','Название объекта',f.name)}${field('city','Город',f.city)}${field('updated','Обновлено после',f.updated,'date')}`;if(page==='jobs')fields=`${field('name','Название должности',f.name)}${field('min','Количество сотрудников от',f.min,'number')}${field('updated','Обновлено после',f.updated,'date')}`;if(page==='schedule')fields=`${select('status','Все статусы',['Завершено','В процессе','Назначено','На проверке'],f.status,false,true)}${select('job','Все должности',jobNames,f.job,false,true)}${field('date','Дата заявки',f.date,'date')}${field('name','ФИО сотрудника',f.name)}<label class="check-label"><input type="checkbox" name="warning" ${f.warning?'checked':''}>Только с нарушениями</label>`;showDialog('Фильтры',`<form id="filter-form" class="record-form">${fields}</form>`,`<button class="text-btn" data-action="reset-filters">Сбросить</button><button class="btn primary" type="submit" form="filter-form">Применить</button>`,460,'filters')}
function saveRecord(form){const f=new FormData(form),kind=form.dataset.kind,id=form.dataset.id;const d=Object.fromEntries(f);if(kind==='request'&&id===''){saveRequestBatch(form,f,d);return}const arr={employees,objects,jobs,request:shifts,appeal:appeals}[kind];if(kind==='employees'){const birth=new Date(d.birth+'T12:00:00');if(birth>new Date()){form.querySelector('.form-error').textContent='Дата рождения не может быть в будущем.';return}d.name=[d.last,d.first,d.middle].filter(Boolean).join(' ')}if(kind==='request'){if(d.to<=d.from){form.querySelector('.form-error').textContent='Время окончания должно быть позже начала смены.';return}d.month=d.date.slice(0,7);d.day=Number(d.date.slice(-2));d.time=d.from+' - '+d.to;const prior=arr.find(v=>v.id===Number(id));d.name=id!==''&&prior?prior.name:'Сотрудник не назначен';d.status=id!==''&&prior?prior.status:'Назначено';d.createdAt=id!==''&&prior?prior.createdAt:new Date().toISOString()}if(kind==='jobs'){d.permissions=f.getAll('permission');d.count=id===''?0:arr.find(v=>v.id===Number(id)).count}if(kind==='appeal'){const file=f.get('attachment');if(file&&file.size>8*1024*1024){form.querySelector('.form-error').textContent='Файл превышает 8 МБ.';return}d.attachmentName=file?.name||'';delete d.attachment;d.title=d.subtopic==='Опоздание'?'Опоздание сотрудника на смену':d.topic+' · '+d.subtopic;d.status='Ждут ответа';d.date=new Date().toLocaleString('ru-RU')}d.updated=new Date().toLocaleString('ru-RU',{dateStyle:'short',timeStyle:'short'});if(kind==='objects'){d.acting=f.has('acting');if(!objectsView.saveObject(d,id))return}else if(id===''){d.id=Math.max(-1,...arr.map(v=>v.id))+1;arr.push(d)}else Object.assign(arr.find(v=>v.id===Number(id)),d);if(kind==='employees')jobs.forEach(job=>job.count=employees.filter(employee=>employee.job===job.name).length);dialog.close();if(kind==='request'){state.month=d.month;state.day=d.day;location.hash='/schedule'}state.query='';state.filters={};render();notify(id===''?'Создано':'Изменения сохранены')}
function showShift(id){
  const request=shifts.find(item=>item.id===Number(id))||shifts[0];
  const color=request.status==='Назначено'?'blue':request.status==='Завершено'?'':'yellow';
  const visits=requestVisits(request).map((visit,index)=>`<li>
    <span>Смена ${index+1} · ${esc(visitEmployeeName(visit))}${visit.actualTime?' <span class="pill completion-visit-status">Завершена</span>':''}</span>
    <span>${esc(visit.actualTime||visit.time||'—')}${visit.actualTime?`<small class="request-created-date">Часы факт ${requestDurationText(visit.actualTime)}</small>`:''}</span>
  </li>`).join('');
  showDialog('Заявка',`<div class="completion-row-header request-detail-heading">
    <div class="completion-request-heading">${requestJob(request)}${requestWorkTimeLabel(request)}${requestCreatedDate(request)}</div>
    <div class="detail-status"><span class="pill ${color}">${esc(request.status)}</span>${shiftMarkerBadges(request)}</div>
  </div>
  ${shiftMarkerDetails(request)}
  <dl class="detail-list">
    <dt>Дата назначения</dt><dd>${dateText(request.date)}</dd>
    <dt>Объект</dt><dd>${esc(request.object)}</dd>
  </dl>
  <div class="request-detail-visits"><ul class="completion-visit-summary" role="list">${visits}</ul></div>
  ${request.warning?'<p class="notice">Отмечено нарушение времени выхода на смену.</p>':''}
  ${request.description?`<p>${esc(request.description)}</p>`:''}`,
  `<button class="text-btn" data-action="close">Закрыть</button><button class="btn primary" data-action="edit:request:${request.id}">Редактировать</button>`);
}
function showAppeal(id){const a=appeals.find(x=>x.id===Number(id))||appeals[0];showDialog(a.title,`<p><span class="pill yellow">${a.status}</span></p><p>${esc(a.description)}</p><p class="small muted">${a.date}</p>${a.attachmentName?`<p>Файл: ${esc(a.attachmentName)}</p>`:''}`)}
function moreActions(action){const [type,value,id]=action.split(':');if(type==='create'){createForm(value);return true}if(type==='edit'){createForm(value,id);return true}if(type==='shift'){showShift(value);return true}if(type==='appeal'&&!['prev','next'].includes(value)){showAppeal(value);return true}if(type==='appeals'){showDialog('Обращения',value==='working'?'<p class="empty">Нет обращений в работе</p>':appeals.map(a=>`<button class="appeal-row" data-action="appeal:${a.id}"><span class="avatar">${icon('imgIcon27')}</span><span class="appeal-copy"><p>${esc(a.title)}</p><small>${a.status} · ${a.date}</small></span>${icon('imgIcon20')}</button>`).join(''));return true}if(type==='requests'&&value){showDialog(value==='moderation'?'Заявки на модерации':'Отклонённые заявки','<p class="empty">Заявок с этим статусом нет</p>');return true}if(type==='filters'){filterForm();return true}if(type==='reset-filters'||type==='clear-search'){state.filters={};if(type==='clear-search')state.query='';dialog.close();render();return true}if(type==='refresh'){render();notify('Данные обновлены');return true}if(type==='month'){const d=new Date(state.month+'-01T12:00:00');d.setMonth(d.getMonth()+(value==='next'?1:-1));state.month=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');state.day=Math.min(state.day,new Date(d.getFullYear(),d.getMonth()+1,0).getDate());render();return true}if(type==='day'){state.day=Number(value);const date=document.querySelector('#schedule-date');if(date){date.value=state.month+'-'+String(state.day).padStart(2,'0');date.previousElementSibling.textContent=monthText()}refreshResults();document.querySelector('.day-tabs .active')?.focus({preventScroll:true});document.querySelector('#results').classList.add('results-enter');return true}if(type==='sort'){toggleSortMenu();return true}if(type==='chat-select'){state.chat=Number(value);render();return true}if(type==='chat'){if(value!=='all'){state.chat=Number(value);openChat(state.chat)}return false}if(type==='subordinate'){const list=document.querySelector('#subordinate-list');list.insertAdjacentHTML('beforeend',select('subordinate','Выберите должность',[...new Set(jobs.map(j=>j.name))]));return true}if(type==='qr'){showDialog('QR-код объекта','<p>Для объекта «Василек» QR-код пока не настроен.</p><p class="muted">Обратитесь к администратору, чтобы добавить QR-код объекта.</p>');return true}if(type==='speak'){voiceAssistant.open({target:dialog.querySelector('textarea[name="description"]')});return true}return false}
function act(action){if(action==='complete-unplanned'){showRequestCompletion();return}if(action.startsWith('sort-order:')){state.sorts[page]=action.split(':')[1];closeSortMenu();render();document.querySelector('.sort-control')?.focus({preventScroll:true});return}if(action==='schedule-object-picker'){scheduleObjectPicker();return}if(action.startsWith('schedule-object:')){const id=action.slice('schedule-object:'.length);if(scheduleObjects().some(o=>String(o.id)===id)){state.scheduleObject=id;dialog.close();render();document.querySelector(matchMedia('(max-width:600px)').matches?'.mobile-object':'.object-description')?.focus({preventScroll:true})}return}if(action==='schedule-controls'){document.querySelector('.schedule-panel')?.dispatchEvent(new Event('toggle-controls'));return}if(accountUI.handle(action))return;if(page==='objects'&&objectsView.handleAction(action))return;if(moreActions(action))return;if(action==='menu'){mobileMenu.showModal();syncMenu();return}if(action==='menu-close'){closeMenu();return}if(menuOpen)closeMenu();if(action==='close'){dialog.close();return}if(/^(request|appeal):(prev|next)$/.test(action)){const [key,direction]=action.split(':');state[key+'Page']=(state[key+'Page']+(direction==='next'?1:9))%10;render();return}if(action.startsWith('chat:')){location.hash='/chat';return}if(action==='help'){showDialog('Помощь','<p>Создавайте заявки и обращения на главной странице. В табеле выбирайте объект и период, чтобы просмотреть смены.</p><p>Сотрудники, объекты и должности доступны в боковом меню. Голосовой помощник позволяет записать команду, а история — просмотреть сохранённые записи.</p>');return}if(action==='voice-preview'){showDialog('Голосовые команды','<p>Функция в разработке.</p>','',360);return}if(action==='voice'){voiceAssistant.open();return}if(action==='voice-history'){voiceAssistant.open({history:true});return}if(action==='location'||action==='qr'){showDialog('Василек','<p>г. Самара, ул. Пушкина, д. Колотушкина</p><p class="muted">Распределительный центр</p>');return}if(action==='activity'){showDialog('Активность',`<div class="timeline">${activityRows()}</div>`);return}if(action.startsWith('activity:')){const event=activityEvents[Number(action.split(':')[1])];if(event)showDialog(event.title,`<p>${esc(event.detail)}</p><p class="small muted">Сегодня · ${event.time}</p>`);return}if(action.startsWith('requests')){location.hash='/schedule';return}if(action.startsWith('appeal')){showDialog('Обращения',appealsRows());return}if(action.startsWith('shift:')){showDialog('Заявка',shiftCard());return}if(action.startsWith('create:'))showDialog('Создание','<p>Форма создания</p>')}
document.addEventListener('click',e=>{if(!e.target.closest('.sort-menu-wrap, #sort-menu'))closeSortMenu();const b=e.target.closest('[data-action]');if(b)act(b.dataset.action)});document.addEventListener('keydown',e=>{const menu=document.querySelector('#sort-menu');if(!menu||menu.hidden)return;if(e.key==='Escape'){e.preventDefault();closeSortMenu(true)}else if(e.key==='Tab')closeSortMenu()});window.addEventListener('resize',()=>closeSortMenu());document.addEventListener('scroll',e=>{if(!e.target.closest?.('#sort-menu'))closeSortMenu()},true);document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[role="button"]')){e.preventDefault();act(e.target.dataset.action)}});dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});window.addEventListener('hashchange',()=>{menuOpen=false;state.query='';state.filters={};render()});
document.addEventListener('input',e=>{if(e.target.id==='search'){state.query=e.target.value;refreshResults()}if(e.target.name==='description'){const counter=dialog.querySelector('#char-count');if(counter)counter.textContent='Осталось символов: '+(5000-e.target.value.length)}});
document.addEventListener('change',e=>{if(e.target.id==='schedule-date'&&e.target.value){state.month=e.target.value.slice(0,7);state.day=Number(e.target.value.slice(8));render();queueMicrotask(()=>document.querySelector('.schedule-date-label .crm-date-trigger')?.focus());return}if(e.target.id==='month'&&e.target.value){state.month=e.target.value;state.day=Math.min(state.day,new Date(Number(state.month.slice(0,4)),Number(state.month.slice(5)),0).getDate());render()}if(e.target.dataset.permissionGroup!==undefined){dialog.querySelectorAll(`[data-group="${e.target.dataset.permissionGroup}"]`).forEach(input=>{input.disabled=!e.target.checked;if(input.disabled)input.checked=false})}if(e.target.name==='attachment'){const file=e.target.files[0],label=dialog.querySelector('#file-label');if(file?.size>8*1024*1024){e.target.value='';notify('Размер файла не должен превышать 8 МБ');label.innerHTML='Прикрепить фото, видео или файл<small>Максимальный размер: 8 МБ</small>'}else if(file)label.textContent=file.name}if(e.target.name==='region'){const cities={'Самарская область':['Самара','Тольятти'],'Московская область':['Москва'],'Пензенская область':['Кузнецк']};const city=dialog.querySelector('[name="city"]');const previousCity=city.value;const options=cities[e.target.value]||[];city.innerHTML='<option value="">Город*</option>'+options.map(c=>`<option>${c}</option>`).join('');if(options.includes(previousCity))city.value=previousCity;city.dispatchEvent(new Event('change',{bubbles:true}))}});
document.addEventListener('submit',e=>{if(e.target.id==='record-form'){e.preventDefault();saveRecord(e.target)}if(e.target.id==='filter-form'){e.preventDefault();const data=new FormData(e.target);state.filters=Object.fromEntries(data);e.target.querySelectorAll('select[multiple]').forEach(select=>{const values=data.getAll(select.name).filter(Boolean);if(values.length)state.filters[select.name]=values;else delete state.filters[select.name]});dialog.close();render()}if(e.target.id==='message-form'){e.preventDefault();const input=e.target.elements.message;const text=input.value.trim();if(text){messages[state.chat].push(text);render();document.querySelector('#message-form input').focus();const history=document.querySelector('.message-history');history.scrollTop=history.scrollHeight}}});
if(document.modelContext?.registerTool){const lifecycle=new AbortController();try{Promise.resolve(document.modelContext.registerTool({name:'navigate_franchise_section',title:'Открыть раздел кабинета',description:'Открывает один из разделов кабинета, не изменяя записи.',inputSchema:{type:'object',properties:{section:{type:'string',enum:Object.keys(pages)}},required:['section'],additionalProperties:false},annotations:{readOnlyHint:false,untrustedContentHint:false},execute(input){if(!input||!Object.hasOwn(pages,input.section))throw new Error('Неизвестный раздел');menuOpen=false;state.query='';state.filters={};history.replaceState(null,'','#/'+input.section);render();return {section:input.section,title:pages[input.section]}}},{signal:lifecycle.signal})).catch(()=>{});window.addEventListener('pagehide',()=>lifecycle.abort(),{once:true})}catch{}}
const accountUI=createAccountUI({act,notify});
render();
