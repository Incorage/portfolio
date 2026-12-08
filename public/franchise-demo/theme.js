(() => {
  const key = 'franchise-theme';
  const system = matchMedia('(prefers-color-scheme: dark)');
  const options = ['system', 'light', 'dark', 'seasonal'];
  let preference = 'system';

  function apply() {
    const seasonal = preference === 'seasonal';
    const dark = seasonal || preference === 'dark' || (preference === 'system' && system.matches);
    const root = document.documentElement;
    root.dataset.theme = dark ? 'dark' : 'light';
    root.toggleAttribute('data-seasonal', seasonal);
    document.querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', seasonal ? '#21191e' : dark ? '#181c23' : '#f3f4f6');
    const control = document.querySelector(`[data-theme-control][value="${preference}"]`);
    if (control) control.checked = true;
  }

  try {
    const saved = localStorage.getItem(key);
    if (options.includes(saved)) preference = saved;
  } catch {}
  apply();

  system.addEventListener('change', apply);
  window.addEventListener('storage', event => {
    if (event.key !== key && event.key !== null) return;
    preference = options.includes(event.newValue) ? event.newValue : 'system';
    apply();
  });

  document.addEventListener('change', event => {
    if (!event.target.matches('[data-theme-control]') || !options.includes(event.target.value)) return;
    preference = event.target.value;
    try { localStorage.setItem(key, preference); } catch {}
    apply();
  });
  document.addEventListener('toggle', event => {
    if (event.target.id === 'profile-menu' && event.newState === 'open') apply();
  }, true);
})();
