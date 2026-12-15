/* True Netflix Hero + Horizontal Swimlane Renderer */
(() => {
  const sidebar = q('.sidebar');
  if (!sidebar) return;

  // Add Netflix-style brand header
  const brand = document.createElement('div');
  brand.className = 'nf-brand';
  brand.innerHTML = '<div class="nf-logo">史</div><span class="nf-brand-text">中國歷史課堂</span>';
  sidebar.prepend(brand);

  // Add 視訊連結 button directly into topbar
  const topbar = q('.topbar');
  const videoBtn = document.createElement('button');
  videoBtn.className = 'nf-nav-btn';
  videoBtn.textContent = '視訊連結';
  videoBtn.onclick = () => openVideos();
  topbar.insertBefore(videoBtn, q('#resourceDirectory'));

  // Scroll glass effect on navbar
  window.addEventListener('scroll', () => {
    sidebar.classList.toggle('scrolled', window.scrollY > 24);
  }, { passive: true });

  // Build Hero + Catalog DOM inside <main>
  const main = q('main');
  const hero = document.createElement('section');
  hero.className = 'nf-hero';
  hero.innerHTML = `
    <img class="nf-hero-bg" id="nfHeroBg" alt="">
    <div class="nf-hero-content">
      <div class="nf-hero-kicker" id="nfHeroKicker"></div>
      <h2 class="nf-hero-title" id="nfHeroTitle"></h2>
      <div class="nf-hero-branches" id="nfHeroBranches"></div>
      <div class="nf-hero-actions">
        <a class="nf-play-btn" id="nfPlayBtn" target="_blank" rel="noopener">▶ 開啟簡報</a>
        <button class="nf-info-btn" id="nfInfoBtn" type="button">ⓘ 課題資源</button>
      </div>
    </div>
  `;

  const catalog = document.createElement('section');
  catalog.className = 'nf-catalog';
  catalog.innerHTML = `
    <div class="nf-filter-bar" id="nfFilterBar"></div>
    <div id="nfRows"></div>
  `;

  main.append(hero, catalog);

  let selectedEra = 'ALL';

  function getErasForGrade() {
    return grade === '中二'
      ? ['五代宋', '元', '明', '清']
      : ['民國', '國民政府', '新中國', '改革開放'];
  }

  function renderHero() {
    const parent = parentTopic();
    if (!parent) return;
    if (branchId && !branches(parent).some(t => t.id === branchId)) branchId = null;
    const t = currentTopic();

    const bg = q('#nfHeroBg');
    bg.classList.remove('loaded');
    if (t.image) {
      const loader = new Image();
      loader.onload = () => {
        if (currentTopic() !== t) return;
        bg.src = t.image;
        bg.alt = t.title;
        bg.classList.add('loaded');
      };
      loader.src = t.image;
    } else {
      bg.removeAttribute('src');
    }

    const links = presentationLinks(t);
    const hasLink = links.length > 0;

    q('#nfHeroKicker').innerHTML = `<span class="nf-hero-badge">${t.grade}</span><span>${t.period}</span>`;
    q('#nfHeroTitle').textContent = parent.title;

    const branchWrap = q('#nfHeroBranches');
    branchWrap.replaceChildren();
    const items = branches(parent);
    if (items.length > 1) {
      for (const item of items) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'nf-branch-chip';
        b.textContent = item.branchLabel || item.title;
        b.setAttribute('aria-pressed', String(item === t));
        b.onclick = () => {
          branchId = item.id;
          render();
        };
        branchWrap.append(b);
      }
    }

    const playBtn = q('#nfPlayBtn');
    playBtn.classList.toggle('pending', !hasLink);
    playBtn.textContent = links.length > 1
      ? `▶ 選擇簡報 (${links.length})`
      : hasLink ? '▶ 開啟簡報' : '連結後補';
    if (links.length === 1) playBtn.href = links[0].url;
    else playBtn.removeAttribute('href');

    playBtn.onclick = e => {
      if (links.length !== 1) {
        e.preventDefault();
        links.length ? showLinks('選擇簡報', links) : msg();
      }
    };

    const infoBtn = q('#nfInfoBtn');
    const allRes = items.some(x => presentationLinks(x).length || (x.resources || []).length);
    infoBtn.disabled = !allRes;
    infoBtn.onclick = () => showLinks('課題資源', items.flatMap(x => [...presentationLinks(x), ...(x.resources || [])]));
  }

  function renderCatalog() {
    const eras = getErasForGrade();
    if (selectedEra !== 'ALL' && !eras.includes(selectedEra)) selectedEra = 'ALL';

    const filterBar = q('#nfFilterBar');
    filterBar.replaceChildren();

    const allPill = document.createElement('button');
    allPill.type = 'button';
    allPill.className = 'nf-filter-pill' + (selectedEra === 'ALL' ? ' active' : '');
    allPill.textContent = '全部課題';
    allPill.onclick = () => {
      selectedEra = 'ALL';
      renderCatalog();
    };
    filterBar.append(allPill);

    for (const era of eras) {
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'nf-filter-pill' + (selectedEra === era ? ' active' : '');
      pill.textContent = cfg[era]?.[0] || era;
      pill.onclick = () => {
        selectedEra = era;
        const first = visible().find(t => t.era === era);
        if (first) {
          pool = visible();
          active = pool.indexOf(first);
          branchId = null;
          renderHero();
        }
        renderCatalog();
      };
      filterBar.append(pill);
    }

    const rowsWrap = q('#nfRows');
    rowsWrap.replaceChildren();
    const activeParent = parentTopic();
    const showEras = selectedEra === 'ALL' ? eras : [selectedEra];

    for (const era of showEras) {
      const eraTopics = visible().filter(t => t.era === era);
      if (!eraTopics.length) continue;

      const section = document.createElement('div');
      section.className = 'nf-row-section';

      const header = document.createElement('div');
      header.className = 'nf-row-header';
      header.innerHTML = `<h3 class="nf-row-title">${cfg[era]?.[0] || era}</h3><span class="nf-row-count">${eraTopics.length} 個課題</span>`;

      const track = document.createElement('div');
      track.className = 'nf-row-track';

      for (const topic of eraTopics) {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'nf-card' + (topic === activeParent ? ' active' : '');

        const hasPrezi = branches(topic).some(b => presentationLinks(b).length > 0);
        const tag = `<span class="nf-card-tag ${hasPrezi ? 'ready' : ''}">${hasPrezi ? 'PREZI' : '待補'}</span>`;
        const meta = `<span class="nf-card-meta"><span class="nf-card-period">${topic.period}</span><span class="nf-card-title">${topic.title}</span></span>`;

        if (topic.image) {
          const img = document.createElement('img');
          img.src = topic.image;
          img.alt = topic.title;
          img.loading = 'lazy';
          img.onerror = () => {
            img.replaceWith(Object.assign(document.createElement('div'), {
              className: 'nf-card-placeholder',
              textContent: '封面待加入'
            }));
          };
          card.append(img);
        } else {
          const ph = document.createElement('div');
          ph.className = 'nf-card-placeholder';
          ph.textContent = '封面待加入';
          card.append(ph);
        }

        card.insertAdjacentHTML('beforeend', tag + meta);

        card.onclick = () => {
          pool = visible();
          active = pool.indexOf(topic);
          branchId = null;
          renderHero();
          rowsWrap.querySelectorAll('.nf-card').forEach(c => c.classList.toggle('active', c === card));
          window.scrollTo({ top: 0, behavior: 'smooth' });
        };

        track.append(card);
      }

      const wrap = document.createElement('div');
      wrap.className = 'nf-row-wrap';

      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'nf-row-arrow prev';
      prevBtn.setAttribute('aria-label', '向左捲動');
      prevBtn.textContent = '‹';
      prevBtn.hidden = true;

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'nf-row-arrow next';
      nextBtn.setAttribute('aria-label', '向右捲動');
      nextBtn.textContent = '›';

      const syncArrows = () => {
        prevBtn.hidden = track.scrollLeft <= 8;
        nextBtn.hidden = track.scrollLeft + track.clientWidth >= track.scrollWidth - 8;
      };
      prevBtn.onclick = () => track.scrollBy({ left: -track.clientWidth * 0.75, behavior: 'smooth' });
      nextBtn.onclick = () => track.scrollBy({ left: track.clientWidth * 0.75, behavior: 'smooth' });
      track.addEventListener('scroll', syncArrows, { passive: true });
      requestAnimationFrame(syncArrows);

      wrap.append(prevBtn, track, nextBtn);
      section.append(header, wrap);
      rowsWrap.append(section);
    }
  }

  const baseRender = render;
  render = function () {
    baseRender();
    renderHero();
    renderCatalog();
  };

  const baseSetGrade = setGrade;
  setGrade = function (g) {
    selectedEra = 'ALL';
    baseSetGrade(g);
  };

  render();
})();
