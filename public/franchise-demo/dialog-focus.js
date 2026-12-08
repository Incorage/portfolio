// Native dialogs and popovers restore focus to their opener. Keep its ring
// quiet after pointer activation, while keeping keyboard focus visible.
const pointerOpeners = new WeakMap();
let activation = 'keyboard';
let quietOpener;

function clearQuietFocus() {
  quietOpener?.classList.remove('dialog-return-focus');
  quietOpener = null;
}

document.addEventListener('pointerdown', () => {
  activation = 'pointer';
  clearQuietFocus();
}, true);

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') {
    activation = 'keyboard';
    clearQuietFocus();
  }
}, true);

document.addEventListener('beforetoggle', event => {
  const overlay = event.target;
  if (!(overlay instanceof HTMLElement) || !overlay.matches('dialog, [popover]')) return;

  if (event.newState === 'open') {
    pointerOpeners.delete(overlay);
    const opener = document.activeElement;
    if (activation === 'pointer' && opener instanceof HTMLElement && opener !== document.body) {
      pointerOpeners.set(overlay, opener);
    }
    return;
  }

  const opener = pointerOpeners.get(overlay);
  pointerOpeners.delete(overlay);
  if (!opener?.isConnected || (document.activeElement !== document.body && !overlay.contains(document.activeElement))) return;

  clearQuietFocus();
  quietOpener = opener;
  quietOpener.classList.add('dialog-return-focus');
}, true);

document.addEventListener('focusout', event => {
  if (event.target === quietOpener) clearQuietFocus();
}, true);
