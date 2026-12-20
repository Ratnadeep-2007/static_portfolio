(() => {
  const scriptSrc = document.currentScript ? document.currentScript.src : location.href;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const header = document.querySelector('.header');
  const stage = document.querySelector('[data-stage]');
  const readout = document.querySelector('[data-readout]');
  const navLinks = [...document.querySelectorAll('.nav a')];
  const sections = navLinks.map(link => document.querySelector(link.hash)).filter(Boolean);

  const nodeLabels = [
    '01 Olyder · Acceptance verifier & replay reports',
    '02 Synora · Multi-source memory & Project Atlas',
    '03 TermWise AI · Decimal ledger & cash stress scenarios',
    '04 ContextGuard · Citation-checked kickoff review',
  ];
  const defaultReadout = 'Four systems linked to a shared verification core';

  let updateScene;
  let pending = false;

  function update() {
    pending = false;
    const scrollable = document.documentElement.scrollHeight - innerHeight;
    if (header) {
      header.style.setProperty('--scroll', scrollable > 0 ? scrollY / scrollable : 0);
    }
    const marker = Math.min(innerHeight * 0.38, 320);
    const reachedEnd = scrollable > 0 && scrollable - scrollY < 4;
    const active = reachedEnd
      ? sections[sections.length - 1]
      : sections.findLast(section => section.getBoundingClientRect().top <= marker);

    navLinks.forEach(link => {
      if (active && link.hash === '#' + active.id) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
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

  if ('IntersectionObserver' in window && !reduced.matches) {
    const reveal = new IntersectionObserver(
      entries => {
        entries.forEach(({ target, isIntersecting }) => {
          if (!isIntersecting) return;
          if (!reduced.matches) target.classList.add('revealed');
          reveal.unobserve(target);
        });
      },
      { threshold: 0.1 },
    );
    document.querySelectorAll('[data-reveal]').forEach(el => reveal.observe(el));
  }

  // Copy email with file:// fallback
  const copyBtn = document.querySelector('[data-copy]');
  const emailLink = document.querySelector('[data-email]');
  const statusEl = document.querySelector('.copy-status');
  if (copyBtn && emailLink && statusEl) {
    const email = emailLink.getAttribute('href').replace(/^mailto:/, '');
    copyBtn.hidden = false;
    copyBtn.addEventListener('click', async () => {
      try {
        if (navigator.clipboard?.writeText && window.isSecureContext) {
          await navigator.clipboard.writeText(email);
          statusEl.textContent = 'Email copied.';
          return;
        }
      } catch {
        // Fallback below
      }
      try {
        const helper = document.createElement('textarea');
        helper.value = email;
        helper.setAttribute('readonly', '');
        helper.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
        document.body.appendChild(helper);
        helper.select();
        const ok = document.execCommand('copy');
        helper.remove();
        statusEl.textContent = ok ? 'Email copied.' : email;
      } catch {
        statusEl.textContent = email;
      }
    });
  }

  // Lazy load Three.js diorama IIFE
  let sceneScript;
  function prepareScene() {
    if (reduced.matches || sceneScript || !stage) return;
    sceneScript = document.createElement('script');
    sceneScript.src = new URL('./assets/hero-scene.js', scriptSrc).href;
    sceneScript.addEventListener('load', () => {
      if (!window.Exp3HeroScene?.mount) return;
      updateScene = window.Exp3HeroScene.mount(stage, reduced, idx => {
        if (readout) {
          readout.textContent = idx >= 0 && nodeLabels[idx] ? nodeLabels[idx] : defaultReadout;
        }
      });
    });
    document.head.appendChild(sceneScript);
  }

  if (stage && 'IntersectionObserver' in window) {
    const sceneObserver = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        prepareScene();
        if (sceneScript) sceneObserver.disconnect();
      },
      { rootMargin: '120px' },
    );
    sceneObserver.observe(stage);
  } else if (stage) {
    prepareScene();
  }

  reduced.addEventListener('change', () => {
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < innerHeight) prepareScene();
  });
})();
