/* 引擎层 · 测评计分
   通用：情绪自测（quizzes）与决策测评（decisions）共用 */
window.NGZ = window.NGZ || {};

NGZ.engine = NGZ.engine || {};

NGZ.engine.quiz = (function () {

  /* 情绪自测分级：0–10 轻度 / 11–20 中度 / 21–30 重度 */
  function emotionLevel(total) {
    if (total <= 10) return 'light';
    if (total <= 20) return 'mid';
    return 'high';
  }

  /* 决策测评：按 bands 命中建议（bands 按 max 升序） */
  function decisionBand(quiz, total) {
    var bands = quiz.bands || [];
    for (var i = 0; i < bands.length; i++) {
      if (total <= bands[i].max) return bands[i];
    }
    return bands[bands.length - 1] || null;
  }

  function totalOf(answers) {
    return answers.reduce(function (s, a) { return s + a; }, 0);
  }

  function maxOf(quiz) {
    return quiz.questions.reduce(function (s, q) {
      var mx = 0;
      q.options.forEach(function (o) { if (o.score > mx) mx = o.score; });
      return s + mx;
    }, 0);
  }

  return {
    emotionLevel: emotionLevel,
    decisionBand: decisionBand,
    totalOf: totalOf,
    maxOf: maxOf
  };
})();
