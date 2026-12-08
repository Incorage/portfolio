// Keep native selects as the source of truth for FormData and validation.
const controls = new WeakMap();
let nextId = 0;
function enhance(select) {
  if (controls.has(select)) return;
  const field = select.closest('.select-field');
  if (!field) return;
  const title = select.getAttribute('aria-label');
  const multi = select.multiple;
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'crm-select-trigger';
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-expanded', 'false');
  const menu = document.createElement('div');
  menu.id = `crm-select-${++nextId}`;
  menu.className = 'crm-select-menu';
  menu.setAttribute('popover', 'auto');
  trigger.setAttribute('popovertarget', menu.id);
  trigger.setAttribute('aria-controls', menu.id);
  const search = document.createElement('input');
  search.type = 'search';
  search.placeholder = 'Поиск…';
  search.setAttribute('aria-label', `Поиск: ${title}`);
  search.autocomplete = 'off';
  const list = document.createElement('div');
  list.className = 'crm-select-options';
  list.setAttribute('role', 'listbox');
  list.setAttribute('aria-label', title);
  if (multi) list.setAttribute('aria-multiselectable', 'true');
  const empty = document.createElement('p');
  empty.className = 'crm-select-empty';
  empty.textContent = 'Ничего не найдено';
  empty.setAttribute('role', 'status');
  if (multi) {
    const searchField = document.createElement('label');
    searchField.className = 'search crm-select-search';
    const searchIcon = document.createElement('span');
    searchIcon.className = 'search-icon';
    searchIcon.setAttribute('aria-hidden', 'true');
    searchField.append(searchIcon, search);
    menu.append(searchField);
  }
  menu.append(list, empty);
  field.append(trigger, menu);
  select.classList.add('crm-native-select');
  select.tabIndex = -1;
  select.setAttribute('aria-hidden', 'true');
  function update() {
    const selected = [...select.selectedOptions].filter(o => o.value);
    const summary = selected.length ? selected.map(o => o.text).join(', ') : select.options[0]?.text || title;
    trigger.replaceChildren();
    const text = document.createElement('span');
    text.className = 'crm-select-value';
    text.textContent = summary;
    trigger.append(text);
    if (multi && selected.length) {
      const count = document.createElement('span');
      count.className = 'crm-select-count';
      count.textContent = selected.length;
      trigger.append(count);
    }
    trigger.classList.toggle('is-placeholder', !selected.length);
    trigger.disabled = select.disabled;
    trigger.setAttribute('aria-label', `${title}: ${summary}`);
    trigger.setAttribute('aria-required', String(select.required));
    trigger.title = summary;
    options();
  }
  function options() {
    const query = search.value.trim().toLocaleLowerCase('ru');
    const scrollTop = list.scrollTop;
    list.replaceChildren();
    [...select.options].forEach(option => {
      if (multi && !option.value) return;
      if (!option.text.toLocaleLowerCase('ru').includes(query)) return;
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'crm-select-option';
      item.setAttribute('role', 'option');
      item.setAttribute('aria-selected', String(option.selected));
      item.disabled = option.disabled;
      if (multi) {
        const check = document.createElement('span');
        check.className = 'crm-select-check';
        check.setAttribute('aria-hidden', 'true');
        check.textContent = option.selected ? '✓' : '';
        item.append(check);
      }
      const label = document.createElement('span');
      label.textContent = option.text;
      item.append(label);
      item.addEventListener('click', () => {
        if (multi) option.selected = !option.selected;
        else select.value = option.value;
        const index = [...list.children].indexOf(item);
        select.dispatchEvent(new Event('change', {bubbles: true}));
        if (!multi) { menu.hidePopover(); trigger.focus(); }
        else list.children[index]?.focus({preventScroll: true});
      });
      list.append(item);
    });
    empty.hidden = !!list.children.length;
    list.scrollTop = scrollTop;
  }
  function position() {
    if (!menu.matches(':popover-open')) return;
    const rect = trigger.getBoundingClientRect();
    const width = Math.min(Math.max(rect.width, 220), innerWidth - 24);
    const below = innerHeight - rect.bottom - 12;
    const above = rect.top - 12;
    const up = below < 240 && above > below;
    menu.style.width = `${width}px`;
    menu.style.left = `${Math.max(12, Math.min(rect.left, innerWidth - width - 12))}px`;
    menu.style.maxHeight = `${Math.max(80, Math.min(340, up ? above : below) - 6)}px`;
    menu.style.top = up ? 'auto' : `${rect.bottom + 6}px`;
    menu.style.bottom = up ? `${innerHeight - rect.top + 6}px` : 'auto';
  }
  menu.addEventListener('toggle', () => {
    const open = menu.matches(':popover-open');
    trigger.setAttribute('aria-expanded', String(open));
    if (open) {
      search.value = ''; options(); position();
      if (multi) search.focus({preventScroll: true});
      else (list.querySelector('[aria-selected="true"]') || list.firstElementChild)?.focus();
    }
  });
  search.addEventListener('input', () => {
    list.scrollTop = 0;
    options();
  });
  menu.addEventListener('keydown', event => {
    if (event.target === search && event.key === 'Enter') {
      event.preventDefault();
      return;
    }
    const items = [...list.querySelectorAll('button:not(:disabled)')];
    const index = items.indexOf(document.activeElement);
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      const next = index === -1
        ? (step === 1 ? 0 : items.length - 1)
        : (index + step + items.length) % items.length;
      items[next]?.focus();
    }
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); menu.hidePopover(); trigger.focus(); }
    if (event.key === 'Tab') menu.hidePopover();
  });
  trigger.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); menu.showPopover(); }
  });
  select.addEventListener('change', update);
  select.addEventListener('invalid', event => {
    event.preventDefault(); trigger.setAttribute('aria-invalid', 'true'); trigger.focus();
  });
  select.addEventListener('change', () => trigger.removeAttribute('aria-invalid'));
  // One global resize/scroll listener below avoids retaining removed form controls.
  controls.set(select, {update, position, menu});
  update();
}
new MutationObserver(records => {
  for (const record of records) {
    const select = record.target.closest?.('select');
    if (select && controls.has(select)) controls.get(select).update();
    for (const node of record.addedNodes) {
      if (node.nodeType !== 1) continue;
      if (node.matches('select')) enhance(node);
      node.querySelectorAll('select').forEach(enhance);
    }
  }
}).observe(document.body, {childList: true, subtree: true});
document.querySelectorAll('select').forEach(enhance);
function reposition() { document.querySelectorAll('select').forEach(s => controls.get(s)?.position()); }
window.addEventListener('resize', reposition);
document.addEventListener('scroll', reposition, true);
document.addEventListener('close', event => {
  event.target.querySelectorAll?.('select').forEach(s => {
    const menu = controls.get(s)?.menu;
    if (menu?.matches(':popover-open')) menu.hidePopover();
  });
}, true);
