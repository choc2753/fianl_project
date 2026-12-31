// 載入 Bootstrap 後啟動網站互動。
function startSite() {
(() => {
  const carouselElement = document.getElementById('heroCarousel');
  if (carouselElement && window.bootstrap) {
    const carousel = new window.bootstrap.Carousel(carouselElement, { interval: 6000, pause: false, ride: false, touch: true });
    const playButton = carouselElement.querySelector('.carousel-play');
    const figureLabel = carouselElement.querySelector('.figure-label');
    let playing = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let pointerPlayback = null;
    function updatePlayback() {
      if (playing && !document.hidden) carousel.cycle();
      else carousel.pause();
      const label = playing ? '暫停自動播放' : '開始自動播放';
      playButton.classList.toggle('is-paused', !playing);
      playButton.setAttribute('aria-label', label);
      playButton.title = label;
      figureLabel.setAttribute('aria-live', playing ? 'off' : 'polite');
    }
    playButton.addEventListener('pointerdown', () => { pointerPlayback = playing; });
    playButton.addEventListener('pointercancel', () => { pointerPlayback = null; });
    playButton.addEventListener('click', event => {
      playing = !(event.detail && pointerPlayback !== null ? pointerPlayback : playing);
      pointerPlayback = null;
      updatePlayback();
    });
    carouselElement.addEventListener('focusin', () => {
      if (playing) { playing = false; updatePlayback(); }
    });
    carouselElement.addEventListener('mouseenter', () => carousel.pause());
    carouselElement.addEventListener('mouseleave', () => { if (playing && !document.hidden) carousel.cycle(); });
    document.addEventListener('visibilitychange', updatePlayback);
    carouselElement.addEventListener('slid.bs.carousel', event => {
      document.getElementById('figure-number').textContent = event.relatedTarget.dataset.figure;
      document.getElementById('figure-title').textContent = event.relatedTarget.dataset.title;
    });
    updatePlayback();
  }

  const projects = {
    forma: {
      category: 'BRAND IDENTITY / 01',
      title: 'Forma 品牌識別',
      description: '以簡潔的字體與溫潤的紙材色彩為出發點，探索品牌識別如何延伸至名片、包裝與數位介面。這是作品集的示範案例。'
    },
    field: {
      category: 'EDITORIAL DESIGN / 02',
      title: 'Field Notes 數位刊物',
      description: '以獨立刊物為概念，透過鮮明的封面、清楚的文字層級與節奏感版面，呈現設計觀察與日常筆記。這是作品集的示範案例。'
    }
  };
  const dialog = document.getElementById('project-dialog');
  let opener;
  document.querySelectorAll('[data-project]').forEach(card => {
    card.addEventListener('click', () => {
      const project = projects[card.dataset.project];
      if (!project) return;
      opener = card;
      document.getElementById('dialog-category').textContent = project.category;
      document.getElementById('dialog-title').textContent = project.title;
      document.getElementById('dialog-description').textContent = project.description;
      dialog.showModal();
    });
  });
  dialog.querySelectorAll('.dialog-close, .dialog-done').forEach(button => button.addEventListener('click', () => dialog.close()));
  dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    }
  });
  dialog.addEventListener('close', () => opener?.focus());

  const links = [...document.querySelectorAll('.navbar .nav-link')];
  const sections = links.map(link => document.querySelector(link.getAttribute('href')));
  const nav = document.getElementById('mainNav');
  function selectLink(index) {
    links.forEach((link, i) => {
      link.classList.toggle('active', i === index);
      if (i === index) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  links.forEach((link, index) => link.addEventListener('click', () => {
    selectLink(index);
    if (nav.classList.contains('show') && window.bootstrap) window.bootstrap.Collapse.getOrCreateInstance(nav, { toggle: false }).hide();
  }));
  let scheduled = false;
  function updateNavigation() {
    const offset = document.querySelector('.site-header').offsetHeight + 55;
    let index = 0;
    sections.forEach((section, i) => { if (section && section.getBoundingClientRect().top <= offset) index = i; });
    if (window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) index = sections.length - 1;
    selectLink(index);
    scheduled = false;
  }
  window.addEventListener('scroll', () => {
    if (!scheduled) { scheduled = true; requestAnimationFrame(updateNavigation); }
  }, { passive: true });
  window.addEventListener('resize', updateNavigation);
  updateNavigation();
})();
}

function loadBootstrap() {
  if (window.bootstrap) { startSite(); return; }
  const script = document.createElement('script');
  script.src = 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js';
  script.onload = startSite;
  script.onerror = () => {
    console.error('Bootstrap 載入失敗，請檢查網路連線。');
    startSite();
  };
  document.head.appendChild(script);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', loadBootstrap, { once: true });
} else {
  loadBootstrap();
}
