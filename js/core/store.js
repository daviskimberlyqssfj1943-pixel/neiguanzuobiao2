/* 核心层 · store
   所有个人数据的唯一读写入口。
   命名空间：ngz:{账号}:{key}
   一键清空 = 删除该账号前缀下全部 key，无残余。 */
window.NGZ = window.NGZ || {};

NGZ.store = (function () {
  var PREFIX = 'ngz:';
  var SESSION_KEY = 'ngz:session'; // 当前登录账号（会话级，不算用户数据）

  function account() {
    return localStorage.getItem(SESSION_KEY) || '';
  }

  function ns(key) {
    var acc = account();
    if (!acc) throw new Error('no-account');
    return PREFIX + acc + ':' + key;
  }

  function get(key, fallback) {
    try {
      var raw = localStorage.getItem(ns(key));
      return raw === null ? (fallback === undefined ? null : fallback) : JSON.parse(raw);
    } catch (e) {
      return fallback === undefined ? null : fallback;
    }
  }

  function set(key, value) {
    localStorage.setItem(ns(key), JSON.stringify(value));
    return value;
  }

  function remove(key) {
    localStorage.removeItem(ns(key));
  }

  /* 向列表追加一条记录（自动带 id 与时间戳） */
  function push(key, item) {
    var list = get(key, []);
    item._id = 'r' + Date.now() + Math.floor(Math.random() * 1e4);
    item._ts = Date.now();
    list.unshift(item);
    set(key, list);
    return item;
  }

  function updateInList(key, id, patch) {
    var list = get(key, []);
    for (var i = 0; i < list.length; i++) {
      if (list[i]._id === id) {
        for (var k in patch) list[i][k] = patch[k];
        set(key, list);
        return list[i];
      }
    }
    return null;
  }

  function removeFromList(key, id) {
    var list = get(key, []);
    var next = list.filter(function (it) { return it._id !== id; });
    set(key, next);
    return next;
  }

  /* 登录 / 登出 */
  function login(phone) {
    localStorage.setItem(SESSION_KEY, phone);
    // 登记账号（账号列表不属于用户数据，仅用于登录判断）
    var accs = JSON.parse(localStorage.getItem(PREFIX + 'accounts') || '[]');
    if (accs.indexOf(phone) === -1) {
      accs.push(phone);
      localStorage.setItem(PREFIX + 'accounts', JSON.stringify(accs));
    }
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
  }

  function isLoggedIn() { return !!account(); }

  /* 一键清空：彻底删除当前账号全部数据 */
  function wipeAccountData() {
    var prefix = PREFIX + account() + ':';
    var keys = [];
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (k && k.indexOf(prefix) === 0) keys.push(k);
    }
    keys.forEach(function (k) { localStorage.removeItem(k); });
    return keys.length;
  }

  /* 删除账号：数据 + 账号登记，一并删除并登出 */
  function deleteAccount() {
    var acc = account();
    wipeAccountData();
    var accs = JSON.parse(localStorage.getItem(PREFIX + 'accounts') || '[]');
    accs = accs.filter(function (a) { return a !== acc; });
    localStorage.setItem(PREFIX + 'accounts', JSON.stringify(accs));
    logout();
  }

  /* 简单 hash（隐私锁密码不落明文；原型级，转小程序后换安全存储） */
  function hash(str) {
    var h = 5381;
    for (var i = 0; i < str.length; i++) {
      h = ((h << 5) + h + str.charCodeAt(i)) | 0;
    }
    return 'h' + (h >>> 0).toString(36);
  }

  return {
    account: account,
    get: get, set: set, remove: remove,
    push: push, updateInList: updateInList, removeFromList: removeFromList,
    login: login, logout: logout, isLoggedIn: isLoggedIn,
    wipeAccountData: wipeAccountData, deleteAccount: deleteAccount,
    hash: hash
  };
})();
