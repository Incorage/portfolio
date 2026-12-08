// Retain the panel until its exit animation has finished.
export function enablePanelMotion(panel, enabled = () => true, { modal = true, enterOffset } = {}) {
  const showMethod = modal ? 'showModal' : 'show';
  const nativeShow = panel[showMethod].bind(panel);
  const nativeClose = panel.close.bind(panel);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let animation, closing, generation = 0;
  const duration = 260;
  const hidden = () => enterOffset ?? (matchMedia('(max-width:600px)').matches
    ? `translateY(${panel.getBoundingClientRect().height + 24}px)`
    : 'translateX(48px)');
  function clear() {
    animation?.cancel();
    animation = null;
    panel.classList.remove('panel-entering', 'panel-leaving');
  }
  panel[showMethod] = () => {
    ++generation;
    closing = null;
    clear();
    if (!panel.open) nativeShow();
    if (!enabled() || reduced.matches) return;
    panel.classList.add('panel-entering');
    animation = panel.animate([
      { opacity: 0, transform: hidden() },
      { opacity: 1, transform: 'translate(0)' }
    ], { duration, easing: 'cubic-bezier(.2,.8,.2,1)' });
    animation.finished.then(() => { panel.classList.remove('panel-entering'); }, () => {});
  };
  panel.close = (value) => {
    if (closing) return closing;
    if (!panel.open) return Promise.resolve();
    if (!enabled() || reduced.matches) { clear(); nativeClose(value); return Promise.resolve(); }
    const current = getComputedStyle(panel);
    const start = { opacity: current.opacity, transform: current.transform };
    clear();
    panel.classList.add('panel-leaving');
    const ticket = ++generation;
    animation = panel.animate([start, { opacity: 0, transform: hidden() }], {
      duration, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards'
    });
    closing = animation.finished.catch(() => {}).then(() => {
      if (ticket !== generation) return;
      nativeClose(value);
      clear();
      closing = null;
    });
    return closing;
  };
  panel.addEventListener('cancel', event => {
    if (!enabled()) return;
    event.preventDefault();
    panel.close();
  });
}
