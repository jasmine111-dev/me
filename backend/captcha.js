// 姓名：魏鹏 学号：24001011115 日期：2026-12-03
// 功能：SVG 图形验证码生成与校验（内存存储，2 分钟过期）

const crypto = require('node:crypto');

const wp_captchaStore = new Map();
const wp_captchaChars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const wp_captchaTtl = 2 * 60 * 1000;

function wp_randomInt(max) {
  return crypto.randomInt(0, max);
}

function wp_createCaptcha() {
  let wp_code = '';
  for (let i = 0; i < 4; i += 1) {
    wp_code += wp_captchaChars[wp_randomInt(wp_captchaChars.length)];
  }
  const wp_id = crypto.randomBytes(12).toString('hex');
  wp_captchaStore.set(wp_id, { code: wp_code, exp: Date.now() + wp_captchaTtl });

  const wp_colors = ['#1c1b19', '#17457a', '#7a4a2b', '#2f4b3f'];
  let wp_texts = '';
  for (let i = 0; i < wp_code.length; i += 1) {
    const wp_x = 18 + i * 26;
    const wp_y = 30 + wp_randomInt(5);
    const wp_rotate = wp_randomInt(30) - 15;
    wp_texts += `<text x="${wp_x}" y="${wp_y}" fill="${wp_colors[wp_randomInt(wp_colors.length)]}" font-size="24" font-family="Georgia, serif" font-weight="700" transform="rotate(${wp_rotate} ${wp_x} ${wp_y})">${wp_code[i]}</text>`;
  }

  let wp_lines = '';
  for (let i = 0; i < 4; i += 1) {
    wp_lines += `<line x1="${wp_randomInt(120)}" y1="${wp_randomInt(40)}" x2="${wp_randomInt(120)}" y2="${wp_randomInt(40)}" stroke="${wp_colors[wp_randomInt(wp_colors.length)]}" stroke-opacity="0.35" stroke-width="1"/>`;
  }

  const wp_svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="40" viewBox="0 0 120 40" role="img" aria-label="图形验证码"><rect width="120" height="40" fill="#f6f2ea"/>${wp_lines}${wp_texts}</svg>`;

  return { id: wp_id, svg: wp_svg };
}

function wp_checkCaptcha(id, code) {
  const wp_record = wp_captchaStore.get(id);
  if (!wp_record) return false;
  wp_captchaStore.delete(id);
  if (wp_record.exp < Date.now()) return false;
  return String(code || '').trim().toUpperCase() === wp_record.code;
}

setInterval(() => {
  const wp_now = Date.now();
  for (const [wp_id, wp_record] of wp_captchaStore) {
    if (wp_record.exp < wp_now) wp_captchaStore.delete(wp_id);
  }
}, 60 * 1000).unref();

module.exports = { wp_createCaptcha, wp_checkCaptcha };
