const storageKey = 'franchise-objects-v1';
const allObjects = 'Все объекты';
const defaultSectors = ['Самара', 'Тольятти', 'Кузнецк'].map((name, id) => ({id: String(id), name}));
const icons = {
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  list: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 8h.01M8 12h.01M8 16h.01M12 8h4m-4 4h4m-4 4h4"/>',
  minus: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12h8"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 3v6m4-6v6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  back: '<path d="M19 12H5m7-7-7 7 7 7"/>',
  previous: '<path d="m14 6-6 6 6 6"/>',
  next: '<path d="m10 6 6 6-6 6"/>',
  employee: '<circle cx="12" cy="8" r="3"/><path d="M5 20v-1a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v1z"/>',
  assign: '<circle cx="14" cy="8" r="3"/><path d="M8 20v-1a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v1zM5 6v6m-3-3h6"/>',
};

function symbol(name, size = 20) {
  return `<svg class="object-icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
}

function loadDirectory(fixtures) {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(saved?.sectors) && Array.isArray(saved?.objects)
      && saved.sectors.every(sector => sector && typeof sector.id === 'string' && typeof sector.name === 'string')
      && saved.objects.every(object => object && Number.isSafeInteger(object.id)
        && typeof object.name === 'string' && typeof object.updated === 'string')) {
      const ids = new Set(saved.sectors.map(sector => sector.id));
      return {...saved, objects: saved.objects.map(object => ({
        ...object,
        sectorId: ids.has(object.sectorId) ? object.sectorId : '',
      }))};
    }
  } catch {}
  return {
    sectors: defaultSectors,
    objects: fixtures.map(object => ({
      ...object,
      sectorId: defaultSectors.find(sector => sector.name === object.city)?.id ?? '',
    })),
  };
}

export function createObjectsView(fixtures, {employees, esc, icon, filtered, activeFilters, notify, showDialog, dialog}) {
  const {objects, sectors} = loadDirectory(fixtures);
  const selected = new Set();
  let sectorId = '';
  let selectionQuery = '';
  let stripScroll = 0;
  let stripObserver;
  let returnToSector = '';
  let focusSectorPage = false;

  function commit(nextObjects, nextSectors = sectors, errorTarget) {
    try {
      localStorage.setItem(storageKey, JSON.stringify({objects: nextObjects, sectors: nextSectors}));
    } catch {
      const message = 'Не удалось сохранить изменения. Попробуйте ещё раз.';
      if (errorTarget) {
        errorTarget.textContent = message;
      } else if (dialog.open) {
        const body = dialog.querySelector('.dialog-body');
        if (!body.querySelector('.form-error')) body.insertAdjacentHTML('beforeend', '<p class="form-error" role="alert"></p>');
        body.querySelector('.form-error').textContent = message;
      } else {
        notify(message);
      }
      return false;
    }
    objects.splice(0, objects.length, ...nextObjects);
    if (nextSectors !== sectors) sectors.splice(0, sectors.length, ...nextSectors);
    return true;
  }

  function saveObject(record, id, errorTarget) {
    if (id === '') {
      const nextId = Math.max(-1, ...objects.map(object => object.id)) + 1;
      return commit([...objects, {...record, id: nextId, sectorId}]);
    }
    const nextObjects = objects.map(object => object.id === Number(id) ? {...object, ...record} : object);
    return commit(nextObjects, sectors, errorTarget);
  }

  function counts() {
    const totals = new Map([['', objects.length]]);
    for (const object of objects) {
      if (object.sectorId) totals.set(object.sectorId, (totals.get(object.sectorId) ?? 0) + 1);
    }
    return totals;
  }

  function sectorCards() {
    const totals = counts();
    return [{id: '', name: allObjects}, ...sectors].map(sector => `
      <button type="button" class="sector-card" data-action="object-sector:${esc(sector.id)}"
        aria-pressed="${sectorId === sector.id}" title="${esc(sector.name)}">
        <span class="sector-folder">${symbol('folder')}</span>
        <span class="sector-card-copy"><strong>${esc(sector.name)}</strong>
        <small>Объектов: ${totals.get(sector.id) ?? 0}</small></span>
      </button>`).join('');
  }

  function sectorTag(sector) {
    return `<span class="object-sector-tag" title="${esc(sector.name)}">${symbol('folder', 16)}<span>${esc(sector.name)}</span></span>`;
  }

  function sectorContext() {
    const sector = sectors.find(sector => sector.id === sectorId);
    if (!sector) return '';
    return `<div class="sector-context">
      <button type="button" class="icon-btn sector-back" data-action="object-sector:" title="Все объекты"
        aria-label="Вернуться ко всем объектам">${symbol('back')}</button>
      <div class="sector-context-copy">
        <h2 class="sector-context-heading" tabindex="-1"><span>Сектор</span>${sectorTag(sector)}</h2>
        ${sector.assignedEmployee ? `<span class="object-assignee">${symbol('employee', 16)}<span>${esc(sector.assignedEmployee.name)}</span></span>` : ''}
      </div>
      <button type="button" class="btn sector-employee" data-action="employee-assign:sector" aria-haspopup="dialog">
        ${symbol('assign', 18)}Назначить сотрудника
      </button>
    </div>`;
  }

  function objectDetails(object) {
    return `<span class="record-main"><span class="record-name">${esc(object.name)}</span>
      <span class="record-sub">${icon('imgIcon','4647-9410','sm')}<span>${esc(object.address || object.city)}</span></span>
    </span>`;
  }

  function objectRow(object) {
    const sector = sectors.find(sector => sector.id === object.sectorId);
    const employee = object.assignedEmployee ?? sector?.assignedEmployee;
    return `<div class="object-row">
      <label class="object-check"><input type="checkbox" data-object-select="${object.id}" aria-label="Выбрать ${esc(object.name)}"></label>
      <button type="button" class="list-row object-record" data-action="edit:objects:${object.id}">
        <span class="object-record-copy">${objectDetails(object)}
          ${employee ? `<span class="object-assignee">${symbol('employee', 16)}<span>${esc(employee.name)}</span></span>` : ''}
        </span>
        ${sector ? sectorTag(sector) : ''}
        <time class="updated">Обновлено: ${esc(object.updated)}</time>
      </button>
    </div>`;
  }

  function results() {
    const items = filtered(sectorId ? objects.filter(object => object.sectorId === sectorId) : objects);
    const visible = items.filter(object => !selected.has(object.id));
    let content = visible.map(objectRow).join('');
    if (!visible.length) {
      const emptySector = sectorId && !objects.some(object => object.sectorId === sectorId);
      if (items.length) content = '<div class="empty"><h3>Все найденные объекты выбраны</h3></div>';
      else if (emptySector) content = '<div class="empty"><h3>В секторе пока нет объектов</h3><button type="button" class="text-btn" data-action="object-sector:">Все объекты</button></div>';
      else content = '<div class="empty"><h3>Ничего не найдено</h3><button type="button" class="text-btn" data-action="clear-search">Сбросить поиск и фильтры</button></div>';
    }
    return `${activeFilters()}<p class="list-count">Объектов: <strong>${visible.length}</strong></p>
      <div class="records">${content}</div>`;
  }

  function selectedRows() {
    const byId = new Map(objects.map(object => [object.id, object]));
    const query = selectionQuery.trim().toLocaleLowerCase('ru');
    return [...selected].map(id => byId.get(id)).filter(object =>
      `${object.name} ${object.address || object.city}`.toLocaleLowerCase('ru').includes(query)
    ).map(object => `<div class="object-picked-row">${objectDetails(object)}
      <button type="button" class="icon-btn object-remove" data-action="object-unselect:${object.id}"
        aria-label="Убрать ${esc(object.name)} из выбранных" title="Убрать из выбранных">${symbol('minus', 18)}</button>
    </div>`).join('') || '<p class="empty">Среди выбранных ничего не найдено</p>';
  }

  function selectionTools() {
    return `<div class="object-selection-tools">
      <label class="search">${icon('imgIcon16','4647-8971')}<input type="search" data-selection-search
        value="${esc(selectionQuery)}" placeholder="Поиск по выбранным" aria-label="Поиск по выбранным объектам" autocomplete="off"></label>
      <button type="button" class="btn" data-action="object-clear">${symbol('trash', 16)}Сбросить все</button>
    </div>`;
  }

  function selectionPanel() {
    if (!selected.size) return '';
    return `<section class="panel object-selection" aria-labelledby="object-selection-title">
      <h3 id="object-selection-title">Выбранные объекты (${selected.size})</h3>
      ${selectionTools()}
      <div class="object-selected-list" data-selected-list>${selectedRows()}</div>
      <div class="object-selection-footer">${selectionActions('')}</div>
    </section>`;
  }

  function selectionActions(source) {
    const suffix = source ? `:${source}` : '';
    return `<button type="button" class="btn primary" data-action="object-assign${suffix}">В сектор</button>
      <button type="button" class="btn" data-action="employee-assign${suffix}" aria-haspopup="dialog">
        ${symbol('assign', 18)}Назначить сотрудника
      </button>`;
  }

  function markup(toolbar) {
    const routeSector = new URLSearchParams(location.hash.split('?')[1]).get('sector');
    const nextSector = sectors.find(sector => sector.id === routeSector)?.id ?? '';
    const sectorChanged = sectorId !== nextSector && document.querySelector('.objects-page');
    sectorId = nextSector;
    return `<div class="objects-page">
      <section class="panel sectors-panel" aria-labelledby="sectors-title">
        <div class="sectors-heading"><h3 id="sectors-title">Секторы</h3>
          <div class="sectors-actions">
            <button type="button" class="btn" data-action="sector-list" aria-haspopup="dialog"
              aria-label="Открыть список секторов" title="Открыть список секторов">${symbol('list', 18)}
              <span class="sector-wide-label">Список объектов</span><span class="sector-short-label">Список</span>
            </button>
            <button type="button" class="btn" data-action="sector-create" aria-haspopup="dialog" aria-label="Создать сектор">
              ${symbol('plus', 18)}<span class="sector-wide-label">Создать сектор</span><span class="sector-short-label">Сектор</span>
            </button>
          </div>
        </div>
        <div class="sector-carousel">
          <div class="sector-strip" id="sector-strip">${sectorCards()}</div>
          <button type="button" class="icon-btn sector-arrow sector-arrow-prev" data-action="sector-slide:previous"
            aria-controls="sector-strip" aria-label="Предыдущие секторы" hidden>${symbol('previous', 18)}</button>
          <button type="button" class="icon-btn sector-arrow sector-arrow-next" data-action="sector-slide:next"
            aria-controls="sector-strip" aria-label="Следующие секторы" hidden>${symbol('next', 18)}</button>
        </div>
      </section>
      <div class="objects-columns ${selected.size ? 'has-selection' : ''}">
        <section class="panel data-panel records-panel objects-records${sectorChanged ? ' sector-entering' : ''}" aria-label="Объекты">
          ${toolbar}
          <div class="sector-context-slot">${sectorContext()}</div>
          <button type="button" class="btn object-selection-trigger" data-action="object-selection" aria-haspopup="dialog"
            ${selected.size ? '' : 'hidden'}>Выбранные объекты (${selected.size})</button>
          <div id="results">${results()}</div>
        </section>
        <div class="object-selection-slot">${selectionPanel()}</div>
      </div>
      <span class="sr-only" id="object-selection-status" role="status"></span>
    </div>`;
  }

  function repaintSelection() {
    const columns = document.querySelector('.objects-columns');
    if (!columns) return;
    const recordsScroll = columns.querySelector('.records').scrollTop;
    const selectedScroll = columns.querySelector('.object-selected-list')?.scrollTop ?? 0;
    const hasSelection = selected.size > 0;
    if (!hasSelection || !columns.classList.contains('has-selection')) {
      columns.classList.toggle('selection-entering', hasSelection);
    }
    columns.classList.toggle('has-selection', hasSelection);
    columns.querySelector('#results').innerHTML = results();
    columns.querySelector('.records').scrollTop = recordsScroll;
    columns.querySelector('.object-selection-slot').innerHTML = selectionPanel();
    const selectedList = columns.querySelector('.object-selected-list');
    if (selectedList) selectedList.scrollTop = selectedScroll;
    const trigger = columns.querySelector('.object-selection-trigger');
    trigger.hidden = !selected.size;
    trigger.textContent = `Выбранные объекты (${selected.size})`;
    document.querySelector('#object-selection-status').textContent = `Выбрано объектов: ${selected.size}`;
  }

  function chooseSector(id) {
    if (id && !sectors.some(sector => sector.id === id)) return;
    if (dialog.open) dialog.close();
    const hash = id ? `#/objects?sector=${encodeURIComponent(id)}` : '#/objects';
    if (location.hash === hash) {
      document.querySelector(id ? '.sector-context-heading' : '.sector-card[aria-pressed="true"]')?.focus();
      return;
    }
    returnToSector = id ? '' : sectorId;
    focusSectorPage = true;
    location.hash = hash;
  }

  function updateArrows(strip) {
    const remaining = strip.scrollWidth - strip.clientWidth - strip.scrollLeft;
    const previous = strip.parentElement.querySelector('.sector-arrow-prev');
    const next = strip.parentElement.querySelector('.sector-arrow-next');
    const focused = document.activeElement;
    previous.hidden = strip.scrollLeft <= 2;
    next.hidden = remaining <= 2;
    if ((focused === previous && previous.hidden) || (focused === next && next.hidden)) {
      (!previous.hidden ? previous : !next.hidden ? next : strip.firstElementChild)?.focus({preventScroll: true});
    }
  }

  function revealCard(strip, card) {
    if (!card) return;
    const bounds = strip.getBoundingClientRect();
    const item = card.getBoundingClientRect();
    const inset = 3;
    if (item.left < bounds.left + inset) strip.scrollLeft += item.left - bounds.left - inset;
    else if (item.right > bounds.right - inset) strip.scrollLeft += item.right - bounds.right + inset;
  }

  function mount() {
    stripObserver?.disconnect();
    const strip = document.querySelector('.sector-strip');
    if (!strip) return;
    strip.scrollLeft = stripScroll;
    const scrollTarget = returnToSector
      ? strip.querySelector(`[data-action="object-sector:${CSS.escape(returnToSector)}"]`)
      : sectorId && strip.querySelector('.sector-card[aria-pressed="true"]');
    revealCard(strip, scrollTarget);
    stripScroll = strip.scrollLeft;
    strip.addEventListener('scroll', () => {
      stripScroll = strip.scrollLeft;
      updateArrows(strip);
    }, {passive: true});
    stripObserver = new ResizeObserver(() => updateArrows(strip));
    stripObserver.observe(strip);
    updateArrows(strip);
    if (focusSectorPage) {
      (document.querySelector('.sector-context-heading')
        || scrollTarget || strip.firstElementChild)?.focus({preventScroll: true});
    }
    returnToSector = '';
    focusSectorPage = false;
  }

  function slideSectors(direction) {
    const strip = document.querySelector('.sector-strip');
    const [first, second] = strip.children;
    if (!second) return;
    const step = second.offsetLeft - first.offsetLeft;
    const position = strip.scrollLeft / step;
    const target = direction === 'next' ? Math.floor(position + 0.01) + 1 : Math.ceil(position - 0.01) - 1;
    const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
    strip.scrollTo({left: target * step, behavior});
  }

  function refreshDirectory() {
    const strip = document.querySelector('.sector-strip');
    if (!strip) return;
    const scroll = strip.scrollLeft;
    strip.innerHTML = sectorCards();
    strip.scrollLeft = scroll;
    document.querySelector('.sector-context-slot').innerHTML = sectorContext();
    updateArrows(strip);
    repaintSelection();
  }

  function selectionDialog() {
    showDialog(`Выбранные объекты (${selected.size})`,
      `<div class="object-selection-dialog">${selectionTools()}<div data-selected-list>${selectedRows()}</div></div>`,
      selectionActions('selection'));
    dialog.querySelector('.dialog-footer').classList.add('object-selection-sheet-footer');
  }

  function removeSelection(id) {
    const inDialog = dialog.open;
    const scope = inDialog ? dialog : document.querySelector('.object-selection');
    const next = [...scope.querySelectorAll('.object-remove')];
    const index = next.findIndex(button => button.dataset.action === `object-unselect:${id}`);
    const nextAction = (next[index + 1] ?? next[index - 1])?.dataset.action;
    selected.delete(id);
    if (!selected.size) selectionQuery = '';
    repaintSelection();
    if (inDialog && selected.size) {
      dialog.querySelector('#dialog-title').textContent = `Выбранные объекты (${selected.size})`;
      dialog.querySelector('[data-selected-list]').innerHTML = selectedRows();
    } else if (inDialog) {
      dialog.close();
    }
    const focusScope = inDialog ? dialog : document;
    const nextButton = nextAction && focusScope.querySelector(`[data-action="${nextAction}"]`);
    (nextButton || (selected.size && focusScope.querySelector('[data-selection-search]'))
      || document.querySelector(`[data-object-select="${id}"]`) || document.querySelector('#search'))?.focus();
  }

  function clearSelection() {
    const firstId = selected.values().next().value;
    selected.clear();
    selectionQuery = '';
    if (dialog.open) dialog.close();
    repaintSelection();
    (document.querySelector(`[data-object-select="${firstId}"]`) || document.querySelector('#search'))?.focus();
  }

  function manageSectors(focusId) {
    const totals = counts();
    const rows = sectors.map(sector => `<div class="sector-manage-row">
      <button type="button" class="sector-manage-open" data-action="object-sector:${esc(sector.id)}">
        <span class="sector-folder">${symbol('folder')}</span>
        <span><strong>${esc(sector.name)}</strong><small>Объектов: ${totals.get(sector.id) ?? 0}</small></span>
      </button>
      <button type="button" class="icon-btn object-remove" data-action="sector-delete:${esc(sector.id)}"
        aria-label="Удалить сектор «${esc(sector.name)}»" title="Удалить сектор">${symbol('trash', 18)}</button>
    </div>`).join('');
    showDialog('Все секторы', `<div class="sector-manage-list">${rows || '<p class="empty">Секторов пока нет</p>'}</div>`,
      `<button type="button" class="text-btn" data-action="close">Закрыть</button><button type="button" class="btn primary" data-action="sector-create:list">${symbol('plus', 18)}Создать сектор</button>`);
    if (focusId) dialog.querySelector(`[data-action="object-sector:${CSS.escape(focusId)}"]`)?.focus();
  }

  function createSector(source) {
    const back = source === 'list' ? 'sector-list' : source === 'selection' ? 'object-assign:selection' : source === 'assign' ? 'object-assign' : 'close';
    showDialog('Создать сектор',
      `<form id="sector-create-form" class="record-form" data-source="${source}">
        <label class="field sector-name-field"><span>Название сектора</span><input name="name" required maxlength="80" autocomplete="off" placeholder="Например, Северный район"></label>
        <p class="form-error" role="alert"></p>
      </form>`,
      `<button type="button" class="text-btn" data-action="${back}">${back === 'close' ? 'Отмена' : 'Назад'}</button><button type="submit" class="btn primary" form="sector-create-form">Создать</button>`);
    dialog.querySelector('[name="name"]').focus();
  }

  function confirmDelete(id) {
    const sector = sectors.find(sector => sector.id === id);
    if (!sector) return;
    const count = counts().get(id) ?? 0;
    showDialog('Удалить сектор?', `<div class="sector-delete-copy"><p>Сектор «${esc(sector.name)}» будет удалён.</p>
      ${count ? `<p>Объекты сектора (${count}) останутся в общем списке без тега.</p>` : ''}</div>`,
      `<button type="button" class="text-btn" data-action="sector-list:${esc(id)}">Отмена</button>
        <button type="button" class="btn sector-delete-confirm" data-action="sector-delete-confirm:${esc(id)}">Удалить сектор</button>`);
  }

  function assignmentDialog(source, destination = null) {
    const hasAssigned = objects.some(object => selected.has(object.id) && object.sectorId);
    const options = hasAssigned ? [...sectors, {id: '', name: 'Без сектора'}] : sectors;
    const body = options.length ? `<form id="sector-assign-form"><fieldset class="sector-options">
        <legend class="sr-only">Куда переместить выбранные объекты</legend>
        ${options.map(sector => `<label class="sector-option"><input type="radio" name="sector" value="${esc(sector.id)}" required
          ${destination === sector.id ? 'checked' : ''}><span>${esc(sector.name)}</span></label>`).join('')}
      </fieldset></form>` : '<p>Секторов пока нет. Создайте сектор, чтобы сгруппировать выбранные объекты.</p>';
    showDialog(`В сектор · ${selected.size}`, body,
      `<button type="button" class="text-btn" data-action="${source === 'selection' ? 'object-selection' : 'close'}">${source === 'selection' ? 'Назад' : 'Отмена'}</button>
      <button type="button" class="btn" data-action="sector-create:${source === 'selection' ? 'selection' : 'assign'}">${symbol('plus', 16)}Создать сектор</button>
      ${options.length ? '<button type="submit" class="btn primary" form="sector-assign-form">Применить</button>' : ''}`);
    dialog.querySelector('.dialog-footer').classList.add('sector-assign-footer');
  }

  function employeeDialog(source) {
    const sector = source === 'sector' && sectors.find(sector => sector.id === sectorId);
    if (!sector && !selected.size) return;
    const chosen = sector ? sector.assignedEmployee : undefined;
    const options = employees.slice().sort((a, b) => a.name.localeCompare(b.name, 'ru')).map(employee =>
      `<option value="${employee.id}" ${employee.id === chosen?.id && employee.name === chosen.name ? 'selected' : ''}>
        ${esc(employee.name)}${employee.job ? ` · ${esc(employee.job)}` : ''}
      </option>`).join('');
    const context = sector
      ? `<div class="employee-assignment-context">${sectorTag(sector)}<p class="muted">Назначение применяется к объектам сектора без индивидуального назначения.</p></div>`
      : `<p>Выбрано объектов: <strong>${selected.size}</strong></p>`;
    const form = options ? `<form id="employee-assign-form" class="record-form" data-sector="${sector ? esc(sector.id) : ''}">
      ${context}
      <div class="field select-field"><select name="employee" aria-label="Сотрудник" required>
        <option value="">Выберите сотрудника</option>${options}
      </select></div>
      <p class="form-error" role="alert"></p>
    </form>` : `${context}<p>В списке сотрудников пока никого нет.</p>`;
    const back = source === 'selection';
    showDialog('Назначить сотрудника', form,
      `<button type="button" class="text-btn" data-action="${back ? 'object-selection' : 'close'}">${back ? 'Назад' : 'Отмена'}</button>
      ${options ? '<button type="submit" class="btn primary" form="employee-assign-form">Назначить</button>' : ''}`);
  }

  function assignEmployee(form) {
    const value = new FormData(form).get('employee');
    const employee = value && employees.find(employee => String(employee.id) === value);
    if (!employee) return;
    const assignedEmployee = {id: employee.id, name: employee.name};
    const sector = form.dataset.sector && sectors.find(sector => sector.id === form.dataset.sector);
    if (form.dataset.sector && !sector) return;
    const count = selected.size;
    if (sector) {
      const nextSectors = sectors.map(item => item.id === sector.id ? {...item, assignedEmployee} : item);
      if (!commit(objects.slice(), nextSectors)) return;
    } else {
      if (!count) return;
      const updated = new Date().toLocaleString('ru-RU', {dateStyle: 'short', timeStyle: 'short'});
      const nextObjects = objects.map(object => selected.has(object.id) ? {...object, assignedEmployee, updated} : object);
      if (!commit(nextObjects)) return;
      selected.clear();
      selectionQuery = '';
    }
    dialog.close();
    refreshDirectory();
    document.querySelector(sector ? '.sector-employee' : '#search')?.focus({preventScroll: true});
    notify(sector ? `Сотрудник назначен на сектор «${sector.name}»` : `Сотрудник назначен. Объектов: ${count}`);
  }

  function handleAction(action) {
    const [type, value = ''] = action.split(':');
    switch (type) {
      case 'object-sector': chooseSector(value); break;
      case 'object-selection': selectionDialog(); break;
      case 'object-unselect': removeSelection(Number(value)); break;
      case 'object-clear': clearSelection(); break;
      case 'object-assign': assignmentDialog(value); break;
      case 'employee-assign': employeeDialog(value); break;
      case 'sector-slide': slideSectors(value); break;
      case 'sector-list': manageSectors(value); break;
      case 'sector-create': createSector(value); break;
      case 'sector-delete': confirmDelete(value); break;
      case 'sector-delete-confirm': {
        const index = sectors.findIndex(sector => sector.id === value);
        if (index < 0) break;
        const nextSectors = sectors.filter(sector => sector.id !== value);
        const nextObjects = objects.map(object => object.sectorId === value ? {...object, sectorId: ''} : object);
        if (!commit(nextObjects, nextSectors)) break;
        if (sectorId === value) {
          sectorId = '';
          history.replaceState(null, '', '#/objects');
        }
        refreshDirectory();
        manageSectors(nextSectors[index]?.id ?? nextSectors[index - 1]?.id);
        notify('Сектор удалён');
        break;
      }
      default: return false;
    }
    return true;
  }

  document.addEventListener('change', event => {
    const checkbox = event.target.closest('[data-object-select]');
    if (!checkbox?.checked) return;
    const checkboxes = [...document.querySelectorAll('[data-object-select]')];
    const index = checkboxes.indexOf(checkbox);
    const nextId = (checkboxes[index + 1] ?? checkboxes[index - 1])?.dataset.objectSelect;
    selected.add(Number(checkbox.dataset.objectSelect));
    repaintSelection();
    const next = document.querySelector(`[data-object-select="${nextId}"]`);
    const trigger = document.querySelector('.object-selection-trigger');
    (next || (trigger.getClientRects().length ? trigger : document.querySelector('.object-selection .btn.primary')))?.focus();
  });

  document.addEventListener('input', event => {
    if (!event.target.matches('[data-selection-search]')) return;
    selectionQuery = event.target.value;
    document.querySelectorAll('[data-selected-list]').forEach(list => { list.innerHTML = selectedRows(); });
    document.querySelectorAll('[data-selection-search]').forEach(input => {
      if (input !== event.target) input.value = selectionQuery;
    });
  });

  document.addEventListener('submit', event => {
    const form = event.target;
    if (form.id === 'employee-assign-form') {
      event.preventDefault();
      assignEmployee(form);
    }
    if (form.id === 'sector-create-form') {
      event.preventDefault();
      const name = form.elements.name.value.trim();
      const key = name.toLocaleLowerCase('ru');
      if (!name || key === allObjects.toLocaleLowerCase('ru') || key === 'без сектора' ||
        sectors.some(sector => sector.name.toLocaleLowerCase('ru') === key)) {
        form.querySelector('.form-error').textContent = name ? 'Это название уже используется.' : 'Введите название сектора.';
        form.elements.name.focus();
        return;
      }
      const id = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
      if (!commit(objects.slice(), [...sectors, {id, name}])) return;
      refreshDirectory();
      const source = form.dataset.source;
      if (source === 'list') manageSectors(id);
      else if (source === 'assign' || source === 'selection') assignmentDialog(source, id);
      else chooseSector(id);
      notify('Сектор создан');
    }
    if (form.id === 'sector-assign-form') {
      event.preventDefault();
      const destination = new FormData(form).get('sector');
      const sector = sectors.find(sector => sector.id === destination);
      if (destination !== '' && !sector) return;
      const updated = new Date().toLocaleString('ru-RU', {dateStyle: 'short', timeStyle: 'short'});
      const nextObjects = objects.map(object => selected.has(object.id) && object.sectorId !== destination
        ? {...object, sectorId: destination, updated}
        : object);
      if (!commit(nextObjects)) return;
      const count = selected.size;
      selected.clear();
      selectionQuery = '';
      dialog.close();
      refreshDirectory();
      document.querySelector('#search')?.focus({preventScroll: true});
      notify(sector ? `Объектов в сектор «${sector.name}»: ${count}` : `Перемещено без сектора: ${count}`);
    }
  });

  return {objects, sectors, markup, mount, results, saveObject, handleAction};
}
