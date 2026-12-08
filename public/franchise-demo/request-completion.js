function clockMinutes(value) {
  const match=/^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
  return match?Number(match[1])*60+Number(match[2]):NaN;
}

export function requestIntervalMinutes(time) {
  if(typeof time!=='string') return NaN;
  const [from,to]=time.split(' - ');
  return clockMinutes(to)-clockMinutes(from);
}

function formatTime(minutes) {
  const hours=String(Math.floor(minutes/60)).padStart(2,'0');
  const remainder=String(minutes%60).padStart(2,'0');
  return `${hours}:${remainder}`;
}

function durationMinutes(value) {
  const text=value.trim();
  if (/^\d{1,2}:\d{2}$/.test(text)) return clockMinutes(text.padStart(5,'0'));
  if (/^\d{1,2}(?:[.,]\d{1,3})?$/.test(text)) return Math.round(Number(text.replace(',','.'))*60);
  return NaN;
}

function endFromDuration(from,duration) {
  const minutes=durationMinutes(duration);
  const end=clockMinutes(from)+minutes;
  return minutes>0&&end<1440?formatTime(end):'';
}

export function requestDurationText(time) {
  const minutes=requestIntervalMinutes(time);
  return minutes>0?formatTime(minutes):'';
}

const requestPluralRules=new Intl.PluralRules('ru');
const requestCountForms={one:'заявка',few:'заявки',many:'заявок',other:'заявок'};

function setGroupExpanded(group,expanded) {
  const button=group.querySelector('[data-toggle-completion-group]');
  button.setAttribute('aria-expanded',String(expanded));
  group.querySelector('.completion-group-body').hidden=!expanded;
}

function refreshObjectGroups(list) {
  const groups=[...list.querySelectorAll('.completion-group')];
  for(const group of groups){
    const count=group.querySelectorAll('.completion-row:not([hidden])').length;
    group.hidden=count===0;
    group.querySelector('[data-completion-group-count]').textContent=
      `${count} ${requestCountForms[requestPluralRules.select(count)]}`;
  }
  const visibleGroups=groups.filter(group=>!group.hidden);
  if(visibleGroups.length&&!visibleGroups.some(group=>!group.querySelector('.completion-group-body').hidden)){
    setGroupExpanded(visibleGroups[0],true);
  }
}

