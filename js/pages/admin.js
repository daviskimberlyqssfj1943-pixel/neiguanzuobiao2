/* 页面 · 管理端（隐藏入口 #/admin）
   铁律：只见脱敏统计与预约名单，绝不见用户私密内容
   内容管理：上架/下架会即时生效到前台（覆盖 data 层 status） */
window.NGZ = window.NGZ || {};
NGZ.pages = NGZ.pages || {};

(function () {
  var ui, router, store, stats;
  function init() { ui = NGZ.ui; router = NGZ.router; store = NGZ.store; stats = NGZ.engine.stats; }

  var ADMIN_BOOKINGS = 'ngz:admin:bookings';
  var OVERRIDES = 'ngz:admin:contentStatus';

  /* ---------- 管理端数据 API（全局命名空间，非用户数据） ---------- */
  NGZ.adminApi = {
    addBooking: function (b) {
      var list = JSON.parse(localStorage.getItem(ADMIN_BOOKINGS) || '[]');
      list.unshift(b);
      localStorage.setItem(ADMIN_BOOKINGS, JSON.stringify(list));
    },
    listBookings: function () {
      return JSON.parse(localStorage.getItem(ADMIN_BOOKINGS) || '[]');
    },
    setBookingState: function (id, state) {
      var list = NGZ.adminApi.listBookings();
      list.forEach(function (b) { if (b._id === id) b.state = state; });
      localStorage.setItem(ADMIN_BOOKINGS, JSON.stringify(list));
    },
    /* 内容上下架覆盖 */
    overrides: function () {
      return JSON.parse(localStorage.getItem(OVERRIDES) || '{}');
    },
    setStatus: function (path, status) {
      var o = NGZ.adminApi.overrides();
      o[path] = status;
      localStorage.setItem(OVERRIDES, JSON.stringify(o));
      applyOverrides();
    }
  };

  /* 启动时把上下架覆盖应用到 data 层 */
  function applyOverrides() {
    var o = JSON.parse(localStorage.getItem(OVERRIDES) || '{}');
    var D = NGZ.data;
    function patch(list, prefix) {
      (list || []).forEach(function (it) {
        var key = prefix + ':' + it.id;
        if (o[key]) it.status = o[key];
      });
    }
    patch(D.quizzes, 'quiz');
    patch(D.decisions, 'decision');
    patch(D.services.online, 'service');
    patch(D.services.offline, 'service');
    patch(D.scriptsLib.items, 'script');
    patch(D.contents.courses, 'course');
    patch(D.contents.home.dailyQuotes, 'quote');
  }
  applyOverrides();

  /* ============ 后台首页（脱敏统计看板） ============ */
  NGZ.pages.admin = function (params, el) {
    init();
    var s = stats.all();
    var totalEvents = Object.keys(s.events).reduce(function (n, k) { return n + s.events[k]; }, 0);
    var today = new Date();
    var dayKey = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
    var todayCount = s.days[dayKey] || 0;
    var pendingBookings = NGZ.adminApi.listBookings().filter(function (b) { return b.state === 'pending'; }).length;

    var FEATURE_NAMES = {
      'feature:login': '登录', 'feature:quiz': '情绪自测',
      'feature:treehole': '树洞', 'feature:nocontact': '断联计时', 'feature:nocontactEnd': '断联翻篇',
      'feature:checkin': '每日打卡', 'feature:boundary': '边界清单', 'feature:decision': '抉择测评',
      'feature:scriptCopy': '话术复制', 'feature:ledger': '付出记账', 'feature:booking': '服务预约',
      'feature:audio': '安抚音频', 'feature:community': '陪伴页浏览', 'feature:lock': '隐私锁设置',
      'feature:assess': '心理测评完成'
    };
    var QUIZ_NAMES = { love: '男女情感', work: '职场压力', family: '家庭矛盾', social: '社交人际' };
    var LEVEL_NAMES = { light: '轻度内耗', mid: '中度焦虑', high: '重度崩溃' };
    var LEVEL_CLS = { light: 'sage', mid: '', high: 'lilac' };

    el.innerHTML =
      ui.nav('管理端 · 数据看板', '<span class="tag gray">脱敏统计</span>') +

      '<div class="stat-grid">' +
        statCard(totalEvents, '累计行为事件') +
        statCard(todayCount, '今日活跃事件') +
        statCard(Object.keys(s.quizDist).reduce(function (n, k) { return n + s.quizDist[k]; }, 0), '情绪自测次数') +
        statCard(pendingBookings, '待处理预约') +
      '</div>' +

      '<div class="card"><div class="card-title mb16">功能使用分布</div>' +
        hbarFromMap(s.events, FEATURE_NAMES, '') + '</div>' +

      '<div class="card"><div class="card-title mb16">情绪困扰场景分布（测试题型偏好）</div>' +
        hbarFromMap(s.quizDist, QUIZ_NAMES, 'lilac') + '</div>' +

      '<div class="card"><div class="card-title mb16">情绪分级结果分布</div>' +
        hbarFromMap(s.levelDist, LEVEL_NAMES, '', LEVEL_CLS) + '</div>' +

      '<div class="card"><div class="card-title mb16">近 7 日活跃</div>' +
        last7Days(s.days) + '</div>' +

      '<div class="flex gap12">' +
        '<button class="btn btn-lilac btn-block" id="adBookings">预约名单管理</button>' +
        '<button class="btn btn-sage btn-block" id="adContent">内容管理</button>' +
      '</div>' +

      '<div class="card flat mt14"><div class="t-faint" style="line-height:1.9">' +
        '以上全部为脱敏聚合数据：只有次数与分布，不包含任何用户的测评答案、树洞文字、评估内容等私密信息。' +
      '</div></div>';

    ui.bindNav(el, function () { router.go('me'); });
    el.querySelector('#adBookings').addEventListener('click', function () { router.go('adminBookings'); });
    el.querySelector('#adContent').addEventListener('click', function () { router.go('adminContent'); });

    function statCard(n, label) {
      return '<div class="card flat t-center" style="margin-bottom:0">' +
        '<div class="stat-num serif" style="color:var(--c-primary-deep)">' + n + '</div>' +
        '<div class="t-faint">' + label + '</div></div>';
    }

    function hbarFromMap(map, names, cls, clsMap) {
      var keys = Object.keys(map);
      if (!keys.length) return ui.empty('📊', '暂无数据，前台用起来就有了。');
      var max = Math.max.apply(null, keys.map(function (k) { return map[k]; }).concat([1]));
      return keys.sort(function (a, b) { return map[b] - map[a]; }).slice(0, 12).map(function (k) {
        var c = clsMap ? (clsMap[k] || '') : cls;
        return '<div class="hbar-row"><span class="lb">' + ui.esc(names[k] || k) + '</span>' +
          '<div class="bar ' + c + '"><i style="width:' + Math.round(map[k] / max * 100) + '%"></i></div>' +
          '<span class="vl">' + map[k] + '</span></div>';
      }).join('');
    }

    function last7Days(days) {
      var out = '';
      for (var i = 6; i >= 0; i--) {
        var d = new Date(Date.now() - i * 86400000);
        var k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
        var v = days[k] || 0;
        out += '<div style="flex:1;text-align:center">' +
          '<div style="height:64px;display:flex;align-items:flex-end;justify-content:center">' +
          '<div style="width:16px;border-radius:6px 6px 0 0;background:var(--c-primary-soft);height:' + Math.max(6, Math.min(64, v * 8)) + 'px"></div></div>' +
          '<div class="t-faint mt8">' + (d.getMonth() + 1) + '/' + d.getDate() + '</div>' +
          '<div class="t-faint">' + v + '</div></div>';
      }
      return '<div class="flex gap8">' + out + '</div>';
    }
  };

  /* ============ 预约名单管理（人工客服接入） ============ */
  NGZ.pages.adminBookings = function (params, el) {
    init();
    var NEXT = { pending: ['contacted', '标记已联系'], contacted: ['done', '标记已完成'] };
    var STATE = { pending: ['待确认', ''], contacted: ['已联系', 'sage'], done: ['已完成', 'gray'] };

    function render() {
      var list = NGZ.adminApi.listBookings();
      el.innerHTML =
        ui.nav('预约名单管理') +
        (list.length ? list.map(function (b) {
          var st = STATE[b.state] || STATE.pending;
          var nx = NEXT[b.state];
          return '<div class="card">' +
            '<div class="flex between mb10"><span class="t-sub serif" style="font-size:14px">' + ui.esc(b.serviceName) + '</span>' +
            '<span class="tag ' + st[1] + '">' + st[0] + '</span></div>' +
            '<div class="t-small" style="line-height:2">' +
              '称呼：' + ui.esc(b.name) + '<br>联系方式：' + ui.esc(b.contact || '未留') +
              '<br>时间：' + ui.esc(b.date) + ' ' + ui.esc(b.time) +
              (b.note ? '<br>留言：' + ui.esc(b.note) : '') +
            '</div>' +
            (nx ? '<button class="btn btn-lilac btn-sm mt14" data-next="' + b._id + '|' + nx[0] + '">' + nx[1] + '</button>' : '') +
          '</div>';
        }).join('') : '<div class="card">' + ui.empty('🕯️', '还没有预约记录。') + '</div>') +
        '<div class="card flat"><div class="t-faint" style="line-height:1.9">人工客服通过此名单与用户取得联系并推进服务。名单仅含预约信息，不含用户其他数据。</div></div>';

      ui.bindNav(el, function () { router.go('admin'); });
      el.querySelectorAll('[data-next]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var p = btn.getAttribute('data-next').split('|');
          NGZ.adminApi.setBookingState(p[0], p[1]);
          ui.toast('已更新');
          render();
        });
      });
    }

    render();
  };

  /* ============ 内容管理（上架 / 下架，即时生效） ============ */
  NGZ.pages.adminContent = function (params, el) {
    init();
    var D = NGZ.data;

    function group(title, list, prefix, nameFn) {
      return '<div class="card"><div class="card-title mb10">' + title + '</div>' +
        list.map(function (it) {
          var on = it.status === 'on';
          return '<div class="row"><div class="grow t-small" style="' + (on ? '' : 'color:var(--c-text-faint);text-decoration:line-through') + '">' +
            ui.esc(nameFn(it)) + '</div>' +
            '<button class="btn btn-sm ' + (on ? 'btn-ghost' : 'btn-sage') + '" data-st="' + prefix + ':' + it.id + '|' + (on ? 'off' : 'on') + '">' +
            (on ? '下架' : '上架') + '</button></div>';
        }).join('') + '</div>';
    }

    function render() {
      el.innerHTML =
        ui.nav('内容管理') +
        '<div class="card flat"><div class="t-small" style="line-height:1.9">上下架即时生效到前台。原型中内容本体在 js/data/ 文件中；转正式版后，这里对接后台 CMS。</div></div>' +
        group('情绪自测题库', D.quizzes, 'quiz', function (q) { return q.name; }) +
        group('抉择测评', D.decisions, 'decision', function (d) { return d.name; }) +
        group('疗愈服务', D.services.online.concat(D.services.offline), 'service', function (s) { return s.name; }) +
        group('体面话术', D.scriptsLib.items, 'script', function (s) { return s.title; }) +
        group('自愈课程', D.contents.courses, 'course', function (c) { return c.name; }) +
        group('每日一句', D.contents.home.dailyQuotes, 'quote', function (q) { return q.text.slice(0, 14) + '…'; });

      ui.bindNav(el, function () { router.go('admin'); });
      el.querySelectorAll('[data-st]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var p = btn.getAttribute('data-st').split('|');
          NGZ.adminApi.setStatus(p[0], p[1]);
          ui.toast(p[1] === 'off' ? '已下架，前台不再展示' : '已上架');
          render();
        });
      });
    }

    render();
  };
})();
