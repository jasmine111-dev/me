// 姓名：魏鹏 学号：24001011115 日期：2026-12-03
// 功能：密码哈希、token 签发校验、统一响应与鉴权中间件

const crypto = require('node:crypto');

const wp_tokenSecret = process.env.WP_TOKEN_SECRET || 'wp-coffee-brand-2026-secret';
const wp_tokenTtl = 24 * 60 * 60 * 1000;

function wp_hashPassword(password) {
  const wp_salt = crypto.randomBytes(16).toString('hex');
  const wp_hash = crypto.scryptSync(String(password), wp_salt, 64).toString('hex');
  return `${wp_salt}:${wp_hash}`;
}

function wp_verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [wp_salt, wp_hash] = stored.split(':');
  const wp_check = crypto.scryptSync(String(password), wp_salt, 64);
  const wp_expected = Buffer.from(wp_hash, 'hex');
  if (wp_check.length !== wp_expected.length) return false;
  return crypto.timingSafeEqual(wp_check, wp_expected);
}

function wp_base64url(input) {
  return Buffer.from(input).toString('base64url');
}

function wp_signToken(payload) {
  const wp_body = {
    ...payload,
    exp: Date.now() + wp_tokenTtl
  };
  const wp_data = wp_base64url(JSON.stringify(wp_body));
  const wp_sig = crypto.createHmac('sha256', wp_tokenSecret).update(wp_data).digest('base64url');
  return `${wp_data}.${wp_sig}`;
}

function wp_verifyToken(token) {
  if (!token || !token.includes('.')) return null;
  const [wp_data, wp_sig] = token.split('.');
  const wp_expect = crypto.createHmac('sha256', wp_tokenSecret).update(wp_data).digest('base64url');
  const wp_a = Buffer.from(wp_sig);
  const wp_b = Buffer.from(wp_expect);
  if (wp_a.length !== wp_b.length || !crypto.timingSafeEqual(wp_a, wp_b)) return null;
  try {
    const wp_payload = JSON.parse(Buffer.from(wp_data, 'base64url').toString('utf8'));
    if (!wp_payload.exp || wp_payload.exp < Date.now()) return null;
    return wp_payload;
  } catch {
    return null;
  }
}

function wp_ok(res, data = null, message = 'ok') {
  res.json({ code: 0, message, data });
}

function wp_fail(res, code, message) {
  res.status(code === 401 ? 401 : code === 403 ? 403 : 400).json({ code, message, data: null });
}

function wp_requireAuth(req, res, next) {
  const wp_header = req.headers.authorization || '';
  const wp_token = wp_header.startsWith('Bearer ') ? wp_header.slice(7) : '';
  const wp_payload = wp_verifyToken(wp_token);
  if (!wp_payload) return wp_fail(res, 401, '未登录或登录已过期');
  req.wp_user = { id: Number(wp_payload.uid), role: wp_payload.role, username: wp_payload.username };
  next();
}

function wp_requireAdmin(req, res, next) {
  wp_requireAuth(req, res, () => {
    if (req.wp_user.role !== 'admin') return wp_fail(res, 403, '无管理员权限');
    next();
  });
}

function wp_pageParams(query) {
  const wp_page = Math.max(1, Number(query.page) || 1);
  const wp_size = Math.min(50, Math.max(1, Number(query.size) || 8));
  return { page: wp_page, size: wp_size, offset: (wp_page - 1) * wp_size };
}

module.exports = {
  wp_hashPassword,
  wp_verifyPassword,
  wp_signToken,
  wp_verifyToken,
  wp_ok,
  wp_fail,
  wp_requireAuth,
  wp_requireAdmin,
  wp_pageParams
};
