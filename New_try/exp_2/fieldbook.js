(() => {
  const site = document.currentScript.src;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const model = document.querySelector('[data-model]');
  const links = [...document.querySelectorAll('.rail nav a')];
  const targets = links.map(link => document.querySelector(link.hash));
  let sceneScroll;
  let frame;
  let script;

  function update() {
    frame = undefined;
    const last = document.documentElement.scrollHeight - innerHeight;
    const active = last > 0 && last - scrollY < 4
      ? targets.at(-1)
      : targets.findLast(section => section.getBoundingClientRect().top <= innerHeight * .4);
    for (const link of links) {
      if (active?.id === link.hash.slice(1)) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    sceneScroll?.();
  }

  function scheduleUpdate() {
    if (frame === undefined) frame = requestAnimationFrame(update);
  }

  function prepare() {
    if (script || motion.matches) return;
    script = document.createElement('script');
    script.src = new URL('./assets/inspection.js', site).href;
    script.onload = () => { sceneScroll = window.InspectionModel.mount(model, motion); };
    document.head.append(script);
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(records => {
      for (const record of records) {
        if (!record.isIntersecting) continue;
        if (record.target === model) prepare();
        else if (!motion.matches) record.target.classList.add('seen');
        if (record.target !== model || script) observer.unobserve(record.target);
      }
    }, { rootMargin: '0px 0px 60px', threshold: .05 });
    [model, ...document.querySelectorAll('.case')].forEach(item => observer.observe(item));
  } else {
    prepare();
  }
  motion.addEventListener('change', prepare);
  addEventListener('scroll', scheduleUpdate, { passive: true });
  addEventListener('resize', scheduleUpdate);
  scheduleUpdate();

  const choices = document.querySelector('[data-choices]');
  const observed = document.querySelector('[data-observed]');
  const verdict = document.querySelector('[data-verdict]');
  const priceCents = 10000;
  const expectedCents = 7500;
  choices.hidden = false;
  function updateReplay(mode, animate) {
    const actualCents = mode === 'fixed' ? priceCents - priceCents / 4 : priceCents;
    const pass = actualCents === expectedCents;
    observed.textContent = (actualCents / 100).toFixed(2);
    verdict.dataset.pass = String(pass);
    verdict.textContent = pass ? 'PASS' : 'FAIL';
    if (animate && !motion.matches) {
      verdict.classList.remove('changed');
      requestAnimationFrame(() => requestAnimationFrame(() => verdict.classList.add('changed')));
    }
  }
  updateReplay(choices.querySelector('input:checked').value, false);
  choices.addEventListener('change', ({ target }) => updateReplay(target.value, true));
})();
