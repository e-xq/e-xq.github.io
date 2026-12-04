const XQ_BUCKET = 'https://cn-sy1.rains3.com/xq-d-bucket/xq-index-res/';
  const REPO = 'e-xq/e-xq.github.io';
  const COLOR_MAP = {
    'P': '#f06292', 'Pink': '#f06292',
    'R': '#ef5350', 'Red': '#ef5350',
    'O': '#ff9800', 'Orange': '#ff9800',
    'Y': '#f9a825', 'Yellow': '#f9a825',
    'G': '#66bb6a', 'Green': '#66bb6a',
    'B': '#42a5f5', 'Blue': '#42a5f5',
    'I': '#26c6da', 'Indigo': '#26c6da',
    'Pur': '#ab47bc', 'Purple': '#ab47bc',
    'W': '#ffffff', 'White': '#ffffff',
    'Bk': '#212121', 'Black': '#212121',
    'U': 'auto'
  };

  /* ===== 涟漪动效 ===== */
  document.addEventListener('click', function(e) {
    const host = e.target.closest('.ripple-host');
    if (!host) return;
    const rect = host.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2;
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;
    const span = document.createElement('span');
    span.className = 'ripple-span';
    span.style.width = span.style.height = size + 'px';
    span.style.left = x + 'px';
    span.style.top = y + 'px';
    host.appendChild(span);
    span.addEventListener('animationend', () => span.remove());
  });

  /* ===== 按钮防抖 ===== */
  let btnLock = false;
  document.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn || btn.classList.contains('cmd-copy') || btn.classList.contains('dep-copy')) return;
    if (btn.classList.contains('active')) { e.stopImmediatePropagation(); return; }
    if (btnLock) { e.stopImmediatePropagation(); return; }
    btnLock = true;
    setTimeout(() => { btnLock = false; }, 300);
  });

  /* ===== 抽屉 ===== */
  let dOpen = false;
  function _setDrawerBlur(px) { document.documentElement.style.setProperty('--drawer-blur', px + 'px'); }
  function _clearDrawerDrag() {
    const bd = document.getElementById('drawerBackdrop');
    if (bd) bd.classList.remove('drag');
    document.documentElement.style.removeProperty('--drawer-blur');
  }
  function openDrawer() {
    _clearDrawerDrag();
    document.getElementById('drawer').classList.add('open');
    document.getElementById('drawerBackdrop').classList.add('visible');
    document.body.style.overflow = 'hidden';
    const bgVideo = document.querySelector('.bg-video');
    if (bgVideo) bgVideo.style.filter = 'blur(1.5px)';
    dOpen = true;
  }
  function closeDrawer() {
    _clearDrawerDrag();
    document.getElementById('drawer').classList.remove('open');
    document.getElementById('drawerBackdrop').classList.remove('visible');
    document.body.style.overflow = '';
    const bgVideo = document.querySelector('.bg-video');
    if (bgVideo) bgVideo.style.filter = '';
    dOpen = false;
  }
  function toggleDrawer() {
    const dlg = document.getElementById('announcementDialog');
    if (dlg && dlg.classList.contains('visible')) return;
    dOpen ? closeDrawer() : openDrawer();
  }

  /* ===== 手势追踪 ===== */
  let tx = 0, ty = 0, tmoved = false, tmode = null;
  document.addEventListener('touchstart', e => {
    const dlg = document.getElementById('announcementDialog');
    if (dlg && dlg.classList.contains('visible')) { tmode = null; return; }
    tx = e.touches[0].clientX; ty = e.touches[0].clientY; tmoved = false; tmode = null;
    if (e.target.closest && e.target.closest('.ios-tabbar, .tabs, .gallery-container')) return;
    if (document.getElementById('drawer').classList.contains('open')) tmode = 'close';
    else if (tx < 60) tmode = 'open';
  }, { passive: true });
  document.addEventListener('touchmove', e => {
    if (!tmode) return;
    const dx = e.touches[0].clientX - tx, dy = Math.abs(e.touches[0].clientY - ty);
    if (!tmoved) {
      if (dy > Math.abs(dx) && dy > 12) { tmode = null; return; }
      if (Math.abs(dx) < 8) return;
      tmoved = true;
      document.getElementById('drawerBackdrop').classList.add('drag');
    }
    const d = document.getElementById('drawer'), bd = document.getElementById('drawerBackdrop');
    const W = d.offsetWidth || 320, base = d.classList.contains('open') ? 1 : 0;
    let r = base + dx / W; r = Math.max(0, Math.min(1, r));
    d.style.transition = 'none'; bd.style.transition = 'none'; bd.style.visibility = 'visible';
    d.style.transform = `translateX(${(r - 1) * W}px)`;
    bd.style.opacity = r * 0.4; bd.style.pointerEvents = r > 0.5 ? 'auto' : 'none';
    _setDrawerBlur(r * 2);
    if (tmode === 'open' && dx > 10 && e.cancelable) e.preventDefault();
  }, { passive: false });
  document.addEventListener('touchend', e => {
    if (!tmode) return;
    const dx = e.changedTouches[0].clientX - tx;
    const W = document.getElementById('drawer').offsetWidth || 320;
    const base = dOpen ? 1 : 0, r = base + dx / W;
    const should = tmode === 'open' ? r > 0.3 : r > 0.6;
    tmode = null; tmoved = false;
    if (should) openDrawer(); else closeDrawer();
    _clearDrawerDrag();
    const d = document.getElementById('drawer'), bd = document.getElementById('drawerBackdrop');
    d.style.transition = ''; d.style.transform = '';
    bd.style.transition = ''; bd.style.opacity = ''; bd.style.pointerEvents = ''; bd.style.visibility = '';
  }, { passive: true });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });

  /* ===== 导航栏 ===== */
  const navItems = document.querySelectorAll('.nav-rail-item');
  navItems.forEach(item => {
    item.addEventListener('click', function() {
      if (this.classList.contains('active')) return;
      if (this.dataset.section === 'hero-section') {
        isNavScrolling = true;
        updateNavRail('hero-section');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        clearTimeout(navTimer);
        navTimer = setTimeout(() => { isNavScrolling = false; commitNavRail(); }, 1200);
      } else {
        scrollToSection(this.dataset.section);
      }
    });
  });

  function updateNavRail(sectionId) {
    activeSection = sectionId;
    navItems.forEach(item => {
      item.classList.toggle('active', item.dataset.section === sectionId);
    });
    document.querySelectorAll('.drawer-item').forEach(el => {
      const oc = el.getAttribute('onclick') || '';
      const m = oc.match(/scrollToSection\('([^']+)'\)/);
      const sec = m ? m[1] : (oc.indexOf('scrollTo') !== -1 ? 'hero-section' : '');
      el.classList.toggle('active', sec === sectionId);
    });
  }
  const sections = ['hero-section', 'epk-intro-section', 'unpacker-section', 'auto-unpacker-section', 'audio-renamer-section'];
  let isNavScrolling = false, navTimer = null, navCommitTimer = null;
  let activeSection = 'hero-section';
  /* keep every section's latest ratio, not just the entries of the current callback —
     a partial entry batch used to leave the rest stale and flip the indicator back and forth */
  const navRatios = new Map();
  const NAV_HYSTERESIS = 0.12;

  function commitNavRail() {
    if (isNavScrolling) return;
    let best = null, bestRatio = 0;
    sections.forEach(id => {
      const r = navRatios.get(id) || 0;
      if (r > bestRatio) { bestRatio = r; best = id; }
    });
    if (!best || best === activeSection) return;
    /* require a clear lead over the section that is currently lit, otherwise a scroll
       resting right on the boundary re-triggers on every frame */
    if (bestRatio < (navRatios.get(activeSection) || 0) + NAV_HYSTERESIS) return;
    updateNavRail(best);
  }

  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => navRatios.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0));
    if (isNavScrolling) return;
    clearTimeout(navCommitTimer);
    navCommitTimer = setTimeout(commitNavRail, 90);
  }, { threshold: [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1], rootMargin: '-64px 0px -35% 0px' });
  sections.forEach(id => {
    const el = document.getElementById(id);
    if (el) navObserver.observe(el);
  });

  function scrollToSection(id) {
    const el = document.getElementById(id);
    if (el) {
      isNavScrolling = true;
      updateNavRail(id);
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      clearTimeout(navTimer);
      navTimer = setTimeout(() => { isNavScrolling = false; commitNavRail(); }, 800);
    }
    if (dOpen) closeDrawer();
  }

  function buildVideoSlide(src) {
    const wrap = document.createElement('div');
    wrap.className = 'gv-slide';
    wrap.innerHTML = '<video playsinline preload="metadata"></video>'
      + '<div class="gv-cover"><span class="gv-play"><span class="material-icons-round">play_arrow</span></span></div>'
      + '<button class="u-btn gv-exit" aria-label="退出沉浸"><span class="material-icons-round">close</span></button>'
      + '<div class="gv-bar"><button class="u-btn gv-btn"><span class="material-icons-round">pause</span></button>'
      + '<div class="gv-track"><div class="gv-fill"></div></div><span class="gv-time">0:00</span></div>';

    const v = wrap.querySelector('video');
    const btn = wrap.querySelector('.gv-btn');
    const icon = btn.querySelector('.material-icons-round');
    const track = wrap.querySelector('.gv-track');
    const fill = wrap.querySelector('.gv-fill');
    const label = wrap.querySelector('.gv-time');
    const cover = wrap.querySelector('.gv-cover');
    v.src = src;

    function fmt(t) {
      if (!isFinite(t) || t < 0) return '0:00';
      return Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
    }
    function sync() {
      const d = isFinite(v.duration) ? v.duration : 0;
      const p = d ? (v.currentTime / d) * 100 : 0;
      fill.style.width = p + '%';
      label.textContent = fmt(v.currentTime) + ' / ' + fmt(d);
    }

    const exitBtn = wrap.querySelector('.gv-exit');

    cover.addEventListener('click', () => {
      if (shouldOpenExternal()) {
        if (v.src) window.open(v.src, '_blank', 'noopener');
        return;
      }
      v.muted = false;
      const p = v.play();
      if (p && p.catch) p.catch(() => {});
      const stage = wrap.closest('.tool-stage');
      if (stage) stage.classList.add('immersive');
    });

    if (exitBtn) exitBtn.addEventListener('click', e => {
      e.stopPropagation();
      try { v.pause(); } catch (err) {}
      try { v.currentTime = 0; } catch (err) {}
      wrap.classList.remove('is-playing');
      const stage = wrap.closest('.tool-stage');
      if (stage) stage.classList.remove('immersive');
    });
    btn.addEventListener('click', e => {
      e.stopPropagation();
      if (v.paused) { const p = v.play(); if (p && p.catch) p.catch(() => {}); }
      else v.pause();
    });
    v.addEventListener('play', () => { wrap.classList.add('is-playing'); icon.textContent = 'pause'; });
    v.addEventListener('pause', () => { icon.textContent = 'play_arrow'; });
    v.addEventListener('timeupdate', sync);
    v.addEventListener('loadedmetadata', sync);

    let dragging = false, wasPlaying = false;
    function seek(e) {
      if (!isFinite(v.duration) || v.duration <= 0) return;
      const r = track.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      try { v.currentTime = p * v.duration; } catch (err) { return; }
      sync();
    }
    track.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      dragging = true;
      wasPlaying = !v.paused;
      if (wasPlaying) v.pause();
      try { track.setPointerCapture(e.pointerId); } catch (err) {}
      seek(e);
    });
    track.addEventListener('pointermove', e => { if (dragging) { e.preventDefault(); seek(e); } });
    const stop = e => {
      if (!dragging) return;
      dragging = false;
      if (e && e.pointerId !== undefined) {
        try { if (track.hasPointerCapture(e.pointerId)) track.releasePointerCapture(e.pointerId); } catch (err) {}
      }
      if (wasPlaying) { wasPlaying = false; const p = v.play(); if (p && p.catch) p.catch(() => {}); }
    };
    track.addEventListener('pointerup', stop);
    track.addEventListener('pointercancel', stop);

    return wrap;
  }

  /* ===== 画廊：工厂，支持多实例 ===== */
  function createGallery(container, nav, opts) {
    opts = opts || {};
    const imgs = [];
    let cur = 0, autoTimer = null, ctlTimer = null, gtx = 0;

    function goTo(n, manual) {
      if (!imgs.length) return;
      const next = (n + imgs.length) % imgs.length;
      if (next === cur) return;
      imgs[cur].classList.remove('active');
      if (nav.children[cur]) nav.children[cur].classList.remove('active');
      cur = next;
      imgs[cur].classList.add('active');
      if (nav.children[cur]) nav.children[cur].classList.add('active');
      syncVideoFlag();
      if (manual) { clearInterval(autoTimer); autoTimer = setTimeout(startAuto, 8000); }
    }

    function startAuto() {
      clearInterval(autoTimer);
      clearTimeout(autoTimer);
      if (opts.auto === false) return;
      autoTimer = setInterval(() => goTo(cur + 1), opts.interval || 4000);
    }

    function add(item, i, onDone, deferActive) {
      const isVideo = item && typeof item === 'object' && item.type === 'video';
      const src = isVideo ? item.src : item;
      let el;
      if (isVideo) {
        el = buildVideoSlide(src);
      } else {
        el = new Image();
        el.className = 'gallery-img';
        el.alt = src.split('/').pop();
        el.onload = () => { if (onDone) onDone(); };
        el.onerror = onDone || null;
        el.src = src;
      }
      if (i === 0 && !deferActive) el.classList.add('active');
      container.insertBefore(el, container.querySelector('.gallery-arrows'));
      imgs.push(el);
      const dot = document.createElement('button');
      dot.className = 'u-btn gallery-dot' + (i === 0 ? ' active' : '');
      dot.onclick = e => { e.stopPropagation(); goTo(i, true); };
      nav.appendChild(dot);
    }

    function showControls() {
      container.classList.add('ctl-visible');
      clearInterval(autoTimer);
      clearTimeout(autoTimer);
      clearTimeout(ctlTimer);
      ctlTimer = setTimeout(() => {
        container.classList.remove('ctl-visible');
        startAuto();
      }, 3000);
    }
    function hideControls() { clearTimeout(ctlTimer); container.classList.remove('ctl-visible'); }

    container.addEventListener('touchstart', e => { gtx = e.touches[0].clientX; }, { passive: true });
    container.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - gtx;
      if (Math.abs(dx) > 50) { dx < 0 ? goTo(cur + 1, true) : goTo(cur - 1, true); }
    }, { passive: true });
    if (opts.wheel !== false) {
      let wheelLock = 0;
      container.addEventListener('wheel', e => {
        e.preventDefault();
        const now = Date.now();
        if (now - wheelLock < 340) return;
        wheelLock = now;
        goTo(e.deltaY > 0 ? cur + 1 : cur - 1, true);
      }, { passive: false });
    }
    container.addEventListener('pointerenter', showControls);
    container.addEventListener('pointermove', showControls);
    container.addEventListener('pointerdown', showControls);
    container.addEventListener('pointerleave', () => { hideControls(); startAuto(); });

    function isVideoAt(idx) {
      const el = imgs[idx];
      return !!el && el.classList.contains('gv-slide');
    }

    function syncVideoFlag() {
      container.parentElement.classList.toggle('is-video', isVideoAt(cur));
    }

    function setItems(items) {
      const stage = container.parentElement;
      const keepH = container.offsetHeight;
      if (keepH > 0) container.style.minHeight = keepH + 'px';

      const oldEls = imgs.slice();
      imgs.length = 0;

      oldEls.forEach(el => el.classList.remove('active'));
      while (nav.firstChild) nav.removeChild(nav.firstChild);
      cur = 0;

      items.forEach((it, i) => add(it, i, null, true));

      const first = imgs[0];
      requestAnimationFrame(() => {
        if (!first) { container.style.minHeight = ''; return; }
        const release = () => { container.style.minHeight = ''; };
        if (first.tagName === 'VIDEO') {
          if (first.readyState >= 1) release();
          else first.addEventListener('loadedmetadata', release, { once: true });
        } else if (first.complete) {
          release();
        } else {
          first.addEventListener('load', release, { once: true });
        }
        first.classList.add('active');
      });

      stage.classList.toggle('single', items.length < 2);
      syncVideoFlag();

      setTimeout(() => {
        oldEls.forEach(el => {
          const v = el.tagName === 'VIDEO' ? el : el.querySelector('video');
          if (v) {
            try { v.pause(); } catch (e) {}
            v.removeAttribute('src');
            try { v.load(); } catch (e) {}
          }
          el.remove();
        });
      }, 460);
    }

    return {
      add,
      goTo,
      setItems,
      startAuto,
      next: () => goTo(cur + 1, true),
      prev: () => goTo(cur - 1, true),
      download: () => {
        const el = imgs[cur];
        if (!el) return;
        const src = el.tagName === 'VIDEO' ? (el.currentSrc || el.src) : el.src;
        if (!src) return;
        const a = document.createElement('a');
        a.href = src;
        a.download = src.split('/').pop();
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      },
      fullscreen: () => {
        const el = imgs[cur];
        if (!el) return;
        const v = el.tagName === 'VIDEO' ? el : el.querySelector('video');
        if (v) {
          const slide = v.closest('.gv-slide');
          const cover = slide && slide.querySelector('.gv-cover');
          if (cover) cover.click();
        } else if (el.src) openImagePreview(el.src);
      }
    };
  }

  const mainGallery = createGallery(
    document.getElementById('galleryContainer'),
    document.getElementById('galleryNav'),
    { interval: 4000 }
  );
  const epkGallery = createGallery(
    document.getElementById('epkGalleryContainer'),
    document.getElementById('epkGalleryNav'),
    { interval: 5000, wheel: false }
  );

  window.galleryPrev = () => mainGallery.prev();
  window.galleryNext = () => mainGallery.next();
  window.galleryDownload = () => mainGallery.download();
  window.epkGalleryPrev = () => epkGallery.prev();
  window.epkGalleryNext = () => epkGallery.next();
  window.epkGalleryDownload = () => epkGallery.download();
  window.galleryFullscreen = () => mainGallery.fullscreen();
  window.epkGalleryFullscreen = () => epkGallery.fullscreen();

  const SHOT_BASE = XQ_BUCKET + 'Screenshot/';
  async function initGallery() {
    try {
      const res = await fetch(SHOT_BASE + 'manifest.json');
      const data = await res.json();
      const images = data.screenshots || [];
      if (!images.length) return;
      const vp = document.getElementById('galleryContainer');
      const total = images.length, loaded = { v: 0 };
      const el = document.createElement('div');
      el.className = 'gallery-loading';
      el.innerHTML = `<div class="gallery-progress"><div class="gallery-progress-bar" style="width:0%"></div></div><div class="gallery-loading-text">加载中 0/${total}</div>`;
      vp.appendChild(el);
      const bar = el.querySelector('.gallery-progress-bar');
      const text = el.querySelector('.gallery-loading-text');
      function tick() {
        loaded.v++;
        bar.style.width = (loaded.v / total * 100) + '%';
        text.textContent = `加载中 ${loaded.v}/${total}`;
        if (loaded.v >= total) {
          el.classList.add('done');
          setTimeout(() => el.remove(), 300);
          mainGallery.startAuto();
        }
      }
      images.forEach((name, i) => mainGallery.add(SHOT_BASE + name, i, tick));
    } catch (e) { console.warn('Gallery load failed:', e); }
  }

  function initEpkGallery() {
    const shots = [
      XQ_BUCKET + 'assets/epk_demo/Home.jpg',
      XQ_BUCKET + 'assets/epk_demo/Tools.jpg'
    ];
    const box = document.getElementById('epkGalleryContainer');
    if (!box) return;
    shots.forEach((src, i) => epkGallery.add(src, i));
    epkGallery.startAuto();
  }

  /* ===== 选项卡 ===== */
  async function switchTab(scope, type) {
    const section = document.getElementById(scope === 'unpacker' ? 'unpacker-section' : 'auto-unpacker-section');
    const tabs = section.querySelectorAll(':scope > .tabs > .tab');
    const panels = section.querySelectorAll(':scope > .tab-content');
    const targetTab = section.querySelector(`.tab[data-tab="${type}"]`);
    if (targetTab.classList.contains('active')) return;
    tabs.forEach(t => t.classList.remove('active'));
    panels.forEach(p => p.classList.remove('active'));
    targetTab.classList.add('active');
    document.getElementById('panel-' + type).classList.add('active');
    if (scope === 'auto-unpacker') {
      if (type === 'map') {
        const sub = document.querySelector('#mapSubTabs .tab.active')?.dataset.sub || 'filter';
        await buildAutoMap(sub);
      } else if (type === 'filelist') {
        await buildAutoFileList();
      }
    }
  }
  function switchAutoTab(type) { switchTab('auto-unpacker', type); }

  /* ===== 分段胶囊滑动指示器 =====
     位置全靠 CSS 算：容器上的 --tab-n / --tab-i 驱动 .tab-indicator 的 left/width
     切换时只改一个数字，滑块自己过渡过去，不用测量像素 */
  function syncTabBar(bar) {
    const tabs = bar.querySelectorAll(':scope > .tab');
    if (!tabs.length) return;
    let ind = bar.querySelector(':scope > .tab-indicator');
    if (!ind) {
      ind = document.createElement('span');
      ind.className = 'tab-indicator';
      bar.insertBefore(ind, bar.firstChild);
    }
    let idx = 0;
    tabs.forEach((t, i) => { if (t.classList.contains('active')) idx = i; });
    bar.style.setProperty('--tab-n', String(tabs.length));
    bar.style.setProperty('--tab-i', String(idx));
  }
  /* 命中判定 —— 照搬 DS：拿每个 tab 的 rect 判断指针落在谁身上
     压在间隙上返回 null（DS 此刻不切），越过两端则吸附首尾 */
  function tabHitTest(bar, clientX) {
    const items = Array.from(bar.querySelectorAll(':scope > .tab'));
    let first = null, last = null, minLeft = Infinity, maxRight = -Infinity;
    for (const it of items) {
      const r = it.getBoundingClientRect();
      if (clientX >= r.left && clientX <= r.right) return items.indexOf(it);
      if (r.left < minLeft) { minLeft = r.left; first = it; }
      if (r.right > maxRight) { maxRight = r.right; last = it; }
    }
    if (first && clientX < minLeft) return items.indexOf(first);
    if (last && clientX > maxRight) return items.indexOf(last);
    return null;
  }

  let tabDrag = null;

  function initTabDrag(bar) {
    const listTabs = () => Array.from(bar.querySelectorAll(':scope > .tab'));
    const actIdx = () => Math.max(0, listTabs().findIndex(t => t.classList.contains('active')));
    const movePill = i => bar.style.setProperty('--tab-i', String(i));

    function onMove(e) {
      if (!tabDrag || tabDrag.bar !== bar || e.pointerId !== tabDrag.pointerId) return;
      if (Math.abs(e.clientX - tabDrag.startX) > 2) tabDrag.moved = true;
      const hit = tabHitTest(bar, e.clientX);
      /* 过渡交给 CSS：这里只翻 index，位移自己缓动过去 */
      if (hit !== null && hit !== tabDrag.previewIdx) {
        tabDrag.previewIdx = hit;
        movePill(hit);
      }
    }

    function stopListen() {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp, true);
      document.removeEventListener('pointercancel', onCancel, true);
    }

    function takeDrag() {
      if (!tabDrag || tabDrag.bar !== bar) return null;
      const d = tabDrag;
      tabDrag = null;
      bar.classList.remove('is-dragging');
      return d;
    }

    function onUp(e) {
      stopListen();
      const d = takeDrag();
      if (!d) return;

      /* 情况一 · 轻点：预览弹回原位，切换完全交给原生 click */
      if (!d.moved) { movePill(actIdx()); return; }

      /* 情况二 · 拖动：落到指针最终所在的格子 */
      const hit = tabHitTest(bar, e.clientX);
      const idx = hit === null ? d.previewIdx : hit;
      if (idx !== actIdx()) listTabs()[idx].click();
      else movePill(actIdx());
    }

    function onCancel() {
      stopListen();
      if (takeDrag()) movePill(actIdx());
    }

    bar.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      if (listTabs().length < 2) return;
      /* 不用 setPointerCapture：那会把后继 click 的 target 抢成容器，tab 的 onclick 就收不到了 */
      tabDrag = { bar, pointerId: e.pointerId, startX: e.clientX, moved: false, previewIdx: actIdx() };
      bar.classList.add('is-dragging');
      document.addEventListener('pointermove', onMove, { passive: true });
      document.addEventListener('pointerup', onUp, true);
      document.addEventListener('pointercancel', onCancel, true);
      /* DS 是「按下即预览」 */
      const hit = tabHitTest(bar, e.clientX);
      if (hit !== null && hit !== tabDrag.previewIdx) {
        tabDrag.previewIdx = hit;
        movePill(hit);
      }
    });
  }

  function syncAllTabs() {
    document.querySelectorAll('.tabs').forEach(bar => {
      syncTabBar(bar);
      if (bar.dataset.tabObserved) return;
      bar.dataset.tabObserved = '1';
      initTabDrag(bar);
      new MutationObserver(() => syncTabBar(bar))
        .observe(bar, { attributes: true, attributeFilter: ['class'], subtree: true });
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncAllTabs);
  } else {
    syncAllTabs();
  }

  let currentMapSub = 'filter';
  async function switchMapSub(sub) {
    if (currentMapSub === sub) return; currentMapSub = sub;
    const tabs = document.querySelectorAll('#mapSubTabs .tab');
    tabs.forEach(t => t.classList.remove('active'));
    document.querySelector(`#mapSubTabs .tab[data-sub="${sub}"]`).classList.add('active');
    document.getElementById('map-sub-label').textContent = { filter: '字符串提取', root: '根目录提取', full: '全部提取' }[sub];
    await buildAutoMap(sub);
  }

  /* ===== 安全加固 ===== */
  if (window.opener && window !== window.top) {
    try { window.opener.location.origin === location.origin && (window.opener.location.href = '#'); } catch(e) {}
  }
  document.addEventListener('contextmenu', e => {
    const allowed = ['INPUT', 'TEXTAREA'].includes(e.target.tagName);
    if (!allowed) e.preventDefault();
  }, { passive: false });

  /* ===== GitHub API ===== */
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function stripComments(json) {
    return json.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  }
  const CACHE_KEY = 'gh_api_cache';
  const CACHE_MAX_AGE = 86400000;

  function getCache(url) {
    try {
      const stored = localStorage.getItem(CACHE_KEY);
      if (!stored) return null;
      const cache = JSON.parse(stored);
      if (!cache[url]) return null;
      const age = Date.now() - cache[url].ts;
      return { data: cache[url].data, age, expired: age > CACHE_MAX_AGE };
    } catch {}
    return null;
  }
  function setCache(url, data) {
    try {
      const stored = localStorage.getItem(CACHE_KEY);
      const cache = stored ? JSON.parse(stored) : {};
      cache[url] = { data, ts: Date.now() };
      localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
    } catch {}
  }
  function fetchWithCache(url, forceRefresh = false) {
    return new Promise(async (resolve) => {
      const cached = getCache(url);
      if (cached && !forceRefresh && !cached.expired) {
        resolve({ data: cached.data, usedCache: true, error: null });
        return;
      }
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(res.status);
        const data = await res.json();
        setCache(url, data);
        resolve({ data, usedCache: false, error: null });
      } catch (e) {
        if (cached) {
          resolve({ data: cached.data, usedCache: true, error: null });
        } else {
          resolve({ data: [], usedCache: false, error: e.message });
        }
      }
    });
  }
  async function fetchJSON(url) {
    const res = await fetch(url + (url.includes('?') ? '&' : '?') + 't=' + Date.now());
    const text = await res.text();
    return JSON.parse(stripComments(text));
  }
  function parseColorText(text) {
    const keys = Object.keys(COLOR_MAP).sort((a, b) => b.length - a.length);
    const colorRegex = new RegExp('#(' + keys.join('|') + ')', 'g');
    const parts = text.split(colorRegex).filter(p => p !== '');
    let result = '', inColor = false;
    for (const part of parts) {
      if (COLOR_MAP[part]) {
        if (inColor) result += '</span>';
        const color = COLOR_MAP[part] === 'auto' ? 'var(--auto-color)' : COLOR_MAP[part];
        result += `<span style="color:${color}">`;
        inColor = true;
      } else {
        if (!inColor) {
          result += `<span style="color:var(--auto-color)">`;
          inColor = true;
        }
        result += esc(part);
      }
    }
    if (inColor) result += '</span>';
    return result;
  }
  function getVer(f) { const m = f.match(/(\d+(?:\.\d+)+)/); return m ? m[1] : '0'; }
  function cmpVer(a, b) { const pa = a.split('.').map(Number), pb = b.split('.').map(Number); for (let i = 0; i < Math.max(pa.length, pb.length); i++) { const d = (pa[i] || 0) - (pb[i] || 0); if (d) return d; } return 0; }
  let histToggling = false;
  function toggleHist(tid, lid) {
    if (histToggling) return;
    histToggling = true;
    setTimeout(() => { histToggling = false; }, 300);
    const toggle = document.getElementById(tid), list = document.getElementById(lid);
    const isOpen = toggle.classList.toggle('open');
    list.classList.toggle('open');
    toggle.setAttribute('aria-expanded', isOpen);
    list.setAttribute('aria-hidden', !isOpen);
  }
  const fmtSize = n => (!n ? '' : n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : (n / 1024).toFixed(0) + ' KB');

  function makeDlCard(files, color, icon, pathPrefix) {
    if (!files.length) return '<div class="loading">暂无可用版本</div>';
    const href = f => (pathPrefix ? pathPrefix + '/' : '') + f.name;
    const items = files.map((f, i) => `<button class="u-btn dl-ver${i === 0 ? ' is-latest is-active' : ''}" data-name="${esc(f.name)}" data-href="${href(f)}" data-size="${fmtSize(f.size)}">
        <span class="dl-ver-num">v${getVer(f.name)}</span>${i === 0 ? '<span class="dl-ver-tag">最新</span>' : ''}
      </button>`).join('');
    const latest = files[0];
    return `<div class="dl-body">
      <div class="dl-versions" role="tablist">${items}</div>
      <div class="dl-files">
        <span class="material-icons-round dl-files-icon">code</span>
        <div class="dl-file-row">
          <div class="dl-file-meta">
            <div class="dl-file-name">${esc(latest.name)}</div>
            <div class="dl-file-size">${fmtSize(latest.size)}</div>
          </div>
          <a class="u-btn dl-dl-btn" href="${href(latest)}" download aria-label="下载"><span class="material-icons-round">download</span></a>
        </div>
      </div>
    </div>`;
  }

  document.addEventListener('click', e => {
    const btn = e.target.closest && e.target.closest('.dl-ver');
    if (!btn) return;
    const body = btn.closest('.dl-body');
    if (!body) return;
    body.querySelectorAll('.dl-ver').forEach(b => b.classList.toggle('is-active', b === btn));
    const name = body.querySelector('.dl-file-name');
    const size = body.querySelector('.dl-file-size');
    const link = body.querySelector('.dl-dl-btn');
    if (name) name.textContent = btn.dataset.name;
    if (size) size.textContent = btn.dataset.size;
    if (link) link.setAttribute('href', btn.dataset.href);
  }, true);

  async function loadAllVersions() {
    const repos = ['NPK_Unlocker', 'PPK_Unlocker', 'eggitor_auto_unpack/File_List_Ver', 'eggitor_auto_unpack/Map_Ver', 'BNK-WEM-Renamer'];
    const baseUrl = `https://api.github.com/repos/${REPO}/contents/`;
    const py = f => f.name.endsWith('.py');
    const sortPy = arr => arr.filter(py).sort((a, b) => cmpVer(getVer(b.name), getVer(a.name)));

    const npkCard = document.getElementById('npk-card');
    const ppkCard = document.getElementById('ppk-card');
    const filelistCard = document.getElementById('filelist-card');
    const mapCard = document.getElementById('map-card');
    const audioCard = document.getElementById('audio-card');

    try {
      const results = await Promise.all(repos.map(async r => {
        const { data, usedCache, error } = await fetchWithCache(baseUrl + r);
        return { repo: r, data, usedCache, error };
      }));
      const data = {};
      const cacheStatus = {};
      results.forEach(({ repo, data: files, usedCache, error }) => {
        data[repo] = files;
        cacheStatus[repo] = { usedCache, error };
      });

      const setBadge = (card, status) => {
        const badge = card.querySelector('.badge');
        if (!badge) return;
        if (status.usedCache && !status.error) badge.textContent = '缓存';
        else if (status.error) badge.textContent = '错误';
      };
      setBadge(npkCard, cacheStatus['NPK_Unlocker']);
      setBadge(ppkCard, cacheStatus['PPK_Unlocker']);
      setBadge(filelistCard, cacheStatus['eggitor_auto_unpack/File_List_Ver']);
      setBadge(mapCard, cacheStatus['eggitor_auto_unpack/Map_Ver']);
      setBadge(audioCard, cacheStatus['BNK-WEM-Renamer']);
      document.getElementById('npk-dl').innerHTML = makeDlCard(sortPy(data['NPK_Unlocker'] || []), 'primary', 'download', 'NPK_Unlocker');
      document.getElementById('ppk-dl').innerHTML = makeDlCard(sortPy(data['PPK_Unlocker'] || []), 'secondary', 'folder_zip', 'PPK_Unlocker');

      document.getElementById('filelist-dl').innerHTML = makeDlCard(sortPy(data['eggitor_auto_unpack/File_List_Ver'] || []), 'secondary', 'list_alt', 'eggitor_auto_unpack/File_List_Ver');
      document.getElementById('map-dl').innerHTML = makeDlCard(sortPy(data['eggitor_auto_unpack/Map_Ver'] || []).filter(f => f.name.includes('Filter') && !f.name.includes('root') && !f.name.includes('full')), 'secondary', 'map', 'eggitor_auto_unpack/Map_Ver');
      document.getElementById('audio-dl').innerHTML = makeDlCard(sortPy(data['BNK-WEM-Renamer'] || []), 'primary', 'audio_file', 'BNK-WEM-Renamer');
    } catch (e) {
      ['npk-dl', 'ppk-dl', 'filelist-dl', 'map-dl', 'audio-dl'].forEach(id => {
        document.getElementById(id).innerHTML = `<div class="loading" style="color:var(--md-error);display:flex;align-items:center;gap:8px;"><span class="material-icons-round" style="color:var(--md-error);font-size:20px;">error</span>加载失败: ${esc(e.message || e)}</div>`;
      });
    }
  }

