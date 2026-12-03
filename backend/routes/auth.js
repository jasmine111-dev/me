// 姓名：魏鹏 学号：24001011115 日期：2026-12-03
// 功能：登录、注册、验证码与当前用户接口

const express = require('express');
const { wp_db } = require('../db');
const { wp_createCaptcha, wp_checkCaptcha } = require('../captcha');
const {
  wp_hashPassword,
  wp_verifyPassword,
  wp_signToken,
  wp_ok,
  wp_fail,
  wp_requireAuth
} = require('../security');

const wp_router = express.Router();

wp_router.get('/captcha', (req, res) => {
  wp_ok(res, wp_createCaptcha());
});

wp_router.post('/register', (req, res) => {
  const body = req.body || {};
  const wp_username = String(body.username || '').trim();
  const wp_password = String(body.password || '');
  const wp_email = String(body.email || '').trim();
  const wp_phone = String(body.phone || '').trim();

  if (!/^[A-Za-z0-9_]{3,16}$/.test(wp_username)) {
    return wp_fail(res, 400, '用户名需为 3-16 位字母、数字或下划线');
  }
  if (wp_password.length < 6) {
    return wp_fail(res, 400, '密码长度不少于 6 位');
  }
  if (wp_email && !/^[\w.+-]+@[\w-]+\.[\w.]+$/.test(wp_email)) {
    return wp_fail(res, 400, '邮箱格式不正确');
  }
  if (wp_phone && !/^1[3-9]\d{9}$/.test(wp_phone)) {
    return wp_fail(res, 400, '手机号格式不正确');
  }
  if (!wp_checkCaptcha(body.captchaId, body.captchaCode)) {
    return wp_fail(res, 400, '验证码错误或已过期');
  }

  const wp_exists = wp_db.prepare('SELECT id FROM wp_users WHERE username = ?').get(wp_username);
  if (wp_exists) return wp_fail(res, 400, '用户名已被注册');

  const wp_result = wp_db
    .prepare('INSERT INTO wp_users (username, password_hash, email, phone, role) VALUES (?, ?, ?, ?, ?)')
    .run(wp_username, wp_hashPassword(wp_password), wp_email, wp_phone, 'user');

  const wp_user = wp_db
    .prepare('SELECT id, username, email, phone, role, created_at FROM wp_users WHERE id = ?')
    .get(Number(wp_result.lastInsertRowid));
  wp_ok(res, wp_user, '注册成功');
});

wp_router.post('/login', (req, res) => {
  const body = req.body || {};
  const wp_username = String(body.username || '').trim();
  const wp_password = String(body.password || '');

  if (!wp_username || !wp_password) return wp_fail(res, 400, '请输入用户名和密码');
  if (!wp_checkCaptcha(body.captchaId, body.captchaCode)) {
    return wp_fail(res, 400, '验证码错误或已过期');
  }

  const wp_user = wp_db.prepare('SELECT * FROM wp_users WHERE username = ?').get(wp_username);
  if (!wp_user || !wp_verifyPassword(wp_password, wp_user.password_hash)) {
    return wp_fail(res, 400, '用户名或密码错误');
  }

  const wp_token = wp_signToken({ uid: wp_user.id, username: wp_user.username, role: wp_user.role });
  wp_ok(res, {
    token: wp_token,
    user: {
      id: wp_user.id,
      username: wp_user.username,
      email: wp_user.email,
      phone: wp_user.phone,
      role: wp_user.role,
      created_at: wp_user.created_at
    }
  }, '登录成功');
});

wp_router.get('/me', wp_requireAuth, (req, res) => {
  const wp_user = wp_db
    .prepare('SELECT id, username, email, phone, role, created_at FROM wp_users WHERE id = ?')
    .get(req.wp_user.id);
  if (!wp_user) return wp_fail(res, 401, '用户不存在');
  wp_ok(res, wp_user);
});

module.exports = wp_router;
