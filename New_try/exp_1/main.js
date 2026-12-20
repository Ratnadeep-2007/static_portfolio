(() => {
  const scriptUrl = document.currentScript.src;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const header = document.querySelector('.header');
  const stage = document.querySelector('[data-stage]');
  const navLinks = [...document.querySelectorAll('.nav a')];
  const sections = navLinks.map(link => document.querySelector(link.hash));
  let updateScene;
  let pending = false;

  function update() {
    pending = false;
    const scrollable = document.documentElement.scrollHeight - innerHeight;
    header.style.setProperty('--scroll', scrollable > 0 ? scrollY / scrollable : 0);
    const marker = Math.min(innerHeight * .38, 320);
    const reachedEnd = scrollable > 0 && scrollable - scrollY < 4;
    const active = reachedEnd ? sections.at(-1) : sections.findLast(section => section.getBoundingClientRect().top <= marker);
    navLinks.forEach(link => {
      if (active && link.hash === '#' + active.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    updateScene?.();
  }

  function scheduleUpdate() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(update);
  }

  addEventListener('scroll', scheduleUpdate, { passive: true });
  addEventListener('resize', scheduleUpdate);
  document.addEventListener('toggle', scheduleUpdate, true);
  document.fonts?.ready.then(scheduleUpdate);
  scheduleUpdate();

  if ('IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(entries => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        if (!reduced.matches) target.classList.add('revealed');
        reveal.unobserve(target);
      });
    }, { threshold: .12 });
    document.querySelectorAll('[data-reveal]').forEach(item => reveal.observe(item));
    const covers = new IntersectionObserver(entries => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting || reduced.matches) return;
        target.classList.add('cover-animated');
        covers.unobserve(target);
      });
    }, { threshold: .28 });
    const illustrations = document.querySelectorAll('.project .cover');
    const observeCovers = () => {
      if (reduced.matches) {
        covers.disconnect();
        return;
      }
      illustrations.forEach(item => {
        if (!item.classList.contains('cover-animated')) covers.observe(item);
      });
    };
    observeCovers();
    reduced.addEventListener('change', observeCovers);
  }

  const copy = document.querySelector('[data-copy]');
  if (navigator.clipboard?.writeText && window.isSecureContext) {
    const status = document.querySelector('.copy-status');
    const email = document.querySelector('[data-email]').getAttribute('href').replace(/^mailto:/, '');
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(email);
        status.textContent = 'Email copied.';
      } catch {
        status.textContent = email;
      }
    });
  }

  let sceneScript;
  function prepareScene() {
    if (reduced.matches || sceneScript) return;
    sceneScript = document.createElement('script');
    sceneScript.src = new URL('./assets/signal-scene.js', scriptUrl).href;
    sceneScript.addEventListener('load', () => {
      updateScene = window.PortfolioScene.mount(stage, reduced);
    });
    document.head.append(sceneScript);
  }

  if ('IntersectionObserver' in window) {
    const sceneObserver = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      prepareScene();
      if (sceneScript) sceneObserver.disconnect();
    }, { rootMargin: '120px' });
    sceneObserver.observe(stage);
  } else {
    prepareScene();
  }
  reduced.addEventListener('change', () => {
    const rect = stage.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < innerHeight) prepareScene();
  });
})();