async function buildAutoFileList() {
  const el = document.getElementById('filelist-dl');
  const card = document.getElementById('filelist-card');
  const headerBadge = card.querySelector('.badge');
  try {
    const { data: files, usedCache, error } = await fetchWithCache(`https://api.github.com/repos/${REPO}/contents/eggitor_auto_unpack/File_List_Ver`);
    if (usedCache && !error) {
      if (headerBadge) headerBadge.textContent = '缓存';
    } else if (error) {
      el.innerHTML = `<div class="loading" style="color:var(--md-error);display:flex;align-items:center;gap:8px;"><span class="material-icons-round" style="color:var(--md-error);font-size:20px;">error</span>加载失败: ${esc(error)}</div>`;
      return;
    } else {
      el.innerHTML = '<div class="loading"><div class="spinner secondary"></div>加载中...</div>';
    }
    const pys = files.filter(f => f.name.endsWith('.py')).sort((a, b) => cmpVer(getVer(b.name), getVer(a.name)));
    el.innerHTML = makeDlCard(pys, 'secondary', 'list_alt', 'eggitor_auto_unpack/File_List_Ver');
  } catch (e) { el.innerHTML = `<div class="loading" style="color:var(--md-error);display:flex;align-items:center;gap:8px;"><span class="material-icons-round" style="color:var(--md-error);font-size:20px;">error</span>加载失败: ${esc(e.message || e)}</div>`; }
}

