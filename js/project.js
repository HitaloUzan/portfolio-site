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
  initLightbox,
  openLightbox,
  refreshLightboxCaptions,
} from './common.js';

const projectId = new URLSearchParams(window.location.search).get('id');

function currentProject() {
  return STATE.projects.find((p) => p.id === projectId);
}

function section(id, title, body) {
  return `
    <section class="case-section" id="${id}">
      <h2 class="case-section-title"><span class="case-section-index mono" aria-hidden="true"></span>${escapeHtml(title)}</h2>
      ${body}
    </section>`;
}

function linksMarkup(project) {
  const parts = [];
  if (project.links.live) {
    parts.push(`<a class="btn btn-primary" href="${escapeHtml(project.links.live)}" target="_blank" rel="noopener noreferrer">${ICONS.external}<span>${escapeHtml(t('case.live'))}</span></a>`);
  }
  if (project.links.github) {
    parts.push(`<a class="btn btn-ghost" href="${escapeHtml(project.links.github)}" target="_blank" rel="noopener noreferrer">${ICONS.github}<span>${escapeHtml(t('case.github'))}</span></a>`);
  }
  if (project.links.private) {
    parts.push(`<span class="private-note">${ICONS.lock}<span>${escapeHtml(t('case.private'))}</span></span>`);
  }
  return parts.join('');
}

function renderNotFound() {
  document.getElementById('caseRoot').innerHTML = `
    <div class="case-notfound">
      <h1>${escapeHtml(t('case.notfound'))}</h1>
      <a class="btn btn-primary" href="index.html#projetos">${escapeHtml(t('case.back'))}</a>
    </div>`;
}

