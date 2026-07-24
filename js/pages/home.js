/* 页面 · 首页 */
window.NGZ = window.NGZ || {};
NGZ.pages = NGZ.pages || {};

NGZ.pages.home = function (params, el) {
  var C = NGZ.data.contents.home;
  var h = new Date().getHours();
  var greet = h < 6 ? C.greetNight : h < 12 ? C.greetMorning : h < 18 ? C.greetAfternoon : C.greetEvening;
  var quotes = C.dailyQuotes.filter(function (q) { return q.status === 'on'; });
  var quote = quotes[new Date().getDate() % quotes.length] || quotes[0];
  var mods = C.modulesIntro;
  var today = new Date();
  var dateStr = (today.getMonth() + 1) + '月' + today.getDate() + '日 星期' + '日一二三四五六'[today.getDay()];

  el.innerHTML =
    '<div class="home-hero">' +
      '<div class="flex between">' +
        '<div class="date">' + dateStr + '</div>' +
        '<div class="flex gap8" style="align-items:center">' +
          '<span class="serif t-title" style="color:var(--c-primary-deep);letter-spacing:2px">内观坐标</span>' +
        '</div>' +
      '</div>' +
      '<div class="serif t-hero mt8">' + NGZ.ui.esc(greet.text) + '</div>' +
    '</div>' +

    '<div class="card tap" id="quickRescue" style="background:var(--c-primary-soft)">' +
      '<div class="flex between">' +
        '<div class="serif t-sub">此刻心里有事？</div>' +
        '<span style="font-size:26px">🏠</span>' +
      '</div>' +
      '<div class="t-small mt8">2 分钟情绪自测，测完立刻得到安抚与支持</div>' +
      '<div class="flex between mt14">' +
        '<span class="tag">情绪急救屋</span><span style="color:var(--c-primary-deep)">立即前往 ›</span>' +
      '</div>' +
    '</div>' +

    '<div class="module-grid">' +
      cell('rescue', 'm-pink', '🏠', mods.rescue) +
      cell('growth', 'm-sage', '🌿', mods.growth) +
      cell('decide', 'm-lilac', '🧭', mods.decide) +
      cell('assess', 'm-lilac', '🧩', { name: '心理测评坊', desc: 'MBTI · 脉轮 · 焦虑自评等 7 套测评' }) +
    '</div>' +

    '<div class="card tap" id="goCommunity" style="background:linear-gradient(135deg,var(--c-honey-soft),var(--c-primary-soft));margin-top:6px;margin-bottom:6px">' +
      '<div class="flex between">' +
        '<div><div class="serif t-sub">疗愈陪伴</div>' +
        '<div class="t-small mt8">线上有人倾听，线下有处可去</div></div>' +
        '<span style="font-size:28px">🕯️</span>' +
      '</div>' +
      '<div class="flex between mt14">' +
        '<span class="tag honey">线上倾听</span><span class="tag honey">线下咨询/颂钵/茶艺</span><span style="color:var(--c-honey);font-size:13px">前往 ›</span>' +
      '</div>' +
    '</div>' +

    '<div class="card flat mt20 t-center">' +
      '<div class="poem" style="color:var(--c-text-soft)">「' + NGZ.ui.esc(quote.text) + '」</div>' +
      '<div class="t-faint mt8">每日一句 · 由内观坐标为你摘录</div>' +
    '</div>';

  function cell(route, cls, glyph, m) {
    return '<div class="module-cell ' + cls + '" data-go="' + route + '">' +
      '<div class="ic">' + glyph + '</div>' +
      '<div><div class="nm">' + NGZ.ui.esc(m.name) + '</div>' +
      '<div class="ds">' + NGZ.ui.esc(m.desc) + '</div></div></div>';
  }

  el.querySelector('#quickRescue').addEventListener('click', function () { NGZ.router.go('rescue'); });
  el.querySelector('#goCommunity').addEventListener('click', function () { NGZ.router.go('community'); });
  el.querySelectorAll('[data-go]').forEach(function (c) {
    c.addEventListener('click', function () { NGZ.router.go(c.getAttribute('data-go')); });
  });
};
