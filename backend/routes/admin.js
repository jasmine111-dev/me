// 姓名：魏鹏 学号：24001011115 日期：2026-12-03
// 功能：管理端接口（商品、分类、用户 CRUD 与仪表盘统计），全部需要管理员 token

const express = require('express');
const { wp_db } = require('../db');
const {
  wp_ok,
  wp_fail,
  wp_requireAdmin,
  wp_pageParams,
  wp_hashPassword
} = require('../security');

const wp_router = express.Router();
wp_router.use(wp_requireAdmin);

/* ==================== 商品管理 ==================== */

wp_router.get('/products', (req, res) => {
  const { page, size, offset } = wp_pageParams(req.query);
  const wp_kw = String(req.query.kw || '').trim();
  const wp_where = [];
  const wp_params = [];
  if (wp_kw) {
    wp_where.push('(p.name LIKE ? OR p.origin LIKE ? OR p.flavor LIKE ?)');
    wp_params.push(`%${wp_kw}%`, `%${wp_kw}%`, `%${wp_kw}%`);
  }
  const wp_whereSql = wp_where.length ? `WHERE ${wp_where.join(' AND ')}` : '';
  const wp_total = wp_db.prepare(`SELECT COUNT(*) AS total FROM wp_products p ${wp_whereSql}`)
    .get(...wp_params).total;
  const wp_list = wp_db.prepare(
    `SELECT p.*, c.name AS category_name FROM wp_products p
     LEFT JOIN wp_categories c ON c.id = p.category_id
     ${wp_whereSql} ORDER BY p.id DESC LIMIT ? OFFSET ?`
  ).all(...wp_params, size, offset);
  wp_ok(res, { total: wp_total, page, size, list: wp_list });
});

