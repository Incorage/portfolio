import { DAY, readFortune } from './fortune-store.js';

const cookie = '<span class="fortune-art" aria-hidden="true"><i></i><i></i></span>';
export const fortuneButton = `<div class="fortune-widget">
  <button type="button" class="fortune-trigger" aria-haspopup="dialog" aria-label="Открыть печенье с пожеланием"><span class="fortune-token" aria-hidden="true"></span></button>
  <button type="button" class="fortune-dismiss" aria-label="Скрыть печенье" title="Скрыть печенье">
    <svg viewBox="0 0 16 16" aria-hidden="true" fill="none"><path d="m5 5 6 6m0-6-6 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
  </button>
</div>`;

let dismissed = false;
const channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel('aut-fortunes') : null;
let timer;
let savedRecord;

function tick() {
  clearTimeout(timer);
  const button = document.querySelector('.fortune-trigger');
  if (!button) return;
  const remaining = savedRecord ? savedRecord.openedAt + DAY - Date.now() : 0;
  const locked = remaining > 0;
  const label = locked ? 'Перечитать пожелание' : 'Открыть печенье с пожеланием';
  button.setAttribute('aria-label', label);
  button.title = label;
  const dialog = document.querySelector('.fortune-dialog[open]');
  if (dialog) {
    const seconds = Math.max(0, Math.ceil(remaining / 1000));
    const clock = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
      .map(part => String(part).padStart(2, '0')).join(':');
    dialog.querySelector('.fortune-wait').hidden = !locked;
    dialog.querySelector('.fortune-again').hidden = locked;
    dialog.querySelector('[role="timer"]').textContent = clock;
  }
  if (locked && !document.hidden) timer = setTimeout(tick, dialog ? (remaining - 1) % 1000 + 1 : remaining);
}

function syncButton(button, record) {
  if (!button.isConnected) return;
  savedRecord = record;
  tick();
}
async function refreshButton() {
  const button = document.querySelector('.fortune-trigger');
  if (!button) return;
  try { syncButton(button, (await readFortune()).record); } catch { /* Retry on activation. */ }
}
channel?.addEventListener('message', refreshButton);
window.addEventListener('pageshow', refreshButton);
document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshButton(); });

function showWish(record, button, fresh) {
  const dialog = document.createElement('dialog');
  dialog.className = 'fortune-dialog';
  dialog.classList.toggle('fortune-new', fresh);
  dialog.setAttribute('aria-labelledby', 'fortune-title');
  dialog.setAttribute('aria-describedby', 'fortune-wish');
  dialog.innerHTML = `
    <div class="fortune-card">
      <button type="button" class="fortune-close" aria-label="Закрыть пожелание" autofocus>×</button>
      <h2 id="fortune-title">С Новым годом!</h2>
      <div class="fortune-scene" aria-hidden="true">
        <span class="fortune-star star-a">✦</span><span class="fortune-star star-b">✧</span>
        <span class="fortune-star star-c">✦</span><span class="fortune-star star-d">✧</span>
        ${cookie}
      </div>
      <div class="fortune-paper"><p id="fortune-wish"></p></div>
      <div id="fortune-next">
        <div class="fortune-wait">До следующего предсказания <strong role="timer" aria-live="off"></strong></div>
        <button class="fortune-again" type="button" hidden>Открыть следующее печенье</button>
      </div>
    </div>`;
  dialog.querySelector('#fortune-wish').textContent = record.wish;
  dialog.querySelector('.fortune-again').onclick = () => {
    dialog.close();
    button.click();
  };
  dialog.querySelector('button').onclick = () => dialog.close();
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => dialog.remove(), { once: true });
  document.body.append(dialog);
  dialog.showModal();
  tick();
}

export function mountFortune(notify, showEntrance) {
  clearTimeout(timer);
  const button = document.querySelector('.fortune-trigger');
  if (!button) {
    document.querySelector('.fortune-dialog[open]')?.close();
    return;
  }
  const widget = button.closest('.fortune-widget');
  if (dismissed) {
    widget.remove();
    return;
  }
  widget.classList.toggle('fortune-enter', showEntrance);
  widget.querySelector('.fortune-dismiss').onclick = () => {
    dismissed = true;
    clearTimeout(timer);
    widget.remove();
    document.querySelector('#main')?.focus({ preventScroll: true });
  };
  refreshButton();
  let opening = false;
  button.onclick = async () => {
    if (opening) return;
    opening = true;
    try {
      const { record, fresh } = await readFortune(true);
      if (fresh) channel?.postMessage('opened');
      if (!button.isConnected) return;
      syncButton(button, record);
      showWish(record, button, fresh);
    } catch {
      notify('Не удалось открыть печенье. Проверьте, разрешено ли сайту сохранять данные, и попробуйте ещё раз.');
    } finally { opening = false; }
  };
}