function renderCase() {
  const project = currentProject();
  if (!project) {
    renderNotFound();
    return;
  }
  const text = projectText(project.id);
  document.title = `${text.title} · Hitalo Uzan`;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', text.tagline || '');

  const highlights = (text.highlights || [])
    .map((h) => `<li class="case-metric"><span class="case-metric-value">${escapeHtml(h.v)}</span><span class="case-metric-label">${escapeHtml(h.l)}</span></li>`)
    .join('');

  const paragraphs = (arr) => (arr || []).map((p) => `<p>${md(p)}</p>`).join('');

  const flow = (text.flow || [])
    .map((step, i) => `<li class="flow-step"><span class="flow-index mono">${String(i + 1).padStart(2, '0')}</span><span class="flow-text">${md(step)}</span></li>`)
    .join('');

  const results = (text.results || []).map((r) => `<li>${md(r)}</li>`).join('');

  const decisions = (text.decisions || [])
    .map((d) => `<li class="decision"><h3>${escapeHtml(d.t)}</h3><p>${md(d.d)}</p></li>`)
    .join('');

  const limitations = (text.limitations || []).map((l) => `<li>${md(l)}</li>`).join('');

  const captions = text.captions || [];
  const gallery = (project.images || [])
    .map((img, i) => `
      <figure class="case-figure">
        <button type="button" class="case-figure-btn" data-index="${i}" aria-label="${escapeHtml(captions[i] || '')}">
          <img src="${escapeHtml(img.src)}" alt="${escapeHtml(captions[i] || '')}" loading="lazy">
        </button>
        <figcaption>${escapeHtml(captions[i] || '')}</figcaption>
      </figure>`)
    .join('');

  const stack = project.stack.map((s) => `<li class="stack-tag">${escapeHtml(s)}</li>`).join('');

  const index = STATE.projects.indexOf(project);
  const prev = STATE.projects[(index - 1 + STATE.projects.length) % STATE.projects.length];
  const next = STATE.projects[(index + 1) % STATE.projects.length];

  const statusLabel = project.status === 'live' ? t('projects.status_live') : t('projects.status_done');

  const sections = [
    section('problema', t('case.sections.problem'), `<div class="case-prose">${paragraphs(text.problem)}</div>`),
    section('solucao', t('case.sections.solution'), `<div class="case-prose">${paragraphs(text.solution)}</div>`),
    flow ? section('fluxo', t('case.sections.flow'), `<ol class="flow" style="--steps:${(text.flow || []).length}">${flow}</ol>`) : '',
    section('resultados', t('case.sections.results'), `<ul class="results-list">${results}</ul>`),
    decisions ? section('decisoes', t('case.sections.decisions'), `<ul class="decisions">${decisions}</ul>`) : '',
    gallery ? section('imagens', t('case.sections.gallery'), `<div class="case-gallery">${gallery}</div>`) : '',
    limitations ? section('limitacoes', t('case.sections.limitations'), `<ul class="limits-list">${limitations}</ul>`) : '',
  ].join('');

  document.getElementById('caseRoot').innerHTML = `
    <header class="case-hero">
      <div class="case-hero-inner">
        <a class="case-back mono" href="index.html#projetos"><span aria-hidden="true">←</span> ${escapeHtml(t('case.back'))}</a>
        <p class="case-kind mono">${escapeHtml(text.kind || '')}</p>
        <h1 class="case-title">${escapeHtml(text.title || project.id)}</h1>
        <p class="case-tagline">${md(text.tagline || '')}</p>
        <div class="case-actions">${linksMarkup(project)}</div>
        <ul class="case-metrics">${highlights}</ul>
      </div>
    </header>

    <div class="case-body">
      <aside class="case-aside">
        <dl class="case-facts">
          <div><dt class="mono">${escapeHtml(t('case.role'))}</dt><dd>${md(text.role || '')}</dd></div>
          <div><dt class="mono">${escapeHtml(t('case.status'))}</dt><dd>${escapeHtml(statusLabel)}</dd></div>
          <div><dt class="mono">${escapeHtml(t('case.stack'))}</dt><dd><ul class="case-stack">${stack}</ul></dd></div>
        </dl>
      </aside>
      <article class="case-main">${sections}</article>
    </div>

    <nav class="case-pager" aria-label="${escapeHtml(t('case.pager'))}">
      <a class="case-pager-link prev" href="projeto.html?id=${encodeURIComponent(prev.id)}">
        <span class="mono">← ${escapeHtml(t('case.prev'))}</span>
        <strong>${escapeHtml(projectText(prev.id).title || prev.id)}</strong>
      </a>
      <a class="case-pager-link next" href="projeto.html?id=${encodeURIComponent(next.id)}">
        <span class="mono">${escapeHtml(t('case.next'))} →</span>
        <strong>${escapeHtml(projectText(next.id).title || next.id)}</strong>
      </a>
    </nav>`;

  refreshLightboxCaptions(captions);
}

function initGallery() {
  document.getElementById('caseRoot').addEventListener('click', (e) => {
    const btn = e.target.closest('.case-figure-btn');
    if (!btn) return;
    const project = currentProject();
    const captions = projectText(project.id).captions || [];
    openLightbox(project.images.map((i) => i.src), captions, Number(btn.dataset.index));
  });
}

function animateIn() {
  if (!animationsEnabled) return;
  gsap.registerPlugin(ScrollTrigger);
  gsap
    .timeline()
    .from('.case-hero-inner > *', { opacity: 0, y: 18, duration: 0.5, ease: 'power2.out', stagger: 0.06 });
  gsap.utils.toArray('.case-section').forEach((el) => {
    gsap.from(el, {
      opacity: 0,
      y: 24,
      duration: 0.5,
      ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 85%' },
    });
  });
}

async function bootstrap() {
  initHeaderScroll();
  initLightbox();
  initGallery();
  setFooterYear();
  initLangToggle(renderCase);

  try {
    await Promise.all([loadLanguage(STATE.lang), loadProjects()]);
    applyI18n();
    renderCase();
    animateIn();
  } catch (err) {
    console.error('Failed to load case study:', err);
  }
}

bootstrap();
