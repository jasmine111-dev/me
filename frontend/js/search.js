/* 姓名：魏鹏 学号：24001011115 日期：2026-12-03 */
/* 功能：搜索结果页关键词检索、搜索历史与分页 */

(function () {
  const wp_pageSize = 8;
  const wp_params = new URLSearchParams(location.search);
  const wp_state = {
    kw: (wp_params.get('kw') || '').trim(),
    page: Math.max(1, Number(wp_params.get('page')) || 1)
  };

  function wp_readHistory() {
    try {
      return JSON.parse(localStorage.getItem('wp_search_history') || '[]');
    } catch {
      return [];
    }
  }

  function wp_writeHistory(wp_kw) {
    if (!wp_kw) return;
    const wp_list = wp_readHistory().filter((wp_item) => wp_item !== wp_kw);
    wp_list.unshift(wp_kw);
    localStorage.setItem('wp_search_history', JSON.stringify(wp_list.slice(0, 8)));
    wp_renderHistory();
  }

  function wp_renderHistory() {
    const wp_list = wp_readHistory();
    const wp_mount = document.getElementById('wp_historyChips');
    const wp_wrap = document.getElementById('wp_historyWrap');
    if (!wp_list.length) {
      wp_wrap.style.display = 'none';
      return;
    }
    wp_wrap.style.display = 'block';
    wp_mount.innerHTML = wp_list
      .map((wp_kw) => `<button class="wp_historyChip" type="button" data-kw="${wp_escapeHtml(wp_kw)}">${wp_escapeHtml(wp_kw)}</button>`)
      .join('');
    wp_mount.querySelectorAll('[data-kw]').forEach((wp_btn) => {
      wp_btn.addEventListener('click', () => {
        document.getElementById('wp_searchKw').value = wp_btn.dataset.kw;
        wp_doSearch(wp_btn.dataset.kw, 1);
      });
    });
  }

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
    const wp_pager = document.getElementById('wp_searchPager');
    if (wp_totalPages <= 1) {
      wp_pager.innerHTML = '';
      return;
    }
    wp_pager.innerHTML = `
      <button type="button" data-page="${wp_state.page - 1}" ${wp_state.page === 1 ? 'disabled' : ''}>上一页</button>
      <span style="padding: 0 10px;">第 ${wp_state.page} / ${wp_totalPages} 页</span>
      <button type="button" data-page="${wp_state.page + 1}" ${wp_state.page === wp_totalPages ? 'disabled' : ''}>下一页</button>
    `;
    wp_pager.querySelectorAll('button[data-page]').forEach((wp_btn) => {
      wp_btn.addEventListener('click', () => {
        const wp_target = Number(wp_btn.dataset.page);
        if (!wp_target || wp_target < 1 || wp_target > wp_totalPages) return;
        wp_doSearch(wp_state.kw, wp_target);
      });
    });
  }

  async function wp_doSearch(wp_kw, wp_page) {
    wp_state.kw = wp_kw;
    wp_state.page = wp_page;
    const wp_grid = document.getElementById('wp_searchGrid');
    const wp_title = document.getElementById('wp_searchTitle');
    const wp_count = document.getElementById('wp_searchCount');

    const wp_query = new URLSearchParams();
    wp_query.set('kw', wp_kw);
    if (wp_page > 1) wp_query.set('page', String(wp_page));
    history.replaceState(null, '', `search.html?${wp_query.toString()}`);
    wp_writeHistory(wp_kw);

    wp_title.textContent = `“${wp_kw}” 的搜索结果`;
    wp_grid.innerHTML = '<div class="wp_empty">正在搜索…</div>';
    wp_count.textContent = '';

    try {
      const wp_data = await wp_get(`/api/products/search?kw=${encodeURIComponent(wp_kw)}&page=${wp_page}&size=${wp_pageSize}`);
      wp_count.textContent = `共 ${wp_data.total} 个结果`;
      if (!wp_data.list.length) {
        wp_grid.innerHTML = '<div class="wp_empty">没有找到相关咖啡，换个关键词试试：耶加雪菲 / 拿铁 / 冷萃</div>';
        wp_renderPager(0);
        return;
      }
      wp_grid.innerHTML = wp_data.list.map(wp_cardHtml).join('');
      window.wp_bindFavButtons(wp_grid);
      wp_renderPager(Math.max(1, Math.ceil(wp_data.total / wp_pageSize)));
    } catch (wp_error) {
      wp_grid.innerHTML = `<div class="wp_empty">搜索失败：${wp_escapeHtml(wp_error.message)}</div>`;
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const wp_input = document.getElementById('wp_searchKw');
    wp_input.value = wp_state.kw;
    wp_renderHistory();

    document.getElementById('wp_searchForm').addEventListener('submit', (wp_event) => {
      wp_event.preventDefault();
      const wp_kw = wp_input.value.trim();
      if (!wp_kw) {
        wp_toast('请输入搜索关键词');
        return;
      }
      wp_doSearch(wp_kw, 1);
    });

    if (wp_state.kw) wp_doSearch(wp_state.kw, wp_state.page);
  });
})();
