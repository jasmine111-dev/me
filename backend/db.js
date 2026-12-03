// 姓名：魏鹏 学号：24001011115 日期：2026-12-03
// 功能：数据库连接与建表初始化（Node 内置 node:sqlite）

const path = require('node:path');
const fs = require('node:fs');
const { DatabaseSync } = require('node:sqlite');

const wp_dbDir = path.join(__dirname, 'db');
const wp_dbPath = process.env.WP_DB_PATH || path.join(wp_dbDir, 'coffee.db');

fs.mkdirSync(wp_dbDir, { recursive: true });

const wp_db = new DatabaseSync(wp_dbPath);
wp_db.exec(fs.readFileSync(path.join(wp_dbDir, 'schema.sql'), 'utf8'));

module.exports = { wp_db, wp_dbPath };
