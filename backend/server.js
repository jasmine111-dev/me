// 姓名：魏鹏 学号：24001011115 日期：2026-12-03
// 功能：Express 入口，静态托管 frontend 并挂载 /api 路由

const path = require('node:path');

try {
  process.loadEnvFile(path.join(__dirname, '.env'));
} catch {
  // 没有 .env 时使用默认配置
}

const express = require('express');
const { wp_db } = require('./db');

if (wp_db.prepare('SELECT COUNT(*) AS total FROM wp_products').get().total === 0) {
  require('./db/seed');
}

const wp_authRouter = require('./routes/auth');
const wp_publicRouter = require('./routes/public');
const { wp_createCaptcha } = require('./captcha');
const { wp_ok } = require('./security');
const wp_adminRouter = require('./routes/admin');
const wp_aiRouter = require('./routes/ai');

const wp_app = express();
const wp_port = Number(process.env.PORT) || 3000;
const wp_frontend = path.join(__dirname, '..', 'frontend');

wp_app.use(express.json({ limit: '1mb' }));

wp_app.use('/api/auth', wp_authRouter);
wp_app.get('/api/captcha', (req, res) => {
  wp_ok(res, wp_createCaptcha());
});
wp_app.use('/api/admin', wp_adminRouter);
wp_app.use('/api/ai', wp_aiRouter);
wp_app.use('/api', wp_publicRouter);

wp_app.use(express.static(wp_frontend, { extensions: ['html'] }));

wp_app.use('/api', (req, res) => {
  res.status(404).json({ code: 404, message: '接口不存在', data: null });
});

wp_app.use((req, res) => {
  res.status(404).sendFile(path.join(wp_frontend, '404.html'), (wp_error) => {
    if (wp_error) res.status(404).send('页面不存在');
  });
});

wp_app.use((wp_error, req, res, next) => {
  console.error(wp_error);
  res.status(500).json({ code: 500, message: '服务器内部错误', data: null });
});

wp_app.listen(wp_port, () => {
  console.log(`咖啡厅品牌设计服务已启动：http://localhost:${wp_port}`);
  console.log(`管理员账号：admin / admin123`);
});
