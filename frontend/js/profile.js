/* 姓名：魏鹏 学号：24001011115 日期：2026-12-03 */
/* 功能：我的页面用户信息、收藏、最近浏览与管理端入口 */

(function () {
  function wp_miniItemHtml(item, wp_extra) {
    return `
      <div class="wp_miniItem">
        <a href="detail.html?id=${item.id}">
          <img src="images/${wp_escapeHtml(item.image)}" alt="${wp_escapeHtml(item.name)}">
        </a>
        <div style="flex: 1;">
          <h5><a href="detail.html?id=${item.id}">${wp_escapeHtml(item.name)}</a></h5>
          <p>${wp_escapeHtml(item.flavor || item.subtitle || '')} · ${wp_fmtPrice(item.price)}</p>
        </div>
        ${wp_extra || ''}
      </div>
    `;
  }

  function wp_renderUser(wp_user) {
    document.getElementById('wp_avatar').textContent = (wp_user.username || 'W').slice(0, 1).toUpperCase();
    document.getElementById('wp_profileName').textContent = wp_user.username;
    document.getElementById('wp_profileRole').textContent = wp_user.role === 'admin' ? 'ADMINISTRATOR' : 'MEMBER';
    document.getElementById('wp_profileInfo').innerHTML = [
      ['邮箱', wp_user.email || '未填写'],
      ['手机', wp_user.phone || '未填写'],
      ['注册时间', (wp_user.created_at || '').slice(0, 10)],
      ['账号角色', wp_user.role === 'admin' ? '管理员' : '普通用户']
    ].map(([wp_key, wp_value]) => `<li><span>${wp_key}</span><strong>${wp_escapeHtml(wp_value)}</strong></li>`).join('');

    if (wp_user.role === 'admin') {
      document.getElementById('wp_adminEntry').style.display = 'block';
    }
  }

  async function wp_loadFavorites() {
    const wp_mount = document.getElementById('wp_favList');
    try {
      const wp_list = await wp_get('/api/favorites');
      document.getElementById('wp_favCount').textContent = `${wp_list.length} 款`;
      if (!wp_list.length) {
        wp_mount.innerHTML = '<div class="wp_empty">还没有收藏，去 <a class="wp_linkMore" href="list.html">菜单</a> 看看</div>';
        return;
      }
      wp_mount.innerHTML = `<div class="wp_miniList">${wp_list.map((wp_item) => wp_miniItemHtml(wp_item, `
        <button class="wp_btn wp_btnGhost wp_btnSm" type="button" data-remove="${wp_item.id}">取消收藏</button>
      `)).join('')}</div>`;

      wp_mount.querySelectorAll('[data-remove]').forEach((wp_btn) => {
        wp_btn.addEventListener('click', async () => {
          try {
            await wp_del(`/api/favorites/${wp_btn.dataset.remove}`);
            wp_toast('已取消收藏');
            wp_loadFavorites();
          } catch (wp_error) {
            wp_toast(wp_error.message);
          }
        });
      });
    } catch (wp_error) {
      wp_mount.innerHTML = `<div class="wp_empty">收藏加载失败：${wp_escapeHtml(wp_error.message)}</div>`;
    }
  }

  function wp_loadRecent() {
    const wp_mount = document.getElementById('wp_recentList');
    let wp_list = [];
    try {
      wp_list = JSON.parse(localStorage.getItem('wp_recent') || '[]');
    } catch {
      wp_list = [];
    }
    if (!wp_list.length) {
      wp_mount.innerHTML = '<div class="wp_empty">暂无浏览记录</div>';
      return;
    }
    wp_mount.innerHTML = `<div class="wp_miniList">${wp_list.map((wp_item) => wp_miniItemHtml(wp_item)).join('')}</div>`;
  }

  async function wp_init() {
    const wp_localUser = window.wp_requireLogin();
    if (!wp_localUser) return;

    wp_renderUser(wp_localUser);
    wp_loadRecent();
    wp_loadFavorites();

    try {
      const wp_user = await wp_get('/api/auth/me');
      window.wp_setAuth(null, wp_user);
      wp_renderUser(wp_user);
      window.wp_refreshUser();
    } catch {
      // token 失效时由 api.js 统一跳转
    }

    document.getElementById('wp_logoutBtn').addEventListener('click', () => {
      window.wp_clearAuth();
      wp_toast('已退出登录');
      setTimeout(() => { location.href = 'index.html'; }, 700);
    });

    document.getElementById('wp_clearRecent').addEventListener('click', () => {
      localStorage.removeItem('wp_recent');
      wp_loadRecent();
      wp_toast('浏览记录已清空');
    });
  }

  document.addEventListener('DOMContentLoaded', wp_init);
})();
