export const sheetHandle = '<div class="sheet-handle" data-sheet-handle aria-hidden="true"><span></span></div>';

// Only the handle drags the sheet, leaving form fields and body scrolling native.
export function enableMobileSheet(dialog) {
  const mobile = window.matchMedia('(max-width:600px)');
  let drag = null;
  function reset() {
    drag = null;
    mobile.removeEventListener('change', reset);
    dialog.classList.remove('sheet-dragging');
    dialog.style.removeProperty('--sheet-drag');
  }
  dialog.addEventListener('pointerdown', event => {
    if (!mobile.matches || event.button !== 0 || !event.target.closest('[data-sheet-handle]')) return;
    drag = { id: event.pointerId, y: event.clientY, distance: 0 };
    mobile.addEventListener('change', reset);
    dialog.setPointerCapture(event.pointerId);
    dialog.classList.add('sheet-dragging');
  });
  dialog.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.id) return;
    drag.distance = Math.max(0, event.clientY - drag.y);
    dialog.style.setProperty('--sheet-drag', `${drag.distance}px`);
  });
  dialog.addEventListener('pointerup', event => {
    if (!drag || event.pointerId !== drag.id) return;
    const dismiss = drag.distance > Math.min(100, dialog.clientHeight * .25);
    reset();
    if (dialog.hasPointerCapture(event.pointerId)) dialog.releasePointerCapture(event.pointerId);
    if (dismiss) dialog.close();
  });
  dialog.addEventListener('pointercancel', reset);
  dialog.addEventListener('lostpointercapture', reset);
  dialog.addEventListener('close', reset);
}
