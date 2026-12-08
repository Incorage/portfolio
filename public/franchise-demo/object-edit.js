export function objectEditFields(fields, object) {
  const enabled = object.autoConfirm === true;
  return `
    <div class="object-edit-tabs" role="tablist" aria-label="Редактирование объекта">
      <button type="button" id="object-tab-main" role="tab" aria-selected="true"
        aria-controls="object-panel-main">Основное</button>
      <button type="button" id="object-tab-settings" role="tab" aria-selected="false"
        aria-controls="object-panel-settings" tabindex="-1">Настройки</button>
    </div>
    <div class="object-edit-panels">
      <div class="record-form" id="object-panel-main" role="tabpanel" aria-labelledby="object-tab-main">
        ${fields}
      </div>
      <div id="object-panel-settings" role="tabpanel" aria-labelledby="object-tab-settings" inert>
        <div class="object-setting">
          <div class="object-setting-copy">
            <label id="object-auto-confirm-label" for="object-auto-confirm">Автоподтверждение</label>
            <p id="object-auto-confirm-hint">Настройка сохраняется сразу после подтверждения.</p>
          </div>
          <button type="button" id="object-auto-confirm" role="switch" aria-checked="${enabled}"
            aria-labelledby="object-auto-confirm-label" aria-describedby="object-auto-confirm-hint" aria-haspopup="dialog">
            <span class="object-switch-track" aria-hidden="true"></span>
          </button>
        </div>
      </div>
    </div>`;
}

export function mountObjectEdit(dialog, object, saveObject, notify) {
  const tablist = dialog.querySelector('.object-edit-tabs');
  const tabs = [...tablist.querySelectorAll('[role="tab"]')];
  const panels = dialog.querySelector('.object-edit-panels');
  const form = dialog.querySelector('#record-form');
  const submit = dialog.querySelector('[form="record-form"]');
  const toggle = dialog.querySelector('#object-auto-confirm');
  const formValues = () => JSON.stringify([...new FormData(form)]);
  const originalValues = formValues();

  function updateFooter() {
    const showSave = tabs[0].getAttribute('aria-selected') === 'true' && formValues() !== originalValues;
    submit.hidden = !showSave;
    submit.disabled = !showSave;
  }

  form.addEventListener('input', updateFooter);
  form.addEventListener('change', updateFooter);

  function activateTab(tab) {
    if (tab.getAttribute('aria-selected') === 'true') return;
    panels.classList.add('object-edit-panels-animated');
    for (const candidate of tabs) {
      const active = candidate === tab;
      candidate.setAttribute('aria-selected', String(active));
      candidate.tabIndex = active ? 0 : -1;
      dialog.querySelector('#' + candidate.getAttribute('aria-controls')).inert = !active;
    }
    updateFooter();
    tab.focus({preventScroll: true});
  }

  tablist.addEventListener('click', event => {
    const tab = event.target.closest('[role="tab"]');
    if (tab) activateTab(tab);
  });
  tablist.addEventListener('keydown', event => {
    const index = tabs.indexOf(event.target);
    if (index < 0) return;
    let next;
    switch (event.key) {
      case 'ArrowLeft': next = (index + tabs.length - 1) % tabs.length; break;
      case 'ArrowRight': next = (index + 1) % tabs.length; break;
      case 'Home': next = 0; break;
      case 'End': next = tabs.length - 1; break;
      default: return;
    }
    event.preventDefault();
    activateTab(tabs[next]);
  });

  toggle.addEventListener('click', () => {
    const enabled = toggle.getAttribute('aria-checked') === 'false';
    const action = enabled ? 'Включить' : 'Выключить';
    const confirmation = document.createElement('dialog');
    confirmation.className = 'object-setting-confirm';
    confirmation.setAttribute('aria-labelledby', 'object-setting-confirm-title');
    confirmation.setAttribute('aria-describedby', 'object-setting-confirm-text');
    confirmation.innerHTML = `
      <form>
        <header class="dialog-header"><h2 id="object-setting-confirm-title">${action} автоподтверждение?</h2></header>
        <div class="dialog-body">
          <p id="object-setting-confirm-text"></p>
          <p class="form-error" role="alert"></p>
        </div>
        <footer class="dialog-footer">
          <button type="button" class="btn" autofocus>Отмена</button>
          <button type="submit" class="btn primary">${action}</button>
        </footer>
      </form>`;
    confirmation.querySelector('#object-setting-confirm-text').textContent =
      `Объект «${object.name}». Изменение сохранится сразу после подтверждения.`;
    confirmation.querySelector('[type="button"]').addEventListener('click', () => confirmation.close());
    confirmation.addEventListener('submit', event => {
      event.preventDefault();
      const error = confirmation.querySelector('.form-error');
      if (!saveObject({autoConfirm: enabled}, object.id, error)) return;
      toggle.setAttribute('aria-checked', String(enabled));
      confirmation.close();
      notify(enabled ? 'Автоподтверждение включено' : 'Автоподтверждение выключено');
    });
    confirmation.addEventListener('close', () => confirmation.remove(), {once: true});
    document.body.append(confirmation);
    confirmation.showModal();
  });
}
