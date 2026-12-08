// Keep the entity list as the only vertical scroll surface in the timetable.
let cleanup=()=>{};
let collapsed=false;
export function mountScheduleLayout({scrollTop=0}={}) {
  cleanup();
  const panel=document.querySelector('.schedule-panel');
  if(!panel){collapsed=false;cleanup=()=>{};return}
  const scroll=panel.querySelector('.schedule-scroll');
  const controls=panel.querySelector('.schedule-controls');
  const toggle=panel.querySelector('.schedule-controls-toggle');
  const compact=matchMedia('(max-width:600px)');
  const events=new AbortController();
  let suppressUntil=0;
  const on=(target,type,handler,options={})=>target.addEventListener(type,handler,{...options,signal:events.signal});
  function update(value){
    const next=compact.matches&&value;
    if(next!==collapsed)suppressUntil=performance.now()+250;
    collapsed=next;
    // Move focus before hiding controls, including when keyboard-scrolling.
    if(collapsed&&controls.contains(document.activeElement))toggle.focus({preventScroll:true});
    panel.classList.toggle('controls-collapsed',collapsed);
    controls.inert=collapsed;
    toggle.setAttribute('aria-expanded',String(!collapsed));
    toggle.title=collapsed?'Показать панель управления':'Скрыть панель управления';
    toggle.setAttribute('aria-label',collapsed?'Показать панель управления':'Скрыть панель управления');
  }
  update(collapsed);
  // A short viewport must still show a useful portion of the entity list.
  if(compact.matches&&scroll.clientHeight<160)update(true);
  scroll.scrollTop=scrollTop;
  if(!compact.matches){
    const selected=scroll.querySelector('.day-column.selected');
    const object=scroll.querySelector('.object-column');
    if(selected)scroll.scrollLeft=Math.max(0,selected.getBoundingClientRect().left-scroll.getBoundingClientRect().left+scroll.scrollLeft-(object?.offsetWidth||0));
  }
  function centerDay(){
    const active=panel.querySelector('.day-tabs .active');
    if(active){const strip=active.parentElement;strip.scrollLeft=Math.max(0,active.offsetLeft-strip.offsetLeft-(strip.clientWidth-active.offsetWidth)/2)}
  }
  centerDay();
  let travel=0,lastDirection=0,touch;
  function intent(delta){
    if(!compact.matches||collapsed||delta<2)return;
    if(delta>0&&scroll.scrollHeight<=scroll.clientHeight+1)return;
    const direction=Math.sign(delta);
    if(direction!==lastDirection)travel=0;
    lastDirection=direction;travel+=Math.abs(delta);
    if(travel<40)return;
    update(true);travel=0;
  }
  on(panel,'toggle-controls',()=>{update(!collapsed);travel=0});
  on(scroll,'wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX))intent(e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?scroll.clientHeight:1))},{passive:true});
  on(scroll,'touchstart',e=>{const t=e.touches[0];touch={x:t.clientX,y:t.clientY}},{passive:true});
  on(scroll,'touchmove',e=>{if(!touch)return;const t=e.touches[0],dy=touch.y-t.clientY,dx=touch.x-t.clientX;if(Math.abs(dy)>Math.abs(dx))intent(dy);touch={x:t.clientX,y:t.clientY}},{passive:true});
  on(scroll,'touchend',()=>{touch=null},{passive:true});
  let lastScroll=scroll.scrollTop;
  on(scroll,'scroll',()=>{const delta=scroll.scrollTop-lastScroll;lastScroll=scroll.scrollTop;if(performance.now()>suppressUntil)intent(delta)},{passive:true});
  on(scroll,'keydown',e=>{if(e.target!==scroll)return;if(['ArrowDown','PageDown','End',' '].includes(e.key))intent(48);else if(['ArrowUp','PageUp','Home'].includes(e.key))intent(-48)});
  on(compact,'change',()=>{update(false);centerDay()});
  on(window,'resize',()=>{if(compact.matches&&scroll.clientHeight<160)update(true);centerDay()});
  cleanup=()=>events.abort();
}