async function buildAutoMap(sub) {
  const el = document.getElementById('map-dl');
  const card = document.getElementById('map-card');
  const headerBadge = card.querySelector('.badge');
  el.innerHTML = '<div class="loading"><div class="spinner secondary"></div>加载中...</div>';
  try {
    const { data: files, usedCache, error } = await fetchWithCache(`https://api.github.com/repos/${REPO}/contents/eggitor_auto_unpack/Map_Ver`);
    if (usedCache && !error) {
      if (headerBadge) headerBadge.textContent = '缓存';
    } else if (error) {
      el.innerHTML = `<div class="loading" style="color:var(--md-error);display:flex;align-items:center;gap:8px;"><span class="material-icons-round" style="color:var(--md-error);font-size:20px;">error</span>加载失败: ${esc(error)}</div>`;
      return;
    }
    let pys = files.filter(f => f.name.endsWith('.py')).sort((a, b) => cmpVer(getVer(b.name), getVer(a.name)));
    if (sub === 'filter') pys = pys.filter(f => f.name.includes('Filter') && !f.name.includes('root') && !f.name.includes('full'));
    else if (sub === 'root') pys = pys.filter(f => f.name.includes('root'));
    else if (sub === 'full') pys = pys.filter(f => f.name.includes('full') || f.name.includes('unpak_full'));
    el.innerHTML = makeDlCard(pys, 'secondary', 'map', 'eggitor_auto_unpack/Map_Ver');
  } catch (e) { el.innerHTML = `<div class="loading" style="color:var(--md-error);display:flex;align-items:center;gap:8px;"><span class="material-icons-round" style="color:var(--md-error);font-size:20px;">error</span>加载失败: ${esc(e.message || e)}</div>`; }
}

