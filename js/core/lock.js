/* 核心层 · 隐私密码锁
   密码 hash 存于账号命名空间（随一键清空一起删除）
   会话内解锁状态存 sessionStorage，关闭页面即失效 */
window.NGZ = window.NGZ || {};

NGZ.lock = (function () {
  var UNLOCK_FLAG = 'ngz_unlocked';

  function hasLock() {
    if (!NGZ.store.isLoggedIn()) return false;
    return !!NGZ.store.get('lockHash');
  }

  function setLock(pin) {
    NGZ.store.set('lockHash', NGZ.store.hash('lock:' + pin));
  }

  function clearLock() {
    NGZ.store.remove('lockHash');
    sessionStorage.removeItem(UNLOCK_FLAG);
  }

  function verify(pin) {
    return NGZ.store.get('lockHash') === NGZ.store.hash('lock:' + pin);
  }

  function markUnlocked() {
    sessionStorage.setItem(UNLOCK_FLAG, '1');
  }

  function locked() {
    return hasLock() && !sessionStorage.getItem(UNLOCK_FLAG);
  }

  /* 渲染 4 位数字锁键盘
     opts: { title, sub, onOk(pin), onForgot } */
  function renderPad(container, opts) {
    var typed = '';
    container.innerHTML =
      '<div class="lock-wrap">' +
        '<div class="serif t-title">' + opts.title + '</div>' +
        '<div class="t-small mt8">' + (opts.sub || '') + '</div>' +
        '<div class="lock-dots">' +
          '<span class="lock-dot"></span><span class="lock-dot"></span>' +
          '<span class="lock-dot"></span><span class="lock-dot"></span>' +
        '</div>' +
        '<div class="lock-pad">' +
          [1,2,3,4,5,6,7,8,9,'',0,'⌫'].map(function (k) {
            return k === '' ? '<span></span>' :
              '<button class="lock-key" data-k="' + k + '">' + k + '</button>';
          }).join('') +
        '</div>' +
        (opts.onForgot ? '<button class="btn btn-ghost btn-sm mt20" id="lockForgot">忘记密码</button>' : '') +
      '</div>';

    var dots = container.querySelectorAll('.lock-dot');
    function paint() {
      dots.forEach(function (d, i) { d.classList.toggle('on', i < typed.length); });
    }
    container.querySelectorAll('.lock-key').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var k = btn.getAttribute('data-k');
        if (k === '⌫') { typed = typed.slice(0, -1); paint(); return; }
        if (typed.length >= 4) return;
        typed += k;
        paint();
        if (typed.length === 4) {
          setTimeout(function () { opts.onOk(typed); typed = ''; paint(); }, 160);
        }
      });
    });
    if (opts.onForgot) {
      container.querySelector('#lockForgot').addEventListener('click', opts.onForgot);
    }
  }

  return {
    hasLock: hasLock, setLock: setLock, clearLock: clearLock,
    verify: verify, markUnlocked: markUnlocked, locked: locked,
    renderPad: renderPad
  };
})();
