/* 姓名：魏鹏 学号：24001011115 日期：2026-12-03 */
/* 功能：后台分类增删改查、搜索与分页 */

(function () {
  const wp_state = { page: 1, size: 8, kw: '', total: 0, list: [], editingId: null };
  const wp_mask = document.getElementById('wp_modalMask');

  function wp_openModal(item) {
    wp_state.editingId = item ? item.id : null;
    document.getElementById('wp_modalTitle').textContent = item ? '编辑分类' : '新增分类';
    document.getElementById('wp_f_name').value = item ? item.name : '';
    document.getElementById('wp_f_slug').value = item ? item.slug : '';
    document.getElementById('wp_f_desc').value = item ? item.description || '' : '';
    document.getElementById('wp_f_sort').value = item ? item.sort : 0;
    wp_mask.classList.add('wp_show');
  }

  function wp_closeModal() {
    wp_mask.classList.remove('wp_show');
  }

  function wp_renderRows(wp_list) {
    const wp_body = document.getElementById('wp_tableBody');
    if (!wp_list.length) {
      wp_body.innerHTML = '<tr><td colspan="7" class="wp_empty">没有找到分类</td></tr>';
      return;
    }
    wp_body.innerHTML = wp_list.map((wp_item) => `
      <tr>
        <td>${wp_item.id}</td>
        <td><strong>${wp_escapeHtml(wp_item.name)}</strong></td>
        <td><code>${wp_escapeHtml(wp_item.slug)}</code></td>
        <td style="max-width: 320px; color: var(--wp_muted);">${wp_escapeHtml(wp_item.description || '—')}</td>
        <td>${wp_item.sort}</td>
        <td>${wp_item.product_count}</td>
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
        if (!wp_adminConfirm('确定删除该分类吗？分类下存在商品时无法删除。')) return;
        try {
          await wp_del(`/api/admin/categories/${wp_btn.dataset.del}`);
          wp_adminToast('删除成功');
          wp_loadList();
        } catch (wp_error) {
          wp_adminToast(wp_error.message);
        }
      });
    });
  }

  function wp_renderPager(wp_totalPages) {
    document.getElementById('wp_pager').innerHTML = `
      <span>共 ${wp_state.total} 条</span>
      <button type="button" data-page="${wp_state.page - 1}" ${wp_state.page <= 1 ? 'disabled' : ''}>上一页</button>
      <button type="button" class="wp_active">${wp_state.page}</button>
      <button type="button" data-page="${wp_state.page + 1}" ${wp_state.page >= wp_totalPages ? 'disabled' : ''}>下一页</button>
    `;
    document.getElementById('wp_pager').querySelectorAll('button[data-page]').forEach((wp_btn) => {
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
      const wp_data = await wp_get(`/api/admin/categories?page=${wp_state.page}&size=${wp_state.size}&kw=${encodeURIComponent(wp_state.kw)}`);
      wp_state.total = wp_data.total;
      wp_state.list = wp_data.list;
      wp_renderRows(wp_data.list);
      wp_renderPager(Math.max(1, Math.ceil(wp_data.total / wp_state.size)));
    } catch (wp_error) {
      document.getElementById('wp_tableBody').innerHTML =
        `<tr><td colspan="7" class="wp_empty">加载失败：${wp_escapeHtml(wp_error.message)}</td></tr>`;
    }
  }

  async function wp_save() {
    const wp_body = {
      name: document.getElementById('wp_f_name').value.trim(),
      slug: document.getElementById('wp_f_slug').value.trim(),
      description: document.getElementById('wp_f_desc').value.trim(),
      sort: Number(document.getElementById('wp_f_sort').value) || 0
    };
    if (!wp_body.name || !wp_body.slug) return wp_adminToast('请填写分类名称与 slug');
    if (!/^[a-z0-9-]+$/.test(wp_body.slug)) return wp_adminToast('slug 只能包含小写字母、数字与短横线');

    const wp_saveBtn = document.getElementById('wp_saveBtn');
    wp_saveBtn.disabled = true;
    try {
      if (wp_state.editingId) {
        await wp_put(`/api/admin/categories/${wp_state.editingId}`, wp_body);
        wp_adminToast('保存成功');
      } else {
        await wp_post('/api/admin/categories', wp_body);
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
    wp_loadList();
    document.getElementById('wp_addBtn').addEventListener('click', () => wp_openModal(null));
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
