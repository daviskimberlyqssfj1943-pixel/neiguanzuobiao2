/* 页面 · 登录 / 隐私锁解锁 */
window.NGZ = window.NGZ || {};
NGZ.pages = NGZ.pages || {};

(function () {
  var C = function () { return NGZ.data.contents.common; };

  /* ---- 登录页：手机号 + 验证码（原型：任意 6 位验证码可登） ---- */
  NGZ.pages.login = function (params, el) {
    el.innerHTML =
      '<div class="lock-wrap">' +
        '<div class="serif t-hero">' + NGZ.ui.esc(C().appName.text) + '</div>' +
        '<div class="t-small mt8">' + NGZ.ui.esc(C().slogan.text) + '</div>' +
        '<div class="card mt20" style="width:100%">' +
          '<div class="field"><label class="field-label">手机号</label>' +
            '<input class="input" id="lgPhone" type="tel" maxlength="11" placeholder="请输入 11 位手机号"></div>' +
          '<div class="field"><label class="field-label">验证码</label>' +
            '<div class="flex gap8">' +
              '<input class="input" id="lgCode" type="tel" maxlength="6" placeholder="6 位验证码" style="flex:1">' +
              '<button class="btn btn-primary soft btn-sm" id="lgSend" style="flex:none">获取验证码</button>' +
            '</div></div>' +
          '<button class="btn btn-primary btn-block" id="lgGo">进入内观坐标</button>' +
          '<div class="t-faint t-center mt8">原型演示：任意 6 位数字即可登录 · 数据仅存在本机</div>' +
        '</div>' +
      '</div>';

    el.querySelector('#lgSend').addEventListener('click', function () {
      NGZ.ui.toast('验证码已发送（原型演示，任意 6 位数字）');
    });

    el.querySelector('#lgGo').addEventListener('click', function () {
      var phone = el.querySelector('#lgPhone').value.trim();
      var code = el.querySelector('#lgCode').value.trim();
      if (!/^1\d{10}$/.test(phone)) return NGZ.ui.toast('请输入正确的 11 位手机号');
      if (!/^\d{6}$/.test(code)) return NGZ.ui.toast('请输入 6 位数字验证码');
      NGZ.store.login(phone);
      NGZ.engine.stats.track('feature:login');
      NGZ.router.go('home');
    });
  };

  /* ---- 解锁页 ---- */
  NGZ.pages.unlock = function (params, el) {
    NGZ.lock.renderPad(el, {
      title: '内观坐标已锁定',
      sub: '请输入 4 位隐私密码',
      onOk: function (pin) {
        if (NGZ.lock.verify(pin)) {
          NGZ.lock.markUnlocked();
          NGZ.router.go(params.next || 'home');
        } else {
          NGZ.ui.toast('密码不对，再试一次');
        }
      },
      onForgot: function () {
        NGZ.ui.confirmDialog({
          title: '忘记隐私密码？',
          text: '出于隐私保护，找回密码的唯一方式是清空本账号全部数据后重新设置。',
          okText: '清空并重置', danger: true,
          onOk: function () {
            NGZ.store.wipeAccountData();
            NGZ.lock.markUnlocked();
            NGZ.ui.toast('数据已清空，请重新设置密码');
            NGZ.router.go('home');
          }
        });
      }
    });
  };
})();
