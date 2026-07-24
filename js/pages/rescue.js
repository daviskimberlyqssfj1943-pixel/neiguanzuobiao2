/* 页面 · 模块一 情绪急救屋
   含：急救屋首页 / 情绪自测(选题-答题-分级结果) / 断联计时器 / 情绪树洞 */
window.NGZ = window.NGZ || {};
NGZ.pages = NGZ.pages || {};

(function () {
  var ui, router, store, stats;
  function init() {
    ui = NGZ.ui; router = NGZ.router; store = NGZ.store; stats = NGZ.engine.stats;
  }

  /* ============ 急救屋首页 ============ */
  NGZ.pages.rescue = function (params, el) {
    init();
    var quizzes = NGZ.data.quizzes.filter(function (q) { return q.status === 'on'; });
    el.innerHTML =
      '<div class="home-hero"><div class="serif t-hero">情绪急救屋</div>' +
      '<div class="t-small mt8">此刻的难受，先在这里缓一缓。</div></div>' +

      '<div class="card">' +
        '<div class="card-head"><div class="card-title">全场景情绪自测</div><span class="tag">2 分钟</span></div>' +
        '<div class="t-small mb10">选一个最贴近你此刻困扰的场景</div>' +
        quizzes.map(function (q) {
          return '<div class="row" data-quiz="' + q.key + '" style="cursor:pointer">' +
            '<div class="grow"><div class="t-sub serif">' + ui.esc(q.name) + '</div>' +
            '<div class="t-small">' + ui.esc(q.desc) + '</div></div>' +
            '<span class="arrow">›</span></div>';
        }).join('') +
      '</div>' +

      '<div class="module-grid">' +
        tool('nocontact', 'm-sage', '⏳', '断联计时器', '你忍住的每一天都算数') +
        tool('treehole', 'm-honey', '🕳️', '情绪树洞', '仅自己可见，写完帮你看清委屈') +
      '</div>';

    el.querySelectorAll('[data-quiz]').forEach(function (row) {
      row.addEventListener('click', function () { router.go('quiz', { key: row.getAttribute('data-quiz') }); });
    });
    el.querySelectorAll('[data-tool]').forEach(function (row) {
      row.addEventListener('click', function () { router.go(row.getAttribute('data-tool')); });
    });

    function tool(route, cls, glyph, name, desc) {
      return '<div class="module-cell ' + cls + '" data-tool="' + route + '" style="min-height:120px">' +
        '<div class="ic">' + glyph + '</div>' +
        '<div><div class="nm" style="font-size:15px">' + name + '</div>' +
        '<div class="ds">' + desc + '</div></div></div>';
    }
  };

  /* ============ 情绪自测 · 答题 ============ */
  NGZ.pages.quiz = function (params, el) {
    init();
    var quiz = NGZ.data.quizzes.filter(function (q) { return q.key === params.key && q.status === 'on'; })[0];
    if (!quiz) return router.go('rescue');

    var qs = quiz.questions.filter(function (q) { return q.status === 'on'; });
    var idx = 0, answers = [];

    function render() {
      var q = qs[idx];
      el.innerHTML =
        ui.nav(ui.esc(quiz.name)) +
        '<div class="t-small mb10">' + ui.esc(quiz.intro) + '</div>' +
        '<div class="bar mb16"><i style="width:' + Math.round(idx / qs.length * 100) + '%"></i></div>' +
        '<div class="card">' +
          '<div class="t-faint mb10">第 ' + (idx + 1) + ' / ' + qs.length + ' 题</div>' +
          '<div class="serif t-sub mb16" style="line-height:1.8">' + ui.esc(q.text) + '</div>' +
          quiz.options.map(function (o, i) {
            return '<button class="quiz-opt" data-i="' + i + '">' + ui.esc(o.text) + '</button>';
          }).join('') +
        '</div>';
      ui.bindNav(el, function () {
        if (idx > 0) { idx--; answers.pop(); render(); } else router.back();
      });
      el.querySelectorAll('.quiz-opt').forEach(function (btn) {
        btn.addEventListener('click', function () {
          btn.classList.add('sel');
          answers.push(quiz.options[+btn.getAttribute('data-i')].score);
          setTimeout(function () {
            idx++;
            if (idx < qs.length) render();
            else finish();
          }, 200);
        });
      });
    }

    function finish() {
      var total = NGZ.engine.quiz.totalOf(answers);
      var level = NGZ.engine.quiz.emotionLevel(total);
      store.push('quizRecords', { quizKey: quiz.key, quizName: quiz.name, total: total, level: level });
      stats.trackQuiz(quiz.key, level);
      router.go('quizResult', { key: quiz.key, level: level, total: total });
    }

    render();
  };

  /* ============ 情绪自测 · 分级结果（测完即治愈） ============ */
  NGZ.pages.quizResult = function (params, el) {
    init();
    var r = NGZ.data.contents.quizResults[params.level];
    if (!r) return router.go('rescue');
    var playing = false;

    el.innerHTML =
      ui.nav('你的情绪报告') +
      '<div class="card t-center">' +
        '<span class="level-badge level-' + r.level + '">' + ui.esc(r.levelName) + '</span>' +
        '<div class="serif t-title mt14">' + ui.esc(r.title) + '</div>' +
        '<div class="t-small mt8" style="line-height:1.9;text-align:left">' + ui.esc(r.summary) + '</div>' +
        '<div class="t-faint mt8">得分 ' + params.total + ' / 30</div>' +
      '</div>' +

      r.comfortText.map(function (t) {
        return '<div class="card flat"><div class="poem" style="font-size:14px;color:var(--c-text)">' + ui.esc(t) + '</div></div>';
      }).join('') +

      (r.audio && r.audio.status === 'on' ?
        '<div class="card t-center">' +
          '<div class="card-title">为你准备的安抚音频</div>' +
          '<div class="audio-disc" id="audioDisc"><span class="sym">◉</span></div>' +
          '<div class="t-sub serif">' + ui.esc(r.audio.name) + '</div>' +
          '<div class="t-faint mt8" id="audioHint">轻触圆盘，让声音陪你几分钟</div>' +
        '</div>' : '') +

      '<div class="flex gap12 mt14">' +
        '<button class="btn btn-primary soft btn-block" id="goTreehole">写进树洞</button>' +
        '<button class="btn btn-primary btn-block" id="goCommunity">找人陪伴</button>' +
      '</div>' +
      '<div class="card flat mt14"><div class="t-faint" style="line-height:1.8">' + ui.esc(NGZ.data.contents.common.crisisTip.text) + '</div></div>';

    ui.bindNav(el);

    var disc = el.querySelector('#audioDisc');
    if (disc) {
      disc.addEventListener('click', function () {
        if (playing) {
          ui.stopTone(); playing = false;
          disc.classList.remove('playing');
          el.querySelector('#audioHint').textContent = '轻触圆盘，让声音陪你几分钟';
        } else {
          ui.playTone(r.audio.tone, function () {
            playing = false; disc.classList.remove('playing');
          });
          playing = true;
          disc.classList.add('playing');
          el.querySelector('#audioHint').textContent = '正在播放 · 再点一次停止';
          stats.track('feature:audio');
        }
      });
    }

    el.querySelector('#goTreehole').addEventListener('click', function () { router.go('treehole'); });
    el.querySelector('#goCommunity').addEventListener('click', function () { router.go('community'); });
  };

  /* ============ 断联计时器（可视化时长 + 结束按钮） ============ */
  NGZ.pages.nocontact = function (params, el) {
    init();
    var quotes = NGZ.data.contents.noContactQuotes.filter(function (q) { return q.status === 'on'; });
    var MILESTONES = [3, 7, 14, 21, 30, 60, 100];

    function days() {
      var start = store.get('nocontactStart');
      if (!start) return 0;
      return Math.max(0, Math.floor((Date.now() - start) / 86400000));
    }

    function nextMilestone(d) {
      for (var i = 0; i < MILESTONES.length; i++) if (MILESTONES[i] > d) return MILESTONES[i];
      return null;
    }

    function milestoneTrack(d) {
      return '<div class="flex gap8 wrap" style="justify-content:center">' +
        MILESTONES.map(function (m) {
          var hit = d >= m;
          return '<span class="tag ' + (hit ? 'sage' : 'gray') + '" style="' + (hit ? '' : 'opacity:.55') + '">' +
            (hit ? '✓ ' : '') + m + ' 天</span>';
        }).join('') + '</div>';
    }

    function render() {
      var start = store.get('nocontactStart');
      var d = days();
      var quote = quotes[d % quotes.length];
      var nm = nextMilestone(d);

      el.innerHTML =
        ui.nav('断联计时器') +
        (start
          ? '<div class="card t-center">' +
              '<div class="t-faint">你已经坚持了</div>' +
              '<div class="stat-num serif" style="font-size:56px;color:var(--c-primary-deep)">' + d + '</div>' +
              '<div class="t-faint">天没有主动联系</div>' +
              '<div class="divider"></div>' +
              '<div class="mb10">' + milestoneTrack(d) + '</div>' +
              (nm
                ? '<div class="bar sage mb10"><i style="width:' + Math.round(d / nm * 100) + '%"></i></div>' +
                  '<div class="t-faint">距下一个里程碑「' + nm + ' 天」还差 ' + (nm - d) + ' 天</div>'
                : '<div class="t-faint">你已走完全部里程碑，真的很了不起</div>') +
              '<div class="divider"></div>' +
              '<div class="poem" style="font-size:15px">「' + ui.esc(quote.text) + '」</div>' +
            '</div>' +
            '<button class="btn btn-primary btn-block mb10" id="ncEnd">结束这段断联</button>' +
            '<button class="btn btn-ghost btn-block" id="ncReset">破功了，重新计时</button>' +
            '<div class="t-faint t-center mt8">结束＝这段拉扯翻篇；重新计时＝天数清零、记录保留</div>'
          : '<div class="card t-center">' +
              '<div class="serif t-sub">从今天开始，把时间留给自己</div>' +
              '<div class="t-small mt8" style="line-height:1.9">设置断联开始日，每天来看看坚持的天数、里程碑，和一句给你的话。</div>' +
            '</div>' +
            '<button class="btn btn-primary btn-block" id="ncStart">今天开始断联</button>') +
        historyHtml();

      ui.bindNav(el);

      var sBtn = el.querySelector('#ncStart');
      if (sBtn) sBtn.addEventListener('click', function () {
        store.set('nocontactStart', Date.now());
        stats.track('feature:nocontact');
        render();
      });

      var eBtn = el.querySelector('#ncEnd');
      if (eBtn) eBtn.addEventListener('click', function () {
        ui.confirmDialog({
          title: '结束这段断联？',
          text: '这 ' + d + ' 天的坚持会留在你的记录里。结束不代表回头，代表这一章由你亲手合上。',
          okText: '翻篇，结束',
          onOk: function () {
            store.push('nocontactLogs', { days: d, ended: true });
            store.remove('nocontactStart');
            stats.track('feature:nocontactEnd');
            ui.toast('这 ' + d + ' 天，辛苦你了');
            render();
          }
        });
      });

      var rBtn = el.querySelector('#ncReset');
      if (rBtn) rBtn.addEventListener('click', function () {
        ui.confirmDialog({
          title: '重新开始计时？',
          text: '坚持过的 ' + d + ' 天不会消失，它会留在记录里。从哪里摔倒，就从哪里再站起来。',
          okText: '重新开始', danger: true,
          onOk: function () {
            store.push('nocontactLogs', { days: d, ended: false });
            store.set('nocontactStart', Date.now());
            render();
          }
        });
      });
    }

    function historyHtml() {
      var logs = store.get('nocontactLogs', []);
      if (!logs.length) return '';
      return '<div class="card mt14"><div class="card-title mb10">过往的坚持</div>' +
        logs.slice(0, 5).map(function (l) {
          return '<div class="row"><div class="grow t-small">' +
            (l.ended ? '一段 ' + l.days + ' 天的断联，已翻篇' : '一次坚持了 ' + l.days + ' 天的断联') + '</div>' +
            '<span class="t-faint">' + ui.fmtDate(l._ts) + '</span></div>';
        }).join('') + '</div>';
    }

    render();
  };

  /* ============ 情绪树洞（仅自己可见） ============ */
  NGZ.pages.treehole = function (params, el) {
    init();
    var T = NGZ.data.contents.treehole;

    /* 委屈关键词提炼（纯本地规则） */
    var GRIEF_WORDS = [
      { key: '不被理解', words: ['不理解', '不懂我', '没人懂', '说了也没用', '误会'] },
      { key: '付出失衡', words: ['我付出', '总是我', '凭什么', '不公平', '委屈', '忍了'] },
      { key: '被忽视', words: ['不在乎', '忽略', '冷落', '敷衍', '不回', '无视'] },
      { key: '被否定', words: ['贬低', '否定', '嫌弃', '看不起', '打击', '批评'] },
      { key: '失控感', words: ['没办法', '无能为力', '控制不了', '崩溃', '撑不住'] }
    ];

    function insight(list) {
      var counts = {};
      list.forEach(function (item) {
        GRIEF_WORDS.forEach(function (g) {
          g.words.forEach(function (w) {
            if (item.text.indexOf(w) !== -1) counts[g.key] = (counts[g.key] || 0) + 1;
          });
        });
      });
      return Object.keys(counts).map(function (k) { return { key: k, n: counts[k] }; })
        .sort(function (a, b) { return b.n - a.n; }).slice(0, 3);
    }

    function render() {
      var list = store.get('treehole', []);
      var insights = insight(list.slice(0, 20));

      el.innerHTML =
        ui.nav('情绪树洞') +
        '<div class="card flat"><div class="flex gap8"><span>' + ui.icon('lock').replace('currentColor', 'var(--c-sage)') + '</span>' +
          '<div class="t-small" style="line-height:1.9;flex:1">' + ui.esc(T.guide.text) + '</div></div></div>' +
        '<div class="card">' +
          '<textarea class="textarea" id="holeInput" placeholder="' + ui.esc(T.placeholder.text) + '"></textarea>' +
          '<div class="flex between mt8">' +
            '<div class="flex gap8">' +
              '<button class="btn btn-ghost btn-sm" id="holeImgBtn">📷 添加图片</button>' +
              '<input type="file" accept="image/*" id="holeImgInput" style="display:none">' +
            '</div>' +
            '<button class="btn btn-primary btn-sm" id="holeSave">锁进树洞</button>' +
          '</div>' +
          '<div id="holeImgPreview" class="mt8" style="display:none"></div>' +
        '</div>' +
        (insights.length ?
          '<div class="card">' +
            '<div class="card-title mb10">委屈点提炼</div>' +
            '<div class="t-small mb10">' + ui.esc(T.insightIntro.text) + '</div>' +
            '<div class="flex gap8 wrap">' +
              insights.map(function (i) { return '<span class="tag lilac">' + ui.esc(i.key) + ' · ' + i.n + ' 次</span>'; }).join('') +
            '</div>' +
            '<div class="t-small mt14" style="line-height:1.9">反复出现的，就是你真正的缺口。它不该靠别人的良心来填，该由你自己看见、自己补。</div>' +
          '</div>' : '') +
        '<div class="card">' +
          '<div class="card-head"><div class="card-title">过往记录</div><span class="t-faint">' + list.length + ' 条 · 仅自己可见</span></div>' +
          (list.length ? list.map(function (it) {
            return '<div class="timeline-item">' +
              '<div class="t-faint mb10">' + ui.fmtDate(it._ts) + '</div>' +
              (it.text ? '<div class="t-small" style="line-height:1.9;color:var(--c-text)">' + ui.esc(it.text) + '</div>' : '') +
              (it.image ? '<div class="mt8" style="cursor:pointer" onclick="var d=document.getElementById(\'imgFull\');if(d){d.remove();}else{d=document.createElement(\'div\');d.id=\'imgFull\';d.style.cssText=\'position:absolute;inset:0;z-index:60;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:20px;cursor:pointer\';d.onclick=function(){this.remove()};var i=document.createElement(\'img\');i.src=\'' + it.image + '\';i.style.cssText=\'max-width:100%;max-height:80%;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,.3)\';d.appendChild(i);document.getElementById(\'screen\').appendChild(d)}">' +
                '<img src="' + it.image + '" style="max-width:100%;max-height:140px;border-radius:var(--r-small);object-fit:cover">' +
              '</div>' : '') +
            '</div>';
          }).join('') : ui.empty('🕳️', '树洞还是空的。<br>把第一份心事放进来吧。')) +
        '</div>';

      ui.bindNav(el);

      /* 图片上传逻辑 */
      var holeImageData = null;
      var imgInput = el.querySelector('#holeImgInput');
      var imgBtn = el.querySelector('#holeImgBtn');
      var preview = el.querySelector('#holeImgPreview');

      imgBtn.addEventListener('click', function () { imgInput.click(); });
      imgInput.addEventListener('change', function () {
        var file = imgInput.files[0];
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) {
          ui.toast('图片超过 2MB，建议压缩后上传');
          return;
        }
        var reader = new FileReader();
        reader.onload = function (e) {
          holeImageData = e.target.result;
          preview.innerHTML =
            '<div class="flex gap8" style="align-items:flex-start">' +
              '<img src="' + holeImageData + '" style="max-width:120px;max-height:90px;border-radius:var(--r-small);object-fit:cover">' +
              '<button class="btn btn-ghost btn-sm" id="holeImgRemove">✕ 移除</button>' +
            '</div>';
          preview.style.display = 'block';
          var rmBtn = preview.querySelector('#holeImgRemove');
          if (rmBtn) rmBtn.addEventListener('click', function () {
            holeImageData = null;
            imgInput.value = '';
            preview.style.display = 'none';
            preview.innerHTML = '';
          });
        };
        reader.readAsDataURL(file);
      });

      el.querySelector('#holeSave').addEventListener('click', function () {
        var v = el.querySelector('#holeInput').value.trim();
        if (!v && !holeImageData) return ui.toast('写点什么或添加一张图片吧');
        var entry = { text: v };
        if (holeImageData) entry.image = holeImageData;
        store.push('treehole', entry);
        stats.track('feature:treehole');
        holeImageData = null;
        imgInput.value = '';
        preview.style.display = 'none';
        preview.innerHTML = '';
        el.querySelector('#holeInput').value = '';
        ui.toast('已锁好，只有你能看见');
        render();
      });
    }

    render();
  };
})();
