import { enableMobileSheet, sheetHandle } from './mobile-sheets.js';
import { VoiceSession } from './voice-session.mjs?v=figma-voice-2';

const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const asset = (name, className = '') => `<img class="${className}" src="assets/voice-${name}" alt="" aria-hidden="true">`;
const button = (action, text, className = 'voice-primary') => `<button type="button" class="${className}" data-voice="${action}">${text}</button>`;
const preferenceKey = 'franchise:voice:hide-intro';
const formatTime = seconds => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

export function createVoiceAssistant() {
  const modal = document.createElement('dialog');
  modal.className = 'voice-dialog';
  modal.setAttribute('aria-labelledby', 'voice-title');
  document.body.append(modal);
  enableMobileSheet(modal);
  const records = [];
  let fromAppeal = null, opener = null, previousStage = 'ready', hideIntro = false, autoSend = false;
  try { hideIntro = localStorage.getItem(preferenceKey) === 'true'; } catch {}
  const session = new VoiceSession({
    Recognition: window.SpeechRecognition || window.webkitSpeechRecognition,
    onChange() {
      if (session.stage === 'review' && autoSend && !session.error) {
        autoSend = false;
        send();
      } else render();
    },
    onTick(seconds) {
      const timer = modal.querySelector('[data-voice-timer]');
      if (timer) timer.textContent = formatTime(Math.min(seconds, 60));
      const wave = modal.querySelector('.voice-wave');
      if (wave) wave.style.setProperty('--progress', `${Math.min(seconds / 60 * 100, 100)}%`);
    }
  });
  function heading(text, description = '') {
    return `<div class="voice-heading"><h3 id="voice-state">${text}</h3>${description ? `<p class="voice-description">${description}</p>` : ''}</div>`;
  }
  function illustration(name) { return `<div class="voice-illustration">${asset(name + '.png')}</div>`; }
  function examples() {
    return `<section class="voice-examples" aria-labelledby="voice-examples-title"><h4 id="voice-examples-title">Примеры голосовых команд</h4><div class="voice-example-list"><button type="button" class="voice-example" data-voice="example-request" aria-label="Посмотреть пример заявки без микрофона"><span>${asset('example-mic.svg')}</span><p><strong>Заявка</strong> на 21 сентября 9:00 на объект «Василёк»</p></button><button type="button" class="voice-example" data-voice="example-appeal" aria-label="Посмотреть пример обращения без микрофона"><span>${asset('example-mic.svg')}</span><p><strong>Обращение</strong> — уточните время прибытия сотрудника</p></button></div></section>`;
  }
  function recorder() {
    const recording = session.stage === 'recording', requesting = session.stage === 'requesting';
    return `${heading('Слушаем вас', requesting ? 'Разрешите доступ к микрофону в браузере' : session.demo ? 'Пример записи — микрофон не используется' : 'Голосовой помощник готов к использованию')}<button type="button" class="voice-record" data-voice="${recording ? 'stop' : 'record'}" aria-label="${recording ? 'Завершить запись' : 'Начать запись'}" ${requesting ? 'disabled' : ''}>${asset(recording ? 'stop.svg' : 'mic.svg')}</button><div class="voice-recording-controls"><p class="voice-record-hint">${requesting ? 'Ожидаем разрешение на запись' : recording ? 'Чтобы завершить запись, нажмите на стоп' : 'Чтобы начать запись, нажмите на микрофон'}</p><div class="voice-timeline"><span class="voice-time"><time data-voice-timer>${formatTime(session.seconds || 0)}</time> / 1:00</span><div class="voice-wave" style="--progress:${(session.seconds || 0) / 60 * 100}%" aria-hidden="true">${asset(recording ? 'wave-recording.svg' : 'wave.svg')}${recording ? `<div class="voice-wave-played">${asset('wave-active.svg').repeat(4)}</div>` : ''}</div><button type="button" class="voice-icon-button voice-clear" data-voice="reset" aria-label="Удалить запись">${asset('trash.svg')}</button></div>${session.error ? `<p class="voice-error" role="alert">${escape(session.error)}</p>${button('manual', 'Ввести текстом', 'voice-link')}` : ''}</div>${examples()}`;
  }
  function render() {
    const stage = session.stage;
    let content = '', footer = '';
    if (stage === 'intro') {
      content = `<div class="voice-welcome">${illustration('onboarding')}${heading('Скажите - мы запишем', 'Создавайте заявки и обращения с помощью голоса')}</div><div><ol class="voice-instructions"><li><span>1</span><div><strong>Расскажите о задаче</strong><p>Например, назовите объект, дату и важные детали</p></div></li><li><span>2</span><div><strong>Отправьте команду</strong><p>Сервис автоматически сформирует запрос на базе вашей команды и выведет сообщение</p></div></li></ol><label class="voice-hide"><input type="checkbox" data-voice-hide ${hideIntro ? 'checked' : ''}>Больше не показывать</label></div>`;
      footer = button('continue', 'Начать');
    } else if (['ready', 'requesting', 'recording'].includes(stage)) {
      content = recorder();
    } else if (stage === 'unavailable') {
      content = `<div class="voice-welcome">${illustration('unavailable')}${heading('Микрофон недоступен', escape(session.error || 'Разрешите запись голоса в браузере, чтобы продолжить работу'))}</div><div class="voice-recovery">${button('record', 'Попробовать снова', 'voice-link')}${button('manual', 'Ввести текстом', 'voice-link')}</div>`;
    } else if (stage === 'processing') {
      content = `<div class="voice-welcome">${illustration('onboarding')}${heading('Обрабатываем команду', 'Преобразуем вашу запись в текст')}<span class="voice-processing-indicator" aria-hidden="true"></span></div>`;
      footer = button('reset', 'Отменить', 'voice-secondary');
    } else if (stage === 'review') {
      content = `${heading('Проверьте команду', 'При необходимости измените текст перед отправкой.')}<fieldset class="voice-type"><legend>Что хотите создать?</legend><div>${['request','appeal'].map(kind => `<label><input type="radio" name="voice-kind" value="${kind}" ${session.kind === kind ? 'checked' : ''} ${fromAppeal ? 'disabled' : ''}><span>${kind === 'request' ? 'Заявку' : 'Обращение'}</span></label>`).join('')}</div></fieldset><div><label class="voice-text-label" for="voice-text">Текст сообщения</label><textarea id="voice-text" class="voice-text" maxlength="5000" placeholder="Опишите, что нужно сделать…">${escape(session.text)}</textarea><div class="voice-text-meta"><span>Можно редактировать</span><span data-voice-count>${session.text.length} / 5 000</span></div>${session.error ? `<p class="voice-error" role="alert">${escape(session.error)}</p>` : ''}</div>`;
      footer = `<div class="voice-review-actions">${button('reset', 'Удалить', 'voice-secondary')}${button('send', fromAppeal ? 'Добавить в обращение' : 'Отправить')}</div>`;
    } else if (stage === 'success') {
      content = `<div class="voice-welcome">${illustration('success')}${heading('Успех!', fromAppeal ? 'Запись завершена.<br>Текст добавлен в описание обращения' : 'Запись завершена.<br>Голосовая команда сохранена в истории')}</div>`;
      footer = button(fromAppeal ? 'close' : 'reset', fromAppeal ? 'Вернуться к обращению' : 'Начать заново');
    } else if (stage === 'history') {
      content = `${heading('История голосовых команд', 'Команды текущего сеанса')}<div class="voice-history">${records.length ? records.slice().reverse().map(record => `<article class="voice-sent"><span>${record.kind === 'request' ? 'Заявка' : 'Обращение'}<time>${escape(record.time)}</time></span><p>${escape(record.text)}</p><small>Сохранено в истории</small></article>`).join('') : '<p class="voice-history-empty">Здесь появятся ваши голосовые команды</p>'}</div>`;
      footer = button('new', 'Новая команда');
    }
    modal.dataset.stage = stage;
    modal.innerHTML = `${sheetHandle}<header class="voice-topbar"><h2 id="voice-title" tabindex="-1">Голосовая команда</h2><div><button type="button" class="voice-icon-button" data-voice="help" aria-label="Как это работает">${asset('help.svg')}</button><button type="button" class="voice-icon-button" data-voice="close" aria-label="Закрыть голосовой помощник">${asset('close.svg')}</button></div></header><div class="voice-body">${content}</div>${footer ? `<footer class="voice-footer">${footer}</footer>` : ''}<span class="voice-announcement" role="status" aria-live="polite">${({recording:'Запись началась', processing:'Обрабатываем команду', success:'Команда сохранена', unavailable:'Микрофон недоступен'})[stage] || ''}</span>`;
    if (stage === 'review') modal.querySelector('[data-voice="send"]').disabled = !session.text.trim();
    if (modal.open) {
      const focus = stage === 'recording' ? '[data-voice="stop"]' : '#voice-title';
      modal.querySelector(focus).focus({ preventScroll: true });
    }
  }
  function send() {
    const combined = fromAppeal?.isConnected ? [fromAppeal.value.trim(), session.text.trim()].filter(Boolean).join('\n') : '';
    if (combined.length > 5000) {
      session.error = 'Описание вместе с новым текстом превышает 5 000 символов. Сократите команду.';
      render();
      return;
    }
    session.send(record => {
      if (fromAppeal?.isConnected) {
        fromAppeal.value = combined;
        fromAppeal.dispatchEvent(new Event('input', { bubbles: true }));
      } else records.push({ ...record, time: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }) });
    });
  }
  function open({ target = null, history = false } = {}) {
    opener = document.activeElement;
    fromAppeal = target;
    session.cleanup();
    session.text = ''; session.error = ''; session.demo = false; session.seconds = 0; autoSend = false;
    session.kind = target ? 'appeal' : 'request';
    previousStage = 'ready';
    session.change(history ? 'history' : hideIntro ? 'ready' : 'intro');
    if (!modal.open) modal.showModal();
    modal.querySelector('#voice-title').focus({ preventScroll: true });
  }
  function close() { autoSend = false; session.cleanup(); modal.close(); }
  modal.addEventListener('close', () => { autoSend = false; session.cleanup(); if (opener?.isConnected) opener.focus({ preventScroll: true }); });
  modal.addEventListener('cancel', () => { autoSend = false; session.cleanup(); });
  window.addEventListener('pagehide', () => session.cleanup());
  window.addEventListener('hashchange', () => { if (modal.open) close(); });
  modal.addEventListener('click', event => {
    if (event.target === modal) {
      const rect = modal.getBoundingClientRect();
      if (event.clientY < rect.top || event.clientY > rect.bottom || event.clientX < rect.left || event.clientX > rect.right) close();
    }
    const action = event.target.closest('[data-voice]')?.dataset.voice;
    if (!action) return;
    if (action === 'close') close();
    if (action === 'continue') {
      hideIntro = modal.querySelector('[data-voice-hide]').checked;
      try { localStorage.setItem(preferenceKey, String(hideIntro)); } catch {}
      session.change(previousStage);
    }
    if (action === 'help' && session.stage !== 'intro') {
      previousStage = session.stage;
      if (['requesting', 'recording', 'processing'].includes(session.stage)) {
        autoSend = false; session.reset(); previousStage = 'ready';
      }
      session.change('intro');
    }
    if (action === 'record') { autoSend = true; session.start(); }
    if (action.startsWith('example-') && session.stage === 'ready') {
      session.kind = fromAppeal ? 'appeal' : action === 'example-appeal' ? 'appeal' : 'request';
      autoSend = true; session.start(true);
    }
    if (action === 'stop') session.stop();
    if (action === 'reset') { autoSend = false; session.reset(); }
    if (action === 'manual') { autoSend = false; session.manual(); }
    if (action === 'new') { fromAppeal = null; session.kind = 'request'; autoSend = false; session.reset(); }
    if (action === 'send') send();
  });
  modal.addEventListener('change', event => {
    if (event.target.name === 'voice-kind') session.kind = event.target.value;
  });
  modal.addEventListener('input', event => {
    if (event.target.id === 'voice-text') {
      session.text = event.target.value;
      modal.querySelector('[data-voice-count]').textContent = `${session.text.length} / 5 000`;
      modal.querySelector('[data-voice="send"]').disabled = !session.text.trim();
    }
  });
  return { open };
}
