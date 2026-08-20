const STATE = {
  lang: localStorage.getItem('lang') === 'en' ? 'en' : 'pt',
  dict: {},
  projects: [],
};

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const animationsEnabled = !prefersReducedMotion && typeof gsap !== 'undefined';

const GITHUB_ICON = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.73.5.5 5.74.5 12.02c0 5.02 3.26 9.28 7.78 10.79.57.1.78-.25.78-.55v-2.15c-3.17.7-3.83-1.36-3.83-1.36-.52-1.3-1.26-1.65-1.26-1.65-1.03-.7.08-.69.08-.69 1.14.08 1.74 1.17 1.74 1.17 1.01 1.74 2.66 1.24 3.31.95.1-.73.4-1.24.72-1.53-2.53-.29-5.19-1.27-5.19-5.63 0-1.24.44-2.26 1.17-3.06-.12-.29-.51-1.45.11-3.02 0 0 .96-.31 3.13 1.17a10.9 10.9 0 0 1 5.7 0c2.17-1.48 3.13-1.17 3.13-1.17.62 1.57.23 2.73.11 3.02.73.8 1.17 1.82 1.17 3.06 0 4.37-2.66 5.34-5.2 5.62.41.36.78 1.06.78 2.14v3.17c0 .3.21.66.79.55A10.53 10.53 0 0 0 23.5 12.02C23.5 5.74 18.27.5 12 .5z"/></svg>`;

function getNested(obj, path) {
  return path.split('.').reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), obj);
}

async function loadDictionary(lang) {
  const res = await fetch(`js/i18n/${lang}.json`);
  if (!res.ok) throw new Error(`Failed to load dictionary: ${lang}`);
  return res.json();
}

async function loadProjects() {
  const res = await fetch('data/projects.json');
  if (!res.ok) throw new Error('Failed to load projects.json');
  const data = await res.json();
  return data.projects;
}

function applyI18n() {
  document.documentElement.lang = STATE.lang === 'pt' ? 'pt-BR' : 'en';

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    const value = getNested(STATE.dict, key);
    if (value !== undefined) el.textContent = value;
  });

  document.querySelectorAll('.lang-option').forEach((el) => {
    el.classList.toggle('active', el.dataset.lang === STATE.lang);
  });
}

