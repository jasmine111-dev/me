-- 姓名：魏鹏 学号：24001011115 日期：2026-12-03
-- 功能：咖啡厅品牌设计数据库建表脚本（SQLite）

CREATE TABLE IF NOT EXISTS wp_categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  sort INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

CREATE TABLE IF NOT EXISTS wp_products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  subtitle TEXT,
  description TEXT,
  price REAL NOT NULL DEFAULT 0,
  origin TEXT,
  roast TEXT,
  flavor TEXT,
  image TEXT,
  status INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  FOREIGN KEY (category_id) REFERENCES wp_categories(id)
);

CREATE TABLE IF NOT EXISTS wp_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  avatar TEXT,
  role TEXT NOT NULL DEFAULT 'user',
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

CREATE TABLE IF NOT EXISTS wp_favorites (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  product_id INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  UNIQUE (user_id, product_id),
  FOREIGN KEY (user_id) REFERENCES wp_users(id),
  FOREIGN KEY (product_id) REFERENCES wp_products(id)
);

CREATE INDEX IF NOT EXISTS idx_wp_products_category ON wp_products (category_id);
CREATE INDEX IF NOT EXISTS idx_wp_products_status ON wp_products (status);
CREATE INDEX IF NOT EXISTS idx_wp_favorites_user ON wp_favorites (user_id);