async function buildAudioRenamer() {
  const el = document.getElementById('audio-dl');
  const card = document.getElementById('audio-card');
  const headerBadge = card.querySelector('.badge');
  el.innerHTML = '<div class="loading"><div class="spinner"></div>加载中...</div>';
  try {
    const { data: files, usedCache, error } = await fetchWithCache(`https://api.github.com/repos/${REPO}/contents/BNK-WEM-Renamer`);
    if (usedCache && !error) {
      if (headerBadge) headerBadge.textContent = '缓存';
    } else if (error) {
      el.innerHTML = `<div class="loading" style="color:var(--md-error);display:flex;align-items:center;gap:8px;"><span class="material-icons-round" style="color:var(--md-error);font-size:20px;">error</span>加载失败: ${esc(error)}</div>`;
      return;
    }
    const pys = files.filter(f => f.name.endsWith('.py')).sort((a, b) => cmpVer(getVer(b.name), getVer(a.name)));
    el.innerHTML = makeDlCard(pys, 'primary', 'audio_file', 'BNK-WEM-Renamer');
  } catch (e) { el.innerHTML = `<div class="loading" style="color:var(--md-error);display:flex;align-items:center;gap:8px;"><span class="material-icons-round" style="color:var(--md-error);font-size:20px;">error</span>加载失败: ${esc(e.message || e)}</div>`; }
}

async function loadCommands() {
  const c = document.getElementById('commandsContainer');
  if (!c) return;
  try {
    const data = await fetchJSON('commands.json');
    let html = '';
    if (data.general?.length) {
      html += `<div class="cmd-card"><div class="cmd-header"><span class="material-icons-round">star</span><span class="cmd-header-text">蛋仔派对常用命令</span></div>`;
      data.general.forEach((item, i) => {
        html += `<div class="cmd-item"><div class="cmd-desc">${parseColorText(item.desc)}</div><div class="cmd-code"><span class="cmd-code-text">${esc(item.cmd)}</span><button class="u-btn cmd-copy" data-cmd="${esc(item.cmd)}"><span class="material-icons-round">content_copy</span></button></div></div>`;
      });
      html += '</div>';
    }
    if (data.unpack?.length) {
      html += `<div class="cmd-card"><div class="cmd-header"><span class="material-icons-round">folder_zip</span><span class="cmd-header-text">解包常用命令</span></div>`;
      data.unpack.forEach((item, i) => {
        html += `<div class="cmd-item"><div class="cmd-desc">${parseColorText(item.desc)}</div><div class="cmd-code"><span class="cmd-code-text">${esc(item.cmd)}</span><button class="u-btn cmd-copy" data-cmd="${esc(item.cmd)}"><span class="material-icons-round">content_copy</span></button></div></div>`;
      });
      html += '</div>';
    }
    c.innerHTML = html || '<div class="cmd-grid"><div class="cmd-card"><div class="loading">暂无命令</div></div></div>';
    c.querySelectorAll('.cmd-copy').forEach(btn => btn.addEventListener('click', () => copyCmd(btn.dataset.cmd)));
  } catch (e) { c.innerHTML = `<div class="cmd-grid"><div class="cmd-card"><div class="loading">加载失败: ${esc(e.message || e)}</div></div></div>`; }
}

