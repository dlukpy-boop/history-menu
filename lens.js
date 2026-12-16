/* Transparent Acrylic Lens + On-Demand Embroidered Dynasty Arc + 4-Way Swipe */
(() => {
  const sidebar = q('.sidebar');
  if (!sidebar) return;

  // Brand in topbar
  const brand = document.createElement('div');
  brand.className = 'ln-brand';
  brand.innerHTML = '<div class="ln-seal">史</div><span class="ln-brand-title">中國歷史課堂</span>';
  sidebar.prepend(brand);

  // Add 全部課題 into topbar
  const topbar = q('.topbar');
  const allBtn = document.createElement('button');
  allBtn.type = 'button';
  allBtn.className = 'ln-top-btn';
  allBtn.textContent = '全部課題';
  allBtn.onclick = () => {
    setMenuOpen(false);
    openTopics('全部課題', visible());
  };
  topbar.insertBefore(allBtn, q('#resourceDirectory'));

  // Build 3D Lens Stage
  const main = q('main');
  const viewport = document.createElement('section');
  viewport.className = 'ln-viewport';
  viewport.innerHTML = `
    <div class="ln-floor"></div>
    <div class="ln-floor-shadow"></div>
    <button class="ln-dir-btn left" type="button" aria-label="上一課題">‹</button>
    <button class="ln-dir-btn right" type="button" aria-label="下一課題">›</button>
    <div class="ln-stage-box">
      <div class="ln-lens-frame" id="lnLensFrame"></div>
      <div class="ln-carousel" id="lnCarousel"></div>
    </div>
    <div class="ln-branches" id="lnBranches"></div>
  `;

  // Bottom-center on-demand trigger button
  const triggerWrap = document.createElement('div');
  triggerWrap.className = 'ln-trigger-wrap';
  triggerWrap.innerHTML = `
    <button class="ln-trigger-btn" id="lnTriggerBtn" type="button" aria-expanded="false">
      <span class="ln-trigger-dot">朝</span>
      <span id="lnTriggerLabel">選擇朝代</span>
      <span class="ln-trigger-chevron">▲</span>
    </button>
  `;

  // On-demand Embroidered Dynasty Arc Overlay (hidden by default; blurs background when open)
  const arcOverlay = document.createElement('div');
  arcOverlay.className = 'ln-arc-overlay';
  arcOverlay.id = 'lnArcOverlay';
  arcOverlay.innerHTML = `
    <div class="ln-arc-panel">
      <div class="ln-arc-row" id="lnArcRow"></div>
    </div>
  `;

  main.append(viewport);
  document.body.append(arcOverlay, triggerWrap);

  const carousel = q('#lnCarousel');
  const branchesWrap = q('#lnBranches');
  const arcRow = q('#lnArcRow');
  const triggerBtn = q('#lnTriggerBtn');
  const triggerLabel = q('#lnTriggerLabel');
  const lensFrame = q('#lnLensFrame');

  function erasForGrade() {
    return grade === '中二'
      ? ['五代宋', '元', '明', '清']
      : ['民國', '國民政府', '新中國', '改革開放'];
  }

  function setMenuOpen(open) {
    document.body.classList.toggle('menu-open', open);
    triggerBtn.setAttribute('aria-expanded', String(open));
  }

  triggerBtn.onclick = () => {
    setMenuOpen(!document.body.classList.contains('menu-open'));
  };

  arcOverlay.onclick = e => {
    if (e.target === arcOverlay) setMenuOpen(false);
  };

  let eraAnimating = false;

  function switchEra(era, direction = 1) {
    const items = visible().filter(t => t.era === era);
    if (!items.length || eraAnimating) return;

    const currentEra = parentTopic()?.era;
    if (currentEra === era) {
      pool = items;
      active = 0;
      branchId = null;
      renderAll();
      return;
    }

    eraAnimating = true;
    const leaveClass = direction > 0 ? 'era-leaving-up' : 'era-leaving-down';
    const enterClass = direction > 0 ? 'era-entering-up' : 'era-entering-down';

    carousel.classList.add(leaveClass);
    setTimeout(() => {
      pool = items;
      active = 0;
      branchId = null;
      renderAll();
      carousel.classList.remove(leaveClass);
      carousel.classList.add(enterClass);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          carousel.classList.remove(enterClass);
          eraAnimating = false;
        });
      });
    }, 240);
  }

  function stepEra(delta) {
    const eras = erasForGrade();
    const curEra = parentTopic()?.era;
    const idx = Math.max(0, eras.indexOf(curEra));
    const nextIdx = (idx + delta + eras.length) % eras.length;
    switchEra(eras[nextIdx], delta);
  }

  function stepTopic(delta) {
    if (!pool.length) return;
    active = (active + delta + pool.length) % pool.length;
    branchId = null;
    // Subtle 3D tilt pulse on the acrylic lens when swiping
    lensFrame.style.transform = `translate(-50%, -50%) rotateY(${delta > 0 ? -3.5 : 3.5}deg)`;
    setTimeout(() => {
      lensFrame.style.transform = 'translate(-50%, -50%)';
    }, 220);
    renderAll();
  }

  function slabTransform(offset) {
    if (offset === 0) {
      return {
        transform: 'translate3d(-50%, -50%, 0px) scale(1)',
        opacity: 1,
        zIndex: 20,
        filter: 'none'
      };
    }
    const sign = offset < 0 ? -1 : 1;
    const abs = Math.abs(offset);
    if (abs > 2) {
      return {
        transform: `translate3d(calc(-50% + ${sign * 540}px), -50%, -320px) rotateY(${-sign * 34}deg) scale(0.66)`,
        opacity: 0,
        zIndex: 1,
        filter: 'blur(4px)'
      };
    }
    const tx = sign * (abs === 1 ? 350 : 500);
    const tz = abs === 1 ? -160 : -300;
    const ry = -sign * (abs === 1 ? 22 : 32);
    const sc = abs === 1 ? 0.78 : 0.62;
    return {
      transform: `translate3d(calc(-50% + ${tx}px), -50%, ${tz}px) rotateY(${ry}deg) scale(${sc})`,
      opacity: abs === 1 ? 0.56 : 0.2,
      zIndex: 14 - abs * 3,
      filter: abs === 1 ? 'blur(2px) brightness(0.75)' : 'blur(4px) brightness(0.5)'
    };
  }

  function renderCarousel() {
    carousel.replaceChildren();
    branchesWrap.replaceChildren();
    if (!pool.length) return;

    const n = pool.length;
    for (let i = 0; i < n; i++) {
      let offset = i - active;
      if (n >= 3) {
        if (offset > n / 2) offset -= n;
        if (offset < -n / 2) offset += n;
      }

      const topic = pool[i];
      const isCenter = offset === 0;
      const cur = isCenter ? currentTopic() : topic;
      const st = slabTransform(offset);

      const slab = document.createElement('article');
      slab.className = 'ln-slab';
      slab.dataset.pos = String(offset);
      slab.style.transform = st.transform;
      slab.style.opacity = st.opacity;
      slab.style.zIndex = st.zIndex;
      slab.style.filter = st.filter;
      slab.style.pointerEvents = Math.abs(offset) <= 2 ? 'auto' : 'none';

      const media = document.createElement('div');
      media.className = 'ln-slab-media';
      if (cur.image) {
        const img = document.createElement('img');
        img.src = cur.image;
        img.alt = cur.title;
        img.onerror = () => {
          img.replaceWith(Object.assign(document.createElement('div'), {
            className: 'ln-slab-placeholder',
            textContent: '封面待加入'
          }));
        };
        media.append(img);
      } else {
        const ph = document.createElement('div');
        ph.className = 'ln-slab-placeholder';
        ph.textContent = '封面待加入';
        media.append(ph);
      }

      const info = document.createElement('div');
      info.className = 'ln-slab-info';

      const meta = document.createElement('div');
      meta.className = 'ln-slab-meta';
      meta.innerHTML = `<div class="ln-slab-period">${topic.period} · ${topic.grade}</div><h2 class="ln-slab-title">${topic.title}</h2>`;

      const actions = document.createElement('div');
      actions.className = 'ln-slab-actions';

      if (isCenter) {
        const items = branches(topic);
        const hasRes = items.some(x => presentationLinks(x).length || (x.resources || []).length);
        const resBtn = document.createElement('button');
        resBtn.type = 'button';
        resBtn.className = 'ln-slab-btn';
        resBtn.textContent = '資源';
        resBtn.disabled = !hasRes;
        resBtn.onclick = e => {
          e.stopPropagation();
          showLinks('課題資源', items.flatMap(x => [...presentationLinks(x), ...(x.resources || [])]));
        };

        const links = presentationLinks(cur);
        const openLink = document.createElement('a');
        openLink.className = 'ln-slab-btn primary' + (links.length ? '' : ' pending');
        openLink.target = '_blank';
        openLink.rel = 'noopener';
        openLink.textContent = links.length > 1
          ? `選擇簡報 (${links.length})`
          : links.length ? '▶ 開啟簡報' : '連結後補';
        if (links.length === 1) openLink.href = links[0].url;
        openLink.onclick = e => {
          e.stopPropagation();
          if (links.length !== 1) {
            e.preventDefault();
            links.length ? showLinks('選擇簡報', links) : msg();
          }
        };

        actions.append(resBtn, openLink);

        if (items.length > 1) {
          for (const item of items) {
            const b = document.createElement('button');
            b.type = 'button';
            b.textContent = item.branchLabel || item.title;
            b.setAttribute('aria-pressed', String(item === cur));
            b.onclick = () => {
              branchId = item.id;
              renderAll();
            };
            branchesWrap.append(b);
          }
        }
      }

      info.append(meta, actions);
      slab.append(media, info);

      if (!isCenter) {
        slab.onclick = () => {
          active = i;
          branchId = null;
          renderAll();
        };
      }

      carousel.append(slab);
    }
  }

  function renderEmbroideredArc() {
    const keys = [...erasForGrade(), '視訊'];
    const curEra = parentTopic()?.era;
    triggerLabel.textContent = cfg[curEra]?.[0] || '選擇朝代';
    arcRow.replaceChildren();

    const mid = (keys.length - 1) / 2;
    keys.forEach((k, idx) => {
      const dist = idx - mid; // -2, -1, 0, 1, 2
      const liftY = -(1 - Math.pow(dist / 2.2, 2)) * 28;
      const rot = dist * 3.5;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ln-emb-btn' + (k === curEra ? ' active' : '');
      btn.style.transform = `translateY(${liftY}px) rotate(${rot}deg)`;

      const frame = navFrames[k];
      btn.innerHTML = `
        <svg viewBox="${frame.box}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <image href="assets/${cfg[k][1]}" width="${frame.w}" height="${frame.h}" />
        </svg>
        <span>${cfg[k][0]}</span>
      `;

      btn.onclick = () => {
        setMenuOpen(false);
        if (k === '視訊') {
          openVideos();
        } else {
          const eras = erasForGrade();
          const curIdx = eras.indexOf(curEra);
          const nextIdx = eras.indexOf(k);
          switchEra(k, nextIdx >= curIdx ? 1 : -1);
        }
      };

      arcRow.append(btn);
    });
  }

  function renderAll() {
    renderCarousel();
    renderEmbroideredArc();
  }

  q('.ln-dir-btn.left').onclick = () => stepTopic(-1);
  q('.ln-dir-btn.right').onclick = () => stepTopic(1);

  // 4-way Touch / Pointer Swipe
  let startX = 0, startY = 0, tracking = false;
  viewport.addEventListener('pointerdown', e => {
    if (e.target.closest('button, a')) return;
    startX = e.clientX;
    startY = e.clientY;
    tracking = true;
  });

  viewport.addEventListener('pointerup', e => {
    if (!tracking) return;
    tracking = false;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.abs(dx) < 40 && Math.abs(dy) < 40) return;

    if (Math.abs(dx) >= Math.abs(dy)) {
      stepTopic(dx < 0 ? 1 : -1);
    } else {
      stepEra(dy < 0 ? 1 : -1);
    }
  });

  // Keyboard navigation
  document.onkeydown = e => {
    if (e.key === 'Escape') {
      closeSheet();
      setMenuOpen(false);
    }
    if (back.classList.contains('show') || q('#editor').open) return;
    if (e.key === 'ArrowLeft') stepTopic(-1);
    if (e.key === 'ArrowRight') stepTopic(1);
    if (e.key === 'ArrowUp') { e.preventDefault(); stepEra(-1); }
    if (e.key === 'ArrowDown') { e.preventDefault(); stepEra(1); }
  };

  const baseRender = render;
  render = function () {
    baseRender();
    renderAll();
  };

  const baseSetGrade = setGrade;
  setGrade = function (g) {
    setMenuOpen(false);
    baseSetGrade(g);
    const firstEra = erasForGrade()[0];
    pool = visible().filter(t => t.era === firstEra);
    active = 0;
    branchId = null;
    renderAll();
  };

  const initEra = erasForGrade()[0];
  pool = visible().filter(t => t.era === initEra);
  active = 0;
  renderAll();
})();
