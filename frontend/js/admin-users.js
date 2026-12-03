/* 姓名：魏鹏 学号：24001011115 日期：2026-12-03 */
/* 功能：后台用户增删改查、搜索与分页 */

(function () {
  const wp_state = { page: 1, size: 8, kw: '', total: 0, list: [], editingId: null };
  const wp_mask = document.getElementById('wp_modalMask');

  function wp_openModal(item) {
    wp_state.editingId = item ? item.id : null;
    document.getElementById('wp_modalTitle').textContent = item ? '编辑用户' : '新增用户';
    const wp_username = document.getElementById('wp_f_username');
    wp_username.value = item ? item.username : '';
    wp_username.disabled = !!item;
    document.getElementById('wp_f_password').value = '';
    document.getElementById('wp_f_password').placeholder = item ? '留空则不修改密码' : '默认 wp123456';
    document.getElementById('wp_f_email').value = item ? item.email || '' : '';
    document.getElementById('wp_f_phone').value = item ? item.phone || '' : '';
    document.getElementById('wp_f_role').value = item ? item.role : 'user';
    wp_mask.classList.add('wp_show');
  }

  function wp_closeModal() {
    wp_mask.classList.remove('wp_show');
  }

  function wp_renderRows(wp_list) {
    const wp_body = document.getElementById('wp_tableBody');
    if (!wp_list.length) {
      wp_body.innerHTML = '<tr><td colspan="7" class="wp_empty">没有找到用户</td></tr>';
      return;
    }
    wp_body.innerHTML = wp_list.map((wp_item) => `
      <tr>
        <td>${wp_item.id}</td>
        <td><strong>${wp_escapeHtml(wp_item.username)}</strong></td>
        <td>${wp_escapeHtml(wp_item.email || '—')}</td>
        <td>${wp_escapeHtml(wp_item.phone || '—')}</td>
        <td>${wp_item.role === 'admin' ? '<span class="wp_badge wp_badgeAdmin">管理员</span>' : '<span class="wp_badge wp_badgeOn">普通用户</span>'}</td>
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
        if (!wp_adminConfirm('确定删除该用户吗？其收藏记录也会一并删除。')) return;
        try {
          await wp_del(`/api/admin/users/${wp_btn.dataset.del}`);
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
      const wp_data = await wp_get(`/api/admin/users?page=${wp_state.page}&size=${wp_state.size}&kw=${encodeURIComponent(wp_state.kw)}`);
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
      email: document.getElementById('wp_f_email').value.trim(),
      phone: document.getElementById('wp_f_phone').value.trim(),
      role: document.getElementById('wp_f_role').value,
      password: document.getElementById('wp_f_password').value
    };
    if (wp_body.phone && !/^1[3-9]\d{9}$/.test(wp_body.phone)) return wp_adminToast('手机号格式不正确');

    const wp_saveBtn = document.getElementById('wp_saveBtn');
    wp_saveBtn.disabled = true;
    try {
      if (wp_state.editingId) {
        await wp_put(`/api/admin/users/${wp_state.editingId}`, wp_body);
        wp_adminToast('保存成功');
      } else {
        wp_body.username = document.getElementById('wp_f_username').value.trim();
        if (!/^[A-Za-z0-9_]{3,16}$/.test(wp_body.username)) {
          wp_saveBtn.disabled = false;
          return wp_adminToast('用户名需为 3-16 位字母、数字或下划线');
        }
        await wp_post('/api/admin/users', wp_body);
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