const EXTERNAL_LINK_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`;

function renderProjects() {
  const grid = document.getElementById('projectsGrid');
  if (!grid) return;

  const statusDone = getNested(STATE.dict, 'projects.status_done') || 'Concluído';
  const statusDev = getNested(STATE.dict, 'projects.status_dev') || 'Em desenvolvimento';
  const linkLabel = getNested(STATE.dict, 'projects.link_github') || 'Ver no GitHub';
  const demoLabel = getNested(STATE.dict, 'projects.link_demo') || 'Ver demo';

  grid.innerHTML = STATE.projects
    .map((project, projectIndex) => {
      const isDone = project.status === 'concluido';
      const title = project.title[STATE.lang] || project.title.pt;
      const desc = project.description[STATE.lang] || project.description.pt;
      const statusLabel = isDone ? statusDone : statusDev;

      const githubMarkup = project.link
        ? `<a class="project-link" href="${project.link}" target="_blank" rel="noopener noreferrer">${GITHUB_ICON}<span>${linkLabel}</span></a>`
        : `<span class="project-link disabled">${GITHUB_ICON}<span>${linkLabel}</span></span>`;

      const demoMarkup = project.demo
        ? `<a class="project-link" href="${project.demo}" target="_blank" rel="noopener noreferrer">${EXTERNAL_LINK_ICON}<span>${demoLabel}</span></a>`
        : '';

      const images = Array.isArray(project.images) ? project.images : [];
      const galleryMarkup = images.length
        ? `<div class="project-gallery">
            ${images
              .map(
                (img, imgIndex) => `
                  <button type="button" class="project-gallery-thumb" data-project-index="${projectIndex}" data-image-index="${imgIndex}" aria-label="${(img.caption[STATE.lang] || img.caption.pt || '').replace(/"/g, '&quot;')}">
                    <img src="${img.src}" alt="" loading="lazy">
                  </button>
                `
              )
              .join('')}
          </div>`
        : '';

      return `
        <article class="project-card">
          <div class="project-card-head">
            <h3 class="project-title">${title}</h3>
            <span class="status-badge ${isDone ? 'done' : ''}">${statusLabel}</span>
          </div>
          <p class="project-desc">${desc}</p>
          <div class="project-stack">
            ${project.stack.map((tag) => `<span class="stack-tag">${tag}</span>`).join('')}
          </div>
          ${galleryMarkup}
          <div class="project-links">
            ${githubMarkup}
            ${demoMarkup}
          </div>
        </article>
      `;
    })
    .join('');
}

const LIGHTBOX = {
  images: [],
  index: 0,
};

function renderLightboxFrame() {
  const img = LIGHTBOX.images[LIGHTBOX.index];
  if (!img) return;
  const image = document.getElementById('lightboxImage');
  const caption = document.getElementById('lightboxCaption');
  image.src = img.src;
  image.alt = img.caption[STATE.lang] || img.caption.pt || '';
  caption.textContent = img.caption[STATE.lang] || img.caption.pt || '';

  const multi = LIGHTBOX.images.length > 1;
  document.getElementById('lightboxPrev').hidden = !multi;
  document.getElementById('lightboxNext').hidden = !multi;
}

function openLightbox(projectIndex, imageIndex) {
  const project = STATE.projects[projectIndex];
  if (!project || !Array.isArray(project.images) || !project.images.length) return;
  LIGHTBOX.images = project.images;
  LIGHTBOX.index = imageIndex;
  renderLightboxFrame();
  const el = document.getElementById('lightbox');
  el.hidden = false;
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  const el = document.getElementById('lightbox');
  el.hidden = true;
  document.body.style.overflow = '';
}

function stepLightbox(delta) {
  if (!LIGHTBOX.images.length) return;
  LIGHTBOX.index = (LIGHTBOX.index + delta + LIGHTBOX.images.length) % LIGHTBOX.images.length;
  renderLightboxFrame();
}

function initLightbox() {
  const grid = document.getElementById('projectsGrid');
  if (grid) {
    grid.addEventListener('click', (e) => {
      const thumb = e.target.closest('.project-gallery-thumb');
      if (!thumb) return;
      openLightbox(Number(thumb.dataset.projectIndex), Number(thumb.dataset.imageIndex));
    });
  }

  document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
  document.getElementById('lightboxBackdrop').addEventListener('click', closeLightbox);
  document.getElementById('lightboxPrev').addEventListener('click', () => stepLightbox(-1));
  document.getElementById('lightboxNext').addEventListener('click', () => stepLightbox(1));

  document.addEventListener('keydown', (e) => {
    const lightbox = document.getElementById('lightbox');
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') stepLightbox(-1);
    if (e.key === 'ArrowRight') stepLightbox(1);
  });
}

function initHeaderScroll() {
  const header = document.getElementById('siteHeader');
  if (!header) return;
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

function initLangToggle() {
  const toggle = document.getElementById('langToggle');
  if (!toggle) return;
  toggle.addEventListener('click', async () => {
    STATE.lang = STATE.lang === 'pt' ? 'en' : 'pt';
    localStorage.setItem('lang', STATE.lang);
    STATE.dict = await loadDictionary(STATE.lang);
    applyI18n();
    renderProjects();
    if (!document.getElementById('lightbox').hidden) renderLightboxFrame();
  });
}

function initHeroAnimation() {
  gsap
    .timeline()
    .from('.hero-eyebrow', { opacity: 0, y: 16, duration: 0.5, ease: 'power2.out' })
    .from('.hero-name', { opacity: 0, y: 24, duration: 0.6, ease: 'power2.out' }, '-=0.35')
    .from('.hero-role', { opacity: 0, y: 20, duration: 0.5, ease: 'power2.out' }, '-=0.35')
    .from('.hero-tagline', { opacity: 0, y: 16, duration: 0.5, ease: 'power2.out' }, '-=0.3')
    .from('.hero-cta .btn', { opacity: 0, y: 12, duration: 0.4, ease: 'power2.out', stagger: 0.1 }, '-=0.25');
}

function initScrollReveals() {
  gsap.utils.toArray('.reveal-section').forEach((section) => {
    gsap.from(section, {
      opacity: 0,
      y: 30,
      duration: 0.6,
      ease: 'power2.out',
      scrollTrigger: { trigger: section, start: 'top 80%', toggleActions: 'play none none none' },
    });
  });
}

function initProjectCardsReveal() {
  gsap.from('.project-card', {
    opacity: 0,
    y: 24,
    duration: 0.5,
    ease: 'power2.out',
    stagger: 0.08,
    scrollTrigger: { trigger: '.projects-grid', start: 'top 75%' },
  });
}

async function bootstrap() {
  initHeaderScroll();
  initLangToggle();
  initLightbox();

  if (animationsEnabled) {
    gsap.registerPlugin(ScrollTrigger);
    initHeroAnimation();
    initScrollReveals();
  }

  try {
    const [dict, projects] = await Promise.all([loadDictionary(STATE.lang), loadProjects()]);
    STATE.dict = dict;
    STATE.projects = projects;
    applyI18n();
    renderProjects();
    if (animationsEnabled) initProjectCardsReveal();
  } catch (err) {
    console.error('Failed to bootstrap portfolio site:', err);
  }
}

bootstrap();
