export const DAY = 24 * 60 * 60 * 1000;
const wishes = [
  'Пусть в новом году чаще звучит «у нас получилось!» — и каждый раз будет с кем это отпраздновать.',
  'Пусть для того, что вы давно откладывали, найдётся свободный вечер. И ещё один — просто для себя.',
  'Желаем, чтобы в новом году дорога домой чаще вела через любимые места.',
  'Пусть хорошая идея застанет вас за чашкой чая, а рядом окажется тот, кто скажет «давай попробуем».',
  'Пусть среди обычных будней случится день, который захочется запомнить целиком.',
  'Желаем вам чаще слышать добрые слова. Особенно те, которые давно пора было сказать.',
  'Пусть в календаре нового года найдётся место для поездки, о которой вы давно мечтаете.',
  'Пусть любимые люди в новом году чаще оказываются с вами за одним столом.',
  'Желаем сил для большого шага и смелости для первого маленького.',
  'Пусть одна из ваших зимних затей станет любимой традицией.',
  'Желаем в новом году почаще просыпаться с мыслью «сегодня будет хороший день».',
  'Пусть в самый обычный вторник вас ждёт приятный сюрприз. Просто так.',
];

export function drawFortune(previous, now) {
  if (previous && typeof previous.wish === 'string' && previous.wish.length > 0 && Number.isFinite(previous.openedAt)
      && now < previous.openedAt + DAY) return { record: previous, fresh: false };
  const options = wishes.filter(wish => wish !== previous?.wish);
  return { record: { wish: options[Math.floor(Math.random() * options.length)], openedAt: now }, fresh: true };
}

// Read and draw in one transaction so simultaneous openings share one wish.
export async function readFortune(draw = false) {
  const account = sessionStorage.getItem('franchise-demo-user') || '';
  const db = await new Promise((resolve, reject) => {
    const request = indexedDB.open('aut-new-year-fortunes', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('wishes');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction('wishes', draw ? 'readwrite' : 'readonly');
      const store = tx.objectStore('wishes');
      const get = store.get(account);
      let result;
      get.onsuccess = () => {
        if (!draw) { result = { record: get.result }; return; }
        result = drawFortune(get.result, Date.now());
        if (result.fresh) store.put(result.record, account);
      };
      tx.oncomplete = () => resolve(result);
      tx.onabort = () => reject(tx.error);
    });
  } finally { db.close(); }
}