let snkT, snkH, _snkDone = true;
function showSnack(msg) {
  const el = document.getElementById('snackbar');
  const ic = document.getElementById('snackbar-icon');
  document.getElementById('snackbar-text').textContent = msg;
  ic.style.color = '';
  clearTimeout(snkT);
  clearTimeout(snkH);
  el.classList.remove('show', 'hide');
  el.style.visibility = 'visible';
  el.style.animation = 'none';
  void el.offsetWidth;
  el.style.animation = '';
  el.classList.add('show');
  _snkDone = false;
  snkT = setTimeout(() => {
    if (_snkDone) return;
    _snkDone = true;
    el.classList.remove('show');
    el.classList.add('hide');
    snkH = setTimeout(() => {
      el.classList.remove('hide');
      el.style.visibility = 'hidden';
    }, 300);
  }, 4000);
}

function checkDisclaimerConsent() {
  const accepted = localStorage.getItem('disclaimerAccepted');
  if (!accepted) {
    document.getElementById('disclaimerOverlay').classList.add('visible');
    document.getElementById('disclaimerDialog').classList.add('visible');
    document.body.style.overflow = 'hidden';
    document.getElementById('disclaimerDialog').querySelector('.disclaimer-btn.accept').focus();
    return false;
  }
  return true;
}

function handleDisclaimer(accepted) {
  if (accepted) {
    localStorage.setItem('disclaimerAccepted', 'true');
    document.getElementById('disclaimerOverlay').classList.remove('visible');
    document.getElementById('disclaimerDialog').classList.remove('visible');
    document.body.style.overflow = '';
    document.documentElement.style.setProperty('--scroll-offset', '80px');
  } else {
    document.body.style.overflow = '';
    document.body.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100vh;flex-direction:column;gap:16px;font-family:inherit;text-align:center;padding:20px;"><span class="material-icons-round" style="font-size:48px;color:var(--md-error);">block</span><p style="font-size:18px;color:var(--md-on-surface);">您需要同意免责声明才能使用本站</p><p style="font-size:14px;color:var(--md-on-surface-variant);">请刷新页面后同意免责申明</p></div>';
  }
}

async function loadAnnouncement() {
  try {
    const data = await fetchJSON(XQ_BUCKET + 'announcement.json?t=' + Date.now());
    const title = data.title?.trim() || '';
    const content = data.content?.trim() || '';
    if (!title && !content) {
      document.documentElement.style.setProperty('--scroll-offset', '80px');
      return;
    }
    const bar = document.getElementById('announcementBar');
    const level = data.level || 'normal';
    bar.classList.remove('level-important', 'level-warning');
    if (level === 'important') bar.classList.add('level-important');
    else if (level === 'warning') bar.classList.add('level-warning');
    document.getElementById('announcementTitle').innerHTML = parseColorText(title);
    const contentHtml = title ? '<div class="announcement-content-title">' + parseColorText(title) + '</div>' + parseColorText(content) : parseColorText(content);
    document.getElementById('announcementDialogContent').innerHTML = contentHtml;
    bar.classList.add('visible');
    document.documentElement.style.setProperty('--scroll-offset', '80px');
  } catch (e) { console.warn('Failed to load announcement:', e); }
}

window.addEventListener('DOMContentLoaded', () => {
  requestAnimationFrame(() => {
    window.scrollTo(0, 0);
  });
});

function openAnnouncement() {
  document.body.style.overflow = 'hidden';
  document.getElementById('announcementOverlay').classList.add('visible');
  document.getElementById('announcementDialog').classList.add('visible');
  document.getElementById('announcementDialog').querySelector('.announcement-dialog-close').focus();
}

function closeAnnouncement() {
  document.body.style.overflow = '';
  document.getElementById('announcementOverlay').classList.remove('visible');
  document.getElementById('announcementDialog').classList.remove('visible');
}

var NP_NOTICE_URL = 'https://u5.update.netease.com/game_notice/other_channel.txt';
var NP_AUTO_SWITCH_TAB_DIS = 150;
var NP_SUB_HEIGHT_IMAGE_HEIGHT = 94;
var NP_SUB_TITLE_DELTA_HEIGHT = 40;
var NP_SUB_TITLE_2_DELTA_HEIGHT = 34;
var npCurSelectTabIndex = -1;
var npNoticeList = [];
var npMainTitleData = {};
var npEventName2Url = {};
var npListTotalHeight = 0;
var npTab2Height = {};
var npHeightList = [];
var npIsDraggingSlider = false;
var npLastTabRefreshTime = 0;
var NP_TAB_REFRESH_THROTTLE = 120;
var npSuppressTabRefresh = false;
var NP_BANNER_PIC_MIDDLE_OFFSET = 136;
var npCachedNoticeText = null;
var npNoticeDataPromise = null;

function npLoadNoticeData() {
  if (npCachedNoticeText) return Promise.resolve(npCachedNoticeText);
  if (!npNoticeDataPromise) {
    npNoticeDataPromise = fetch(NP_NOTICE_URL + '?_t=' + Date.now(), { cache: 'no-store' })
      .then(function(r) { return r.text(); })
      .then(function(t) {
        npCachedNoticeText = t;
        return t;
      })
      .catch(function(err) {
        console.error('[公告] 获取失败:', err);
        return null;
      })
      .then(function(t) {
        npNoticeDataPromise = null;
        return t;
      });
  }
  return npNoticeDataPromise;
}

(function() {
  npLoadNoticeData().then(function(t) { if (t) console.log('[公告] 预加载完成'); });
})();

var npIsOpen = false;
var npResourcesLoaded = false;
var npResourceList = [
  'notice_panel_res/gui2/background/notice/img_bg.png',
  'notice_panel_res/gui2/background/notice/img_bg_mask.png',
  'notice_panel_res/gui2/common/btn_close_1.png',
  'notice_panel_res/gui2/background/notice/btn_tab_2.png',
  'notice_panel_res/gui2/background/notice/img_notice_line.png',
  'notice_panel_res/gui2/background/notice/img_banner_bg.png',
  'notice_panel_res/gui2/common/arrow/img_arrow6.png',
  'notice_panel_res/gui2/background/notice/img_notice_bg_bar.png',
  'notice_panel_res/gui2/background/notice/img_notice_bg_bar_btn.png',
  'notice_panel_res/gui2/background/notice/img_egg.png'
];

function npCollectNoticeImagePaths() {
  var result = [];
  var text = npCachedNoticeText;
  if (!text) return result;
  var data;
  try { data = JSON.parse(text); } catch(e) { data = npParseOldFormat(text); }
  if (!data) return result;
  data.forEach(function(item) {
    if (!item) return;
    if (item.title_bg_path) result.push(item.title_bg_path);
    (item.content || []).forEach(function(c) {
      if (typeof c !== 'string') return;
      if (c.indexOf('#image#') === 0) {
        result.push(c.replace('#image#', '').split('#height#')[0]);
      } else {
        var parts = c.split('#image#');
        if (parts.length > 1) result.push(parts[1]);
      }
    });
  });
  return result;
}

function npPreloadResources() {
  return npLoadNoticeData().then(function() {
    return new Promise(function(resolve) {
      var seen = {};
      var paths = [];
      npResourceList.concat(npCollectNoticeImagePaths()).forEach(function(path) {
        var resolved = npFixResPath(path);
        if (resolved && !seen[resolved]) { seen[resolved] = true; paths.push(resolved); }
      });
      var total = paths.length;
      var loaded = 0;
      var fill = document.getElementById('NLProgressFill');
      var status = document.getElementById('NLStatus');

      function update() {
        var pct = total === 0 ? 100 : Math.round(loaded / total * 100);
        fill.style.width = pct + '%';
        status.textContent = loaded + '/' + total + ' (' + pct + '%)';
      }

      function oneDone() {
        loaded++;
        update();
        if (loaded >= total) {
          npResourcesLoaded = true;
          setTimeout(resolve, 150);
        }
      }

      if (total === 0) { npResourcesLoaded = true; resolve(); return; }
      update();
      paths.forEach(function(url) {
        var img = new Image();
        img.onload = oneDone;
        img.onerror = oneDone;
        img.src = url;
      });
    });
  });
}

function closeNoticeLoading() {
  npIsOpen = false;
  document.getElementById('NoticeLoadingOverlay').classList.remove('visible');
  document.body.style.overflow = '';
}

function showNoticePanel() {
  var ov = document.getElementById('GameNoticeOverlay');
  var sw = document.getElementById('NoticeSceneWrapper');
  var si = document.getElementById('NoticeSceneInner');
  if (!ov || !sw || !si) { npIsOpen = false; return; }
  si.classList.remove('closing');
  ov.classList.add('visible');
  sw.classList.add('visible');
  document.body.style.overflow = 'hidden';
  npResizeScene();
  requestAnimationFrame(function() {
    si.classList.add('visible');
  });
  window.addEventListener('resize', npResizeScene);
}

function openGameNotice() {
  if (npIsOpen) return;
  npIsOpen = true;
  closeDrawer();

  function finish() {
    document.getElementById('NoticeLoadingOverlay').classList.remove('visible');
    document.body.style.overflow = '';
    showNoticePanel();
    npRenderNotice();
  }

  if (!npResourcesLoaded || !npCachedNoticeText) {
    document.getElementById('NoticeLoadingOverlay').classList.add('visible');
    document.body.style.overflow = 'hidden';
    npPreloadResources().then(finish);
    return;
  }

  showNoticePanel();
  npRenderNotice();
}

function closeGameNotice() {
  if (!npIsOpen) return;
  npIsOpen = false;
  var si = document.getElementById('NoticeSceneInner');
  si.classList.add('closing');
  si.classList.remove('visible');
  setTimeout(function() {
    si.classList.remove('closing');
    document.getElementById('GameNoticeOverlay').classList.remove('visible');
    document.getElementById('NoticeSceneWrapper').classList.remove('visible');
    document.body.style.overflow = '';
    window.removeEventListener('resize', npResizeScene);
  }, 220);
}

function npResizeScene() {
  var scaleX = window.innerWidth / 1920;
  var scaleY = window.innerHeight / 1080;
  var scale = Math.min(scaleX, scaleY);
  var el = document.getElementById('NoticeSceneScale');
  el.style.transform = 'scale(' + scale + ')';
  el.style.left = Math.max(0, (window.innerWidth - 1920 * scale) / 2) + 'px';
  el.style.top = Math.max(0, (window.innerHeight - 1080 * scale) / 2) + 'px';
}

