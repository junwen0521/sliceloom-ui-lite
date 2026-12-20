/*!
 * SliceLoom UI Lite (Free Browser Edition) — Lite gating layer on top of the SliceLoom UI app.
 * Free: 6 themes (Pixel RPG Classic, Wooden Tavern, Neon Cyber HUD, Retro CRT Terminal, Candy Pop, Clean Flat Dark),
 *       1x scale, Live 9-Slice Stretch Tester, 9-Slice Border Guide Overlay, Live Interactive HUD Sandbox,
 *       Panel PNG + Button 4-State Sheet PNG export at 1x.
 * Pro:  the other 18 themes, 2x/3x/4x HD scales, remaining element PNG exports, Export Complete Kit (.zip),
 *       .uikit.json import/export, Unity 2022.3 LTS+ Editor package.
 * Copyright (c) 2026 Zhang Jun Wen
 */
(function () {
  'use strict';
  var App = window.SliceLoomApp;
  var S = window.SliceLoomUI;
  var $ = function (id) { return document.getElementById(id); };
  var FREE = ['Pixel RPG Classic', 'Wooden Tavern', 'Neon Cyber HUD', 'Retro CRT Terminal', 'Candy Pop', 'Clean Flat Dark'];
  var FREE_SCALE = 1;
  var FREE_EXPORTS = { panel: 'Panel PNG', button_sheet_1x4: 'Button 4-State Sheet PNG (1x4)', button_sheet_2x2: 'Button 4-State Sheet PNG (2x2)' };
  // GUMROAD_URL_SWAP: placeholder store link; replace with the SliceLoom UI Pro product URL.
  var PRO_URL = 'https://wuyoung.gumroad.com/';

  function isFreeIndex(i) {
    var t = S.THEMES[i];
    return !!t && FREE.indexOf(t.name) >= 0;
  }
  function badge() {
    var s = document.createElement('span');
    s.className = 'pro-badge'; s.textContent = 'PRO';
    return s;
  }
  function labelOf(key) {
    var e = S.ELEMENTS.concat(S.SHEETS).filter(function (x) { return x[0] === key; })[0];
    return e ? e[1] : key;
  }

  // ------------------------------------------------------------ modal
  var modal = $('proModal');
  var lastFocus = null;
  function openModal(reason) {
    lastFocus = document.activeElement;
    $('proModalReason').textContent = reason || 'This feature is part of SliceLoom UI Pro.';
    modal.hidden = false;
    $('modalCta').focus();
  }
  function closeModal() {
    modal.hidden = true;
    if (lastFocus && lastFocus.focus && lastFocus !== document.body) { try { lastFocus.focus(); } catch (e) {} }
  }
  $('proModalClose').addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) closeModal(); });

  // ------------------------------------------------------------ themes
  document.querySelectorAll('#themeList .theme').forEach(function (d) {
    var i = Number(d.dataset.index);
    if (isFreeIndex(i)) { d.classList.add('free-theme'); return; }
    d.classList.add('pro-theme');
    if (!d.querySelector('.pro-badge')) d.appendChild(badge());
  });
  // Capture phase: runs before the app's own click handler on each theme row.
  $('themeList').addEventListener('click', function (e) {
    var d = e.target.closest('.theme');
    if (!d) return;
    var i = Number(d.dataset.index);
    if (!isFreeIndex(i)) {
      e.stopPropagation(); e.preventDefault();
      openModal('"' + S.THEMES[i].name + '" is a Pro theme. Lite includes 6 free themes: ' + FREE.join(', ') + '.');
    }
  }, true);
  // Start on a free theme at 1x.
  if (!isFreeIndex(App.state.themeIndex)) App.selectTheme(S.themeByName(FREE[0]));
  if (App.state.scale !== FREE_SCALE) App.setScale(FREE_SCALE);

  // ------------------------------------------------------------ scale
  var scaleSel = $('scale');
  Array.prototype.forEach.call(scaleSel.options, function (o) {
    if (Number(o.value) !== FREE_SCALE) { o.textContent = o.value + 'x  (PRO)'; o.classList.add('pro-opt'); }
    o.selected = Number(o.value) === FREE_SCALE;
  });
  scaleSel.value = String(FREE_SCALE);
  function gateScale(e) {
    var v = Number(scaleSel.value);
    if (v === FREE_SCALE) return;
    e.stopImmediatePropagation(); e.preventDefault();
    scaleSel.value = String(FREE_SCALE);
    if (App.state.scale !== FREE_SCALE) App.setScale(FREE_SCALE);
    openModal(v + 'x HD export scale is a Pro feature (Pro supports 1x, 2x, 3x and 4x). Lite works at 1x.');
  }
  scaleSel.addEventListener('change', gateScale, true);
  scaleSel.addEventListener('input', gateScale, true);

  // ------------------------------------------------------------ element exports (gallery PNG buttons)
  function decorateTiles() {
    document.querySelectorAll('#kitGallery .sprite').forEach(function (t) {
      var key = t.dataset.key;
      var btn = t.querySelector('button.dl');
      if (FREE_EXPORTS[key]) {
        t.classList.add('free-export');
        if (btn) { btn.classList.add('free-dl'); btn.title = 'Free in Lite at 1x'; }
      } else {
        t.classList.add('pro-export');
        if (btn) { btn.classList.add('pro-dl'); if (!btn.querySelector('.pro-badge')) btn.appendChild(badge()); }
        if (!t.querySelector('.pro-badge.tile-badge')) { var b = badge(); b.classList.add('tile-badge'); t.appendChild(b); }
      }
    });
  }
  decorateTiles();
  // Tiles are rebuilt on every regenerate; re-decorate after app handlers run.
  new MutationObserver(decorateTiles).observe($('kitGallery'), { childList: true });
  $('kitGallery').addEventListener('click', function (e) {
    var btn = e.target.closest('button.dl');
    if (!btn) return;
    var tile = btn.closest('.sprite');
    var key = tile ? tile.dataset.key : '';
    if (!FREE_EXPORTS[key]) {
      e.stopImmediatePropagation(); e.preventDefault();
      openModal(labelOf(key) + ' PNG export is a Pro feature. Lite includes free Panel PNG and Button 4-State Sheet PNG export at 1x.');
      return;
    }
    if (App.state.scale !== FREE_SCALE) {
      e.stopImmediatePropagation(); e.preventDefault();
      openModal('Exporting above 1x is a Pro feature. Lite exports at 1x.');
    }
  }, true);

  // ------------------------------------------------------------ header buttons
  function gateButton(id, reason) {
    var b = $(id);
    if (!b) return;
    b.classList.add('pro-btn');
    if (!b.querySelector('.pro-badge')) b.appendChild(badge());
    b.addEventListener('click', function (e) {
      e.stopImmediatePropagation(); e.preventDefault();
      openModal(reason);
    }, true);
  }
  gateButton('btnZip', 'Export Complete Kit (.zip) — all 15 sprites, both button sheets, 9slice_metadata.json, Godot .tres and CSS border-image — is a Pro feature. Lite includes free Panel PNG and Button 4-State Sheet PNG export at 1x.');
  gateButton('btnRecipe', 'Exporting .uikit.json recipes is a Pro feature.');
  gateButton('btnImport', 'Importing .uikit.json recipes is a Pro feature.');
  gateButton('btnUnityPkg', 'The Unity Editor package (Unity 2022.3 LTS+, automatic spriteBorder setup and one-click UI prefab builder) is included with SliceLoom UI Pro.');
  // Belt and braces: the hidden file input can never open a picker in Lite.
  $('fileRecipe').addEventListener('click', function (e) { e.preventDefault(); e.stopImmediatePropagation(); }, true);
  $('fileRecipe').disabled = true;

  window.SliceLoomLite = { FREE: FREE, FREE_SCALE: FREE_SCALE, FREE_EXPORTS: Object.keys(FREE_EXPORTS), PRO_URL: PRO_URL, isFreeIndex: isFreeIndex, openModal: openModal, closeModal: closeModal };
})();
