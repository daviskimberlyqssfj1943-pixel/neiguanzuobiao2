/* 核心层 · hash 路由
   路由格式：#/page?a=1&b=2
   页面注册：NGZ.router.register('page', renderFn)
   renderFn(params, container) 负责把页面渲染进 #screen */
window.NGZ = window.NGZ || {};

NGZ.router = (function () {
  var routes = {};
  var TAB_PAGES = ['home', 'rescue', 'growth', 'decide', 'me'];

  function register(name, fn) { routes[name] = fn; }

  function parse() {
    var hash = location.hash.replace(/^#\/?/, '');
    var parts = hash.split('?');
    var name = parts[0] || 'home';
    var params = {};
    if (parts[1]) {
      parts[1].split('&').forEach(function (kv) {
        var p = kv.split('=');
        params[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || '');
      });
    }
    return { name: name, params: params };
  }

  function go(name, params) {
    var q = '';
    if (params) {
      var arr = [];
      for (var k in params) arr.push(encodeURIComponent(k) + '=' + encodeURIComponent(params[k]));
      q = '?' + arr.join('&');
    }
    location.hash = '#/' + name + q;
  }

  function back() { history.back(); }

  function renderTabbar(current) {
    var bar = document.getElementById('tabbar');
    if (TAB_PAGES.indexOf(current) === -1 || !NGZ.store.isLoggedIn()) {
      bar.style.display = 'none';
      bar.innerHTML = '';
      return;
    }
    bar.style.display = 'flex';
    var tabs = [
      { key: 'home', label: '首页', icon: NGZ.ui.icon('home') },
      { key: 'rescue', label: '急救屋', icon: NGZ.ui.icon('rescue') },
      { key: 'growth', label: '成长馆', icon: NGZ.ui.icon('growth') },
      { key: 'decide', label: '决策箱', icon: NGZ.ui.icon('decide') },
      { key: 'me', label: '我的', icon: NGZ.ui.icon('me') }
    ];
    bar.innerHTML = tabs.map(function (t) {
      return '<button class="tab' + (t.key === current ? ' on' : '') + '" data-go="' + t.key + '">' +
        t.icon + '<span>' + t.label + '</span></button>';
    }).join('');
    bar.querySelectorAll('[data-go]').forEach(function (el) {
      el.addEventListener('click', function () { go(el.getAttribute('data-go')); });
    });
  }

  function dispatch() {
    var r = parse();
    var screen = document.getElementById('screen');
    screen.scrollTop = 0;

    /* 未登录：只允许 login 页 */
    if (!NGZ.store.isLoggedIn() && r.name !== 'login') {
      return go('login');
    }
    /* 已登录且开启隐私锁且本次未解锁：先解锁 */
    if (NGZ.store.isLoggedIn() && NGZ.lock.locked() && r.name !== 'unlock') {
      return go('unlock', { next: r.name });
    }

    var fn = routes[r.name] || routes['home'];
    renderTabbar(r.name);
    screen.innerHTML = '';
    var page = document.createElement('div');
    var noTab = TAB_PAGES.indexOf(r.name) === -1;
    page.className = 'page' + (noTab ? ' no-tab' : '');
    screen.appendChild(page);
    fn(r.params, page);
  }

  function start() {
    window.addEventListener('hashchange', dispatch);
    dispatch();
  }

  return { register: register, go: go, back: back, start: start, parse: parse, TAB_PAGES: TAB_PAGES };
})();