function npRenderNotice() {
  var text = npCachedNoticeText;
  var titleEl = document.getElementById('NoticeSceneWrapper').querySelector('.RText_title');
  if (!text) {
    titleEl.textContent = '获取公告失败';
    return;
  }
  var data;
  try { data = JSON.parse(text); } catch(e) { data = npParseOldFormat(text); }
  if (data && data.length > 0) npShowNoticeList(data);
  else titleEl.textContent = '暂无公告';
}

function npParseOldFormat(text) {
  var result = [];
  var items = text.split('#*#*#*');
  for (var i = 0; i < items.length; i++) {
    var item = items[i].trim();
    if (!item) continue;
    var parts = item.split('#=#=#');
    result.push({ title: parts[0] || '', content: [parts[1] || ''] });
  }
  return result;
}

function npShowNoticeList(data) {
  if (!data || data.length === 0) { closeGameNotice(); return; }
  npMainTitleData = data[0];
  npNoticeList = data.slice(1);
  document.getElementById('NoticeSceneWrapper').querySelector('.RText_title').textContent = npMainTitleData.title || '';
  npRenderTabs();
  npSetContentUI();
  npCurSelectTabIndex = -1;
  requestAnimationFrame(function() { npSetTab(0); });
}

function npRenderTabs() {
  var container = document.getElementById('NPListViewAnnouncement');
  container.innerHTML = '';
  npNoticeList.forEach(function(tabData, index) {
    var cell = document.createElement('div');
    cell.className = 'tab-cell';
    if ((tabData.title || '').indexOf('乐园') !== -1 && (tabData.title || '').indexOf('工坊') !== -1) {
      cell.classList.add('tab-special');
    }
    cell.onclick = function() { npOnClickTab(index); };
    var nml = document.createElement('div');
    nml.className = 'tab-nml';
    nml.id = 'np_tab_nml_' + index;
    var nmlText = document.createElement('div');
    nmlText.className = 'tab-text';
    nmlText.textContent = tabData.title || '';
    nml.appendChild(nmlText);
    cell.appendChild(nml);
    var sel = document.createElement('div');
    sel.className = 'tab-sel';
    sel.id = 'np_tab_sel_' + index;
    var btnBg = document.createElement('div');
    btnBg.className = 'img-btn';
    sel.appendChild(btnBg);
    var selText = document.createElement('div');
    selText.className = 'tab-text';
    selText.textContent = tabData.title || '';
    sel.appendChild(selText);
    cell.appendChild(sel);
    var line = document.createElement('div');
    line.className = 'tab-line';
    cell.appendChild(line);
    container.appendChild(cell);
  });
}

function npParseRichText(text) {
  var html = '';
  var i = 0;
  var currentColor = null;
  while (i < text.length) {
    if (text[i] === '#' && i + 7 < text.length && text[i+1] === 'c') {
      var hex = text.substring(i+2, i+8);
      if (/^[0-9a-fA-F]{6}$/.test(hex)) {
        if (currentColor) html += '</span>';
        currentColor = hex;
        html += '<span style="color:#' + hex + '">';
        i += 8;
        continue;
      }
    }
    if (text[i] === '#' && i + 1 < text.length && text[i+1] === 'n') {
      if (currentColor) { html += '</span>'; currentColor = null; }
      i += 2;
      continue;
    }
    if (text[i] === '#' && i + 1 < text.length && text[i+1] === 'f' && i + 2 < text.length && text[i+2] === '(') {
      var closeParen = text.indexOf(')', i + 3);
      if (closeParen !== -1) {
        var params = text.substring(i + 3, closeParen);
        var linkEnd = text.indexOf('#l', closeParen + 1);
        if (linkEnd !== -1) {
          var linkText = text.substring(closeParen + 1, linkEnd);
          var linkColor = '5D8BEF';
          var evtName = '';
          var segType = 'link_inner';
          var paramsArr = params.split('|');
          paramsArr.forEach(function(p) {
            if (p.indexOf('c:') === 0) linkColor = p.substring(2);
            else if (p.indexOf('e:') === 0) evtName = p.substring(2);
            else if (p.indexOf('i:') === 0) segType = p.substring(2);
          });
          var url = npEventName2Url[evtName] || '#';
          var safeLinkText = linkText.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
          var safeEvtName = evtName.replace(/\\/g,'\\\\').replace(/'/g,"\\'");
          var safeSegType = segType.replace(/\\/g,'\\\\').replace(/'/g,"\\'");
          html += '<a href="javascript:void(0)" style="color:#' + linkColor + '" onclick="npOnClickLink(\'' + safeEvtName + '\',\'' + safeSegType + '\')">' + safeLinkText + '</a>';
          i = linkEnd + 2;
          continue;
        }
      }
    }
    if (text[i] === '<') html += '&lt;';
    else if (text[i] === '>') html += '&gt;';
    else if (text[i] === '&') html += '&amp;';
    else if (text[i] === '\n') html += '<br>';
    else html += text[i];
    i++;
  }
  if (currentColor) html += '</span>';
  return html;
}

function npOnClickLink(evtName, segType) {
  var url = npEventName2Url[evtName];
  if (url) window.open(url, '_blank');
}

function npSetContentUI() {
  var container = document.getElementById('NPListViewContent');
  container.innerHTML = '';
  npListTotalHeight = 0;
  npTab2Height = {};
  npHeightList = [];
  if (npMainTitleData.content && npMainTitleData.content.length > 0) {
    var mainContent = npMainTitleData.content[0];
    var cell0 = npCreateContentCell();
    container.appendChild(cell0);
    npSetContent(-1, cell0, mainContent);
  }
  npNoticeList.forEach(function(tabData, tabIndex) {
    var contentList = tabData.content || [];
    var extraInfo = tabData.extra_info || {};
    for (var key in extraInfo) npEventName2Url[key] = extraInfo[key];
    var titleCell = npCreateContentCell();
    container.appendChild(titleCell);
    npTab2Height[tabIndex] = npListTotalHeight;
    npHeightList.push(npListTotalHeight);
    npSetSubTitle(titleCell, tabData.title || '', tabData.title_bg_path || '');
    contentList.forEach(function(noticeContent, idx) {
      var contentCell = npCreateContentCell();
      container.appendChild(contentCell);
      npSetContent(idx + 1, contentCell, noticeContent);
    });
  });
  npTab2Height[0] = 0;
  if (npHeightList.length > 0) npHeightList[0] = 0;
  else npHeightList = [0];
}

function npCreateContentCell() {
  var cell = document.createElement('div');
  cell.className = 'content-cell';
  cell.innerHTML =
    '<div class="Image_banner_bg"></div>' +
    '<div class="RText_info"></div>' +
    '<div class="Panel_big_pic"><div class="Image_big_pic"></div></div>' +
    '<div class="Panel_banner_pic"><div class="Image_banner_pic"></div><div class="RText_banner_text"></div></div>' +
    '<div class="Panel_content_title"><div class="Image_title_bg"></div><div class="RText_title_text"></div></div>';
  return cell;
}

function npSetSubTitle(cell, title, titleBgPath) {
  var deltaHeight = 60;
  var height = 152;
  var bannerPic = cell.querySelector('.Panel_banner_pic');
  bannerPic.style.display = 'block';
  cell.querySelector('.Image_banner_pic').style.backgroundImage = 'url(\'' + npFixResPath(titleBgPath) + '\')';
  cell.querySelector('.RText_banner_text').textContent = title;
  cell.style.height = (height + deltaHeight) + 'px';
  npListTotalHeight += height + deltaHeight;
}

function npSetContent(index, cell, noticeContent) {
  var height = 0;
  if (noticeContent.indexOf('#image#') !== -1) {
    if (noticeContent.indexOf('#image#') === 0) {
      var imageStr = noticeContent.replace('#image#', '');
      var parts = imageStr.split('#height#');
      var imagePath = parts[0];
      var imageHeight = parseInt(parts[1]);
      var deltaHeight = NP_SUB_TITLE_DELTA_HEIGHT;
      cell.querySelector('.Panel_big_pic').style.display = 'block';
      cell.querySelector('.Panel_big_pic').style.height = (imageHeight + deltaHeight) + 'px';
      cell.querySelector('.Image_big_pic').style.backgroundImage = 'url(\'' + npFixResPath(imagePath) + '\')';
      cell.querySelector('.Image_big_pic').style.height = imageHeight + 'px';
      height = imageHeight + deltaHeight;
    } else {
      var splitParts = noticeContent.split('#image#');
      var content = splitParts[0];
      var imagePath = splitParts[1];
      cell.querySelector('.Panel_content_title').style.display = 'block';
      cell.querySelector('.Image_title_bg').style.backgroundImage = 'url(\'' + npFixResPath(imagePath) + '\')';
      cell.querySelector('.RText_title_text').textContent = content;
      height = NP_SUB_HEIGHT_IMAGE_HEIGHT;
      var deltaHeight2 = (index > 1) ? NP_SUB_TITLE_2_DELTA_HEIGHT : 0;
      height += deltaHeight2;
      cell.querySelector('.Panel_content_title').style.top = (index > 1 ? 34 : 0) + 'px';
    }
  } else {
    var rTextInfo = cell.querySelector('.RText_info');
    rTextInfo.style.display = 'block';
    rTextInfo.innerHTML = npParseRichText(noticeContent);
    rTextInfo.style.height = 'auto';
    height = rTextInfo.offsetHeight;
  }
  cell.style.height = height + 'px';
  npListTotalHeight += height;
}

function npFixResPath(path) {
  if (!path) return path;
  path = path.trim();
  const CDN = XQ_BUCKET;
  if (path.startsWith('notice_panel_res/')) return CDN + path;
  if (path.startsWith('Res/')) return CDN + 'notice_panel_res/' + path.substring(4);
  if (path.startsWith('gui2/')) return CDN + 'notice_panel_res/' + path;
  if (path.startsWith('background/')) return CDN + 'notice_panel_res/gui2/' + path;
  if (path.startsWith('common/')) return CDN + 'notice_panel_res/gui2/' + path;
  return path;
}

function npOnClickTab(dataIndex) {
  npSetTab(dataIndex);
}

function npSetTab(dataIndex) {
  if (npCurSelectTabIndex === dataIndex) return;
  npSuppressTabRefresh = true;
  npCurSelectTabIndex = dataIndex;
  var container = document.getElementById('NPListViewContent');
  var bannerMiddle = (npHeightList[dataIndex] || 0) + NP_BANNER_PIC_MIDDLE_OFFSET;
  var targetScrollTop = bannerMiddle - container.clientHeight / 2;
  if (targetScrollTop < 0) targetScrollTop = 0;
  var maxScroll = container.scrollHeight - container.clientHeight;
  if (targetScrollTop > maxScroll) targetScrollTop = maxScroll;
  container.scrollTop = targetScrollTop;
  npSetContentSlider();
  npRefreshTabs();
  setTimeout(function() { npSuppressTabRefresh = false; }, 300);
}

function npRefreshTabs() {
  npNoticeList.forEach(function(_, index) {
    var nml = document.getElementById('np_tab_nml_' + index);
    var sel = document.getElementById('np_tab_sel_' + index);
    if (!nml || !sel) return;
    if (index === npCurSelectTabIndex) {
      nml.classList.add('hidden');
      sel.classList.add('active');
    } else {
      nml.classList.remove('hidden');
      sel.classList.remove('active');
    }
  });
}

function npSetContentSlider() {
  var container = document.getElementById('NPListViewContent');
  var panelArrow = document.getElementById('NoticeSceneWrapper').querySelector('.Panel_arrow');
  var panelSlider = document.getElementById('NPPanelSlider');
  var sliderBar = panelSlider.querySelector('.slider-bar');
  var scrollTop = container.scrollTop;
  var scrollHeight = container.scrollHeight;
  var clientHeight = container.clientHeight;
  panelArrow.style.display = 'block';
  if (scrollHeight - clientHeight < 1) {
    panelSlider.style.display = 'none';
    return;
  }
  panelSlider.style.display = 'block';
  var percent = scrollTop / (scrollHeight - clientHeight);
  if (percent > 1) percent = 1;
  if (percent < 0) percent = 0;
  sliderBar.style.top = (50.3696 + percent * 412) + 'px';
}

function npRefreshTabIndex() {
  if (npSuppressTabRefresh) return;
  var now = Date.now();
  if (now - npLastTabRefreshTime < NP_TAB_REFRESH_THROTTLE) return;
  npLastTabRefreshTime = now;
  var container = document.getElementById('NPListViewContent');
  var scrollTop = container.scrollTop;
  var viewMiddle = scrollTop + container.clientHeight / 2;
  var targetTabIndex = 0;
  for (var i = 0; i < npHeightList.length; i++) {
    if ((npHeightList[i] + NP_BANNER_PIC_MIDDLE_OFFSET) <= viewMiddle) {
      targetTabIndex = i;
    }
  }
  if (targetTabIndex !== npCurSelectTabIndex) {
    npCurSelectTabIndex = targetTabIndex;
    npRefreshTabs();
  }
}

document.addEventListener('DOMContentLoaded', function() {
  var container = document.getElementById('NPListViewContent');
  container.addEventListener('scroll', function() {
    npSetContentSlider();
    npRefreshTabIndex();
  });
  var sliderBar = document.getElementById('NPPanelSlider').querySelector('.slider-bar');
  var sliderBg = document.getElementById('NPPanelSlider').querySelector('.slider-bg');
  var dragging = false;
  var dragStartY = 0;
  var dragStartScrollTop = 0;
  sliderBar.addEventListener('mousedown', function(e) {
    dragging = true;
    dragStartY = e.clientY;
    dragStartScrollTop = document.getElementById('NPListViewContent').scrollTop;
    e.preventDefault();
  });
  function sliderDragTo(clientY) {
    var c = document.getElementById('NPListViewContent');
    if (!c) return;
    var rect = sliderBg.getBoundingClientRect();
    var scrollRange = c.scrollHeight - c.clientHeight;
    if (scrollRange <= 0) return;
    var ratio = rect.height / scrollRange;
    c.scrollTop = dragStartScrollTop + (clientY - dragStartY) / ratio;
  }

  document.addEventListener('mousemove', function(e) {
    if (!dragging) return;
    sliderDragTo(e.clientY);
  });
  document.addEventListener('mouseup', function() { dragging = false; });

  sliderBar.addEventListener('touchstart', function(e) {
    if (!e.touches.length) return;
    dragging = true;
    dragStartY = e.touches[0].clientY;
    dragStartScrollTop = document.getElementById('NPListViewContent').scrollTop;
    e.preventDefault();
  }, { passive: false });

  document.addEventListener('touchmove', function(e) {
    if (!dragging || !e.touches.length) return;
    sliderDragTo(e.touches[0].clientY);
    e.preventDefault();
  }, { passive: false });

  document.addEventListener('touchend', function() { dragging = false; });
  document.addEventListener('touchcancel', function() { dragging = false; });
});

function copyText(id) {
  const text = document.getElementById(id).textContent;
  if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => showSnack('已复制')).catch(() => _fbCopy(text));
  else _fbCopy(text);
}

function copyCmd(cmd) {
  if (navigator.clipboard) navigator.clipboard.writeText(cmd).then(() => showSnack('已复制')).catch(() => _fbCopy(cmd));
  else _fbCopy(cmd);
}

function _fbCopy(txt) {
  const ta = document.createElement('textarea');
  ta.value = txt;
  ta.style.cssText = 'position:fixed;left:-9999px;opacity:0';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); showSnack('已复制'); } catch {}
  document.body.removeChild(ta);
}