export function mountUnplannedRequests(dialog) {
  const view=dialog.querySelector('.unplanned-requests');
  const overview=dialog.querySelector('.unplanned-overview');
  const editor=dialog.querySelector('.completion-editor');
  const title=dialog.querySelector('#dialog-title');
  const open=dialog.querySelector('[data-open-completion]');
  const back=dialog.querySelector('[data-back-unplanned]');
  const close=dialog.querySelector('[data-close-unplanned]');
  const submit=dialog.querySelector('[data-submit-unplanned]');
  const filters=overview.querySelector('.completion-filters');
  const selects=[...filters.querySelectorAll('select')];
  const since=filters.querySelector('[name="since"]');
  const until=filters.querySelector('[name="until"]');
  const reset=filters.querySelector('[data-clear-filters]');
  const apply=filters.querySelector('[data-apply-filters]');
  const toggle=filters.querySelector('.completion-filter-toggle');
  const results=overview.querySelector('.completion-results');
  const status=results.querySelector('[data-completion-status]');

  function readFilters(){
    const values={since:since.value,until:until.value};
    for(const select of selects){
      values[select.name]=[...select.selectedOptions].map(option=>option.value).filter(Boolean);
    }
    return values;
  }
  let applied=readFilters();

  function refreshOverview() {
    const matches=(key,value)=>!applied[key].length||applied[key].includes(value);
    const eligible=new Set();
    let visible=0;
    for(const row of results.querySelectorAll('[data-completion-id]')){
      const {date,job,status,completionId,object,sector}=row.dataset;
      row.hidden=Boolean((applied.since&&date<applied.since)||(applied.until&&date>applied.until)
        ||!matches('job',job)||!matches('status',status)||!matches('object',object)||!matches('sector',sector));
      if(row.hidden) continue;
      visible++;
      if(row.hasAttribute('data-completable')) eligible.add(completionId);
    }
    for(const row of editor.querySelectorAll('[data-completion-id]')){
      row.hidden=!eligible.has(row.dataset.completionId);
    }
    refreshObjectGroups(results);
    refreshObjectGroups(editor);
    open.disabled=eligible.size===0;
    updateCompletionButton(editor,submit);
    results.querySelector('[data-no-results]').hidden=visible>0;
    editor.querySelector('[data-no-results]').hidden=eligible.size>0;
    status.textContent=`Показано заявок: ${visible}. Можно завершить: ${eligible.size}.`;
  }

  view.addEventListener('click',event=>{
    const button=event.target.closest('[data-toggle-completion-group]');
    if(!button) return;
    const group=button.closest('.completion-group');
    const expanded=button.getAttribute('aria-expanded')==='true';
    setGroupExpanded(group,!expanded);
    if(expanded){
      const scroller=group.closest('.completion-results');
      const offset=group.getBoundingClientRect().top-scroller.getBoundingClientRect().top;
      if(offset<0) scroller.scrollTop+=offset;
    }
  });

  open.addEventListener('click',()=>{
    overview.hidden=true;
    close.hidden=true;
    editor.hidden=false;
    back.hidden=false;
    submit.hidden=false;
    editor.scrollTop=0;
    title.textContent='Завершение заявок';
    title.focus({preventScroll:true});
  });
  back.addEventListener('click',()=>{
    editor.hidden=true;
    back.hidden=true;
    submit.hidden=true;
    overview.hidden=false;
    close.hidden=false;
    title.textContent='Внеплановые заявки';
    (open.disabled?title:open).focus({preventScroll:true});
  });

  function updateFilterControls() {
    const draft=readFilters();
    const invalid=since.validity.badInput||until.validity.badInput||
      (since.value&&until.value&&since.value>until.value);
    for (const date of [since,until]) {
      if(invalid) date.setAttribute('aria-invalid','true');
      else date.removeAttribute('aria-invalid');
    }
    filters.querySelector('[data-range-error]').textContent=invalid?'Проверьте даты. Начало периода должно быть не позже окончания.':'';
    const changed=JSON.stringify(draft)!==JSON.stringify(applied);
    apply.disabled=Boolean(invalid||!changed);
    reset.disabled=!invalid&&!Object.values(draft).some(value=>value.length);
    const total=Object.values(applied).filter(value=>value.length).length;
    toggle.textContent='Фильтры'+(total?` (${total})`:'')+(changed||invalid?' · Есть изменения':'');
  }

  toggle.addEventListener('click',()=>{
    toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')==='false'));
  });
  apply.addEventListener('click',()=>{
    applied=readFilters();
    results.scrollTop=0;
    if(toggle.offsetWidth){
      toggle.setAttribute('aria-expanded','false');
      toggle.focus();
    }
    updateFilterControls();
    refreshOverview();
  });

  filters.addEventListener('change',updateFilterControls);
  filters.addEventListener('input',updateFilterControls);
  filters.addEventListener('keydown',event=>{
    if(event.key==='Enter'&&event.target.matches('input')) event.preventDefault();
  });
  reset.addEventListener('click',()=>{
    since.value=until.value='';
    for(const select of selects){
      select.selectedIndex=-1;
      select.dispatchEvent(new Event('change'));
    }
    updateFilterControls();
  });

  updateFilterControls();
  refreshOverview();
  return refreshOverview;
}

function showError(row,input,message) {
  for (const field of [row.from,row.to,row.duration]) field.removeAttribute('aria-invalid');
  input?.setAttribute('aria-invalid','true');
  row.error.textContent=message;
}

function shiftFields(group) {
  return {
    from:group.querySelector('[data-completion-from]'),
    to:group.querySelector('[data-completion-to]'),
    duration:group.querySelector('[data-completion-duration]'),
    error:group.querySelector('.completion-error')
  };
}

function hasShiftTime({from,to,duration}) {
  return Boolean(from.value&&(to.value||duration.value.trim()));
}

function updateCompletionButton(editor,submit) {
  const shifts=editor.querySelectorAll('.completion-row:not([hidden]) [data-shift-index]');
  submit.disabled=![...shifts].some(group=>hasShiftTime(shiftFields(group)));
}

