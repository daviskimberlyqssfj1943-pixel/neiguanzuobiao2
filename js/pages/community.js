/* 页面 · 模块四 轻陪伴疗愈社区（线上 + 线下双服务） */
window.NGZ = window.NGZ || {};
NGZ.pages = NGZ.pages || {};

(function () {
  var ui, router, store, stats;
  function init() {
    ui = NGZ.ui; router = NGZ.router; store = NGZ.store; stats = NGZ.engine.stats;
  }

  function allServices() {
    var S = NGZ.data.services;
    return S.online.concat(S.offline).filter(function (s) { return s.status === 'on'; });
  }

  /* ============ 陪伴首页 ============ */
  NGZ.pages.community = function (params, el) {
    init();
    var S = NGZ.data.services;
    var online = S.online.filter(function (s) { return s.status === 'on'; });
    var offline = S.offline.filter(function (s) { return s.status === 'on'; });

    el.innerHTML =
      '<div class="home-hero">' +
        '<div class="flex between">' +
          '<div class="serif t-hero">疗愈陪伴</div>' +
          '<button class="nav-back" id="commHome" title="返回首页" style="font-size:15px;border:none;background:var(--c-card);width:34px;height:34px;border-radius:50%;box-shadow:var(--shadow-card);display:flex;align-items:center;justify-content:center;cursor:pointer;color:var(--c-text-soft)">⌂</button>' +
        '</div>' +
        '<div class="t-small mt8">线上有人倾听，线下有处可去。你不必一个人扛。</div>' +
      '</div>' +

      '<div class="card"><div class="card-head"><div class="card-title">线上服务</div><span class="tag">即时陪伴</span></div>' +
        online.map(function (s) {
          return '<div class="row" data-sv="' + s.id + '" style="cursor:pointer">' +
            '<div class="grow"><div class="t-sub serif" style="font-size:14px">' + ui.esc(s.name) + '</div>' +
            '<div class="t-small mt8">' + ui.esc(s.slogan) + '</div></div><span class="arrow">›</span></div>';
        }).join('') + '</div>' +

      '<div class="card"><div class="card-head"><div class="card-title">线下实体疗愈</div><span class="tag honey">预约制</span></div>' +
        offline.map(function (s) {
          return '<div class="row" data-sv="' + s.id + '" style="cursor:pointer">' +
            '<div class="grow"><div class="t-sub serif" style="font-size:14px">' + ui.esc(s.name) + '</div>' +
            '<div class="t-small mt8">' + ui.esc(s.slogan) + '</div>' +
            '<div class="flex gap8 mt8"><span class="tag gray">' + ui.esc(s.duration) + '</span>' +
            '<span class="tag gray">' + ui.esc(s.price) + '</span></div></div><span class="arrow">›</span></div>';
        }).join('') + '</div>' +

      '<div class="card flat"><div class="t-faint" style="line-height:1.9">' +
        ui.esc(NGZ.data.contents.common.crisisTip.text) + '</div></div>';

    stats.track('feature:community');
    var homeBtn = el.querySelector('#commHome');
    if (homeBtn) homeBtn.addEventListener('click', function () { router.go('home'); });
    el.querySelectorAll('[data-sv]').forEach(function (row) {
      row.addEventListener('click', function () { router.go('service', { id: row.getAttribute('data-sv') }); });
    });
  };

  function teaVid(src, label) {
    return '<div class="mb10">' +
      '<div class="t-small mb10 serif">' + ui.esc(label) + '</div>' +
      '<video controls style="width:100%;border-radius:var(--r-mid);display:block;background:var(--c-bg-soft)" preload="metadata">' +
        '<source src="assets/videos/' + src + '" type="video/mp4">' +
        '您的浏览器不支持视频播放。' +
      '</video></div>';
  }

  /* ============ 服务详情 ============ */
  NGZ.pages.service = function (params, el) {
    init();
    var s = allServices().filter(function (x) { return x.id === params.id; })[0];
    if (!s) return router.go('community');

    el.innerHTML =
      ui.nav(ui.esc(s.name)) +
      '<div class="card t-center" style="background:var(--c-honey-soft)">' +
        '<div class="poem" style="font-size:16px">「' + ui.esc(s.slogan) + '」</div>' +
      '</div>' +
      '<div class="card">' +
        '<div class="t-small" style="line-height:2;color:var(--c-text)">' + ui.esc(s.desc) + '</div>' +
        '<div class="divider"></div>' +
        '<div class="flex gap8 wrap">' +
          '<span class="tag honey">' + ui.esc(s.duration) + '</span>' +
          '<span class="tag honey">' + ui.esc(s.price) + '</span>' +
          '<span class="tag">' + (s.type === 'online' ? '线上进行' : '线下到店') + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="card"><div class="card-title mb10">适合这样的你</div>' +
        s.scenes.map(function (sc) {
          return '<div class="row"><span style="color:var(--c-sage)">✿</span>' +
            '<div class="grow t-small" style="line-height:1.7">' + ui.esc(sc) + '</div></div>';
        }).join('') + '</div>' +
      (s.id === 'sv-tea'
        ? '<div class="card"><div class="card-title mb16">宣传视频</div>' +
          teaVid('tea-1.mp4', '沐瑶白又白花式茶艺') +
          teaVid('tea-2.mp4', '沐瑶花式茶艺') +
          teaVid('tea-3.mp4', '白又白花式茶艺') +
        '</div>'
        : '') +
      '<div class="card flat"><div class="t-faint" style="line-height:1.9">' + ui.esc(s.notice) + '</div></div>' +
      '<button class="btn btn-primary btn-block" id="svBook">预约这项服务</button>';

    ui.bindNav(el);
    el.querySelector('#svBook').addEventListener('click', function () {
      router.go('booking', { id: s.id });
    });
  };

  /* ============ 预约表单 ============ */
  NGZ.pages.booking = function (params, el) {
    init();
    var S = NGZ.data.services;
    var s = allServices().filter(function (x) { return x.id === params.id; })[0];
    if (!s) return router.go('community');
    var time = S.bookTimes[0];

    el.innerHTML =
      ui.nav('预约 · ' + ui.esc(s.name)) +
      '<div class="card">' +
        '<div class="field"><label class="field-label">称呼（仅用于客服联系你）</label>' +
          '<input class="input" id="bkName" placeholder="怎么称呼你都可以"></div>' +
        '<div class="field"><label class="field-label">联系方式（手机号 / 微信号 / 邮箱，任选其一）</label>' +
          '<input class="input" id="bkContact" placeholder="方便客服与你确认预约"></div>' +
        '<div class="field"><label class="field-label">期望日期</label>' +
          '<input class="input" id="bkDate" type="date"></div>' +
        '<div class="field"><label class="field-label">期望时段</label>' +
          '<div class="checkin-tabs wrap" style="gap:8px">' +
            S.bookTimes.map(function (t, i) {
              return '<button class="ct' + (i === 0 ? ' on' : '') + '" data-t="' + t + '" style="flex:none;padding:9px 14px">' + t + '</button>';
            }).join('') +
          '</div></div>' +
        '<div class="field"><label class="field-label">想先说的话（可选，仅客服可见）</label>' +
          '<textarea class="textarea" id="bkNote" placeholder="比如你最近的状态、想解决的问题……"></textarea></div>' +
        '<button class="btn btn-primary btn-block" id="bkSubmit">提交预约</button>' +
      '</div>' +
      '<div class="card flat"><div class="t-faint" style="line-height:1.9">' + ui.esc(S.bookingNotice.text) + '</div></div>';

    ui.bindNav(el);

    el.querySelectorAll('[data-t]').forEach(function (b) {
      b.addEventListener('click', function () {
        el.querySelectorAll('[data-t]').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on'); time = b.getAttribute('data-t');
      });
    });

    el.querySelector('#bkSubmit').addEventListener('click', function () {
      var date = el.querySelector('#bkDate').value;
      if (!date) return ui.toast('选一个期望日期吧');
      var contact = el.querySelector('#bkContact').value.trim();
      if (!contact) return ui.toast('留一个联系方式，客服才能找到你');
      var bk = store.push('bookings', {
        serviceId: s.id, serviceName: s.name,
        name: el.querySelector('#bkName').value.trim() || '未留名',
        contact: contact,
        date: date, time: time,
        note: el.querySelector('#bkNote').value.trim(),
        state: 'pending'
      });
      /* 预约属运营数据（非私密情绪数据），同步进管理端名单供人工客服处理 */
      NGZ.adminApi.addBooking(bk);
      stats.trackBooking(s.id);
      ui.toast('预约已提交，客服会尽快联系你');
      router.go('me', { tab: 'bookings' });
    });
  };
})();
