/* 姓名：魏鹏 学号：24001011115 日期：2026-12-03 */
/* 功能：后台商品增删改查、搜索与分页 */

(function () {
  const wp_state = { page: 1, size: 8, kw: '', total: 0, editingId: null, categories: [] };
  const wp_images = [
    'hero-cafe.jpg', 'hero-pour-over.jpg', 'brand-roastery.jpg', 'coffee-beans.jpg',
    'latte-art-cup.jpg', 'cafe-interior.jpg', 'barista-brewing.jpg', 'coffee-cup-desk.jpg',
    'roasted-beans-close.jpg', 'pour-over-kettle.jpg', 'cold-brew-glass.jpg', 'croissant-plate.jpg',
    'coffee-bag.jpg', 'cafe-counter.jpg', 'iced-latte.jpg', 'espresso-shot.jpg',
    'latte-art-golden.jpg', 'beans-and-heart-latte.jpg', 'latte-glass-flowers.jpg', 'steaming-coffee-cup.jpg'
  ];

  const wp_mask = document.getElementById('wp_modalMask');

  function wp_openModal(item) {
    wp_state.editingId = item ? item.id : null;
    document.getElementById('wp_modalTitle').textContent = item ? '编辑商品' : '新增商品';
    document.getElementById('wp_f_name').value = item ? item.name : '';
    document.getElementById('wp_f_category').value = item ? item.category_id : (wp_state.categories[0]?.id || '');
    document.getElementById('wp_f_price').value = item ? item.price : '';
    document.getElementById('wp_f_roast').value = item ? item.roast || '' : '';
    document.getElementById('wp_f_flavor').value = item ? item.flavor || '' : '';
    document.getElementById('wp_f_origin').value = item ? item.origin || '' : '';
    document.getElementById('wp_f_image').value = item ? item.image || '' : 'coffee-cup-desk.jpg';
    document.getElementById('wp_f_status').checked = item ? Number(item.status) === 1 : true;
    document.getElementById('wp_f_subtitle').value = item ? item.subtitle || '' : '';
    document.getElementById('wp_f_desc').value = item ? item.description || '' : '';
    wp_mask.classList.add('wp_show');
  }

  function wp_closeModal() {
    wp_mask.classList.remove('wp_show');
  }

  function wp_renderRows(wp_list) {
    const wp_body = document.getElementById('wp_tableBody');
    if (!wp_list.length) {
      wp_body.innerHTML = '<tr><td colspan="8" class="wp_empty">没有找到商品</td></tr>';
      return;
    }
    wp_body.innerHTML = wp_list.map((wp_item) => `
      <tr>
        <td><img class="wp_tableImg" src="../images/${wp_escapeHtml(wp_item.image)}" alt="${wp_escapeHtml(wp_item.name)}"></td>
        <td>
          <strong>${wp_escapeHtml(wp_item.name)}</strong><br>
          <small style="color: var(--wp_muted);">${wp_escapeHtml(wp_item.flavor || '')}</small>
        </td>
        <td>${wp_escapeHtml(wp_item.category_name || '—')}</td>
        <td>${wp_fmtPrice(wp_item.price)}</td>
        <td>${wp_escapeHtml(wp_item.roast || '—')}</td>
        <td>${Number(wp_item.status) === 1 ? '<span class="wp_badge wp_badgeOn">已上架</span>' : '<span class="wp_badge wp_badgeOff">已下架</span>'}</td>
        <td>${(wp_item.created_at || '').slice(0, 10)}</td>
        <td>
          <div class="wp_tableActions">
            <button type="button" data-edit="${wp_item.id}">编辑</button>
            <button type="button" class="wp_danger" data-del="${wp_item.id}">删除</button>
          </div>
        </td>
      </tr>
    `).join('');

    wp_body.querySelectorAll('[data-edit]').forEach((wp_btn) => {
      wp_btn.addEventListener('click', () => {
        const wp_item = wp_state.list.find((wp_row) => Number(wp_row.id) === Number(wp_btn.dataset.edit));
        if (wp_item) wp_openModal(wp_item);
      });
    });
    wp_body.querySelectorAll('[data-del]').forEach((wp_btn) => {
      wp_btn.addEventListener('click', async () => {
        if (!wp_adminConfirm('确定删除该商品吗？相关收藏也会一并删除。')) return;
        try {
          await wp_del(`/api/admin/products/${wp_btn.dataset.del}`);
          wp_adminToast('删除成功');
          wp_loadList();
        } catch (wp_error) {
          wp_adminToast(wp_error.message);
        }
      });
    });
  }

  function wp_renderPager(wp_totalPages) {
    const wp_pager = document.getElementById('wp_pager');
    wp_pager.innerHTML = `
      <span>共 ${wp_state.total} 条</span>
      <button type="button" data-page="${wp_state.page - 1}" ${wp_state.page <= 1 ? 'disabled' : ''}>上一页</button>
      <button type="button" class="wp_active">${wp_state.page}</button>
      <button type="button" data-page="${wp_state.page + 1}" ${wp_state.page >= wp_totalPages ? 'disabled' : ''}>下一页</button>
    `;
    wp_pager.querySelectorAll('button[data-page]').forEach((wp_btn) => {
      wp_btn.addEventListener('click', () => {
        const wp_target = Number(wp_btn.dataset.page);
        if (!wp_target || wp_target < 1 || wp_target > wp_totalPages) return;
        wp_state.page = wp_target;
        wp_loadList();
      });
    });
  }

  async function wp_loadList() {
    try {
      const wp_data = await wp_get(`/api/admin/products?page=${wp_state.page}&size=${wp_state.size}&kw=${encodeURIComponent(wp_state.kw)}`);
      wp_state.total = wp_data.total;
      wp_state.list = wp_data.list;
      wp_renderRows(wp_data.list);
      wp_renderPager(Math.max(1, Math.ceil(wp_data.total / wp_state.size)));
    } catch (wp_error) {
      document.getElementById('wp_tableBody').innerHTML =
        `<tr><td colspan="8" class="wp_empty">加载失败：${wp_escapeHtml(wp_error.message)}</td></tr>`;
    }
  }

  async function wp_loadCategories() {
    const wp_select = document.getElementById('wp_f_category');
    try {
      const wp_data = await wp_get('/api/admin/categories?page=1&size=50');
      wp_state.categories = wp_data.list;
      wp_select.innerHTML = wp_data.list
        .map((wp_item) => `<option value="${wp_item.id}">${wp_escapeHtml(wp_item.name)}</option>`)
        .join('');
    } catch (wp_error) {
      wp_select.innerHTML = '<option value="">分类加载失败</option>';
    }
  }

  async function wp_save() {
    const wp_body = {
      name: document.getElementById('wp_f_name').value.trim(),
      category_id: Number(document.getElementById('wp_f_category').value),
      price: Number(document.getElementById('wp_f_price').value),
      roast: document.getElementById('wp_f_roast').value.trim(),
      flavor: document.getElementById('wp_f_flavor').value.trim(),
      origin: document.getElementById('wp_f_origin').value.trim(),
      image: document.getElementById('wp_f_image').value.trim() || 'coffee-cup-desk.jpg',
      status: document.getElementById('wp_f_status').checked ? 1 : 0,
      subtitle: document.getElementById('wp_f_subtitle').value.trim(),
      description: document.getElementById('wp_f_desc').value.trim()
    };
    if (!wp_body.name) return wp_adminToast('请填写商品名称');
    if (!wp_body.category_id) return wp_adminToast('请选择分类');
    if (!Number.isFinite(wp_body.price) || wp_body.price < 0) return wp_adminToast('请填写合法价格');

    const wp_saveBtn = document.getElementById('wp_saveBtn');
    wp_saveBtn.disabled = true;
    try {
      if (wp_state.editingId) {
        await wp_put(`/api/admin/products/${wp_state.editingId}`, wp_body);
        wp_adminToast('保存成功');
      } else {
        await wp_post('/api/admin/products', wp_body);
        wp_adminToast('新增成功');
      }
      wp_closeModal();
      wp_loadList();
    } catch (wp_error) {
      wp_adminToast(wp_error.message);
    } finally {
      wp_saveBtn.disabled = false;
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('wp_imageList').innerHTML = wp_images
      .map((wp_name) => `<option value="${wp_name}"></option>`).join('');
    wp_loadCategories();
    wp_loadList();

    document.getElementById('wp_addBtn').addEventListener('click', () => {
      if (!wp_state.categories.length) return wp_adminToast('请先创建分类');
      wp_openModal(null);
    });
    document.getElementById('wp_modalClose').addEventListener('click', wp_closeModal);
    document.getElementById('wp_cancelBtn').addEventListener('click', wp_closeModal);
    document.getElementById('wp_saveBtn').addEventListener('click', wp_save);

    document.getElementById('wp_searchForm').addEventListener('submit', (wp_event) => {
      wp_event.preventDefault();
      wp_state.kw = document.getElementById('wp_searchKw').value.trim();
      wp_state.page = 1;
      wp_loadList();
    });
  });
})();
