const stories = [
  {title:'Теперь можно голосом', text:'Познакомьтесь с голосовыми командами', image:'story-microphone.png'},
  {title:'Обращения: с чего начать', text:'Короткая инструкция по разделу', image:'story-chat.png'},
];
const duration = 12000;
let current = 0, elapsed = 0, cleanup = () => {};
const arrow = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';

export function storiesMarkup(){
  return `<section class="home-stories" data-active-story="${current}" aria-label="Возможности сервиса" aria-roledescription="карусель">

    <div class="story-slides">${stories.map((s,i)=>`<div class="story-slide ${i===current?'is-active':''}" data-slide="${i}" role="group" aria-roledescription="слайд" aria-label="${i+1} из ${stories.length}" aria-hidden="${i!==current}"><div class="story-copy"><h3>${s.title}</h3><p>${s.text}</p></div><img class="story-art story-art-${i}" src="assets/${s.image}" alt="" draggable="false">${i===0?`<button type="button" class="story-open" data-action="voice" aria-label="Познакомиться с голосовыми командами" tabindex="${i===current?0:-1}"></button>`:''}</div>`).join('')}</div>
    <div class="story-controls"><div class="story-progress" aria-label="Выбор истории">${stories.map((s,i)=>`<button type="button" class="story-segment" data-story="${i}" aria-label="История ${i+1}: ${s.title}"><span><i></i></span></button>`).join('')}</div><button type="button" class="story-control story-prev" aria-label="Предыдущая история">${arrow}</button><button type="button" class="story-control story-next" aria-label="Следующая история">${arrow}</button></div>
  </section>`;
}

export function mountStories(){
  cleanup();
  const root = document.querySelector('.home-stories');
  if(!root)return;
  let frame, last = performance.now(), touching = false, inView = true, startX, swiped = false;
  const segments = [...root.querySelectorAll('.story-segment')];
  function paint(){
    root.dataset.activeStory=String(current);
    root.querySelectorAll('.story-slide').forEach((s,i)=>{
      const wasActive=s.classList.contains('is-active');
      s.classList.toggle('is-active',i===current);
      s.classList.toggle('is-leaving',wasActive&&i!==current);
      s.setAttribute('aria-hidden',String(i!==current));
      s.querySelector('.story-open')?.setAttribute('tabindex',i===current?'0':'-1');
    });
    segments.forEach((s,i)=>{
      s.setAttribute('aria-current', i===current?'true':'false');
      s.querySelector('i').style.transform=`scaleX(${i===current?elapsed/duration:0})`;
    });

  }
  function go(index){current=(index+stories.length)%stories.length;elapsed=0;paint();}
  root.addEventListener('click',e=>{
    if(swiped){swiped=false;e.preventDefault();e.stopPropagation();return;}
    const segment=e.target.closest('[data-story]');
    if(segment)go(Number(segment.dataset.story));
    if(e.target.closest('.story-next'))go(current+1);
    if(e.target.closest('.story-prev'))go(current-1);
  });
  root.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(current+(e.key==='ArrowRight'?1:-1));}});
  root.addEventListener('pointerdown',e=>{swiped=false;if(e.pointerType==='touch'){startX=e.clientX;touching=true;}});
  root.addEventListener('pointerup',e=>{if(touching){if(Math.abs(e.clientX-startX)>40){swiped=true;go(current+(e.clientX<startX?1:-1));}touching=false;}});
  root.addEventListener('pointercancel',()=>touching=false);
  const observer=new IntersectionObserver(([entry])=>inView=entry.isIntersecting,{threshold:.5});
  observer.observe(root);
  function tick(now){
    const delta=Math.min(now-last,100);last=now;
    if(!touching&&!document.hidden&&inView&&!root.contains(document.activeElement)&&!document.querySelector('dialog[open]')){
      elapsed+=delta;
      if(elapsed>=duration)go(current+1);
      segments[current].querySelector('i').style.transform=`scaleX(${elapsed/duration})`;
    }
    frame=requestAnimationFrame(tick);
  }
  paint();frame=requestAnimationFrame(tick);
  cleanup=()=>{cancelAnimationFrame(frame);observer.disconnect();};
}
