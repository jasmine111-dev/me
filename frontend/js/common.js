/* 姓名：魏鹏 学号：24001011115 日期：2026-12-03 */
/* 功能：全站公共页头页脚、登录态、滚动监听、返回顶部与轻提示 */

(function () {
  const wp_navItems = [
    { href: 'index.html', label: '首页' },
    { href: 'list.html', label: '菜单' },
    { href: 'about.html', label: '品牌故事' },
    { href: 'search.html', label: '搜索' }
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

  function wp_toast(message) {
    let wp_box = document.getElementById('wp_toast');
    if (!wp_box) {
      wp_box = document.createElement('div');
      wp_box.id = 'wp_toast';
      wp_box.className = 'wp_toast';
      document.body.appendChild(wp_box);
    }
    wp_box.textContent = message;
    wp_box.classList.add('wp_show');
    clearTimeout(wp_toast.wp_timer);
    wp_toast.wp_timer = setTimeout(() => wp_box.classList.remove('wp_show'), 2200);
  }

  function wp_currentPage() {
    const wp_name = location.pathname.split('/').pop() || 'index.html';
    return wp_name;
  }

  function wp_renderHeader() {
    const wp_mount = document.getElementById('wp_header');
    if (!wp_mount) return;
    const wp_page = wp_currentPage();
    const wp_navHtml = wp_navItems.map((wp_item) => {
      const wp_active = wp_item.href === wp_page ? ' wp_active' : '';
      return `<a class="${wp_active.trim()}" href="${wp_item.href}">${wp_item.label}</a>`;
    }).join('');

    wp_mount.innerHTML = `
      <div class="wp_topbar">
        <div class="wp_container">
          <span>门店营业 08:00 – 22:00　上海 · 安福路 / 北京 · 三里屯 / 深圳 · 南山</span>
          <span><em>新鲜烘焙</em>　48 小时内发出 · 顺丰冷链</span>
        </div>
      </div>
      <header class="wp_header" id="wp_headerBar">
        <div class="wp_container wp_headerInner">
          <a class="wp_logo" href="index.html" aria-label="蓝杯咖啡首页">
            <i class="iconfont icon-kafei"></i>
            <span class="wp_logoText">BLUE CUP<em>蓝杯咖啡</em></span>
          </a>
          <nav class="wp_nav">${wp_navHtml}</nav>
          <div class="wp_headerActions">
            <a class="wp_userLink" id="wp_userLink" href="login.html">
              <i class="iconfont icon-wode"></i><span id="wp_userText">登录 / 注册</span>
            </a>
            <a class="wp_headerTextLink" href="search.html">搜索</a>
            <a class="wp_headerTextLink" href="profile.html">收藏</a>
          </div>
        </div>
      </header>
    `;
  }

  function wp_renderFooter() {
    const wp_mount = document.getElementById('wp_footer');
    if (!wp_mount) return;
    wp_mount.innerHTML = `
      <footer class="wp_footer">
        <div class="wp_container">
          <div class="wp_footerGrid">
            <div class="wp_footerBrand">
              <a class="wp_logo" href="index.html">
                <i class="iconfont icon-kafei"></i>
                <span class="wp_logoText">BLUE CUP<em>蓝杯咖啡</em></span>
              </a>
              <p>把一杯好咖啡做成日常。坚持小批量烘焙、单一产区直采，用最朴素的方式呈现咖啡本味。</p>
              <div class="wp_social">
                <a href="javascript:void(0)" title="微信"><i class="iconfont icon-weixin"></i></a>
                <a href="javascript:void(0)" title="QQ"><i class="iconfont icon-QQ"></i></a>
                <a href="javascript:void(0)" title="下载菜单"><i class="iconfont icon-xiazai"></i></a>
              </div>
            </div>
            <div>
              <h4 class="wp_footerTitle">探索</h4>
              <ul class="wp_footerList">
                <li><a href="index.html">首页</a></li>
                <li><a href="list.html">全部菜单</a></li>
                <li><a href="search.html">搜索咖啡</a></li>
                <li><a href="about.html">品牌故事</a></li>
              </ul>
            </div>
            <div>
              <h4 class="wp_footerTitle">我的</h4>
              <ul class="wp_footerList">
                <li><a href="profile.html">个人中心</a></li>
                <li><a href="profile.html">我的收藏</a></li>
                <li><a href="login.html">登录 / 注册</a></li>
                <li><a href="about.html#wp_stores">门店信息</a></li>
              </ul>
            </div>
            <div>
              <h4 class="wp_footerTitle">联系我们</h4>
              <ul class="wp_footerList">
                <li>客服电话：400-820-1234</li>
                <li>邮箱：hello@bluecup.coffee</li>
                <li>上海 · 徐汇区安福路 88 号</li>
                <li>周一至周日 08:00 – 22:00</li>
              </ul>
            </div>
          </div>
          <div class="wp_footerBottom">
            <span>© 2026 BLUE CUP 蓝杯咖啡 · 高级网页设计I 三级项目</span>
            <span>魏鹏 · 24001011115 · 本站资源全部本地加载</span>
          </div>
        </div>
      </footer>
    `;
  }

  function wp_refreshUser() {
    const wp_user = window.wp_getUser ? window.wp_getUser() : null;
    const wp_link = document.getElementById('wp_userLink');
    const wp_text = document.getElementById('wp_userText');
    if (!wp_link || !wp_text) return;
    if (wp_user) {
      wp_text.textContent = wp_user.username;
      wp_link.href = 'profile.html';
    } else {
      wp_text.textContent = '登录 / 注册';
      wp_link.href = 'login.html';
    }
  }

  function wp_initScroll() {
    const wp_bar = document.getElementById('wp_headerBar');
    let wp_backTopBtn = document.getElementById('wp_backTop');
    if (!wp_backTopBtn) {
      wp_backTopBtn = document.createElement('button');
      wp_backTopBtn.id = 'wp_backTop';
      wp_backTopBtn.className = 'wp_backTop';
      wp_backTopBtn.title = '返回顶部';
      wp_backTopBtn.textContent = '↑';
      document.body.appendChild(wp_backTopBtn);
    }
    wp_backTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    const wp_onScroll = () => {
      const wp_top = window.scrollY || document.documentElement.scrollTop;
      if (wp_bar) wp_bar.classList.toggle('wp_scrolled', wp_top > 12);
      wp_backTopBtn.classList.toggle('wp_show', wp_top > 480);
    };
    window.addEventListener('scroll', wp_onScroll, { passive: true });
    wp_onScroll();
  }

  function wp_initReveal() {
    const wp_items = document.querySelectorAll('.wp_fadeUp');
    if (!wp_items.length) return;
    if (!('IntersectionObserver' in window)) {
      wp_items.forEach((wp_el) => wp_el.classList.add('wp_in'));
      return;
    }
    const wp_observer = new IntersectionObserver((wp_entries) => {
      wp_entries.forEach((wp_entry) => {
        if (wp_entry.isIntersecting) {
          wp_entry.target.classList.add('wp_in');
          wp_observer.unobserve(wp_entry.target);
        }
      });
    }, { threshold: 0.12 });
    wp_items.forEach((wp_el) => wp_observer.observe(wp_el));
  }

  function wp_requireLogin() {
    const wp_user = window.wp_getUser();
    if (!wp_user) {
      location.href = window.wp_loginUrl();
      return null;
    }
    return wp_user;
  }

  function wp_bindFavButtons(wp_root) {
    wp_root.querySelectorAll('[data-fav]').forEach((wp_btn) => {
      wp_btn.addEventListener('click', async (wp_event) => {
        wp_event.preventDefault();
        const wp_user = window.wp_getUser();
        if (!wp_user) {
          wp_toast('请先登录后再收藏');
          setTimeout(() => { location.href = window.wp_loginUrl(); }, 800);
          return;
        }
        const wp_id = wp_btn.dataset.fav;
        try {
          if (wp_btn.classList.contains('wp_on')) {
            await wp_del(`/api/favorites/${wp_id}`);
            wp_btn.classList.remove('wp_on');
            wp_toast('已取消收藏');
          } else {
            await wp_post(`/api/favorites/${wp_id}`, {});
            wp_btn.classList.add('wp_on');
            wp_toast('已加入我的收藏');
          }
        } catch (wp_error) {
          wp_toast(wp_error.message);
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    wp_renderHeader();
    wp_renderFooter();
    wp_refreshUser();
    wp_initScroll();
    wp_initReveal();
  });

  window.wp_toast = wp_toast;
  window.wp_escapeHtml = wp_escapeHtml;
  window.wp_fmtPrice = wp_fmtPrice;
  window.wp_requireLogin = wp_requireLogin;
  window.wp_refreshUser = wp_refreshUser;
  window.wp_bindFavButtons = wp_bindFavButtons;
})();