document.querySelectorAll('.fade-in').forEach(el => el.classList.add('visible'));

checkDisclaimerConsent();
loadAnnouncement();
initGallery();
initEpkGallery();
loadAllVersions();

function toggleTheme() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  if (isDark) {
    document.documentElement.removeAttribute('data-theme');
    localStorage.setItem('theme', 'light');
  } else {
    document.documentElement.setAttribute('data-theme', 'dark');
    localStorage.setItem('theme', 'dark');
  }
  updateThemeIcon();
  if (typeof pauseEpkVideos === 'function') pauseEpkVideos();
}

function updateThemeIcon() {
  const icon = document.querySelector('#themeToggle .material-icons-round');
  if (icon) icon.textContent = 'palette';
}

(function() {
  const saved = localStorage.getItem('theme');
  if (saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
  updateThemeIcon();
})();

const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

function updateBodyClass() {
  const nowMobile = window.innerWidth <= 1024;
  document.body.classList.toggle('is-mobile', nowMobile);
  document.body.classList.toggle('is-desktop', !nowMobile);
}

if (isMobile) document.body.classList.add('is-mobile'); else document.body.classList.add('is-desktop');
window.addEventListener('resize', updateBodyClass);
updateBodyClass();

/* ===== 图片预览 ===== */
let imgZoom = 1, imgTx = 0, imgTy = 0, imgDrag = null, imgCleanTimer = null;

function applyImgTransform() {
  const img = document.getElementById('imgPreviewImg');
  if (!img) return;
  img.style.setProperty('--zoom', imgZoom.toFixed(3));
  img.style.setProperty('--tx', imgTx.toFixed(1) + 'px');
  img.style.setProperty('--ty', imgTy.toFixed(1) + 'px');
}

function openImagePreview(src) {
  if (shouldOpenExternal()) {
    window.open(src, '_blank', 'noopener');
    return;
  }
  const box = document.getElementById('imgPreview');
  const img = document.getElementById('imgPreviewImg');
  if (!box || !img) return;
  clearTimeout(imgCleanTimer);
  imgZoom = 1; imgTx = 0; imgTy = 0;
  img.src = src;
  applyImgTransform();
  box.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeImagePreview() {
  const box = document.getElementById('imgPreview');
  if (!box) return;
  box.classList.remove('open');
  document.body.style.overflow = '';
  document.getElementById('imgPreviewBody')?.classList.remove('dragging');
  imgDrag = null;
  clearTimeout(imgCleanTimer);
  imgCleanTimer = setTimeout(() => {
    if (box.classList.contains('open')) return;
    const img = document.getElementById('imgPreviewImg');
    if (img) img.removeAttribute('src');
  }, 360);
}

(function bindPreview() {
  const box = document.getElementById('imgPreview');
  const body = document.getElementById('imgPreviewBody');
  if (!box || !body) return;

  box.addEventListener('click', e => { if (e.target === box) closeImagePreview(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && box.classList.contains('open')) closeImagePreview();
  });

  body.addEventListener('wheel', e => {
    e.preventDefault();
    const prev = imgZoom;
    const next = Math.min(4, Math.max(0.4, prev * (e.deltaY > 0 ? 0.9 : 1.1)));
    if (next === prev) return;
    const r = body.getBoundingClientRect();
    const cx = e.clientX - (r.left + r.width / 2);
    const cy = e.clientY - (r.top + r.height / 2);
    const k = next / prev;
    imgTx = cx - (cx - imgTx) * k;
    imgTy = cy - (cy - imgTy) * k;
    imgZoom = next;
    applyImgTransform();
  }, { passive: false });

  body.addEventListener('dblclick', () => {
    if (imgZoom !== 1) { imgZoom = 1; imgTx = 0; imgTy = 0; }
    else { imgZoom = 2; }
    applyImgTransform();
  });

  body.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    imgDrag = { sx: e.clientX, sy: e.clientY, tx: imgTx, ty: imgTy };
    body.classList.add('dragging');
    body.setPointerCapture(e.pointerId);
  });
  body.addEventListener('pointermove', e => {
    if (!imgDrag) return;
    imgTx = imgDrag.tx + (e.clientX - imgDrag.sx);
    imgTy = imgDrag.ty + (e.clientY - imgDrag.sy);
    applyImgTransform();
  });
  const endDrag = e => {
    if (!imgDrag) return;
    imgDrag = null;
    body.classList.remove('dragging');
    if (e && e.pointerId !== undefined && body.hasPointerCapture(e.pointerId)) {
      body.releasePointerCapture(e.pointerId);
    }
  };
  body.addEventListener('pointerup', endDrag);
  body.addEventListener('pointercancel', endDrag);
})();

/* ===== EPK 子面板 ===== */
window.switchEpkTab = function (name) {
  const bar = document.getElementById('epkTabs');
  if (!bar) return;
  bar.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.epk === name));
  document.querySelectorAll('.epk-panel').forEach(p => {
    p.classList.toggle('active', p.id === 'epkPanel-' + name);
  });
  document.querySelectorAll('.epk-video video').forEach(v => {
    v.pause();
    try { v.currentTime = 0; } catch (err) {}
  });
  document.querySelectorAll('.epk-video').forEach(r => r.classList.remove('is-playing', 'is-collapsed', 'is-hover'));
  document.querySelectorAll('.gv-slide video').forEach(v => {
    v.pause();
    try { v.currentTime = 0; } catch (err) {}
  });
  document.querySelectorAll('.gv-slide').forEach(el => el.classList.remove('is-playing'));
  document.querySelectorAll('.tool-stage').forEach(el => el.classList.remove('immersive'));
  const tabs = Array.from(bar.querySelectorAll('.tab'));
  bar.style.setProperty('--tab-n', tabs.length);
  bar.style.setProperty('--tab-i', Math.max(0, tabs.findIndex(t => t.classList.contains('active'))));
};

