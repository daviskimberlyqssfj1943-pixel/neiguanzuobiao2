/* 页面 · 模块二 自愈成长馆
   含：成长馆首页 / 每日三栏打卡 / 自我价值手册 / 课程空位 / 边界清单 */
window.NGZ = window.NGZ || {};
NGZ.pages = NGZ.pages || {};

(function () {
  var ui, router, store, stats;
  function init() {
    ui = NGZ.ui; router = NGZ.router; store = NGZ.store; stats = NGZ.engine.stats;
  }

  function todayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }

  /* ============ 成长馆首页 ============ */
  NGZ.pages.growth = function (params, el) {
    init();
    var checkins = store.get('checkins', []);
    var doneToday = checkins.some(function (c) { return c.day === todayKey(); });
    var courses = NGZ.data.contents.courses.filter(function (c) { return c.status === 'on'; });

    el.innerHTML =
      '<div class="home-hero"><div class="serif t-hero">自愈成长馆</div>' +
      '<div class="t-small mt8">每天一点点，把自己养回来。</div></div>' +

      '<div class="card tap" id="goCheckin" style="background:var(--c-sage-soft)">' +
        '<div class="flex between"><div class="card-title">每日情绪打卡</div>' +
        (doneToday ? '<span class="tag sage">今日已打卡</span>' : '<span class="tag">今日待打卡</span>') + '</div>' +
        '<div class="t-small mt8">今日委屈 · 今日小美好 · 自我肯定</div>' +
        '<div class="t-faint mt8">已累计打卡 ' + checkins.length + ' 天</div>' +
      '</div>' +

      '<div class="card tap" id="goValueBook">' +
        '<div class="card-title">我的自我价值手册</div>' +
        '<div class="t-small mt8">你写下的每一句自我肯定，都在这里发光</div>' +
      '</div>' +

      '<div class="card">' +
        '<div class="card-head"><div class="card-title">自愈课程体系</div><span class="tag gray">筹备中</span></div>' +
        courses.map(function (c) {
          return '<div class="row"><div class="grow">' +
            '<div class="t-sub serif" style="font-size:14px">' + ui.esc(c.name) + '</div>' +
            '<div class="t-small mt8">' + ui.esc(c.desc) + '</div></div>' +
            '<span class="tag gray">敬请期待</span></div>';
        }).join('') +
      '</div>' +

      '<div class="card tap" id="goBoundary">' +
        '<div class="card-title">人际边界自查清单</div>' +
        '<div class="t-small mt8">情感 / 职场 / 人际，逐条对照你的边界有没有漏洞</div>' +
      '</div>';

    el.querySelector('#goCheckin').addEventListener('click', function () { router.go('checkin'); });
    el.querySelector('#goValueBook').addEventListener('click', function () { router.go('valueBook'); });
    el.querySelector('#goBoundary').addEventListener('click', function () { router.go('boundary'); });
  };

  /* ============ 每日三栏打卡 ============ */
  NGZ.pages.checkin = function (params, el) {
    init();
    var tabs = [
      { key: 'grievance', label: '今日委屈', ph: '今天让你委屈的事是什么？写下来，它就压不住你了。' },
      { key: 'beauty', label: '今日小美好', ph: '今天有没有一个瞬间，让你觉得「还不错」？' },
      { key: 'affirm', label: '自我肯定', ph: '对今天的自己说一句肯定的话，比如：我已经做得很好了。' }
    ];
    var cur = 0;
    var draft = store.get('checkinDraft', {});

    function render() {
      var t = tabs[cur];
      el.innerHTML =
        ui.nav('每日情绪打卡') +
        '<div class="checkin-tabs">' +
          tabs.map(function (x, i) {
            return '<button class="ct' + (i === cur ? ' on' : '') + '" data-i="' + i + '">' + x.label + '</button>';
          }).join('') +
        '</div>' +
        '<div class="card">' +
          '<div class="serif t-sub mb10">' + t.label + '</div>' +
          '<textarea class="textarea" id="ckInput" placeholder="' + t.ph + '">' + ui.escPlain(draft[t.key] || '') + '</textarea>' +
          '<div class="flex gap12 mt14">' +
            (cur > 0 ? '<button class="btn btn-ghost" id="ckPrev">上一栏</button>' : '') +
            (cur < 2
              ? '<button class="btn btn-primary btn-block" id="ckNext">下一栏</button>'
              : '<button class="btn btn-primary btn-block" id="ckDone">完成今日打卡</button>') +
          '</div>' +
        '</div>' +
        '<div class="t-faint t-center">写完不开心的一栏，记得也写点温柔的一栏。</div>';

      ui.bindNav(el);

      function saveDraft() {
        draft[t.key] = el.querySelector('#ckInput').value;
        store.set('checkinDraft', draft);
      }

      el.querySelectorAll('[data-i]').forEach(function (b) {
        b.addEventListener('click', function () { saveDraft(); cur = +b.getAttribute('data-i'); render(); });
      });
      var prev = el.querySelector('#ckPrev');
      if (prev) prev.addEventListener('click', function () { saveDraft(); cur--; render(); });
      var next = el.querySelector('#ckNext');
      if (next) next.addEventListener('click', function () { saveDraft(); cur++; render(); });
      var done = el.querySelector('#ckDone');
      if (done) done.addEventListener('click', function () {
        saveDraft();
        if (!(draft.grievance || draft.beauty || draft.affirm)) return ui.toast('三栏至少写一栏哦');
        store.push('checkins', {
          day: todayKey(),
          grievance: draft.grievance || '', beauty: draft.beauty || '', affirm: draft.affirm || ''
        });
        store.remove('checkinDraft');
        stats.track('feature:checkin');
        ui.toast('打卡完成，今天也辛苦你了');
        router.go('growth');
      });
    }

    render();
  };

  /* ============ 自我价值手册 ============ */
  NGZ.pages.valueBook = function (params, el) {
    init();
    var VB = NGZ.data.contents.valueBook;
    var checkins = store.get('checkins', []);
    var affirms = checkins.filter(function (c) { return c.affirm && c.affirm.trim(); });

    el.innerHTML =
      ui.nav('自我价值手册') +
      '<div class="card flat"><div class="t-small" style="line-height:1.9">' + ui.esc(VB.intro.text) + '</div></div>' +
      '<div class="card">' +
        '<div class="flex between mb10"><span class="card-title">累计光芒</span>' +
        '<span class="stat-num serif" style="color:var(--c-primary-deep)">' + affirms.length + '</span></div>' +
        '<div class="t-faint">句写给自己的肯定 · 来自 ' + checkins.length + ' 天打卡</div>' +
      '</div>' +
      (affirms.length
        ? affirms.map(function (c) {
            return '<div class="card flat fade-list"><div class="poem" style="font-size:15px">「' + ui.esc(c.affirm) + '」</div>' +
              '<div class="t-faint mt8">' + ui.fmtDate(c._ts) + '</div></div>';
          }).join('')
        : '<div class="card">' + ui.empty('🌱', ui.esc(VB.empty.text)) + '</div>');

    ui.bindNav(el);
  };

  /* ============ 边界清单 ============ */
  NGZ.pages.boundary = function (params, el) {
    init();
    var B = NGZ.data.contents.boundaries;
    var checked = store.get('boundaryChecks', {});

    function render() {
      var groups = B.groups.filter(function (g) { return g.status === 'on'; });
      var totalItems = 0, doneItems = 0;
      groups.forEach(function (g) {
        g.items.forEach(function (it) {
          totalItems++;
          if (checked[it.id]) doneItems++;
        });
      });

      el.innerHTML =
        ui.nav('人际边界自查') +
        '<div class="card flat"><div class="t-small" style="line-height:1.9">' + ui.esc(B.intro.text) + '</div></div>' +
        '<div class="card"><div class="flex between mb10"><span class="t-small">已做到的边界</span>' +
          '<span class="t-sub serif">' + doneItems + ' / ' + totalItems + '</span></div>' +
          '<div class="bar sage"><i style="width:' + Math.round(doneItems / totalItems * 100) + '%"></i></div></div>' +
        groups.map(function (g) {
          return '<div class="card"><div class="card-title mb10">' + ui.esc(g.name) + '</div>' +
            g.items.filter(function (i) { return i.status === 'on'; }).map(function (it) {
              return '<div class="row" data-bid="' + it.id + '" style="cursor:pointer">' +
                '<span style="font-size:17px">' + (checked[it.id] ? '☑️' : '⬜') + '</span>' +
                '<div class="grow t-small" style="line-height:1.7;' + (checked[it.id] ? 'color:var(--c-text-faint);text-decoration:line-through' : '') + '">' + ui.esc(it.text) + '</div></div>';
            }).join('') + '</div>';
        }).join('');

      ui.bindNav(el);
      el.querySelectorAll('[data-bid]').forEach(function (row) {
        row.addEventListener('click', function () {
          var id = row.getAttribute('data-bid');
          checked[id] = !checked[id];
          store.set('boundaryChecks', checked);
          stats.track('feature:boundary');
          render();
        });
      });
    }

    render();
  };
})();
