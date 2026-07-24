/* 引擎层 · 脱敏统计
   只记录计数与分布（事件次数、分级结果分布、题型偏好），
   绝不记录答案原文、树洞内容、评估文本——后台只见脱敏统计。
   统计数据存于全局命名空间（不属于任何用户数据，一键清空不影响）。 */
window.NGZ = window.NGZ || {};

NGZ.engine = NGZ.engine || {};

NGZ.engine.stats = (function () {
  var KEY = 'ngz:stats'; // 全局脱敏聚合，唯一落点

  function load() {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || blank();
    } catch (e) { return blank(); }
  }

  function blank() {
    return {
      events: {},        // 功能使用计数：{ 'feature:quiz': 12, ... }
      quizDist: {},      // 题型偏好：{ love: 3, work: 5, ... }
      levelDist: { light: 0, mid: 0, high: 0 }, // 情绪分级分布
      sceneDist: {},     // 情绪困扰场景分布
      bookings: {},      // 预约服务分布
      decisionDist: {},  // 抉择测评偏好
      days: {}           // 按日活跃：{ '2026-07-20': 3 }
    };
  }

  function save(s) { localStorage.setItem(KEY, JSON.stringify(s)); }

  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function bump(obj, key) {
    obj[key] = (obj[key] || 0) + 1;
  }

  /* 记录一个功能使用事件 */
  function track(feature) {
    var s = load();
    bump(s.events, feature);
    bump(s.days, today());
    save(s);
  }

  /* 记录一次情绪自测完成 */
  function trackQuiz(quizKey, level) {
    var s = load();
    bump(s.events, 'feature:quiz');
    bump(s.quizDist, quizKey);
    bump(s.levelDist, level);
    bump(s.sceneDist, quizKey);
    bump(s.days, today());
    save(s);
  }

  /* 记录一次决策测评完成 */
  function trackDecision(decisionKey) {
    var s = load();
    bump(s.events, 'feature:decision');
    bump(s.decisionDist, decisionKey);
    bump(s.days, today());
    save(s);
  }

  /* 记录一次预约（仅服务类型计数，名单明细另存 bookings 列表供管理端处理） */
  function trackBooking(serviceId) {
    var s = load();
    bump(s.events, 'feature:booking');
    bump(s.bookings, serviceId);
    bump(s.days, today());
    save(s);
  }

  function all() { return load(); }

  return { track: track, trackQuiz: trackQuiz, trackDecision: trackDecision, trackBooking: trackBooking, all: all };
})();
