/* 姓名：魏鹏 学号：24001011115 日期：2026-12-03 */
/* 功能：详情页 URL 传参取 id、收藏、最近浏览与相关推荐 */

(function () {
  const wp_id = Number(new URLSearchParams(location.search).get('id'));
  let wp_product = null;
  let wp_isFav = false;

  function wp_renderProduct(wp_data) {
    const wp_item = wp_data.product;
    wp_product = wp_item;
    document.title = `${wp_item.name} · BLUE CUP 蓝杯咖啡`;
    document.getElementById('wp_crumbName').textContent = wp_item.name;
    document.getElementById('wp_detailImg').src = `images/${wp_item.image}`;
    document.getElementById('wp_detailImg').alt = wp_item.name;
    document.getElementById('wp_detailCategory').textContent = wp_item.category_name || 'Coffee';
    document.getElementById('wp_detailName').textContent = wp_item.name;
    document.getElementById('wp_detailSub').textContent = wp_item.subtitle || '';
    document.getElementById('wp_detailPrice').textContent = wp_fmtPrice(wp_item.price);
    document.getElementById('wp_detailDesc').textContent = wp_item.description || '这款咖啡暂无更多描述。';

    const wp_specs = [
      ['产地', wp_item.origin || '—'],
      ['烘焙度', wp_item.roast || '—'],
      ['风味', wp_item.flavor || '—'],
      ['规格', '现点现做 / 堂食与外带'],
      ['上架时间', (wp_item.created_at || '').slice(0, 10)]
    ];
    document.getElementById('wp_detailSpecs').innerHTML = wp_specs
      .map(([wp_key, wp_value]) => `<dt>${wp_escapeHtml(wp_key)}</dt><dd>${wp_escapeHtml(wp_value)}</dd>`)
      .join('');

    const wp_tags = String(wp_item.flavor || '').split(/[、,，]/).filter(Boolean);
    document.getElementById('wp_detailTags').innerHTML = wp_tags
      .map((wp_tag) => `<span class="wp_tag">${wp_escapeHtml(wp_tag.trim())}</span>`)
      .join('');

    const wp_relatedGrid = document.getElementById('wp_relatedGrid');
    if (wp_data.related.length) {
      wp_relatedGrid.innerHTML = wp_data.related.map((wp_rel) => `
        <article class="wp_card">
          <a class="wp_cardMedia" href="detail.html?id=${wp_rel.id}">
            <img src="images/${wp_escapeHtml(wp_rel.image)}" alt="${wp_escapeHtml(wp_rel.name)}">
          </a>
          <div class="wp_cardBody">
            <h3 class="wp_cardTitle"><a href="detail.html?id=${wp_rel.id}">${wp_escapeHtml(wp_rel.name)}</a></h3>
            <p class="wp_cardSub">${wp_escapeHtml(wp_rel.flavor || '')}</p>
            <div class="wp_cardMeta">
              <span class="wp_price">${wp_fmtPrice(wp_rel.price)}</span>
              <a class="wp_linkMore" href="detail.html?id=${wp_rel.id}">查看详情</a>
            </div>
          </div>
        </article>
      `).join('');
    } else {
      wp_relatedGrid.innerHTML = '<div class="wp_empty">暂无相关推荐</div>';
    }

    wp_recordRecent(wp_item);
  }

  function wp_recordRecent(wp_item) {
    let wp_list = [];
    try {
      wp_list = JSON.parse(localStorage.getItem('wp_recent') || '[]');
    } catch {
      wp_list = [];
    }
    wp_list = wp_list.filter((wp_row) => Number(wp_row.id) !== Number(wp_item.id));
    wp_list.unshift({
      id: wp_item.id,
      name: wp_item.name,
      price: wp_item.price,
      image: wp_item.image,
      time: Date.now()
    });
    localStorage.setItem('wp_recent', JSON.stringify(wp_list.slice(0, 8)));
  }

  async function wp_initFav() {
    const wp_btn = document.getElementById('wp_detailFav');
    const wp_user = window.wp_getUser();

    if (wp_user) {
      try {
        const wp_list = await wp_get('/api/favorites');
        wp_isFav = wp_list.some((wp_row) => Number(wp_row.id) === wp_id);
      } catch {
        wp_isFav = false;
      }
    }
    wp_btn.classList.toggle('wp_on', wp_isFav);
    if (wp_isFav) wp_btn.innerHTML = '<i class="iconfont icon-dianzan_huaban1"></i> 已收藏';

    wp_btn.addEventListener('click', async () => {
      if (!window.wp_getUser()) {
        wp_toast('请先登录后再收藏');
        setTimeout(() => { location.href = window.wp_loginUrl(); }, 800);
        return;
      }
      try {
        if (wp_isFav) {
          await wp_del(`/api/favorites/${wp_id}`);
          wp_isFav = false;
          wp_btn.innerHTML = '<i class="iconfont icon-dianzan"></i> 收藏这一杯';
          wp_toast('已取消收藏');
        } else {
          await wp_post(`/api/favorites/${wp_id}`, {});
          wp_isFav = true;
          wp_btn.innerHTML = '<i class="iconfont icon-dianzan_huaban1"></i> 已收藏';
          wp_toast('已加入我的收藏');
        }
        wp_btn.classList.toggle('wp_on', wp_isFav);
      } catch (wp_error) {
        wp_toast(wp_error.message);
      }
    });
  }

  async function wp_init() {
    if (!Number.isInteger(wp_id) || wp_id <= 0) {
      document.getElementById('wp_detailName').textContent = '商品不存在';
      document.getElementById('wp_detailSub').textContent = 'URL 中缺少合法的 id 参数，请从菜单列表进入。';
      return;
    }
    try {
      const wp_data = await wp_get(`/api/products/${wp_id}`);
      wp_renderProduct(wp_data);
      wp_initFav();
    } catch (wp_error) {
      document.getElementById('wp_detailName').textContent = '商品不存在或已下架';
      document.getElementById('wp_detailSub').textContent = wp_error.message;
      document.getElementById('wp_detailDesc').textContent = '该商品可能已被管理员删除，请返回菜单重新选择。';
    }
  }

  document.addEventListener('DOMContentLoaded', wp_init);
})();
