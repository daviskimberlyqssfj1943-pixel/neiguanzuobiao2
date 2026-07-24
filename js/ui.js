/* 共用 UI 组件：图标 / Toast / 弹层 / 确认框 / 星级 / 导航 / 音频 */
window.NGZ = window.NGZ || {};

NGZ.ui = (function () {

  /* ---- 内联 SVG 图标 ---- */
  var ICONS = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/></svg>',
    rescue: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 21C7 17 3 13.5 3 9.3 3 6.4 5.2 4.5 7.8 4.5c1.7 0 3.2.9 4.2 2.3 1-1.4 2.5-2.3 4.2-2.3 2.6 0 4.8 1.9 4.8 4.8 0 4.2-4 7.7-9 11.7z"/></svg>',
    growth: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21V9"/><path d="M12 9C12 5 9 3 5 3c0 4 3 6 7 6z"/><path d="M12 13c0-4 3-6 7-6 0 4-3 6-7 6z"/></svg>',
    decide: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/></svg>',
    me: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1.5-3.5 4.2-5 7.5-5s6 1.5 7.5 5"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7"/></svg>',
    assess: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="10" r="6"/><path d="M7 16l-2 4h14l-2-4"/><path d="M10 10l2-2 2 2"/></svg>'
  };

  function icon(name) { return ICONS[name] || ''; }

  /* ---- Toast ---- */
  var toastTimer = null;
  function toast(msg, ms) {
    var el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, ms || 2200);
  }

  /* ---- 弹层（底部 sheet） ---- */
  function sheet(html) {
    closeOverlays();
    var phone = document.getElementById('phone');
    var mask = document.createElement('div');
    mask.className = 'mask';
    mask.innerHTML = '<div class="sheet">' + html + '</div>';
    mask.addEventListener('click', function (e) { if (e.target === mask) mask.remove(); });
    phone.appendChild(mask);
    return mask;
  }

  /* ---- 确认对话框 ---- */
  function confirmDialog(opts) {
    closeOverlays();
    var phone = document.getElementById('phone');
    var mask = document.createElement('div');
    mask.className = 'mask center';
    mask.innerHTML =
      '<div class="dialog">' +
        '<div class="serif t-sub">' + opts.title + '</div>' +
        '<div class="t-small mt8" style="line-height:1.9">' + (opts.text || '') + '</div>' +
        '<div class="flex gap12 mt20">' +
          '<button class="btn btn-ghost btn-block" id="dlgNo">' + (opts.cancelText || '再想想') + '</button>' +
          '<button class="btn ' + (opts.danger ? 'btn-danger' : 'btn-primary') + ' btn-block" id="dlgYes">' + (opts.okText || '确定') + '</button>' +
        '</div>' +
      '</div>';
    phone.appendChild(mask);
    mask.querySelector('#dlgNo').addEventListener('click', function () { mask.remove(); if (opts.onCancel) opts.onCancel(); });
    mask.querySelector('#dlgYes').addEventListener('click', function () { mask.remove(); if (opts.onOk) opts.onOk(); });
    return mask;
  }

  function closeOverlays() {
    document.querySelectorAll('#phone .mask').forEach(function (m) { m.remove(); });
  }

  /* ---- 星级 ---- */
  function stars(n, big) {
    var html = '<span class="stars' + (big ? ' big' : '') + '">';
    for (var i = 0; i < 5; i++) {
      html += '<svg viewBox="0 0 24 24" class="' + (i < n ? 'on' : 'off') + '"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>';
    }
    return html + '</span>';
  }

  /* ---- 页面顶栏（左边返回+标题，右边主页键） ---- */
  function nav(title, rightHtml) {
    return '<div class="nav">' +
      '<button class="nav-back" id="navBack">‹</button>' +
      '<div class="nav-title">' + title + '</div>' +
      '<div class="flex gap8" style="flex:none">' +
        (rightHtml || '') +
        '<button class="nav-back" id="navHome" title="返回首页" style="font-size:15px">⌂</button>' +
      '</div>' +
    '</div>';
  }
  function bindNav(container, onBack) {
    var btn = container.querySelector('#navBack');
    if (btn) btn.addEventListener('click', onBack || function () { NGZ.router.back(); });
    var homeBtn = container.querySelector('#navHome');
    if (homeBtn) homeBtn.addEventListener('click', function () { NGZ.router.go('home'); });
  }

  /* ---- 空态 ---- */
  function empty(glyph, text) {
    return '<div class="empty"><div class="glyph">' + glyph + '</div><div class="t">' + text + '</div></div>';
  }

  /* ---- 日期格式化 ---- */
  function fmtDate(ts) {
    var d = new Date(ts);
    return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' +
      String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  /* ---- 复制 ---- */
  function copy(text) {
    function done() { toast('已复制，去粘贴给 TA 吧'); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(); });
    } else { fallback(); }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { toast('复制失败，请长按手动复制'); }
      ta.remove();
    }
  }

  /* ---- 安抚音频：WebAudio 合成颂钵泛音（无外部资源） ---- */
  var audioCtx = null, bowlNodes = null;
  function playTone(kind, onEnd) {
    stopTone();
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      var base = kind === 'ground' ? 110 : kind === 'bowl' ? 174 : 220;
      var gains = [];
      bowlNodes = { gains: gains, ctx: audioCtx };
      [1, 2.02, 2.94, 4.1].forEach(function (ratio, i) {
        var osc = audioCtx.createOscillator();
        var g = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.value = base * ratio;
        g.gain.setValueAtTime(0, audioCtx.currentTime);
        g.gain.linearRampToValueAtTime(0.16 / (i + 1), audioCtx.currentTime + 0.08);
        g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 6 + i);
        osc.connect(g); g.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 8 + i);
        gains.push(osc);
      });
      var total = 8000;
      bowlNodes.timer = setTimeout(function () { stopTone(); if (onEnd) onEnd(); }, total);
    } catch (e) { toast('当前浏览器不支持音频播放'); }
  }
  function stopTone() {
    if (bowlNodes) {
      clearTimeout(bowlNodes.timer);
      bowlNodes.gains.forEach(function (o) { try { o.stop(); } catch (e) {} });
      bowlNodes = null;
    }
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/\n/g, '<br>');
  }

  /* textarea / 属性场景：不转换换行 */
  function escPlain(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  return {
    icon: icon, toast: toast, sheet: sheet, confirmDialog: confirmDialog,
    closeOverlays: closeOverlays, stars: stars, nav: nav, bindNav: bindNav,
    empty: empty, fmtDate: fmtDate, copy: copy,
    playTone: playTone, stopTone: stopTone, esc: esc, escPlain: escPlain
  };
})();