function shiftValidation(shift) {
  const {from,to,duration}=shift;
  const minutes=durationMinutes(duration.value);
  const time=`${from.value} - ${to.value}`;
  if(duration.value&&!(minutes>0)) return [duration,'Введите положительное время. Например, 08:30 или 8,5.'];
  if(clockMinutes(from.value)+minutes>=1440) return [duration,'Фактические часы должны укладываться в день заявки.'];
  if(!(requestIntervalMinutes(time)>0)) return [to,'Укажите время окончания позже начала в пределах дня заявки.'];
  if(requestIntervalMinutes(time)!==minutes) return [duration,'Проверьте фактические часы и время начала и окончания.'];
  return [];
}

function shiftsOverlap(first,second) {
  const [firstStart,firstEnd]=first.split(' - ');
  const [secondStart,secondEnd]=second.split(' - ');
  return firstStart<secondEnd&&secondStart<firstEnd;
}

export function mountRequestCompletion(editor,onComplete) {
  const dialog=editor.closest('dialog');
  const submit=dialog.querySelector('[data-submit-unplanned]');
  const status=editor.querySelector('[data-completion-status]');
  const durationEdited=new WeakSet();

  editor.addEventListener('keydown',event=>{
    if(event.key==='Enter'&&event.target.matches('input')) event.preventDefault();
  });
  editor.addEventListener('input',event=>{
    const group=event.target.closest('[data-shift-index]');
    if(!group) return;
    const shift=shiftFields(group);
    const {from,to,duration}=shift;
    if(event.target===duration) durationEdited.add(group);
    if(event.target===to) durationEdited.delete(group);
    if(durationEdited.has(group)){
      to.value=endFromDuration(from.value,duration.value);
    }else{
      duration.value=requestDurationText(`${from.value} - ${to.value}`);
    }
    group.querySelector('.completion-visit-changed').hidden=![from,to,duration].some(field=>field.value!==field.defaultValue);
    for(const visit of group.closest('.completion-row').querySelectorAll('[data-shift-index]')){
      showError(shiftFields(visit),null,'');
    }
    if(!from.value&&duration.value.trim()) showError(shift,from,'Укажите время начала смены.');
    updateCompletionButton(editor,submit);
  });

  editor.addEventListener('submit',event=>{
    event.preventDefault();
    if(editor.hidden||submit.disabled) return;
    const completions=[];
    let firstInvalid;
    for(const row of editor.querySelectorAll('.completion-row:not([hidden])')){
      const ready=[];
      const existing=[...row.querySelectorAll('[data-actual-time]')].map(shift=>({
        employee:shift.dataset.visitEmployee,time:shift.dataset.actualTime
      }));
      for(const group of row.querySelectorAll('[data-shift-index]')){
        const shift=shiftFields(group);
        if(!hasShiftTime(shift)) continue;
        const [input,message]=shiftValidation(shift);
        showError(shift,input,message||'');
        if(input) firstInvalid??=input;
        else ready.push({
          shift,index:Number(group.dataset.shiftIndex),
          employee:group.dataset.visitEmployee,time:`${shift.from.value} - ${shift.to.value}`
        });
      }
      const changes=[];
      for(const candidate of ready){
        const {shift,index,employee,time}=candidate;
        const overlaps=other=>other!==candidate&&other.employee===employee&&shiftsOverlap(time,other.time);
        if(existing.some(overlaps)||ready.some(overlaps)){
          showError(shift,shift.from,'Время пересекается с другой сменой этого сотрудника в заявке.');
          firstInvalid??=shift.from;
        }else{
          changes.push({index,time});
        }
      }
      if(changes.length) completions.push({id:Number(row.dataset.completionId),changes});
    }
    if(completions.length&&onComplete(completions)){
      const count=completions.reduce((sum,{changes})=>sum+changes.length,0);
      status.textContent=`Завершено смен: ${count}.`;
      if(!firstInvalid&&submit.disabled) dialog.querySelector('[data-back-unplanned]').focus();
    }
    if(firstInvalid){
      setGroupExpanded(firstInvalid.closest('.completion-group'),true);
      firstInvalid.focus();
    }
  });
}
