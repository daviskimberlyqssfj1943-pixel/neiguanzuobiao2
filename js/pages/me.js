/* 页面 · 模块五 个人私密中心
   记录总览 / 隐私锁 / 一键清空 / 删除账号 */
window.NGZ = window.NGZ || {};
NGZ.pages = NGZ.pages || {};

(function () {
  var ui, router, store;
  function init() { ui = NGZ.ui; router = NGZ.router; store = NGZ.store; }

  /* ============ 我的（总览） ============ */
  NGZ.pages.me = function (params, el) {
    init();
    var phone = store.account();
    var masked = phone.replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2');
    var hasLock = NGZ.lock.hasLock();

    var counts = {
      checkins: store.get('checkins', []).length,
      quiz: store.get('quizRecords', []).length,
      hole: store.get('treehole', []).length,
      ledger: store.get('ledger', []).length,
      bookings: store.get('bookings', []).length
    };

    el.innerHTML =
      '<div class="home-hero"><div class="serif t-hero">我的</div>' +
      '<div class="t-small mt8">账号 ' + ui.esc(masked) + ' · 数据仅存本机，仅你可见</div></div>' +

      '<div class="card"><div class="card-title mb16">我的记录</div>' +
        '<div class="stat-grid">' +
          stat(counts.checkins, '天打卡', 'growth') +
          stat(counts.quiz, '次测评', 'rescue') +
          stat(counts.hole, '条树洞', 'treehole') +
          stat(counts.ledger, '笔账目', 'ledger') +
        '</div>' +
        '<div class="row" data-go="records" style="cursor:pointer;margin-top:6px">' +
          '<div class="grow t-sub serif" style="font-size:14px">记录总览（统一时间线）</div><span class="arrow">›</span></div>' +
        '<div class="row" data-go="myBookings" style="cursor:pointer">' +
          '<div class="grow t-sub serif" style="font-size:14px">我的预约 <span class="tag honey">' + counts.bookings + '</span></div><span class="arrow">›</span></div>' +
      '</div>' +

      '<div class="card"><div class="card-title mb10">隐私保护</div>' +
        '<div class="row" data-go="lockSetting" style="cursor:pointer">' +
          '<div class="grow"><div class="t-sub serif" style="font-size:14px">隐私密码锁</div>' +
          '<div class="t-small mt8">' + (hasLock ? '已开启 · 每次打开需验证' : '未开启 · 建议开启') + '</div></div>' +
          '<span class="tag ' + (hasLock ? 'sage' : 'gray') + '">' + (hasLock ? '已开启' : '去开启') + '</span></div>' +
      '</div>' +

      '<div class="card"><div class="card-title mb10">数据主权</div>' +
        '<div class="t-small mb16" style="line-height:1.9">你的数据只属于你。下面两个操作立即生效、不可撤销。</div>' +
        '<button class="btn btn-danger btn-block mb10" id="wipeBtn">一键清空全部个人数据</button>' +
        '<button class="btn btn-ghost btn-block" id="delBtn">一键删除账号记录</button>' +
      '</div>' +

      '<button class="btn btn-ghost btn-block" id="logoutBtn">退出登录</button>' +
      '<div class="t-faint t-center mt20" style="opacity:.6"><span id="adminEntry" style="cursor:pointer">管理端入口（店主演示）</span></div>';

    function stat(n, label, go) {
      return '<div class="card flat t-center" style="margin-bottom:0;cursor:pointer" data-go="' + go + '">' +
        '<div class="stat-num serif" style="color:var(--c-primary-deep)">' + n + '</div>' +
        '<div class="t-faint">' + label + '</div></div>';
    }

    el.querySelectorAll('[data-go]').forEach(function (c) {
      c.addEventListener('click', function () {
        var k = c.getAttribute('data-go');
        if (k === 'records') router.go('records');
        else if (k === 'myBookings') router.go('myBookings');
        else if (k === 'lockSetting') router.go('lockSetting');
        else router.go(k);
      });
    });

    el.querySelector('#wipeBtn').addEventListener('click', function () {
      ui.confirmDialog({
        title: '清空全部个人数据？',
        text: '将彻底删除本账号的打卡、测评、树洞、账目、预约、隐私锁等全部数据，不可恢复。',
        okText: '彻底清空', danger: true,
        onOk: function () {
          var n = store.wipeAccountData();
          NGZ.lock.markUnlocked();
          ui.toast('已彻底清空 ' + n + ' 项数据');
          router.go('home');
        }
      });
    });

    el.querySelector('#delBtn').addEventListener('click', function () {
      ui.confirmDialog({
        title: '删除账号记录？',
        text: '将删除账号及全部数据，并从本机移除该账号的登录记录。不可恢复。',
        okText: '删除账号', danger: true,
        onOk: function () {
          store.deleteAccount();
          ui.toast('账号已删除');
          router.go('login');
        }
      });
    });

    el.querySelector('#logoutBtn').addEventListener('click', function () {
      store.logout();
      router.go('login');
    });

    el.querySelector('#adminEntry').addEventListener('click', function () {
      router.go('admin');
    });
  };

  /* ============ 隐私锁设置 ============ */
  NGZ.pages.lockSetting = function (params, el) {
    init();
    var stage = 'verify'; // verify(已有锁先验证) / set / confirm
    var first = '';

    function render() {
      var hasLock = NGZ.lock.hasLock();
      if (hasLock && stage === 'verify') {
        NGZ.lock.renderPad(el, {
          title: '验证当前密码', sub: '修改或关闭前，请先验证',
          onOk: function (pin) {
            if (NGZ.lock.verify(pin)) { stage = 'menu'; render(); }
            else ui.toast('密码不对');
          }
        });
        addBack();
        return;
      }
      if (stage === 'menu') {
        el.innerHTML = ui.nav('隐私密码锁') +
          '<div class="card"><button class="btn btn-primary btn-block mb10" id="lsChange">修改密码</button>' +
          '<button class="btn btn-danger btn-block" id="lsOff">关闭密码锁</button></div>';
        ui.bindNav(el);
        el.querySelector('#lsChange').addEventListener('click', function () { stage = 'set'; render(); });
        el.querySelector('#lsOff').addEventListener('click', function () {
          ui.confirmDialog({
            title: '关闭隐私锁？', text: '关闭后打开小程序将不再验证。',
            okText: '关闭', danger: true,
            onOk: function () { NGZ.lock.clearLock(); ui.toast('已关闭'); router.go('me'); }
          });
        });
        return;
      }
      if (stage === 'set') {
        NGZ.lock.renderPad(el, {
          title: NGZ.lock.hasLock() ? '设置新密码' : '设置隐私密码', sub: '输入 4 位数字',
          onOk: function (pin) { first = pin; stage = 'confirm'; render(); }
        });
        addBack();
        return;
      }
      if (stage === 'confirm') {
        NGZ.lock.renderPad(el, {
          title: '再输入一次', sub: '确认你的 4 位密码',
          onOk: function (pin) {
            if (pin === first) {
              NGZ.lock.setLock(pin);
              NGZ.lock.markUnlocked();
              NGZ.engine.stats.track('feature:lock');
              ui.toast('隐私锁已开启');
              router.go('me');
            } else {
              ui.toast('两次不一致，重新设置');
              stage = 'set'; render();
            }
          }
        });
        addBack();
        return;
      }
    }

    function addBack() {
      var bar = document.createElement('div');
      bar.innerHTML = ui.nav('隐私密码锁');
      el.insertBefore(bar.firstChild, el.firstChild);
      ui.bindNav(el);
    }

    render();
  };

  /* ============ 记录总览（统一时间线） ============ */
  NGZ.pages.records = function (params, el) {
    init();
    var items = [];
    store.get('checkins', []).forEach(function (c) {
      items.push({ ts: c._ts, type: '打卡', text: (c.affirm || c.beauty || c.grievance || '').slice(0, 40) });
    });
    store.get('quizRecords', []).forEach(function (r) {
      items.push({ ts: r._ts, type: '情绪自测', text: r.quizName + ' · ' + ({ light: '轻度内耗', mid: '中度焦虑', high: '重度崩溃' })[r.level] });
    });
    store.get('decisionRecords', []).forEach(function (r) {
      items.push({ ts: r._ts, type: '抉择测评', text: r.name + ' · ' + r.title });
    });
    store.get('treehole', []).forEach(function (t) {
      items.push({ ts: t._ts, type: '树洞', text: t.text.slice(0, 40) });
    });
    store.get('ledger', []).forEach(function (l) {
      items.push({ ts: l._ts, type: '记账', text: (l.who === 'me' ? '我付出' : 'TA付出') + ' · ' + l.amount + ' 分' });
    });
    store.get('bookings', []).forEach(function (b) {
      items.push({ ts: b._ts, type: '预约', text: b.serviceName + ' · ' + b.date + ' ' + b.time });
    });
    items.sort(function (a, b) { return b.ts - a.ts; });

    el.innerHTML =
      ui.nav('记录总览') +
      (items.length
        ? '<div class="card">' + items.slice(0, 50).map(function (it) {
            return '<div class="timeline-item">' +
              '<div class="flex gap8 mb10"><span class="tag">' + it.type + '</span>' +
              '<span class="t-faint">' + ui.fmtDate(it.ts) + '</span></div>' +
              '<div class="t-small" style="line-height:1.7">' + ui.esc(it.text) + '</div></div>';
          }).join('') + '</div>'
        : '<div class="card">' + ui.empty('📖', '还没有任何记录。<br>从今天的第一件小事开始。') + '</div>');

    ui.bindNav(el);
  };

  /* ============ 我的预约 ============ */
  NGZ.pages.myBookings = function (params, el) {
    init();
    var STATE = { pending: ['待确认', ''], contacted: ['客服已联系', 'sage'], done: ['已完成', 'gray'] };

    function render() {
      var list = store.get('bookings', []);
      el.innerHTML =
        ui.nav('我的预约') +
        (list.length ? list.map(function (b) {
          var st = STATE[b.state] || STATE.pending;
          return '<div class="card">' +
            '<div class="flex between mb10"><span class="t-sub serif" style="font-size:14px">' + ui.esc(b.serviceName) + '</span>' +
            '<span class="tag ' + st[1] + '">' + st[0] + '</span></div>' +
            '<div class="t-small">' + ui.esc(b.date) + ' ' + ui.esc(b.time) + ' · ' + ui.esc(b.name) + '</div>' +
            (b.state === 'pending' ? '<button class="btn btn-ghost btn-sm mt14" data-cancel="' + b._id + '">取消预约</button>' : '') +
          '</div>';
        }).join('') : '<div class="card">' + ui.empty('🕯️', '还没有预约。<br>去「疗愈陪伴」看看有没有想体验的。') + '</div>');

      ui.bindNav(el);
      el.querySelectorAll('[data-cancel]').forEach(function (b) {
        b.addEventListener('click', function () {
          ui.confirmDialog({
            title: '取消这个预约？', okText: '取消预约', danger: true,
            onOk: function () {
              store.removeFromList('bookings', b.getAttribute('data-cancel'));
              ui.toast('已取消');
              render();
            }
          });
        });
      });
    }

    render();
  };
})();
