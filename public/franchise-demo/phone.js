export function phoneDigits(value) {
  let digits = value.replace(/\D/g, '');
  if (digits.startsWith('7') || digits.startsWith('8')) digits = digits.slice(1);
  return digits.slice(0, 10);
}
export function formatPhone(value) {
  if (!value) return '';
  const digits = phoneDigits(value);
  if (!digits) return /[78]/.test(value) ? '+7' : '';
  let result = '+7 (' + digits.slice(0, 3);
  if (digits.length >= 3) result += ')';
  if (digits.length > 3) result += ' ' + digits.slice(3, 6);
  if (digits.length > 6) result += '-' + digits.slice(6, 8);
  if (digits.length > 8) result += '-' + digits.slice(8, 10);
  return result;
}
function update(input, preserveCaret = true) {
  const old = input.value;
  const caret = input.selectionStart ?? old.length;
  const digitsBefore = old.slice(0, caret).replace(/\D/g, '').length;
  input.value = formatPhone(old);
  input.setCustomValidity(input.value && phoneDigits(input.value).length !== 10 ? 'Введите номер полностью: +7 (999) 123-45-67' : '');
  if (preserveCaret && document.activeElement === input) {
    let position = 0, digits = 0;
    while (position < input.value.length && digits < digitsBefore) {
      if (/\d/.test(input.value[position])) digits++;
      position++;
    }
    if (caret === old.length) position = input.value.length;
    input.setSelectionRange(position, position);
  }
}
document.addEventListener('input', event => {
  if (event.target.matches('input[type=tel]')) update(event.target);
});
// Backspace/Delete beside punctuation removes the adjacent digit, not a separator
// that the formatter would immediately put back.
document.addEventListener('beforeinput', event => {
  const input = event.target;
  if (!input.matches('input[type=tel]') || input.selectionStart !== input.selectionEnd) return;
  const backwards = event.inputType === 'deleteContentBackward';
  if (!backwards && event.inputType !== 'deleteContentForward') return;
  let index = input.selectionStart - (backwards ? 1 : 0);
  if (/\d/.test(input.value[index] || '')) return;
  while (index >= 0 && index < input.value.length && !/\d/.test(input.value[index])) index += backwards ? -1 : 1;
  if (index < 0 || index >= input.value.length) return;
  event.preventDefault();
  input.value = input.value.slice(0,index) + input.value.slice(index+1);
  input.setSelectionRange(index,index);
  input.dispatchEvent(new Event('input', {bubbles:true}));
});
function setup(input) {
  input.inputMode = 'tel'; input.autocomplete = 'tel';
  input.placeholder = '+7 (999) 123-45-67';
  input.pattern = '\\+7 \\([0-9]{3}\\) [0-9]{3}-[0-9]{2}-[0-9]{2}';
  input.title = 'Формат: +7 (999) 123-45-67';
  update(input, false);
}
new MutationObserver(records => records.forEach(record => record.addedNodes.forEach(node => {
  if (node.nodeType !== 1) return;
  if (node.matches('input[type=tel]')) setup(node);
  node.querySelectorAll('input[type=tel]').forEach(setup);
}))).observe(document.body, {childList:true,subtree:true});
document.querySelectorAll('input[type=tel]').forEach(setup);
