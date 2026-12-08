export const EXAMPLES = {
  request: 'Создать заявку: нужен продавец в «Василёк» на завтра, с 9:00 до 20:00.',
  appeal: 'Создать обращение: сотрудник опаздывает на смену в «Васильке». Прошу уточнить время прибытия.'
};

export class VoiceSession {
  constructor({ Recognition, onChange = () => {}, onTick = () => {}, onTranscript = () => {}, schedule = (fn, delay) => setTimeout(fn, delay), cancel = id => clearTimeout(id), now = Date.now } = {}) {
    Object.assign(this, { Recognition, onChange, onTick, onTranscript, schedule, cancel, now });
    this.timers = new Set();
    this.generation = 0;
    this.stage = 'ready';
    this.text = '';
    this.kind = 'request';
    this.demo = false;
    this.error = '';
  }
  later(callback, delay) {
    const generation = this.generation;
    const id = this.schedule(() => {
      this.timers.delete(id);
      if (this.generation === generation) callback();
    }, delay);
    this.timers.add(id);
  }
  cleanup() {
    this.generation++;
    this.timers.forEach(id => this.cancel(id));
    this.timers.clear();
    if (this.recognition) {
      const recognition = this.recognition;
      this.recognition = null;
      recognition.onstart = recognition.onresult = recognition.onerror = recognition.onend = null;
      try { recognition.abort(); } catch {}
    }
  }
  change(stage) { this.stage = stage; this.onChange(this); }
  reset() {
    this.cleanup();
    this.text = '';
    this.demo = false;
    this.error = '';
    this.seconds = 0;
    this.change('ready');
  }
  fail(message, unavailable = false) {
    this.cleanup();
    this.error = message;
    this.change(this.text.trim() ? 'review' : unavailable ? 'unavailable' : 'ready');
  }
  start(demo = false) {
    this.cleanup();
    this.text = '';
    this.error = '';
    this.demo = demo;
    this.seconds = 0;
    if (demo) {
      this.begin();
      this.later(() => { this.text = EXAMPLES[this.kind]; this.onTranscript(this.text); }, 1400);
      this.later(() => this.stop(), 6500);
      return;
    }
    if (!this.Recognition) {
      this.fail('В этом браузере голосовой ввод недоступен. Попробуйте другой браузер или введите команду текстом.', true);
      return;
    }
    this.change('requesting');
    try {
      const recognition = this.recognition = new this.Recognition();
      const generation = this.generation;
      const active = callback => (...args) => { if (this.generation === generation) callback(...args); };
      recognition.lang = 'ru-RU';
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.onstart = active(() => this.begin());
      recognition.onresult = active(event => {
        this.text = Array.from(event.results, result => result[0].transcript).join(' ').trim().slice(0, 5000);
        this.onTranscript(this.text);
      });
      recognition.onerror = active(event => {
        const errors = {
          'not-allowed': 'Разрешите запись голоса в браузере, чтобы продолжить работу.',
          'service-not-allowed': 'Разрешите запись голоса в браузере, чтобы продолжить работу.',
          'audio-capture': 'Микрофон не найден. Подключите его и попробуйте ещё раз.',
          'no-speech': 'Не удалось услышать речь. Попробуйте ещё раз или введите команду текстом.',
          'network': 'Распознавание недоступно. Проверьте подключение или введите команду текстом.'
        };
        this.fail(errors[event.error] || 'Не удалось завершить запись. Попробуйте ещё раз или введите команду текстом.', ['not-allowed', 'service-not-allowed', 'audio-capture'].includes(event.error));
      });
      recognition.onend = active(() => this.finish());
      recognition.start();
      this.later(() => {
        if (this.stage === 'requesting') this.fail('Разрешите запись голоса в браузере, чтобы продолжить работу.', true);
      }, 20000);
    } catch { this.fail('Не удалось включить микрофон. Попробуйте ещё раз или введите команду текстом.', true); }
  }
  begin() {
    this.startedAt = this.now();
    this.change('recording');
    const tick = () => {
      if (this.stage !== 'recording') return;
      this.seconds = Math.floor((this.now() - this.startedAt) / 1000);
      this.onTick(this.seconds);
      if (this.seconds >= 60) this.stop();
      else this.later(tick, 250);
    };
    tick();
  }
  stop() {
    if (this.stage !== 'recording') return;
    this.change('processing');
    if (this.demo) {
      this.text = EXAMPLES[this.kind];
      this.finish();
    } else {
      try { this.recognition?.stop(); } catch { this.finish(); }
      this.later(() => { if (this.stage === 'processing') this.finish(); }, 3000);
    }
  }
  finish() {
    if (!['recording', 'processing', 'requesting'].includes(this.stage)) return;
    this.cleanup();
    if (!this.text.trim()) { this.fail('Не удалось распознать речь. Запишите команду ещё раз или введите её текстом.'); return; }
    this.change('processing');
    this.later(() => this.change('review'), 1200);
  }
  manual() { this.cleanup(); this.error = ''; this.change('review'); }
  send(callback) {
    const text = this.text.trim();
    if (this.stage !== 'review' || !text) return false;
    callback({ text, kind: this.kind, demo: this.demo });
    this.cleanup();
    this.change('success');
    return true;
  }
}
