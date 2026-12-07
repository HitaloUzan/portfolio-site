import {
  STATE,
  ICONS,
  t,
  md,
  escapeHtml,
  animationsEnabled,
  loadLanguage,
  loadProjects,
  projectText,
  applyI18n,
  initHeaderScroll,
  initLangToggle,
  setFooterYear,
} from './common.js';

const FILTERS = ['all', 'product', 'ai', 'ml', 'data'];
let activeFilter = 'all';

function renderStats() {
  const el = document.getElementById('heroStats');
  if (!el) return;
  const live = STATE.projects.filter((p) => p.status === 'live').length;
  const products = STATE.projects.filter((p) => p.category === 'product').length;
  const stats = [
    { v: String(products), l: t('hero.stats.products') },
    { v: String(live), l: t('hero.stats.live') },
    { v: String(STATE.projects.length), l: t('hero.stats.cases') },
  ];
  el.innerHTML = stats
    .map((s) => `<li><span class="hero-stat-value">${escapeHtml(s.v)}</span><span class="hero-stat-label">${escapeHtml(s.l)}</span></li>`)
    .join('');
}

function renderFilters() {
  const bar = document.getElementById('projectFilters');
  if (!bar) return;
  bar.innerHTML = FILTERS.map((f) => {
    const count = f === 'all' ? STATE.projects.length : STATE.projects.filter((p) => p.category === f).length;
    const pressed = f === activeFilter;
    return `<button type="button" class="filter-chip${pressed ? ' active' : ''}" data-filter="${f}" aria-pressed="${pressed}">
      ${escapeHtml(t(`projects.filters.${f}`))}<span class="filter-count mono">${count}</span>
    </button>`;
  }).join('');
}

function statusMarkup(project) {
  if (project.status === 'live') {
    return `<span class="status-badge live"><span class="status-dot" aria-hidden="true"></span>${escapeHtml(t('projects.status_live'))}</span>`;
  }
  return `<span class="status-badge">${escapeHtml(t('projects.status_done'))}</span>`;
}

function renderProjects() {
  const grid = document.getElementById('projectsGrid');
  if (!grid) return;

  const visible = STATE.projects.filter((p) => activeFilter === 'all' || p.category === activeFilter);
  const cta = t('projects.cta_case');

  grid.innerHTML = visible
    .map((project) => {
      const text = projectText(project.id);
      const highlights = (text.highlights || [])
        .map((h) => `<div class="card-metric"><span class="card-metric-value">${escapeHtml(h.v)}</span><span class="card-metric-label">${escapeHtml(h.l)}</span></div>`)
        .join('');
      const maxTags = 5;
      const tags = project.stack.slice(0, maxTags).map((tag) => `<span class="stack-tag">${escapeHtml(tag)}</span>`).join('');
      const extra = project.stack.length > maxTags ? `<span class="stack-tag more">+${project.stack.length - maxTags}</span>` : '';

      return `
        <a class="project-card cat-${project.category}" href="projeto.html?id=${encodeURIComponent(project.id)}">
          <div class="project-card-body">
            <div class="project-card-head">
              <span class="project-kind mono">${escapeHtml(text.kind || '')}</span>
              ${statusMarkup(project)}
            </div>
            <h3 class="project-title">${escapeHtml(text.title || project.id)}</h3>
            <p class="project-desc">${md(text.tagline || '')}</p>
            <div class="card-metrics">${highlights}</div>
            <div class="project-stack">${tags}${extra}</div>
            <span class="project-cta">${escapeHtml(cta)} ${ICONS.arrow}</span>
          </div>
        </a>`;
    })
    .join('');
}

function initFilters() {
  const bar = document.getElementById('projectFilters');
  if (!bar) return;
  bar.addEventListener('click', (e) => {
    const chip = e.target.closest('.filter-chip');
    if (!chip) return;
    activeFilter = chip.dataset.filter;
    renderFilters();
    renderProjects();
    if (animationsEnabled) {
      gsap.from('.project-card', { opacity: 0, y: 16, duration: 0.35, ease: 'power2.out', stagger: 0.04 });
    }
  });
}

function renderAll() {
  renderStats();
  renderFilters();
  renderProjects();
}

function initHeroAnimation() {
  gsap
    .timeline()
    .from('.hero-eyebrow', { opacity: 0, y: 16, duration: 0.5, ease: 'power2.out' })
    .from('.hero-name', { opacity: 0, y: 24, duration: 0.6, ease: 'power2.out' }, '-=0.35')
    .from('.hero-tagline', { opacity: 0, y: 16, duration: 0.5, ease: 'power2.out' }, '-=0.3')
    .from('.hero-cta .btn', { opacity: 0, y: 12, duration: 0.4, ease: 'power2.out', stagger: 0.1 }, '-=0.25')
    .from('.hero-stats li', { opacity: 0, y: 12, duration: 0.4, ease: 'power2.out', stagger: 0.08 }, '-=0.2');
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

async function bootstrap() {
  initHeaderScroll();
  initLangToggle(renderAll);
  initFilters();
  setFooterYear();

  try {
    await Promise.all([loadLanguage(STATE.lang), loadProjects()]);
    applyI18n();
    renderAll();
  } catch (err) {
    console.error('Failed to bootstrap portfolio site:', err);
  }

  if (animationsEnabled) {
    gsap.registerPlugin(ScrollTrigger);
    initHeroAnimation();
    initScrollReveals();
    gsap.from('.project-card', {
      opacity: 0,
      y: 24,
      duration: 0.5,
      ease: 'power2.out',
      stagger: 0.06,
      scrollTrigger: { trigger: '.projects-grid', start: 'top 80%' },
    });
  }
}

bootstrap();
