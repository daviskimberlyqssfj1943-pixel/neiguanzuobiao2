/* 页面 · 心理测评坊
   含：测评坊首页 / 答题页 / 结果页（含生成结果图片） */
window.NGZ = window.NGZ || {};
NGZ.pages = NGZ.pages || {};

(function () {
  var ui, router, store, stats;
  function init() { ui = NGZ.ui; router = NGZ.router; store = NGZ.store; stats = NGZ.engine.stats; }

  /* ============ 测评坊首页 ============ */
  NGZ.pages.assess = function (params, el) {
    init();
    var cat = params.cat || 'all';
    var all = NGZ.data.assessments.filter(function (a) { return a.status === 'on'; });

    var cats = [
      { key: 'all', label: '全部' },
      { key: 'hot', label: '🔥 热门心理测试' },
      { key: 'clinical', label: '📋 正规心理测评' }
    ];

    function render() {
      var filtered = cat === 'all' ? all : all.filter(function (a) { return a.category === cat; });

      el.innerHTML =
        '<div class="home-hero">' +
          '<div class="flex between" style="align-items:center">' +
            '<div class="serif t-hero">心理测评坊</div>' +
            '<button class="btn btn-ghost btn-sm" id="assessHomeBtn" style="font-size:18px;padding:4px 8px">⌂</button>' +
          '</div>' +
          '<div class="t-small mt8">了解自己，是一切疗愈的起点。</div>' +
        '</div>' +

        '<div class="checkin-tabs" style="overflow-x:auto;white-space:nowrap">' +
          cats.map(function (c) {
            return '<button class="ct' + (c.key === cat ? ' on' : '') + '" data-cat="' + c.key + '" style="flex:none">' + c.label + '</button>';
          }).join('') +
        '</div>' +

        '<div class="fade-list">' +
          filtered.map(function (a) {
            return '<div class="card tap" data-test="' + a.id + '">' +
              '<div class="flex gap12">' +
                '<span style="font-size:28px;flex:none;line-height:1">' + a.icon + '</span>' +
                '<div class="grow">' +
                  '<div class="t-sub serif" style="font-size:14px">' + ui.esc(a.name) + '</div>' +
                  '<div class="t-small mt8" style="line-height:1.7">' + ui.esc(a.intro.slice(0, 50)) + '…</div>' +
                  '<div class="flex gap8 mt8">' +
                    '<span class="tag ' + (a.category === 'clinical' ? 'lilac' : 'sage') + '">' + (a.category === 'clinical' ? '正规测评' : '热门测试') + '</span>' +
                    '<span class="tag gray">' + ui.esc(a.time) + '</span>' +
                  '</div>' +
                '</div>' +
                '<span class="arrow" style="align-self:center">›</span>' +
              '</div>' +
            '</div>';
          }).join('') +
          (filtered.length ? '' : '<div class="card">' + ui.empty('🔍', '这里还没有测试，先看看其他分类吧。') + '</div>') +
        '</div>' +

        '<div class="card flat mt14"><div class="t-faint" style="line-height:1.9">所有测评结果仅供参考，不构成医疗诊断。如有持续心理困扰，请咨询专业心理医生或拨打 12356 心理援助热线。</div></div>';

      ui.bindNav(el);
      var hb = el.querySelector('#assessHomeBtn');
      if (hb) hb.addEventListener('click', function () { router.go('home'); });
      el.querySelectorAll('[data-cat]').forEach(function (b) {
        b.addEventListener('click', function () { router.go('assess', { cat: b.getAttribute('data-cat') }); });
      });
      el.querySelectorAll('[data-test]').forEach(function (c) {
        c.addEventListener('click', function () { router.go('assessQuiz', { key: c.getAttribute('data-test') }); });
      });
    }

    render();
  };

  /* ============ 答题页 ============ */
  NGZ.pages.assessQuiz = function (params, el) {
    init();
    var test = NGZ.data.assessments.filter(function (a) { return a.id === params.key && a.status === 'on'; })[0];
    if (!test) return router.go('assess');

    var qs = test.questions;
    var idx = 0;
    var answers = [];

    function render() {
      var q = qs[idx];
      el.innerHTML =
        ui.nav(ui.esc(test.name)) +
        '<div class="bar mb16"><i style="width:' + Math.round(idx / qs.length * 100) + '%"></i></div>' +
        '<div class="card">' +
          '<div class="flex between mb10"><span class="t-faint">第 ' + (idx + 1) + ' / ' + qs.length + ' 题</span><span class="t-faint">' + ui.esc(test.time) + '</span></div>' +
          '<div class="serif t-sub mb16" style="line-height:1.8;min-height:50px">' + ui.esc(q.text) + '</div>' +
          q.options.map(function (o, i) {
            return '<button class="quiz-opt" data-i="' + i + '">' + ui.esc(o.text) + '</button>';
          }).join('') +
        '</div>';

      ui.bindNav(el, function () {
        if (idx > 0) { idx--; answers.pop(); render(); } else router.go('assess');
      });

      el.querySelectorAll('.quiz-opt').forEach(function (btn) {
        btn.addEventListener('click', function () {
          btn.classList.add('sel');
          answers.push(test.options ? test.options[+btn.getAttribute('data-i')].value : q.options[+btn.getAttribute('data-i')].value);
          setTimeout(function () {
            idx++;
            if (idx < qs.length) render(); else finish();
          }, 200);
        });
      });
    }

    function finish() {
      var result = test.score(answers);
      store.push('assessRecords', { testId: test.id, testName: test.name, result: JSON.parse(JSON.stringify(result)) });
      stats.track('feature:assess');
      stats.track('assess:' + test.id);
      router.go('assessResult', { key: test.id });
    }

    render();
  };

  /* ============ 结果页（含生成结果图片） ============ */
  NGZ.pages.assessResult = function (params, el) {
    init();
    var test = NGZ.data.assessments.filter(function (a) { return a.id === params.key; })[0];
    if (!test) return router.go('assess');
    var records = store.get('assessRecords', []);
    var last = records.length ? records[0] : null;
    if (!last || last.testId !== test.id) return router.go('assess');
    var result = last.result;

    function renderResult() {
      el.innerHTML =
        ui.nav(ui.esc(test.name) + ' · 结果') +
        '<div id="resultCard" class="card t-center" style="background:linear-gradient(135deg,var(--c-primary-soft),var(--c-lilac-soft))">' +
          '<div class="serif t-title mt8" style="color:var(--c-primary-deep)">' + ui.esc(resultLabel()) + '</div>' +
          '<div class="t-small mt8" style="line-height:1.9;text-align:left">' + resultSummary() + '</div>' +
          (test.disclaimer ? '<div class="t-faint mt14" style="font-size:10px;line-height:1.5">' + ui.esc(test.disclaimer) + '</div>' : '') +
        '</div>' +
        '<div class="card"><div class="card-title mb10">详细解读</div>' +
          '<div class="t-small" style="line-height:2">' + resultDetail() + '</div>' +
        '</div>' +
        (result.detail ? detailTable() : '') +
        '<button class="btn btn-lilac btn-block" id="saveImgBtn">💾 保存结果为图片</button>' +
        '<div class="t-faint t-center mt8">长按图片可保存到手机</div>' +
        '<div id="imgOutput" class="mt14 t-center" style="display:none"></div>';

      ui.bindNav(el);
      el.querySelector('#saveImgBtn').addEventListener('click', generateImage);
    }

    function resultLabel() {
      if (!result) return '';
      return result.type || result.level || '测评完成';
    }

    function resultSummary() {
      if (!result) return '';
      return result.summary || result.advice || result.desc || '你的测评已完成，详细解读见下方。';
    }

    function resultDetail() {
      if (!result) return '';
      var html = '';
      // MBTI 维度强度柱
      if (result.dims) {
        var labels = { 'E/I': '精力来源', 'S/N': '认知方式', 'T/F': '决策方式', 'J/P': '生活态度' };
        for (var k in result.dims) {
          var d = result.dims[k];
          html += '<div class="mb10"><div class="flex between t-small mb8"><span>' + ui.esc(labels[k] || k) + '</span><span>' + d.dominant + ' ' + d.pct + '%</span></div>' +
            '<div class="hbar-row" style="margin-bottom:4px"><span class="lb" style="width:20px;font-size:10px">' + d.first + '</span><div class="bar"><i style="width:' + Math.round(d.a / (d.a + d.b) * 100) + '%"></i></div><span class="vl" style="font-size:10px">' + d.a + '</span></div>' +
            '<div class="hbar-row"><span class="lb" style="width:20px;font-size:10px">' + d.second + '</span><div class="bar lilac"><i style="width:' + Math.round(d.b / (d.a + d.b) * 100) + '%"></i></div><span class="vl" style="font-size:10px">' + d.b + '</span></div></div>';
        }
      }
      // MBTI dimText
      if (result.dimText) {
        result.dimText.forEach(function (t) { html += '<p class="mb10">' + ui.esc(t) + '</p>'; });
      }
      // desc（MBTI 和依恋）
      if (result.desc && !result.dimText) {
        html += '<p style="line-height:2">' + ui.esc(result.desc) + '</p>';
      }
      // recommend（依恋）
      if (result.recommend) {
        html += '<div class="card flat mt10"><div class="t-sub serif mb10" style="font-size:14px">给你的建议</div><div class="t-small" style="line-height:2">' + ui.esc(result.recommend) + '</div></div>';
      }
      // SCL-90 top factors
      if (result.topFactors) {
        html += '<div class="card flat mt10" style="background:var(--c-primary-soft)"><div class="t-sub serif mb10" style="font-size:14px">得分最高的 3 个维度</div>';
        result.topFactors.forEach(function (f, i) {
          html += '<div class="row"><span class="tag">#' + (i + 1) + '</span><div class="grow"><div class="t-small">' + ui.esc(f.name) + '</div><div class="t-faint mt8">' + ui.esc(f.desc) + '</div></div><span class="tag' + (f.score >= 2 ? ' gray' : '') + '">' + f.level + '</span></div>';
        });
        html += '</div>';
      }
      if (result.advice && result.summary) {
        html += '<p class="mt8">' + ui.esc(result.advice) + '</p>';
      }
      if (result.selfHarm) {
        html += '<div class="card mt8" style="background:var(--c-danger-soft)"><div class="t-small" style="line-height:1.9">⚠️ 检测到你在第 19 题选择了较高的分值。如果你有伤害自己的念头，请立即拨打 12356 心理援助热线，或联系你最信任的人。你很重要。</div></div>';
      }
      // 脉轮 detail
      if (result.detail && result.detail.length && !result.dims) {
        result.detail.forEach(function (d) {
          html += '<div class="row"><div class="grow"><div class="t-small">' + ui.esc(d.name) + '</div><div class="t-faint mt8">' + ui.esc(d.advice) + '</div></div><span class="tag' + (d.score <= 1.5 ? ' gray' : d.score >= 3 ? ' sage' : '') + '">' + d.level + '</span></div>';
        });
      }
      // SCL-90 factors
      if (result.factors && !result.topFactors) {
        result.factors.forEach(function (f) {
          html += '<div class="hbar-row"><span class="lb" style="width:90px">' + ui.esc(f.name) + '</span><div class="bar lilac"><i style="width:' + Math.min(100, f.score * 25) + '%"></i></div><span class="vl">' + f.score.toFixed(1) + '</span></div>';
        });
      }
      if (result.factors && result.topFactors) {
        result.factors.forEach(function (f) {
          html += '<div class="hbar-row"><span class="lb" style="width:90px">' + ui.esc(f.name) + '</span><div class="bar lilac"><i style="width:' + Math.min(100, f.score * 25) + '%"></i></div><span class="vl">' + f.score.toFixed(1) + '</span></div>';
        });
      }
      if (result.anxiety !== undefined) {
        html += '<div class="hbar-row mt14"><span class="lb" style="width:90px">焦虑倾向</span><div class="bar lilac"><i style="width:' + result.anxiety + '%"></i></div><span class="vl">' + result.anxiety + '</span></div>';
        html += '<div class="hbar-row"><span class="lb" style="width:90px">回避倾向</span><div class="bar"><i style="width:' + result.avoidance + '%"></i></div><span class="vl">' + result.avoidance + '</span></div>';
      }
      return html;
    }

    function detailTable() {
      return ''; // handled in resultDetail
    }

    function generateImage() {
      var dpr = window.devicePixelRatio || 1;
      var c = document.createElement('canvas');
      // 使用固定宽 400，高度自适应（DPR 缩放确保高清）
      var W = 400;
      var ctx = c.getContext('2d');
      // 先计算内容高度
      var pad = 28;
      var y = 0;
      function textHeight(lines, fontSize, lineH) {
        return lines.length * (fontSize * lineH);
      }

      // 在主色调渐变背景上测量
      var title = resultLabel();
      var summary = resultSummary();
      var detail = resultDetail().replace(/<[^>]+>/g, '').replace(/&[^;]+;/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 300);

      // 估计高度
      var estH = pad * 2 + 40 + 26 + 20 + 30 + textHeight(wrapTextLines(summary, W - pad * 2, 12), 12, 1.7) + 20 + 30 + textHeight(wrapTextLines(detail, W - pad * 2, 11), 11, 1.6) + 60 + textHeight(['内观坐标 · 心理测评坊', new Date().toLocaleDateString('zh-CN')], 10, 1.6) + pad + 200;
      c.width = W * dpr;
      c.height = Math.max(600, Math.ceil(estH)) * dpr;
      ctx.scale(dpr, dpr);

      // 背景渐变色
      var grad = ctx.createLinearGradient(0, 0, 0, c.height);
      grad.addColorStop(0, '#FBF7F4');
      grad.addColorStop(0.3, '#F3E0DE');
      grad.addColorStop(0.7, '#ECE7F4');
      grad.addColorStop(1, '#FBF7F4');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, c.width, c.height);

      y = pad;

      // 品牌
      ctx.fillStyle = '#D9A5A0';
      ctx.font = 'bold 16px "Songti SC", "STSong", serif';
      ctx.textAlign = 'center';
      ctx.fillText('内观坐标', W / 2, y + 18);
      y += 36;

      // 分隔线
      ctx.strokeStyle = '#EDE4DE';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(60, y);
      ctx.lineTo(W - 60, y);
      ctx.stroke();
      y += 16;

      // 测评名称
      ctx.fillStyle = '#B4A7CE';
      ctx.font = '12px "PingFang SC", sans-serif';
      ctx.fillText(test.name, W / 2, y + 10);
      y += 24;

      // 结果大标题
      ctx.fillStyle = '#C48B86';
      ctx.font = 'bold 22px "Songti SC", "STSong", serif';
      ctx.fillText(title, W / 2, y + 22);
      y += 40;

      // 分割装饰
      ctx.fillStyle = '#D9A5A0';
      ctx.font = '14px sans-serif';
      ctx.fillText('· · ·', W / 2, y + 8);
      y += 24;

      // 摘要
      ctx.fillStyle = '#4A4340';
      ctx.font = '12px "PingFang SC", sans-serif';
      ctx.textAlign = 'left';
      var sumLines = wrapTextLines(summary, W - pad * 2, 12);
      sumLines.forEach(function (line) {
        ctx.fillText(line, pad, y + 10);
        y += 20;
      });

      // 详细解读
      y += 14;
      ctx.fillStyle = '#8A807B';
      ctx.font = '11px "Songti SC", "STSong", serif';
      ctx.textAlign = 'left';
      var detLines = wrapTextLines(detail, W - pad * 2, 11);
      detLines.slice(0, 45).forEach(function (line) {
        ctx.fillText(line, pad, y + 10);
        y += 16;
      });

      // 底部
      y += 20;
      ctx.strokeStyle = '#EDE4DE';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(60, y);
      ctx.lineTo(W - 60, y);
      ctx.stroke();
      y += 14;
      ctx.fillStyle = '#B8AFA9';
      ctx.font = '10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('内观坐标 · 心理测评坊  |  ' + new Date().toLocaleDateString('zh-CN'), W / 2, y + 8);
      y += 14;
      ctx.fillStyle = '#B8AFA9';
      ctx.font = '9px sans-serif';
      ctx.fillText(test.disclaimer || '结果仅供参考，不构成医疗诊断。', W / 2, y + 8);

      // 裁剪到实际高度
      var finalH = Math.ceil(y + pad) + 20;
      if (finalH < Math.ceil(estH)) {
        var c2 = document.createElement('canvas');
        c2.width = W * dpr;
        c2.height = finalH * dpr;
        c2.getContext('2d').drawImage(c, 0, 0);
        c = c2;
      }

      var dataURL = c.toDataURL('image/png');
      var out = el.querySelector('#imgOutput');
      out.innerHTML = '<img src="' + dataURL + '" style="max-width:100%;border-radius:var(--r-card);box-shadow:var(--shadow-float)">';
      out.style.display = 'block';
      ui.toast('图片已生成，长按即可保存');
    }

    // 文字换行辅助
    function wrapTextLines(text, maxWidth, fontSize) {
      if (!text) return [''];
      var chars = text.split('');
      var lines = [];
      var cur = '';
      var w = 0;
      var cw = fontSize * 0.6; // 中文字符近似宽度
      chars.forEach(function (ch) {
        var cwChar = ch.charCodeAt(0) > 127 ? cw : cw * 0.55;
        if (w + cwChar > maxWidth && cur.length > 0) {
          lines.push(cur);
          cur = ch;
          w = cwChar;
        } else {
          cur += ch;
          w += cwChar;
        }
      });
      if (cur) lines.push(cur);
      return lines.length ? lines : [''];
    }

    renderResult();
  };
})();
