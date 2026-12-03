/* 姓名：魏鹏 学号：24001011115 日期：2026-12-03 */
/* 功能：菜单列表页分类筛选、接口分页与搜索入口 */

(function () {
  const wp_pageSize = 8;
  const wp_query = new URLSearchParams(location.search);
  const wp_state = {
    category: wp_query.get('category') || '',
    page: Math.max(1, Number(wp_query.get('page')) || 1),
    total: 0
  };

  function wp_cardHtml(item) {
    return `
      <article class="wp_card">
        <a class="wp_cardMedia" href="detail.html?id=${item.id}">
          <img src="images/${wp_escapeHtml(item.image)}" alt="${wp_escapeHtml(item.name)}">
          <span class="wp_cardBadge">${wp_escapeHtml(item.category_name || '')}</span>
        </a>
        <button class="wp_cardFav" type="button" data-fav="${item.id}" title="收藏">
          <i class="iconfont icon-dianzan"></i>
        </button>
        <div class="wp_cardBody">
          <h3 class="wp_cardTitle"><a href="detail.html?id=${item.id}">${wp_escapeHtml(item.name)}</a></h3>
          <p class="wp_cardSub">${wp_escapeHtml(item.subtitle || '')}</p>
          <p class="wp_cardSub">${wp_escapeHtml(item.flavor || '')}</p>
          <div class="wp_cardMeta">
            <span class="wp_price">${wp_fmtPrice(item.price)}</span>
            <a class="wp_linkMore" href="detail.html?id=${item.id}">查看详情</a>
          </div>
        </div>
      </article>
    `;
  }

  function wp_renderPager(wp_totalPages) {
    const wp_pager = document.getElementById('wp_pager');
    if (wp_totalPages <= 1) {
      wp_pager.innerHTML = `<span class="wp_empty" style="padding:0;">共 ${wp_state.total} 款商品</span>`;
      return;
    }
    const wp_parts = [];
    wp_parts.push(`<button type="button" data-page="${wp_state.page - 1}" ${wp_state.page === 1 ? 'disabled' : ''}>上一页</button>`);
    const wp_start = Math.max(1, wp_state.page - 2);
    const wp_end = Math.min(wp_totalPages, wp_start + 4);
    for (let wp_i = wp_start; wp_i <= wp_end; wp_i += 1) {
      wp_parts.push(`<button type="button" data-page="${wp_i}" class="${wp_i === wp_state.page ? 'wp_active' : ''}">${wp_i}</button>`);
    }
    wp_parts.push(`<button type="button" data-page="${wp_state.page + 1}" ${wp_state.page === wp_totalPages ? 'disabled' : ''}>下一页</button>`);
    wp_pager.innerHTML = wp_parts.join('');
    wp_pager.querySelectorAll('button[data-page]').forEach((wp_btn) => {
      wp_btn.addEventListener('click', () => {
        const wp_target = Number(wp_btn.dataset.page);
        if (!wp_target || wp_target < 1 || wp_target > wp_totalPages || wp_target === wp_state.page) return;
        wp_state.page = wp_target;
        wp_loadProducts(true);
      });
    });
  }

  async function wp_loadProducts(wp_scroll) {
    const wp_grid = document.getElementById('wp_listGrid');
    wp_grid.innerHTML = '<div class="wp_empty">正在加载菜单…</div>';
    try {
      const wp_url = `/api/products?page=${wp_state.page}&size=${wp_pageSize}${wp_state.category ? `&category=${encodeURIComponent(wp_state.category)}` : ''}`;
      const wp_data = await wp_get(wp_url);
      wp_state.total = wp_data.total;
      if (!wp_data.list.length) {
        wp_grid.innerHTML = '<div class="wp_empty">该分类暂无在售商品</div>';
        wp_renderPager(0);
        return;
      }
      wp_grid.innerHTML = wp_data.list.map(wp_cardHtml).join('');
      window.wp_bindFavButtons(wp_grid);
      wp_renderPager(Math.max(1, Math.ceil(wp_data.total / wp_pageSize)));

      const wp_params = new URLSearchParams();
      if (wp_state.category) wp_params.set('category', wp_state.category);
      if (wp_state.page > 1) wp_params.set('page', String(wp_state.page));
      const wp_search = wp_params.toString();
      history.replaceState(null, '', `list.html${wp_search ? `?${wp_search}` : ''}`);

      if (wp_scroll) {
        document.querySelector('.wp_toolbar').scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } catch (wp_error) {
      wp_grid.innerHTML = `<div class="wp_empty">菜单加载失败：${wp_escapeHtml(wp_error.message)}</div>`;
    }
  }

  async function wp_loadTabs() {
    const wp_tabs = document.getElementById('wp_listTabs');
    try {
      const wp_categories = await wp_get('/api/categories');
      wp_tabs.innerHTML = [
        `<button class="wp_tab${wp_state.category ? '' : ' wp_active'}" type="button" data-slug="">全部</button>`,
        ...wp_categories.map((wp_item) => `<button class="wp_tab${wp_state.category === wp_item.slug ? ' wp_active' : ''}" type="button" data-slug="${wp_escapeHtml(wp_item.slug)}">${wp_escapeHtml(wp_item.name)}</button>`)
      ].join('');
      wp_tabs.addEventListener('click', (wp_event) => {
        const wp_tab = wp_event.target.closest('.wp_tab');
        if (!wp_tab) return;
        wp_tabs.querySelectorAll('.wp_tab').forEach((wp_el) => wp_el.classList.remove('wp_active'));
        wp_tab.classList.add('wp_active');
        wp_state.category = wp_tab.dataset.slug;
        wp_state.page = 1;
        wp_loadProducts(true);
      });
    } catch (wp_error) {
      wp_tabs.innerHTML = `<span class="wp_empty">分类加载失败：${wp_escapeHtml(wp_error.message)}</span>`;
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    wp_loadTabs();
    wp_loadProducts(false);
    document.getElementById('wp_listSearchForm').addEventListener('submit', (wp_event) => {
      wp_event.preventDefault();
      const wp_kw = document.getElementById('wp_listSearch').value.trim();
      location.href = wp_kw ? `search.html?kw=${encodeURIComponent(wp_kw)}` : 'search.html';
    });
  });
})();
