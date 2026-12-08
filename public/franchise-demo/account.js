import {enablePanelMotion} from './panel-motion.js?v=notification-anchor-1';

const glyph=(path)=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
const bell=glyph('<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>');
const exit=glyph('<path d="M9 4H4v16h5M10 12h11m-4-4 4 4-4 4"/>');
const close=glyph('<path d="m6 6 12 12M6 18 18 6"/>');
const notificationIcons={
  shift:glyph('<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v4m8-4v4M4 11h16"/>'),
  appeal:glyph('<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l-2 2v-8.5A8.5 8.5 0 1 1 21 11.5Z"/>'),
  chat:glyph('<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l-2 2v-8.5A8.5 8.5 0 1 1 21 11.5Z"/><path d="M7 10h9m-9 4h6"/>'),
  objects:glyph('<path d="M4 21V3h12v18M16 9h4v12M2 21h20M8 7h4M8 11h4M8 15h4"/>')
};
const chevron=glyph('<path d="m9 6 6 6-6 6"/>');
const readAll=glyph('<path d="m2 12 4 4L16 6m-6 10 4 4L24 10"/>');
const demoProfile = { name: 'Роман Ушаков', position: 'Директор магазина' };
const profileIdentity = () => {
  const { name, position } = demoProfile;
  const initials = name.split(' ').map(word => word[0]).join('');
  return `<span class="profile-circle" aria-hidden="true">${initials}</span>
    <span class="profile-details"><strong>${name}</strong><span>${position}</span></span>`;
};
const examples=[
  {id:1,title:'Заявка требует проверки',text:'Проверьте данные смены сотрудника.',context:'Заявка №452 · Василёк',time:'10 мин назад',group:'Сегодня',target:'shift:0',read:false},
  {id:2,title:'Обращение ожидает ответа',text:'Уточните время прибытия сотрудника.',context:'Обращение №128 · Василёк',time:'35 мин назад',group:'Сегодня',target:'appeal:0',read:false},
  {id:3,title:'Новое сообщение',text:'Откройте чат, чтобы посмотреть переписку.',context:'Чат по объекту · Василёк',time:'1 ч назад',group:'Сегодня',target:'chat:0',read:false},
  {id:4,title:'Обновлён список объектов',text:'Посмотрите объекты, доступные вашей франшизе.',time:'Вчера, 15:30',group:'Ранее',target:'objects',read:true},
];
export function createAccountUI({act,notify}){
  let filter='all',returnFocus;
  let read=[];try{read=JSON.parse(sessionStorage.getItem('franchise-notifications-read')||'[]')}catch{}
  const items=examples.map(item=>({...item,read:item.read||(Array.isArray(read)&&read.includes(item.id))}));
  const count=()=>items.filter(item=>!item.read).length;
  const save=()=>{try{sessionStorage.setItem('franchise-notifications-read',JSON.stringify(items.filter(item=>item.read).map(item=>item.id)))}catch{} updateHeader()};
  const panel=document.createElement('dialog');
  panel.id='notifications-panel';panel.className='notifications-panel';panel.setAttribute('aria-labelledby','notifications-title');
  document.body.append(panel);
  enablePanelMotion(panel,()=>true,{modal:false,enterOffset:'translateY(-6px)'});

  function positionNotifications(trigger) {
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const top = rect.bottom + 8;
    const right = Math.max(12, document.documentElement.clientWidth - rect.right);
    panel.style.setProperty('--notification-top', top + 'px');
    panel.style.setProperty('--notification-right', right + 'px');
  }
  const profile=document.createElement('div');
  profile.id='profile-menu';profile.className='profile-menu';profile.setAttribute('popover','auto');profile.setAttribute('aria-label','Профиль');
  profile.innerHTML=`
    <div class="profile-summary">${profileIdentity()}</div>
    <div class="profile-theme">
      <div class="theme-switcher" role="radiogroup" aria-label="Тема оформления">
        <label class="theme-option" title="Системная">
          <input class="sr-only" type="radio" name="profile-theme" data-theme-control value="system" aria-label="Системная" checked>
          ${glyph('<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 17v4m-4 0h8"/>')}
        </label>
        <label class="theme-option" title="Светлая">
          <input class="sr-only" type="radio" name="profile-theme" data-theme-control value="light" aria-label="Светлая">
          ${glyph('<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>')}
        </label>
        <label class="theme-option" title="Тёмная">
          <input class="sr-only" type="radio" name="profile-theme" data-theme-control value="dark" aria-label="Тёмная">
          ${glyph('<path d="M20.9 13.4A9 9 0 0 1 10.6 3.1 9 9 0 1 0 20.9 13.4Z"/>')}
        </label>
        <label class="theme-option" title="Сезонная">
          <input class="sr-only" type="radio" name="profile-theme" data-theme-control value="seasonal" aria-label="Сезонная, тёмная бургунди">
          ${glyph('<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3m-6 16 3-3 3 3M3.5 10l4-1-1-4m11 14-1-4 4-1m-17 0 4 1-1 4m11-14-1 4 4 1"/>')}
        </label>
      </div>
    </div>
    <button type="button" class="logout-button" data-account="logout">${exit}Выйти</button>`;
  document.body.append(profile);
  function updateHeader(){
    const trigger=document.querySelector('[data-action="notifications"]');
    if(trigger){trigger.classList.add('notification-trigger');trigger.setAttribute('aria-label',`Уведомления${count()?`, непрочитанных: ${count()}`:''}`);trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-controls',panel.id);trigger.setAttribute('aria-expanded',String(panel.open));trigger.querySelector('.notification-badge')?.remove();if(count())trigger.insertAdjacentHTML('beforeend',`<span class="notification-badge" aria-hidden="true">${count()}</span>`)}
    if (panel.open) positionNotifications(trigger);
    const user=document.querySelector('[data-action="profile"]');if(user){user.setAttribute('aria-expanded',String(profile.matches(':popover-open')));user.setAttribute('aria-controls',profile.id);user.setAttribute('popovertarget',profile.id)}
  }
  function content(){
    const visible=items.filter(item=>filter==='all'||!item.read);
    panel.innerHTML=`<header class="notifications-heading"><div><h2 id="notifications-title" tabindex="-1">Оповещения ${count()?`<span class="notifications-count" aria-label="Непрочитанных: ${count()}">${count()}</span>`:''}</h2></div><button class="icon-btn" aria-label="Закрыть уведомления" data-account="close">${close}</button></header><div class="notifications-controls"><div class="notification-filters" role="group" aria-label="Фильтр уведомлений"><button data-account="all" aria-pressed="${filter==='all'}">Все</button><button data-account="unread" aria-pressed="${filter==='unread'}">Непрочитанные${count()?` ${count()}`:''}</button></div><button class="text-btn mark-all" data-account="read-all" ${count()?'':'disabled'}>${readAll}<span>Прочитать все</span></button></div><div class="notification-list">${visible.length?['Сегодня','Ранее'].map(group=>{const rows=visible.filter(item=>item.group===group);return rows.length?`<h3 class="notification-group">${group}</h3>${rows.map(item=>`<button class="notification-item ${item.read?'':'is-unread'}" data-account="open:${item.id}"><span class="notification-symbol">${notificationIcons[item.target.split(':')[0]]||bell}</span><span class="notification-copy"><span class="notification-row-heading"><strong>${item.title}${item.read?'':'<span class="sr-only"> · Не прочитано</span>'}</strong><small>${item.time}</small></span><span class="notification-description">${item.text}</span>${item.context?`<span class="notification-context">${item.context}</span>`:''}</span><span class="notification-row-end">${item.read?'':'<span class="unread-dot" aria-hidden="true"></span>'}${chevron}</span></button>`).join('')}`:''}).join(''):`<div class="notifications-empty">${bell}<h3>Непрочитанных нет</h3><p>Вы просмотрели все уведомления.</p><button class="text-btn" data-account="all">Показать все</button></div>`}</div>`;
  }
  function positionProfile(){const rect=document.querySelector('[data-action="profile"]')?.getBoundingClientRect();if(rect){profile.style.top=rect.bottom+8+'px';profile.style.right=Math.max(12,innerWidth-rect.right)+'px'}}
  profile.addEventListener('toggle',()=>{updateHeader();if(profile.matches(':popover-open'))profile.querySelector('[data-theme-control]:checked')?.focus()});
  window.addEventListener('resize', () => {
    positionProfile();
    if (panel.open) positionNotifications(document.querySelector('[data-action="notifications"]'));
  });
  panel.addEventListener('close',()=>{updateHeader();if(document.activeElement===document.body||panel.contains(document.activeElement)){(document.querySelector('[data-action="notifications"]')||returnFocus)?.focus({preventScroll:true})}});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!event.defaultPrevented&&panel.open&&!document.querySelector('dialog:modal,[popover]:popover-open,#sort-menu:not([hidden])')){event.preventDefault();panel.close()}});
  panel.addEventListener('click',event=>{if(event.target===panel){const r=panel.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)panel.close()}});
  document.addEventListener('click',async event=>{
    const button=event.target.closest('[data-account]');if(!button)return;
    const action=button.dataset.account;
    if(action==='close')panel.close();
    if(action==='all'||action==='unread'){filter=action;content();panel.querySelector(`[data-account="${action}"]`).focus()}
    if(action==='read-all'){items.forEach(item=>item.read=true);save();content();panel.querySelector('[data-account="unread"]').focus();notify('Все уведомления прочитаны')}
    if(action.startsWith('open:')){const item=items.find(item=>item.id===Number(action.split(':')[1]));if(!item)return;item.read=true;save();await panel.close();if(item.target==='objects')location.hash='/objects';else act(item.target)}
    if(action==='logout'){
      profile.hidePopover();
      try{sessionStorage.removeItem('franchise-demo-session');sessionStorage.removeItem('franchise-demo-user');sessionStorage.removeItem('franchise-demo-logged-out')}catch{}
      location.replace('login.html');
    }
  });
  return {profileIdentity,updateHeader,handle(action){
    if(action==='notifications'){if(panel.open){panel.close();return true}if(profile.matches(':popover-open'))profile.hidePopover();returnFocus=document.querySelector('[data-action="notifications"]');filter='all';content();positionNotifications(returnFocus);panel.show();updateHeader();panel.querySelector('h2').focus();return true}
    if(action==='profile'){positionProfile();return true}
    if(profile.matches(':popover-open'))profile.hidePopover();return false;
  }};
}
