const months = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
const shortMonths = ['Янв','Фев','Мар','Апр','Май','Июн','Июл','Авг','Сен','Окт','Ноя','Дек'];
const enhanced = new WeakSet();
const dateInputs = 'input[type=date], input[type=month], input[data-date-multiple]';
let sequence = 0;
const iso = date => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
const calendarIcon = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 11h18m-11 4h3m2 0h3m-8 3h3"/></svg>';
function enhance(input) {
  if (enhanced.has(input)) return;
  enhanced.add(input);
  const monthOnly = input.type === 'month';
  const multi = input.hasAttribute('data-date-multiple');
  const field = input.parentElement;
  const selected = new Set(multi ? input.value.split(',').filter(Boolean) : []);
  field.classList.add('crm-date-field');
  const trigger = document.createElement('button');
  trigger.type = 'button'; trigger.className = 'crm-date-trigger';
  trigger.innerHTML = multi ? `<span></span>${calendarIcon}` : calendarIcon;
  trigger.setAttribute('aria-label', monthOnly ? 'Выбрать месяц' : 'Открыть календарь');
  trigger.setAttribute('aria-haspopup','dialog'); trigger.setAttribute('aria-expanded','false');
  const panel = document.createElement('div');
  panel.id = `crm-calendar-${++sequence}`; panel.className = 'crm-calendar';
  panel.setAttribute('popover','auto'); panel.setAttribute('role','dialog'); panel.setAttribute('aria-label', multi ? 'Выбор дат' : monthOnly ? 'Выбор месяца' : 'Выбор даты');
  trigger.setAttribute('popovertarget',panel.id); trigger.setAttribute('aria-controls',panel.id);
  const entries = multi ? field.querySelector('.request-date-values') : null;
  field.insertBefore(trigger,entries);
  field.append(panel);
  if (multi) refreshSelection();
  let view = new Date(), mode = monthOnly ? 'months' : 'days';
  function refreshSelection() {
    const summary=selected.size ? `Выбрано дат: ${selected.size}` : 'Выбрать даты';
    trigger.firstElementChild.textContent=summary;
    trigger.setAttribute('aria-label',`Даты назначения. ${summary}`);
    trigger.setAttribute('aria-describedby','request-date-help');
    if (selected.size) trigger.removeAttribute('aria-invalid');
    entries.replaceChildren();
    entries.hidden=!selected.size;
    for (const value of [...selected].sort()) {
      const hidden=document.createElement('input');
      hidden.type='hidden';hidden.name='date';hidden.value=value;
      const chip=document.createElement('button');
      chip.type='button';chip.className='request-date-chip';
      const label=value.split('-').reverse().join('.');
      chip.textContent=`${label} ×`;
      chip.setAttribute('aria-label',`Удалить дату ${label}`);
      chip.addEventListener('click',()=>{
        const index=[...entries.querySelectorAll('button')].indexOf(chip);
        selected.delete(value);refreshSelection();
        const buttons=entries.querySelectorAll('button');
        (buttons[Math.min(index,buttons.length-1)]||trigger).focus({preventScroll:true});
      });
      entries.append(hidden,chip);
    }
  }
  function position() {
    const rect = (multi ? trigger : field).getBoundingClientRect();
    panel.style.left = `${Math.max(8,Math.min(rect.left,innerWidth-304))}px`;
    const below = innerHeight-rect.bottom-8;
    const up = below < panel.offsetHeight && rect.top > below;
    panel.style.top = up ? 'auto' : `${rect.bottom+6}px`;
    panel.style.bottom = up ? `${innerHeight-rect.top+6}px` : 'auto';
    panel.style.maxHeight = `${Math.max(120,(up?rect.top:below)-12)}px`;
  }
  function allowed(value) { return (!input.min || value>=input.min) && (!input.max || value<=input.max); }
  function choose(date,button) {
    const value = monthOnly ? iso(date).slice(0,7) : iso(date);
    if (!allowed(value)) return;
    if (multi) {
      if (selected.has(value)) selected.delete(value); else selected.add(value);
      refreshSelection();
      if (button?.dataset.cal==='day') button.setAttribute('aria-pressed',String(selected.has(value)));
      const clear=panel.querySelector('[data-cal="clear"]');
      if(clear)clear.disabled=!selected.size;
      return;
    }
    input.value = value;
    panel.hidePopover();
    input.dispatchEvent(new Event('input',{bubbles:true}));
    input.dispatchEvent(new Event('change',{bubbles:true}));
    if (trigger.isConnected) trigger.focus();
    else if (monthOnly) document.querySelector('#month')?.parentElement.querySelector('.crm-date-trigger')?.focus();
  }
  function draw() {
    const year=view.getFullYear(), month=view.getMonth(), start=year-year%12;
    const title = mode==='days' ? `${months[month]} ${year}` : mode==='months' ? String(year) : `${start}–${start+11}`;
    panel.innerHTML = `<header class="crm-calendar-header"><button type="button" data-cal="prev" aria-label="${mode==='days'?'Предыдущий месяц':mode==='months'?'Предыдущий год':'Предыдущие годы'}">‹</button><button type="button" data-cal="level" aria-label="${mode==='days'?'Выбрать месяц и год':'Выбрать год'}" ${mode==='years'?'disabled':''}>${title}</button><button type="button" data-cal="next" aria-label="${mode==='days'?'Следующий месяц':mode==='months'?'Следующий год':'Следующие годы'}">›</button></header><div class="crm-calendar-content" role="group" aria-label="${title}"></div><footer class="crm-calendar-footer">${multi?'<button type="button" data-cal="clear">Сбросить выбор</button><button type="button" data-cal="done">Готово</button>':`<button type="button" data-cal="today">${monthOnly?'Текущий месяц':'Сегодня'}</button><button type="button" data-cal="clear">Очистить</button>`}</footer>`;
    const today=panel.querySelector('[data-cal="today"]');
    if(today)today.disabled = !allowed(monthOnly ? iso(new Date()).slice(0,7) : iso(new Date()));
    panel.querySelector('[data-cal="clear"]').disabled = multi ? !selected.size : monthOnly || input.id==='schedule-date' || !input.value;
    const content = panel.querySelector('.crm-calendar-content');
    const add = (label,action,value,selected=false,today=false,disabled=false,aria=label) => {
      const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.cal=action;b.dataset.value=value;
      b.setAttribute('aria-label',aria);b.setAttribute('aria-pressed',String(selected));b.disabled=disabled;
      if(today)b.setAttribute('aria-current','date');content.append(b);
    };
    if(mode==='days') {
      content.classList.add('crm-calendar-days');
      ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].forEach(day=>{const span=document.createElement('span');span.className='crm-calendar-weekday';span.textContent=day;content.append(span)});
      const offset=(new Date(year,month,1).getDay()+6)%7;
      for(let i=0;i<offset;i++){const blank=document.createElement('span');blank.setAttribute('aria-hidden','true');content.append(blank)}
      for(let day=1;day<=new Date(year,month+1,0).getDate();day++) {
        const date=new Date(year,month,day),value=iso(date);
        add(String(day),'day',value,multi?selected.has(value):input.value===value,value===iso(new Date()),!allowed(value),date.toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'}));
      }
    } else {
      content.classList.add('crm-calendar-periods');
      if(mode==='months')shortMonths.forEach((label,m)=>{
        const value=`${year}-${String(m+1).padStart(2,'0')}`;
        add(label,'month',m,input.value.slice(0,7)===value,false,monthOnly?!allowed(value):false,`${months[m]} ${year}`);
      });
      else for(let y=start;y<start+12;y++)add(String(y),'year',y,y===year);
    }
    position();
  }
  panel.addEventListener('click',event=>{
    const button=event.target.closest('[data-cal]');if(!button)return;
    const action=button.dataset.cal,value=button.dataset.value;
    if(action==='day'){choose(new Date(value+'T12:00:00'),button);return}
    if(action==='done'){panel.hidePopover();trigger.focus();return}
    if(action==='clear'&&multi){selected.clear();refreshSelection();draw();panel.querySelector('[data-cal="done"]').focus();return}
    if(action==='today'){choose(new Date());return}
    if(action==='clear'){input.value='';input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));panel.hidePopover();if(trigger.isConnected)trigger.focus();return}
    if(action==='level')mode=mode==='days'?'months':'years';
    if(action==='prev'||action==='next') {
      const step=action==='next'?1:-1;
      if(mode==='days')view=new Date(view.getFullYear(),view.getMonth()+step,1);
      else view=new Date(view.getFullYear()+step*(mode==='years'?12:1),view.getMonth(),1);
    }
    if(action==='year'){view=new Date(Number(value),view.getMonth(),1);mode='months'}
    if(action==='month'){view=new Date(view.getFullYear(),Number(value),1);if(monthOnly){choose(view);return}mode='days'}
    draw();
    (panel.querySelector('.crm-calendar-content [aria-pressed="true"]')||panel.querySelector('.crm-calendar-content button:not(:disabled)')||panel.querySelector('[data-cal="level"]')).focus();
  });
  panel.addEventListener('keydown',event=>{
    if(event.key==='Escape'){event.preventDefault();event.stopPropagation();panel.hidePopover();trigger.focus();return}
    if(event.key==='Tab'&&!multi){panel.hidePopover();return}
    const button=event.target.closest('.crm-calendar-content button');if(!button)return;
    if(mode==='days'&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) {
      event.preventDefault();const date=new Date(button.dataset.value+'T12:00:00');
      date.setDate(date.getDate()+({ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[event.key]));
      view=new Date(date.getFullYear(),date.getMonth(),1);draw();panel.querySelector(`[data-value="${iso(date)}"]:not(:disabled)`)?.focus();
    }
  });
  panel.addEventListener('toggle',()=>{
    const open=panel.matches(':popover-open');trigger.setAttribute('aria-expanded',String(open));
    if(open){const initial=multi?[...selected].sort()[0]||input.dataset.initialDate:input.value||input.dataset.initialDate;view=initial?new Date(initial+(monthOnly?'-01T12:00:00':'T12:00:00')):new Date();mode=monthOnly?'months':'days';draw();(panel.querySelector('[aria-pressed="true"]')||panel.querySelector('.crm-calendar-content button:not(:disabled)'))?.focus({preventScroll:true})}
  });
  input.addEventListener('click',event=>{event.preventDefault();panel.showPopover()});
  input.addEventListener('keydown',event=>{if(event.key==='ArrowDown'&&event.altKey){event.preventDefault();panel.showPopover()}});
}
new MutationObserver(records=>{
  records.forEach(record=>record.addedNodes.forEach(node=>{
    if(node.nodeType!==1)return;
    if(node.matches(dateInputs))enhance(node);
    node.querySelectorAll(dateInputs).forEach(enhance);
  }));
}).observe(document.body,{childList:true,subtree:true});
document.querySelectorAll(dateInputs).forEach(enhance);
// Close floating calendars on viewport changes rather than leave them detached.
function closeCalendars(event){if(event?.target?.closest?.('.crm-calendar'))return;document.querySelectorAll('.crm-calendar:popover-open').forEach(panel=>panel.hidePopover())}
window.addEventListener('resize',closeCalendars);
document.addEventListener('scroll',closeCalendars,true);
document.addEventListener('close',event=>event.target.querySelectorAll?.('.crm-calendar:popover-open').forEach(panel=>panel.hidePopover()),true);
