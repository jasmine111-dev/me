// 姓名：魏鹏 学号：24001011115 日期：2026-12-03
// 功能：前台数据接口（分类、商品列表、详情、搜索、收藏）

const express = require('express');
const { wp_db } = require('../db');
const { wp_ok, wp_fail, wp_requireAuth, wp_pageParams } = require('../security');

const wp_router = express.Router();

wp_router.get('/categories', (req, res) => {
  const wp_list = wp_db.prepare(
    `SELECT c.id, c.name, c.slug, c.description, c.sort,
            (SELECT COUNT(*) FROM wp_products p WHERE p.category_id = c.id AND p.status = 1) AS product_count
     FROM wp_categories c ORDER BY c.sort ASC, c.id ASC`
  ).all();
  wp_ok(res, wp_list);
});

wp_router.get('/products', (req, res) => {
  const { page, size, offset } = wp_pageParams(req.query);
  const wp_category = String(req.query.category || '').trim();
  const wp_where = ['p.status = 1'];
  const wp_params = [];

  if (wp_category) {
    if (/^\d+$/.test(wp_category)) {
      wp_where.push('p.category_id = ?');
      wp_params.push(Number(wp_category));
    } else {
      wp_where.push('c.slug = ?');
      wp_params.push(wp_category);
    }
  }

  const wp_whereSql = wp_where.length ? `WHERE ${wp_where.join(' AND ')}` : '';
  const wp_total = wp_db.prepare(
    `SELECT COUNT(*) AS total FROM wp_products p JOIN wp_categories c ON c.id = p.category_id ${wp_whereSql}`
  ).get(...wp_params).total;

  const wp_list = wp_db.prepare(
    `SELECT p.id, p.category_id, p.name, p.subtitle, p.price, p.origin, p.roast, p.flavor, p.image, p.created_at,
            c.name AS category_name, c.slug AS category_slug
     FROM wp_products p JOIN wp_categories c ON c.id = p.category_id
     ${wp_whereSql}
     ORDER BY p.id ASC
     LIMIT ? OFFSET ?`
  ).all(...wp_params, size, offset);

  wp_ok(res, { total: wp_total, page, size, list: wp_list });
});

wp_router.get('/products/search', (req, res) => {
  const { page, size, offset } = wp_pageParams(req.query);
  const wp_kw = String(req.query.kw || '').trim();
  if (!wp_kw) return wp_ok(res, { total: 0, page, size, list: [] });

  const wp_like = `%${wp_kw}%`;
  const wp_whereSql = `WHERE p.status = 1 AND (p.name LIKE ? OR p.subtitle LIKE ? OR p.flavor LIKE ? OR p.origin LIKE ? OR c.name LIKE ?)`;
  const wp_params = [wp_like, wp_like, wp_like, wp_like, wp_like];

  const wp_total = wp_db.prepare(
    `SELECT COUNT(*) AS total FROM wp_products p JOIN wp_categories c ON c.id = p.category_id ${wp_whereSql}`
  ).get(...wp_params).total;

  const wp_list = wp_db.prepare(
    `SELECT p.id, p.name, p.subtitle, p.price, p.origin, p.roast, p.flavor, p.image,
            c.name AS category_name, c.slug AS category_slug
     FROM wp_products p JOIN wp_categories c ON c.id = p.category_id
     ${wp_whereSql}
     ORDER BY p.id ASC
     LIMIT ? OFFSET ?`
  ).all(...wp_params, size, offset);

  wp_ok(res, { total: wp_total, page, size, kw: wp_kw, list: wp_list });
});

wp_router.get('/products/:id', (req, res) => {
  const wp_id = Number(req.params.id);
  if (!Number.isInteger(wp_id) || wp_id <= 0) return wp_fail(res, 400, '商品 id 不合法');

  const wp_product = wp_db.prepare(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
     FROM wp_products p JOIN wp_categories c ON c.id = p.category_id
     WHERE p.id = ? AND p.status = 1`
  ).get(wp_id);
  if (!wp_product) return wp_fail(res, 404, '商品不存在或已下架');

  const wp_related = wp_db.prepare(
    `SELECT id, name, subtitle, price, flavor, image FROM wp_products
     WHERE category_id = ? AND id <> ? AND status = 1 ORDER BY RANDOM() LIMIT 3`
  ).all(wp_product.category_id, wp_id);

  wp_ok(res, { product: wp_product, related: wp_related });
});

wp_router.get('/favorites', wp_requireAuth, (req, res) => {
  const wp_list = wp_db.prepare(
    `SELECT p.id, p.name, p.subtitle, p.price, p.flavor, p.image, f.created_at AS favorite_at
     FROM wp_favorites f JOIN wp_products p ON p.id = f.product_id
     WHERE f.user_id = ? ORDER BY f.id DESC`
  ).all(req.wp_user.id);
  wp_ok(res, wp_list);
});

wp_router.post('/favorites/:productId', wp_requireAuth, (req, res) => {
  const wp_productId = Number(req.params.productId);
  const wp_product = wp_db.prepare('SELECT id FROM wp_products WHERE id = ?').get(wp_productId);
  if (!wp_product) return wp_fail(res, 404, '商品不存在');
  wp_db.prepare('INSERT OR IGNORE INTO wp_favorites (user_id, product_id) VALUES (?, ?)')
    .run(req.wp_user.id, wp_productId);
  wp_ok(res, { productId: wp_productId, favorite: true }, '已收藏');
});

wp_router.delete('/favorites/:productId', wp_requireAuth, (req, res) => {
  const wp_productId = Number(req.params.productId);
  wp_db.prepare('DELETE FROM wp_favorites WHERE user_id = ? AND product_id = ?')
    .run(req.wp_user.id, wp_productId);
  wp_ok(res, { productId: wp_productId, favorite: false }, '已取消收藏');
});

module.exports = wp_router;
