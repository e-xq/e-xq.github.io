/* 皮肤与主题：状态、浮窗、切肤扫光、手势 */
(function () {
  'use strict';

  var root = document.documentElement;
  var SKIN_KEY = 'skin';
  var THEME_KEY = 'theme';
  var DUR_SWEEP = 860;

  var skin = root.getAttribute('data-skin') === 'ios27' ? 'ios27' : 'md3';
  var appearance = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  var sweeping = false;

  var scrim = document.getElementById('themeScrim');
  var menu = document.getElementById('themeMenu');
  var toggle = document.getElementById('themeToggle');
  var sweepEl = document.getElementById('skinSweep');
  var menuOpen = false;

  /* ---------- 应用状态 ---------- */

  function applySkin(next) {
    skin = next;
    root.setAttribute('data-skin', next);
    localStorage.setItem(SKIN_KEY, next);
    syncGroup('segSkin', next);
    if (next === 'ios27') {
      requestAnimationFrame(function () {
        syncTabBarFromRail();
        updateOverflow();
      });
    } else {
      if (typeof window.pauseEpkVideos === 'function') window.pauseEpkVideos();
      document.querySelectorAll('.ios-seg-lens').forEach(function (el) {
        el.style.display = 'none';
      });
    }
  }

  function applyAppearance(next) {
    appearance = next;
    if (next === 'dark') root.setAttribute('data-theme', 'dark');
    else root.removeAttribute('data-theme');
    localStorage.setItem(THEME_KEY, next);
    syncGroup('segAppearance', next);
    if (typeof window.pauseEpkVideos === 'function') window.pauseEpkVideos();
  }

  function syncGroup(id, value) {
    var group = document.getElementById(id);
    if (!group) return;
    var items = group.querySelectorAll('.segmented-item');
    var index = 0;
    items.forEach(function (item, i) {
      var on = item.dataset.value === value;
      item.classList.toggle('is-selected', on);
      item.setAttribute('aria-checked', on ? 'true' : 'false');
      if (on) index = i;
    });
    group.style.setProperty('--seg-i', String(index));
  }

  /* ---------- 扫光过渡 ---------- */

  function runSweep(apply) {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!sweepEl || reduce || sweeping) {
      apply();
      return;
    }
    var bg = getComputedStyle(document.body).backgroundColor;
    sweepEl.style.setProperty('--sweep-bg', bg);
    sweeping = true;
    sweepEl.classList.add('run');
    void sweepEl.offsetWidth;
    apply();
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { sweepEl.classList.add('go'); });
    });
    setTimeout(function () {
      sweepEl.classList.remove('run', 'go');
      sweeping = false;
    }, DUR_SWEEP);
  }

  /* ---------- 浮窗 ---------- */

  var overflowMenu = document.getElementById('overflowMenu');
  var overflowBtn = document.getElementById('overflowBtn');
  var overflowOpen = false;
  var menuAnchor = null;

  function placeMenu(el, anchor, gap) {
    if (!el) return;
    var rect = (anchor || toggle).getBoundingClientRect();
    var width = el.offsetWidth || 288;
    var left = Math.max(12, Math.min(rect.right - width, window.innerWidth - width - 12));
    var top = Math.min(rect.bottom + gap, window.innerHeight - 48);
    el.style.left = left + 'px';
    el.style.top = top + 'px';
    el.style.right = 'auto';
  }

  function positionMenu() {
    placeMenu(menu, menuAnchor || toggle, skin === 'ios27' ? 18 : 10);
  }

  function positionOverflowMenu() {
    placeMenu(overflowMenu, overflowBtn, 10);
  }

  function openThemeMenu() {
    if (!menu) return;
    closeDrawerIfOpen();
    closeOverflowMenu();
    positionMenu();
    menuOpen = true;
    menu.classList.add('visible');
    if (scrim) scrim.classList.add('visible');
    if (toggle) toggle.setAttribute('aria-expanded', 'true');
    syncGroup('segAppearance', appearance);
    syncGroup('segSkin', skin);
  }

  function closeThemeMenu() {
    if (!menu) return;
    menuOpen = false;
    menu.classList.remove('visible');
    if (scrim && !overflowOpen) scrim.classList.remove('visible');
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
  }

  function closeOverflowMenu() {
    if (!overflowMenu) return;
    overflowOpen = false;
    overflowMenu.classList.remove('visible');
    if (scrim && !menuOpen) scrim.classList.remove('visible');
    if (overflowBtn) overflowBtn.setAttribute('aria-expanded', 'false');
  }

  function closeDrawerIfOpen() {
    if (typeof window.closeDrawer === 'function') window.closeDrawer();
  }

  window.openThemeMenu = function (event) {
    if (event) event.stopPropagation();
    menuAnchor = toggle;
    positionMenu();
    if (menuOpen) closeThemeMenu();
    else openThemeMenu();
  };

  window.toggleOverflowMenu = function (event) {
    if (event) event.stopPropagation();
    if (overflowOpen) {
      closeOverflowMenu();
      return;
    }
    closeThemeMenu();
    positionOverflowMenu();
    overflowOpen = true;
    if (overflowMenu) overflowMenu.classList.add('visible');
    if (scrim) scrim.classList.add('visible');
    if (overflowBtn) overflowBtn.setAttribute('aria-expanded', 'true');
  };

  window.overflowAction = function (action) {
    closeOverflowMenu();
    if (action === 'notice') {
      if (typeof window.openAnnouncement === 'function') window.openAnnouncement();
    } else if (action === 'theme') {
      menuAnchor = overflowBtn;
      openThemeMenu();
    } else if (action === 'text') {
      window.open('https://e-xq.github.io/th', '_blank');
    } else if (action === 'github') {
      window.open('https://github.com/e-xq', '_blank');
    }
  };

  window.closeMenus = function () {
    closeThemeMenu();
    closeOverflowMenu();
  };
  window.closeThemeMenu = closeThemeMenu;

  window.setAppearance = function (value) {
    if (value === appearance) return;
    applyAppearance(value);
  };

  window.setSkin = function (value) {
    if (value === skin) return;
    closeThemeMenu();
    runSweep(function () { applySkin(value); });
  };

  window.addEventListener('resize', function () {
    if (menuOpen) positionMenu();
    if (overflowOpen) positionOverflowMenu();
    scheduleOverflow(150);
  });

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    closeThemeMenu();
    closeOverflowMenu();
  });

  /* ---------- 溢出判定 ---------- */

  var overflowTimer = null;

  function updateOverflow() {
    if (skin !== 'ios27') {
      root.removeAttribute('data-overflow');
      return;
    }
    var header = document.querySelector('.top-app-bar');
    var links = header && header.querySelector('.toolbar-links');
    var title = header && header.querySelector('.top-app-bar-title');
    var menuBtn = header && header.querySelector('.icon-btn');
    if (!header || !links) return;
    var available = header.getBoundingClientRect().width - 44;
    var need = (menuBtn ? menuBtn.offsetWidth : 44) + (title ? title.offsetWidth + 24 : 0) + links.scrollWidth + 80;
    var isOver = root.getAttribute('data-overflow') === '1';
    var limit = available + (isOver ? -24 : 24);
    var next = need > limit ? '1' : '0';
    if (root.getAttribute('data-overflow') !== next) root.setAttribute('data-overflow', next);
  }

  function scheduleOverflow(delay) {
    clearTimeout(overflowTimer);
    overflowTimer = setTimeout(updateOverflow, delay || 150);
  }

  /* ---------- 公告按钮 ---------- */

  var annBar = document.getElementById('announcementBar');
  var annTitle = document.getElementById('announcementTitle');
  var annFab = document.getElementById('announcementFab');
  var annFabText = document.getElementById('announcementFabText');

  function fitAnnouncementFab() {
    if (!annFab || !annFabText) return;
    annFab.classList.remove('is-icon-only');
    var text = annFabText.textContent.trim();
    if (!text || window.innerWidth < 900 || text.length > 14) annFab.classList.add('is-icon-only');
  }

  function syncAnnouncementFab() {
    if (!annFab || !annBar) return;
    var visible = annBar.classList.contains('visible');
    annFab.classList.toggle('is-hidden', !visible);
    annFab.classList.toggle('level-warning', annBar.classList.contains('level-warning'));
    annFab.classList.toggle('level-important', annBar.classList.contains('level-important'));
    if (annFabText && annTitle) annFabText.textContent = annTitle.textContent.trim();
    fitAnnouncementFab();
  }

  if (annBar) {
    new MutationObserver(syncAnnouncementFab).observe(annBar, {
      attributes: true,
      attributeFilter: ['class'],
      childList: true,
      subtree: true
    });
    syncAnnouncementFab();
  }

  window.addEventListener('resize', fitAnnouncementFab);

  /* ---------- 滚动态 ---------- */

  var scrolledState = null;

  function onScroll() {
    var next = window.scrollY > 48;
    if (next === scrolledState) return;
    scrolledState = next;
    root.setAttribute('data-scrolled', next ? '1' : '0');
    scheduleOverflow(760);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- tab bar 同步 ---------- */

  var tabBar = document.getElementById('iosTabBar');

  function railItem(section) {
    return document.querySelector('.nav-rail-item[data-section="' + section + '"]');
  }

  function syncTabBarFromRail() {
    if (!tabBar) return;
    var active = document.querySelector('.nav-rail-item.active');
    var section = active ? active.dataset.section : 'hero-section';
    tabBar.querySelectorAll('.ios-tab').forEach(function (tab) {
      tab.classList.toggle('active', tab.dataset.section === section);
    });
  }

  if (tabBar) {
    tabBar.addEventListener('click', function (event) {
      var tab = event.target.closest('.ios-tab');
      if (!tab) return;
      var rail = railItem(tab.dataset.section);
      if (rail) rail.click();
      else window.scrollTo({ top: 0, behavior: 'smooth' });
    }, true);

    var railObserver = new MutationObserver(syncTabBarFromRail);
    document.querySelectorAll('.nav-rail-item').forEach(function (item) {
      railObserver.observe(item, { attributes: true, attributeFilter: ['class'] });
    });
  }

  /* ---------- 启动 ---------- */

  var storedSkin = new URLSearchParams(location.search).get('skin') || localStorage.getItem(SKIN_KEY);
  if (storedSkin === 'ios27' || storedSkin === 'md3') skin = storedSkin;
  root.setAttribute('data-skin', skin);

  var storedTheme = localStorage.getItem(THEME_KEY);
  if (storedTheme === 'dark' || storedTheme === 'light') appearance = storedTheme;
  applyAppearance(appearance);
  syncGroup('segSkin', skin);
  syncTabBarFromRail();
  updateOverflow();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(updateOverflow);

  if (location.hash === '#theme') openThemeMenu();
})();
