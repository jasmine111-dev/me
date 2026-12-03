/* 姓名：魏鹏 学号：24001011115 日期：2026-12-03 */
/* 功能：管理端公共鉴权、侧边栏、顶部信息与轻提示 */

(function () {
  const wp_page = location.pathname.split('/').pop() || 'index.html';
  const wp_user = window.wp_getUser ? window.wp_getUser() : null;

  if (!wp_user) {
    location.href = `../login.html?redirect=${encodeURIComponent('/admin/' + wp_page)}`;
    return;
  }

  if (wp_user.role !== 'admin') {
    location.href = '../index.html';
    return;
  }

  const wp_menu = [
    { href: 'index.html', label: '仪表盘' },
    { href: 'products.html', label: '商品管理' },
    { href: 'categories.html', label: '分类管理' },
    { href: 'users.html', label: '用户管理' }
  ];

  function wp_escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function wp_fmtPrice(value) {
    return `¥${Number(value || 0).toFixed(0)}`;
  }

  function wp_adminToast(message) {
    let wp_box = document.getElementById('wp_adminToast');
    if (!wp_box) {
      wp_box = document.createElement('div');
      wp_box.id = 'wp_adminToast';
      wp_box.className = 'wp_toast';
      document.body.appendChild(wp_box);
    }
    wp_box.textContent = message;
    wp_box.classList.add('wp_show');
    clearTimeout(wp_adminToast.wp_timer);
    wp_adminToast.wp_timer = setTimeout(() => wp_box.classList.remove('wp_show'), 2200);
  }

  function wp_renderSide() {
    const wp_mount = document.getElementById('wp_adminSide');
    if (!wp_mount) return;
    const wp_navHtml = wp_menu.map((wp_item) => {
      const wp_active = wp_item.href === wp_page ? ' wp_active' : '';
      return `<a class="${wp_active.trim()}" href="${wp_item.href}"><span class="wp_navDot"></span>${wp_item.label}</a>`;
    }).join('');
    wp_mount.innerHTML = `
      <div class="wp_adminLogo">
        <i class="iconfont icon-kafei"></i>
        <div>
          <strong>BLUE CUP</strong>
          <small>管理后台</small>
        </div>
      </div>
      <nav class="wp_adminNav">
        ${wp_navHtml}
        <a href="../index.html"><span class="wp_navDot"></span>返回前台</a>
      </nav>
      <div class="wp_adminSideFoot">
        魏鹏 · 24001011115<br>
        高级网页设计I 三级项目
      </div>
    `;
  }

  function wp_renderTop() {
    const wp_mount = document.getElementById('wp_adminTop');
    if (!wp_mount) return;
    const wp_title = wp_mount.dataset.title || document.title;
    wp_mount.innerHTML = `
      <div class="wp_adminTopTitle">${wp_title}</div>
      <div class="wp_adminTopRight">
        <span class="wp_adminUser"><i class="iconfont icon-wode"></i>${wp_user.username}</span>
        <button class="wp_adminBtn" id="wp_adminLogout">退出登录</button>
      </div>
    `;
    document.getElementById('wp_adminLogout').addEventListener('click', () => {
      window.wp_clearAuth();
      location.href = '../login.html';
    });
  }

  function wp_initModal() {
    document.querySelectorAll('.wp_modalMask').forEach((wp_mask) => {
      wp_mask.addEventListener('click', (wp_event) => {
        if (wp_event.target === wp_mask) wp_mask.classList.remove('wp_show');
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    wp_renderSide();
    wp_renderTop();
    wp_initModal();
    window.wp_get('/api/auth/me').catch(() => {});
  });

  window.wp_adminToast = wp_adminToast;
  window.wp_adminConfirm = (message) => window.confirm(message);
  window.wp_escapeHtml = wp_escapeHtml;
  window.wp_fmtPrice = wp_fmtPrice;
})();