(function initEpkTabs() {
  const bar = document.getElementById('epkTabs');
  if (!bar) return;
  document.querySelectorAll('.epk-video video').forEach(v => {
    v.pause();
    try { v.currentTime = 0; } catch (err) {}
  });
  document.querySelectorAll('.epk-video').forEach(r => r.classList.remove('is-playing', 'is-collapsed', 'is-hover'));
  document.querySelectorAll('.gv-slide video').forEach(v => {
    v.pause();
    try { v.currentTime = 0; } catch (err) {}
  });
  document.querySelectorAll('.gv-slide').forEach(el => el.classList.remove('is-playing'));
  document.querySelectorAll('.tool-stage').forEach(el => el.classList.remove('immersive'));
  const tabs = Array.from(bar.querySelectorAll('.tab'));
  bar.style.setProperty('--tab-n', tabs.length);
  bar.style.setProperty('--tab-i', Math.max(0, tabs.findIndex(t => t.classList.contains('active'))));
})();

(function bindInlineVideos() {
  const fmt = t => {
    if (!isFinite(t) || t < 0) return '0:00';
    const m = Math.floor(t / 60), s = Math.floor(t % 60);
    return m + ':' + String(s).padStart(2, '0');
  };

  document.querySelectorAll('.epk-video').forEach(root => {
    const v = root.querySelector('video');
    const cover = root.querySelector('.epk-video-cover');
    const btn = root.querySelector('.epk-video-btn');
    const icon = btn && btn.querySelector('.material-icons-round');
    const track = root.querySelector('.epk-video-track');
    const fill = root.querySelector('.epk-video-fill');
    const knob = root.querySelector('.epk-video-knob');
    const label = root.querySelector('.epk-video-time');
    const expand = root.querySelector('.epk-expand-btn');
    if (!v || !cover) return;

    function sync() {
      const d = isFinite(v.duration) ? v.duration : 0;
      const p = d ? (v.currentTime / d) * 100 : 0;
      if (fill) fill.style.width = p + '%';
      if (knob) knob.style.left = p + '%';
      if (label) label.textContent = fmt(v.currentTime) + ' / ' + fmt(d);
    }

    root.addEventListener('pointerenter', () => root.classList.add('is-hover'));
    root.addEventListener('pointerleave', () => root.classList.remove('is-hover'));

    const loading = root.querySelector('.epk-video-loading');
    const errBox = root.querySelector('.epk-video-error');
    const errText = root.querySelector('.epk-video-error-text');

    cover.addEventListener('click', async () => {
      if (shouldOpenExternal()) {
        window.open(root.dataset.src, '_blank', 'noopener');
        return;
      }
      if (errBox) errBox.hidden = true;
      if (loading) loading.hidden = false;
      v.muted = false;
      const p = v.play();
      if (p && p.catch) p.catch(err => {
        if (errText) errText.textContent = '视频播放失败[' + (err && err.message ? err.message : 'NETWORK') + ']';
        if (errBox) errBox.hidden = false;
        if (loading) loading.hidden = true;
      });
    });

    v.addEventListener('playing', () => { if (loading) loading.hidden = true; });

    if (btn) btn.addEventListener('click', e => {
      e.stopPropagation();
      if (v.paused) { const p = v.play(); if (p && p.catch) p.catch(() => {}); }
      else v.pause();
    });

    const exitBtn = root.querySelector('.epk-video-exit');
    if (exitBtn) exitBtn.addEventListener('click', e => {
      e.stopPropagation();
      try { v.pause(); } catch (err) {}
      try { v.currentTime = 0; } catch (err) {}
      root.classList.remove('is-playing');
    });

    v.addEventListener('play', () => {
      root.classList.add('is-playing');
      if (icon) icon.textContent = 'pause';
    });
    v.addEventListener('pause', () => {
      if (icon) icon.textContent = 'play_arrow';
    });
    v.addEventListener('timeupdate', sync);
    v.addEventListener('loadedmetadata', () => {
      if (v.videoWidth && v.videoHeight) {
        root.style.setProperty('--ar', v.videoWidth + ' / ' + v.videoHeight);
      }
      sync();
    });
    v.addEventListener('ended', () => {
      root.classList.remove('is-playing');
      if (icon) icon.textContent = 'play_arrow';
      sync();
    });

    if (track) {
      let dragging = false, wasPlaying = false;

      function timeAt(clientX) {
        const r = track.getBoundingClientRect();
        const d = v.duration;
        if (!r.width || !isFinite(d) || d <= 0) return null;
        const ratio = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
        return ratio * d;
      }

      function apply(clientX) {
        const t = timeAt(clientX);
        if (t === null) return;
        try { v.currentTime = t; } catch (err) { return; }
        const d = v.duration;
        const p = d ? (t / d) * 100 : 0;
        if (fill) fill.style.width = p + '%';
        if (knob) knob.style.left = p + '%';
        if (label) label.textContent = fmt(t) + ' / ' + fmt(d);
      }

      track.addEventListener('pointerdown', e => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();
        dragging = true;
        wasPlaying = !v.paused;
        if (wasPlaying) v.pause();
        try { track.setPointerCapture(e.pointerId); } catch (err) {}
        apply(e.clientX);
      });

      track.addEventListener('pointermove', e => {
        if (!dragging) return;
        e.preventDefault();
        apply(e.clientX);
      });

      const stop = e => {
        if (!dragging) return;
        dragging = false;
        if (e && e.pointerId !== undefined) {
          try {
            if (track.hasPointerCapture(e.pointerId)) track.releasePointerCapture(e.pointerId);
          } catch (err) {}
        }
        if (wasPlaying) {
          wasPlaying = false;
          const p = v.play();
          if (p && p.catch) p.catch(() => {});
        }
      };
      track.addEventListener('pointerup', stop);
      track.addEventListener('pointercancel', stop);
      track.addEventListener('lostpointercapture', stop);
    }

    if (expand) {
      const eIcon = expand.querySelector('.material-icons-round');
      expand.addEventListener('click', e => {
        e.stopPropagation();
        const collapsed = root.classList.toggle('is-collapsed');
        if (eIcon) eIcon.textContent = collapsed ? 'chevron_right' : 'chevron_left';
      });
    }

    v.addEventListener('error', () => {
      if (!v.getAttribute('src')) return;
      const map = { 1: 'ABORTED', 2: 'NETWORK', 3: 'DECODE', 4: 'SRC_NOT_SUPPORTED' };
      const code = v.error ? v.error.code : 0;
      if (errText) errText.textContent = '视频播放失败[' + (map[code] || 'UNKNOWN') + ']';
      if (errBox) errBox.hidden = false;
      root.classList.remove('is-playing');
    });
    v.addEventListener('loadeddata', () => { if (errBox) errBox.hidden = true; });
  });
})();

function pauseEpkVideos() {
  document.querySelectorAll('.epk-video video').forEach(v => {
    v.pause();
    try { v.currentTime = 0; } catch (e) {}
  });
  document.querySelectorAll('.epk-video').forEach(r => r.classList.remove('is-playing', 'is-hover'));
}

/* ===== 视频 Blob 缓存：绕过 Range 限制，保证可任意 seek ===== */
const videoBlobCache = new Map();

async function resolveVideoSrc(src) {
  try {
    const head = await fetch(src, { method: 'HEAD' });
    const ranges = head.headers.get('Accept-Ranges') || '';
    if (ranges.indexOf('bytes') !== -1) return src;
  } catch (e) {}
  return await getVideoBlobUrl(src);
}

async function getVideoBlobUrl(src) {
  if (videoBlobCache.has(src)) return videoBlobCache.get(src);
  const res = await fetch(src);
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  videoBlobCache.set(src, url);
  return url;
}

function releaseVideoBlobs() {
  videoBlobCache.forEach(url => { try { URL.revokeObjectURL(url); } catch (e) {} });
  videoBlobCache.clear();
}

/* ===== EPK Tools 画廊 ===== */
const TOOL_BASE = XQ_BUCKET + 'assets/epk_demo/Tools/';

const toolImg = n => TOOL_BASE + n;
const toolVid = n => ({ type: 'video', src: TOOL_BASE + n });

const TOOL_ITEMS = {
  gmp: [toolImg('gmp.JPG'), toolImg('gmp1.JPG')],
  image: [toolImg('imageview.jpg')],
  hex: [toolImg('hxe.jpg')],
  mesh: [toolImg('Mesh1.jpg'), toolVid('Mesh.mp4')],
  neox: [toolImg('T.JPG')]
};

const toolGallery = createGallery(
  document.getElementById('toolGalleryContainer'),
  document.getElementById('toolGalleryNav'),
  { auto: false }
);

window.toolGalleryPrev = () => toolGallery.prev();
window.toolGalleryNext = () => toolGallery.next();
window.toolGalleryDownload = () => toolGallery.download();
window.toolGalleryFullscreen = () => toolGallery.fullscreen();

function showTool(key) {
  toolGallery.setItems(TOOL_ITEMS[key] || []);
}

(function bindToolList() {
  const list = document.getElementById('toolList');
  if (!list) return;
  list.addEventListener('click', e => {
    const b = e.target.closest('.epk-tool-item');
    if (!b || !b.dataset.tool) return;
    if (b.classList.contains('is-active')) return;
    list.querySelectorAll('.epk-tool-item').forEach(x => x.classList.toggle('is-active', x === b));
    showTool(b.dataset.tool);
  });
  showTool('gmp');
})();

/* ===== 免责声明弹窗：焦点锁定 ===== */
(function bindDisclaimerFocusTrap() {
  document.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const dlg = document.getElementById('disclaimerDialog');
    if (!dlg || !dlg.classList.contains('visible')) return;
    const items = Array.from(
      dlg.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter(el => el.offsetParent !== null);
    if (!items.length) { e.preventDefault(); return; }
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }, true);
})();

/* 平板横屏够大时留在页面内，其余走新标签页 */
function shouldOpenExternal() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (w > h && w >= 900) return false;
  return window.matchMedia('(pointer: coarse)').matches || w < 768;
}