wp_router.post('/products', (req, res) => {
  const body = req.body || {};
  const wp_name = String(body.name || '').trim();
  const wp_categoryId = Number(body.category_id);
  const wp_price = Number(body.price);
  if (!wp_name) return wp_fail(res, 400, '商品名称不能为空');
  if (!wp_categoryId) return wp_fail(res, 400, '请选择商品分类');
  if (!Number.isFinite(wp_price) || wp_price < 0) return wp_fail(res, 400, '价格不合法');

  const wp_result = wp_db.prepare(
    `INSERT INTO wp_products (category_id, name, subtitle, description, price, origin, roast, flavor, image, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    wp_categoryId,
    wp_name,
    String(body.subtitle || ''),
    String(body.description || ''),
    wp_price,
    String(body.origin || ''),
    String(body.roast || ''),
    String(body.flavor || ''),
    String(body.image || 'coffee-cup-desk.jpg'),
    body.status ? 1 : 0
  );
  wp_ok(res, { id: Number(wp_result.lastInsertRowid) }, '新增成功');
});

wp_router.put('/products/:id', (req, res) => {
  const wp_id = Number(req.params.id);
  const wp_exists = wp_db.prepare('SELECT id FROM wp_products WHERE id = ?').get(wp_id);
  if (!wp_exists) return wp_fail(res, 404, '商品不存在');

  const body = req.body || {};
  const wp_name = String(body.name || '').trim();
  const wp_categoryId = Number(body.category_id);
  const wp_price = Number(body.price);
  if (!wp_name) return wp_fail(res, 400, '商品名称不能为空');
  if (!wp_categoryId) return wp_fail(res, 400, '请选择商品分类');
  if (!Number.isFinite(wp_price) || wp_price < 0) return wp_fail(res, 400, '价格不合法');

  wp_db.prepare(
    `UPDATE wp_products SET category_id = ?, name = ?, subtitle = ?, description = ?, price = ?,
       origin = ?, roast = ?, flavor = ?, image = ?, status = ? WHERE id = ?`
  ).run(
    wp_categoryId,
    wp_name,
    String(body.subtitle || ''),
    String(body.description || ''),
    wp_price,
    String(body.origin || ''),
    String(body.roast || ''),
    String(body.flavor || ''),
    String(body.image || 'coffee-cup-desk.jpg'),
    body.status ? 1 : 0,
    wp_id
  );
  wp_ok(res, { id: wp_id }, '保存成功');
});

wp_router.delete('/products/:id', (req, res) => {
  const wp_id = Number(req.params.id);
  const wp_exists = wp_db.prepare('SELECT id FROM wp_products WHERE id = ?').get(wp_id);
  if (!wp_exists) return wp_fail(res, 404, '商品不存在');
  wp_db.prepare('DELETE FROM wp_favorites WHERE product_id = ?').run(wp_id);
  wp_db.prepare('DELETE FROM wp_products WHERE id = ?').run(wp_id);
  wp_ok(res, { id: wp_id }, '删除成功');
});

/* ==================== 分类管理 ==================== */

wp_router.get('/categories', (req, res) => {
  const { page, size, offset } = wp_pageParams(req.query);
  const wp_kw = String(req.query.kw || '').trim();
  const wp_whereSql = wp_kw ? 'WHERE c.name LIKE ? OR c.slug LIKE ?' : '';
  const wp_params = wp_kw ? [`%${wp_kw}%`, `%${wp_kw}%`] : [];
  const wp_total = wp_db.prepare(`SELECT COUNT(*) AS total FROM wp_categories c ${wp_whereSql}`)
    .get(...wp_params).total;
  const wp_list = wp_db.prepare(
    `SELECT c.*, (SELECT COUNT(*) FROM wp_products p WHERE p.category_id = c.id) AS product_count
     FROM wp_categories c ${wp_whereSql} ORDER BY c.sort ASC, c.id ASC LIMIT ? OFFSET ?`
  ).all(...wp_params, size, offset);
  wp_ok(res, { total: wp_total, page, size, list: wp_list });
});

wp_router.post('/categories', (req, res) => {
  const body = req.body || {};
  const wp_name = String(body.name || '').trim();
  const wp_slug = String(body.slug || '').trim();
  if (!wp_name || !wp_slug) return wp_fail(res, 400, '分类名称与 slug 不能为空');
  if (!/^[a-z0-9-]+$/.test(wp_slug)) return wp_fail(res, 400, 'slug 只能包含小写字母、数字与短横线');
  const wp_dup = wp_db.prepare('SELECT id FROM wp_categories WHERE slug = ?').get(wp_slug);
  if (wp_dup) return wp_fail(res, 400, 'slug 已存在');

  const wp_result = wp_db.prepare(
    'INSERT INTO wp_categories (name, slug, description, sort) VALUES (?, ?, ?, ?)'
  ).run(wp_name, wp_slug, String(body.description || ''), Number(body.sort) || 0);
  wp_ok(res, { id: Number(wp_result.lastInsertRowid) }, '新增成功');
});

wp_router.put('/categories/:id', (req, res) => {
  const wp_id = Number(req.params.id);
  const wp_exists = wp_db.prepare('SELECT id FROM wp_categories WHERE id = ?').get(wp_id);
  if (!wp_exists) return wp_fail(res, 404, '分类不存在');

  const body = req.body || {};
  const wp_name = String(body.name || '').trim();
  const wp_slug = String(body.slug || '').trim();
  if (!wp_name || !wp_slug) return wp_fail(res, 400, '分类名称与 slug 不能为空');
  if (!/^[a-z0-9-]+$/.test(wp_slug)) return wp_fail(res, 400, 'slug 只能包含小写字母、数字与短横线');
  const wp_dup = wp_db.prepare('SELECT id FROM wp_categories WHERE slug = ? AND id <> ?').get(wp_slug, wp_id);
  if (wp_dup) return wp_fail(res, 400, 'slug 已被其他分类使用');

  wp_db.prepare('UPDATE wp_categories SET name = ?, slug = ?, description = ?, sort = ? WHERE id = ?')
    .run(wp_name, wp_slug, String(body.description || ''), Number(body.sort) || 0, wp_id);
  wp_ok(res, { id: wp_id }, '保存成功');
});

wp_router.delete('/categories/:id', (req, res) => {
  const wp_id = Number(req.params.id);
  const wp_used = wp_db.prepare('SELECT COUNT(*) AS total FROM wp_products WHERE category_id = ?')
    .get(wp_id).total;
  if (wp_used > 0) return wp_fail(res, 400, `该分类下还有 ${wp_used} 个商品，无法删除`);
  const wp_result = wp_db.prepare('DELETE FROM wp_categories WHERE id = ?').run(wp_id);
  if (!wp_result.changes) return wp_fail(res, 404, '分类不存在');
  wp_ok(res, { id: wp_id }, '删除成功');
});

/* ==================== 用户管理 ==================== */

wp_router.get('/users', (req, res) => {
  const { page, size, offset } = wp_pageParams(req.query);
  const wp_kw = String(req.query.kw || '').trim();
  const wp_whereSql = wp_kw ? 'WHERE username LIKE ? OR email LIKE ? OR phone LIKE ?' : '';
  const wp_params = wp_kw ? [`%${wp_kw}%`, `%${wp_kw}%`, `%${wp_kw}%`] : [];
  const wp_total = wp_db.prepare(`SELECT COUNT(*) AS total FROM wp_users ${wp_whereSql}`)
    .get(...wp_params).total;
  const wp_list = wp_db.prepare(
    `SELECT id, username, email, phone, role, created_at FROM wp_users
     ${wp_whereSql} ORDER BY id ASC LIMIT ? OFFSET ?`
  ).all(...wp_params, size, offset);
  wp_ok(res, { total: wp_total, page, size, list: wp_list });
});

wp_router.post('/users', (req, res) => {
  const body = req.body || {};
  const wp_username = String(body.username || '').trim();
  if (!/^[A-Za-z0-9_]{3,16}$/.test(wp_username)) return wp_fail(res, 400, '用户名需为 3-16 位字母、数字或下划线');
  const wp_dup = wp_db.prepare('SELECT id FROM wp_users WHERE username = ?').get(wp_username);
  if (wp_dup) return wp_fail(res, 400, '用户名已存在');

  const wp_password = String(body.password || 'wp123456');
  if (wp_password.length < 6) return wp_fail(res, 400, '密码长度不少于 6 位');
  const wp_role = body.role === 'admin' ? 'admin' : 'user';

  const wp_result = wp_db.prepare(
    'INSERT INTO wp_users (username, password_hash, email, phone, role) VALUES (?, ?, ?, ?, ?)'
  ).run(wp_username, wp_hashPassword(wp_password), String(body.email || ''), String(body.phone || ''), wp_role);
  wp_ok(res, { id: Number(wp_result.lastInsertRowid) }, '新增成功');
});

wp_router.put('/users/:id', (req, res) => {
  const wp_id = Number(req.params.id);
  const wp_user = wp_db.prepare('SELECT id, username FROM wp_users WHERE id = ?').get(wp_id);
  if (!wp_user) return wp_fail(res, 404, '用户不存在');

  const body = req.body || {};
  const wp_email = String(body.email || '');
  const wp_phone = String(body.phone || '');
  const wp_role = body.role === 'admin' ? 'admin' : 'user';

  if (wp_id === req.wp_user.id && wp_role !== 'admin') {
    return wp_fail(res, 400, '不能取消当前登录账号的管理员角色');
  }

  wp_db.prepare('UPDATE wp_users SET email = ?, phone = ?, role = ? WHERE id = ?')
    .run(wp_email, wp_phone, wp_role, wp_id);

  const wp_password = String(body.password || '');
  if (wp_password) {
    if (wp_password.length < 6) return wp_fail(res, 400, '密码长度不少于 6 位');
    wp_db.prepare('UPDATE wp_users SET password_hash = ? WHERE id = ?')
      .run(wp_hashPassword(wp_password), wp_id);
  }
  wp_ok(res, { id: wp_id }, '保存成功');
});

wp_router.delete('/users/:id', (req, res) => {
  const wp_id = Number(req.params.id);
  if (wp_id === req.wp_user.id) return wp_fail(res, 400, '不能删除当前登录账号');
  const wp_exists = wp_db.prepare('SELECT id FROM wp_users WHERE id = ?').get(wp_id);
  if (!wp_exists) return wp_fail(res, 404, '用户不存在');
  wp_db.prepare('DELETE FROM wp_favorites WHERE user_id = ?').run(wp_id);
  wp_db.prepare('DELETE FROM wp_users WHERE id = ?').run(wp_id);
  wp_ok(res, { id: wp_id }, '删除成功');
});

/* ==================== 仪表盘统计 ==================== */

wp_router.get('/stats/overview', (req, res) => {
  const wp_productCount = wp_db.prepare('SELECT COUNT(*) AS total FROM wp_products').get().total;
  const wp_categoryCount = wp_db.prepare('SELECT COUNT(*) AS total FROM wp_categories').get().total;
  const wp_userCount = wp_db.prepare('SELECT COUNT(*) AS total FROM wp_users').get().total;
  const wp_favoriteCount = wp_db.prepare('SELECT COUNT(*) AS total FROM wp_favorites').get().total;

  const wp_categoryStats = wp_db.prepare(
    `SELECT c.name, COUNT(p.id) AS value FROM wp_categories c
     LEFT JOIN wp_products p ON p.category_id = c.id
     GROUP BY c.id ORDER BY c.sort ASC`
  ).all();

  const wp_recentRows = wp_db.prepare(
    `SELECT substr(created_at, 1, 10) AS date, COUNT(*) AS value FROM wp_users
     WHERE created_at >= datetime('now', 'localtime', '-6 days')
     GROUP BY date ORDER BY date ASC`
  ).all();
  const wp_recentMap = new Map(wp_recentRows.map((wp_row) => [wp_row.date, wp_row.value]));
  const wp_recentUsers = [];
  const wp_now = new Date();
  for (let i = 6; i >= 0; i -= 1) {
    const wp_day = new Date(wp_now.getFullYear(), wp_now.getMonth(), wp_now.getDate() - i);
    const wp_key = `${wp_day.getFullYear()}-${String(wp_day.getMonth() + 1).padStart(2, '0')}-${String(wp_day.getDate()).padStart(2, '0')}`;
    wp_recentUsers.push({ date: wp_key.slice(5), value: wp_recentMap.get(wp_key) || 0 });
  }

  wp_ok(res, {
    productCount: wp_productCount,
    categoryCount: wp_categoryCount,
    userCount: wp_userCount,
    favoriteCount: wp_favoriteCount,
    categoryStats: wp_categoryStats,
    recentUsers: wp_recentUsers
  });
});

module.exports = wp_router;
