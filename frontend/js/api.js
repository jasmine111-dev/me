/* 姓名：魏鹏 学号：24001011115 日期：2026-12-03 */
/* 功能：统一 fetch 封装（token 携带、401 拦截、统一错误提示） */

(function () {
  const wp_tokenKey = 'wp_token';
  const wp_userKey = 'wp_user';

  function wp_getToken() {
    return localStorage.getItem(wp_tokenKey) || '';
  }

  function wp_getUser() {
    try {
      return JSON.parse(localStorage.getItem(wp_userKey) || 'null');
    } catch {
      return null;
    }
  }

  function wp_setAuth(token, user) {
    if (token) localStorage.setItem(wp_tokenKey, token);
    if (user) localStorage.setItem(wp_userKey, JSON.stringify(user));
  }

  function wp_clearAuth() {
    localStorage.removeItem(wp_tokenKey);
    localStorage.removeItem(wp_userKey);
  }

  function wp_loginUrl(redirect) {
    const wp_prefix = location.pathname.includes('/admin/') ? '../' : '';
    const wp_target = redirect || location.pathname + location.search;
    return `${wp_prefix}login.html?redirect=${encodeURIComponent(wp_target)}`;
  }

  async function wp_api(path, options = {}) {
    const wp_headers = Object.assign({}, options.headers || {});
    const wp_token = wp_getToken();
    if (wp_token) wp_headers.Authorization = `Bearer ${wp_token}`;
    if (options.body && !wp_headers['Content-Type']) wp_headers['Content-Type'] = 'application/json';

    let wp_response;
    try {
      wp_response = await fetch(path, Object.assign({}, options, { headers: wp_headers }));
    } catch {
      throw new Error('网络异常，请确认后端服务已启动');
    }

    let wp_payload = null;
    try {
      wp_payload = await wp_response.json();
    } catch {
      throw new Error('服务返回格式异常');
    }

    if (wp_response.status === 401) {
      wp_clearAuth();
      if (!location.pathname.endsWith('login.html')) {
        location.href = wp_loginUrl();
      }
      throw new Error(wp_payload.message || '未登录');
    }

    if (!wp_response.ok || wp_payload.code !== 0) {
      const wp_error = new Error(wp_payload.message || '请求失败');
      wp_error.code = wp_payload.code;
      throw wp_error;
    }

    return wp_payload.data;
  }

  function wp_get(path) { return wp_api(path); }

  function wp_post(path, body) {
    return wp_api(path, { method: 'POST', body: JSON.stringify(body || {}) });
  }

  function wp_put(path, body) {
    return wp_api(path, { method: 'PUT', body: JSON.stringify(body || {}) });
  }

  function wp_del(path) {
    return wp_api(path, { method: 'DELETE' });
  }

  window.wp_api = wp_api;
  window.wp_get = wp_get;
  window.wp_post = wp_post;
  window.wp_put = wp_put;
  window.wp_del = wp_del;
  window.wp_getToken = wp_getToken;
  window.wp_getUser = wp_getUser;
  window.wp_setAuth = wp_setAuth;
  window.wp_clearAuth = wp_clearAuth;
  window.wp_loginUrl = wp_loginUrl;
})();
