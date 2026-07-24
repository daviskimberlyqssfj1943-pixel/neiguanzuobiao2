/* 页面 · 模块三 决策辅助工具箱
   含：决策箱首页 / 抉择测评(答题-结果) / 体面话术库 / 付出平衡记账本 */
window.NGZ = window.NGZ || {};
NGZ.pages = NGZ.pages || {};

(function () {
  var ui, router, store, stats;
  function init() {
    ui = NGZ.ui; router = NGZ.router; store = NGZ.store; stats = NGZ.engine.stats;
  }

  /* ============ 决策箱首页 ============ */
  NGZ.pages.decide = function (params, el) {
    init();
    var decisions = NGZ.data.decisions.filter(function (d) { return d.status === 'on'; });

    el.innerHTML =
      '<div class="home-hero"><div class="serif t-hero">决策辅助箱</div>' +
      '<div class="t-small mt8">纠结的事，客观打分，帮你算清楚。不洗脑，不替你决定。</div></div>' +

      '<div class="card">' +
        '<div class="card-head"><div class="card-title">关系 & 人生抉择测评</div><span class="tag lilac">中立建议</span></div>' +
        decisions.map(function (d) {
          return '<div class="row" data-dc="' + d.key + '" style="cursor:pointer">' +
            '<div class="grow"><div class="t-sub serif" style="font-size:14px">' + ui.esc(d.name) + '</div>' +
            '<div class="t-small mt8">' + ui.esc(d.desc) + '</div></div>' +
            '<span class="arrow">›</span></div>';
        }).join('') +
      '</div>' +

      '<div class="module-grid">' +
        '<div class="module-cell m-lilac" data-tool="scripts" style="min-height:110px">' +
          '<div class="ic">💬</div><div><div class="nm" style="font-size:15px">体面话术库</div>' +
          '<div class="ds">不卑微、不攻击，一键复制</div></div></div>' +
        '<div class="module-cell m-honey" data-tool="ledger" style="min-height:110px">' +
          '<div class="ic">⚖️</div><div><div class="nm" style="font-size:15px">付出平衡记账本</div>' +
          '<div class="ds">看清这段关系谁在给、谁在拿</div></div></div>' +
      '</div>';

    el.querySelectorAll('[data-dc]').forEach(function (row) {
      row.addEventListener('click', function () { router.go('decision', { key: row.getAttribute('data-dc') }); });
    });
    el.querySelectorAll('[data-tool]').forEach(function (c) {
      c.addEventListener('click', function () { router.go(c.getAttribute('data-tool')); });
    });
  };

  /* ============ 抉择测评 · 答题 ============ */
  NGZ.pages.decision = function (params, el) {
    init();
    var quiz = NGZ.data.decisions.filter(function (d) { return d.key === params.key && d.status === 'on'; })[0];
    if (!quiz) return router.go('decide');
    var qs = quiz.questions.filter(function (q) { return q.status === 'on'; });
    var idx = 0, answers = [];

    function render() {
      var q = qs[idx];
      el.innerHTML =
        ui.nav(ui.esc(quiz.name)) +
        '<div class="bar lilac mb16"><i style="width:' + Math.round(idx / qs.length * 100) + '%"></i></div>' +
        '<div class="card">' +
          '<div class="t-faint mb10">第 ' + (idx + 1) + ' / ' + qs.length + ' 题 · 诚实作答，只给自己看</div>' +
          '<div class="serif t-sub mb16" style="line-height:1.8">' + ui.esc(q.text) + '</div>' +
          q.options.map(function (o, i) {
            return '<button class="quiz-opt" data-i="' + i + '">' + ui.esc(o.text) + '</button>';
          }).join('') +
        '</div>';
      ui.bindNav(el, function () {
        if (idx > 0) { idx--; answers.pop(); render(); } else router.back();
      });
      el.querySelectorAll('.quiz-opt').forEach(function (btn) {
        btn.addEventListener('click', function () {
          btn.classList.add('sel');
          answers.push(q.options[+btn.getAttribute('data-i')].score);
          setTimeout(function () {
            idx++;
            if (idx < qs.length) render(); else finish();
          }, 200);
        });
      });
    }

    function finish() {
      var total = NGZ.engine.quiz.totalOf(answers);
      var band = NGZ.engine.quiz.decisionBand(quiz, total);
      store.push('decisionRecords', { key: quiz.key, name: quiz.name, total: total, title: band.title });
      stats.trackDecision(quiz.key);
      router.go('decisionResult', { key: quiz.key, total: total });
    }

    render();
  };

  /* ============ 抉择测评 · 结果 ============ */
  NGZ.pages.decisionResult = function (params, el) {
    init();
    var quiz = NGZ.data.decisions.filter(function (d) { return d.key === params.key; })[0];
    if (!quiz) return router.go('decide');
    var band = NGZ.engine.quiz.decisionBand(quiz, +params.total);
    var max = NGZ.engine.quiz.maxOf(quiz);

    el.innerHTML =
      ui.nav('测评结果') +
      '<div class="card t-center">' +
        '<div class="t-faint mb10">' + ui.esc(quiz.name) + '</div>' +
        '<div class="stat-num serif" style="color:var(--c-lilac)">' + params.total + '<span class="t-small" style="color:var(--c-text-faint)"> / ' + max + '</span></div>' +
        '<div class="serif t-title mt14">' + ui.esc(band.title) + '</div>' +
      '</div>' +
      '<div class="card"><div class="card-title mb10">中立建议</div>' +
        '<div class="t-small" style="line-height:2">' + ui.esc(band.advice) + '</div></div>' +
      '<div class="card flat"><div class="t-faint" style="line-height:1.9">测评只呈现你自己给出的答案所指向的趋势，最终的决定权永远在你。任何结果都不构成「必须怎样做」的命令。</div></div>' +
      '<div class="flex gap12">' +
        '<button class="btn btn-primary soft btn-block" id="drScripts">看看体面话术</button>' +
        '<button class="btn btn-ghost btn-block" id="drBack">返回决策箱</button>' +
      '</div>';

    ui.bindNav(el);
    el.querySelector('#drScripts').addEventListener('click', function () { router.go('scripts'); });
    el.querySelector('#drBack').addEventListener('click', function () { router.go('decide'); });
  };

  /* ============ 体面话术库 ============ */
  NGZ.pages.scripts = function (params, el) {
    init();
    var L = NGZ.data.scriptsLib;
    var scene = params.scene || 'love';

    function render() {
      var items = L.items.filter(function (i) { return i.status === 'on' && i.scene === scene; });
      el.innerHTML =
        ui.nav('体面话术库') +
        '<div class="checkin-tabs">' +
          L.scenes.map(function (s) {
            return '<button class="ct' + (s.key === scene ? ' on' : '') + '" data-sc="' + s.key + '">' + ui.esc(s.name) + '</button>';
          }).join('') +
        '</div>' +
        items.map(function (it) {
          return '<div class="card">' +
            '<div class="flex between mb10"><span class="t-sub serif" style="font-size:14px">' + ui.esc(it.title) + '</span>' +
            '<button class="btn btn-primary soft btn-sm" data-copy="' + it.id + '">复制</button></div>' +
            '<div class="t-small" style="line-height:2;color:var(--c-text)">' + ui.esc(it.text) + '</div></div>';
        }).join('') +
        '<div class="t-faint t-center">话术是拐杖，不是面具。语气可以借，真心要自己给。</div>';

      ui.bindNav(el);
      el.querySelectorAll('[data-sc]').forEach(function (b) {
        b.addEventListener('click', function () { scene = b.getAttribute('data-sc'); render(); });
      });
      el.querySelectorAll('[data-copy]').forEach(function (b) {
        b.addEventListener('click', function () {
          var it = L.items.filter(function (x) { return x.id === b.getAttribute('data-copy'); })[0];
          ui.copy(it.text);
          stats.track('feature:scriptCopy');
        });
      });
    }

    render();
  };

  /* ============ 付出平衡记账本（记事件 + 程度，不设固定类型） ============ */
  NGZ.pages.ledger = function (params, el) {
    init();

    function sums() {
      var list = store.get('ledger', []);
      var me = 0, other = 0;
      list.forEach(function (it) {
        if (it.who === 'me') me += it.amount; else other += it.amount;
      });
      return { me: me, other: other, list: list };
    }

    function render() {
      var s = sums();
      var grand = s.me + s.other || 1;
      var ratio = Math.round(s.me / grand * 100);

      el.innerHTML =
        ui.nav('付出平衡记账本') +
        '<div class="card">' +
          '<div class="balance-hero">' +
            '<div class="side me"><div class="t-faint">我的付出</div><div class="stat-num serif">' + s.me + '</div></div>' +
            '<div class="side other"><div class="t-faint">TA 的付出</div><div class="stat-num serif">' + s.other + '</div></div>' +
          '</div>' +
          '<div class="mt14">' +
            '<div class="flex between mb10"><span class="t-small">关系天平</span><span class="t-faint">我 ' + ratio + '% : TA ' + (100 - ratio) + '%</span></div>' +
            '<div class="bar"><i style="width:' + ratio + '%"></i></div>' +
            '<div class="t-small mt8" style="line-height:1.8">' +
              (ratio >= 70 ? '天平明显向你倾斜。单向的付出撑不起双向的关系，先减少 30% 的投入，看看 TA 会不会跟上来。'
              : ratio >= 45 ? '天平大体平衡。继续保持有来有往，就是最好的状态。'
              : 'TA 的付出目前多于你。珍惜之余，也记得适度回应。') +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="card"><div class="card-title mb16">记一笔</div>' +
          '<div class="field"><label class="field-label">谁付出的？</label>' +
            '<div class="checkin-tabs"><button class="ct on" data-who="me">我付出的</button><button class="ct" data-who="other">TA 付出的</button></div></div>' +
          '<div class="field"><label class="field-label">发生了什么事？</label>' +
            '<textarea class="textarea" id="lgEvent" style="min-height:80px" placeholder="比如：半夜陪 TA 聊了两个小时 / 给 TA 准备了生日礼物 / 请假陪 TA 看病……（时间、精力、财力、行动都可以记）"></textarea></div>' +
          '<div class="field"><label class="field-label">付出的程度（1–10 分）</label>' +
            '<input class="input" id="lgAmount" type="number" min="1" max="10" value="5">' +
            '<div class="t-faint mt8">1＝顺手的小事 · 10＝掏空自己的大事</div></div>' +
          '<button class="btn btn-primary btn-block" id="lgAdd">记上这一笔</button>' +
        '</div>' +

        '<div class="card"><div class="card-head"><div class="card-title">最近记录</div><span class="t-faint">' + s.list.length + ' 条</span></div>' +
          (s.list.length ? s.list.slice(0, 10).map(function (it) {
            return '<div class="row" style="align-items:flex-start"><span class="tag ' + (it.who === 'me' ? '' : 'lilac') + '" style="flex:none">' + (it.who === 'me' ? '我' : 'TA') + '</span>' +
              '<div class="grow"><div class="t-small" style="line-height:1.7">' + ui.esc(it.event || it.note || '') + '</div>' +
              '<div class="t-faint mt8">' + it.amount + ' 分 · ' + ui.fmtDate(it._ts) + '</div></div></div>';
          }).join('') : ui.empty('⚖️', '还没有记录。<br>先记一笔，天平才会显形。')) +
        '</div>';

      ui.bindNav(el);

      var who = 'me';
      el.querySelectorAll('[data-who]').forEach(function (b) {
        b.addEventListener('click', function () {
          el.querySelectorAll('[data-who]').forEach(function (x) { x.classList.remove('on'); });
          b.classList.add('on'); who = b.getAttribute('data-who');
        });
      });
      el.querySelector('#lgAdd').addEventListener('click', function () {
        var eventText = el.querySelector('#lgEvent').value.trim();
        if (!eventText) return ui.toast('先写一句发生了什么事');
        var amount = Math.max(1, Math.min(10, +el.querySelector('#lgAmount').value || 5));
        store.push('ledger', { who: who, event: eventText, amount: amount });
        stats.track('feature:ledger');
        ui.toast('记好了');
        render();
      });
    }

    render();
  };
})();
