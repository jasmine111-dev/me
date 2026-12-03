-- 24001011115 魏鹏 咖啡厅品牌设计数据库导出（SQLite）
-- 生成日期：2026-12-03
PRAGMA foreign_keys = OFF;
BEGIN TRANSACTION;

CREATE TABLE wp_categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  sort INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

CREATE TABLE wp_favorites (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  product_id INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  UNIQUE (user_id, product_id),
  FOREIGN KEY (user_id) REFERENCES wp_users(id),
  FOREIGN KEY (product_id) REFERENCES wp_products(id)
);

CREATE TABLE wp_products (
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

CREATE TABLE wp_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  avatar TEXT,
  role TEXT NOT NULL DEFAULT 'user',
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

CREATE INDEX idx_wp_products_category ON wp_products (category_id);
CREATE INDEX idx_wp_products_status ON wp_products (status);
CREATE INDEX idx_wp_favorites_user ON wp_favorites (user_id);

-- wp_categories：4 条测试数据
INSERT INTO wp_categories (id, name, slug, description, sort, created_at) VALUES (1, '单品咖啡', 'single-origin', '来自单一产区的咖啡豆，手冲或虹吸冲煮，突出产地风味。', 1, '2026-12-03 17:01:24');
INSERT INTO wp_categories (id, name, slug, description, sort, created_at) VALUES (2, '意式咖啡', 'espresso', '以浓缩咖啡为基底，搭配牛奶与奶泡的经典饮品。', 2, '2026-12-03 17:01:24');
INSERT INTO wp_categories (id, name, slug, description, sort, created_at) VALUES (3, '冷萃冰饮', 'cold-brew', '低温长时间萃取的清爽咖啡，夏季限定。', 3, '2026-12-03 17:01:24');
INSERT INTO wp_categories (id, name, slug, description, sort, created_at) VALUES (4, '咖啡豆与器具', 'beans-gear', '新鲜烘焙咖啡豆与手冲器具，把咖啡馆带回家。', 4, '2026-12-03 17:01:24');

-- wp_products：12 条测试数据
INSERT INTO wp_products (id, category_id, name, subtitle, description, price, origin, roast, flavor, image, status, created_at) VALUES (1, 1, '埃塞俄比亚 耶加雪菲', '花香与柑橘的清晨', '水洗处理，杯中浮现茉莉与佛手柑的香气，酸质明亮，回甘干净。适合手冲，建议水温 92℃。', 48, '埃塞俄比亚 耶加雪菲', '浅烘', '茉莉、柑橘、蜂蜜', 'coffee-beans.jpg', 1, '2026-11-24 17:01:24');
INSERT INTO wp_products (id, category_id, name, subtitle, description, price, origin, roast, flavor, image, status, created_at) VALUES (2, 1, '哥伦比亚 慧兰', '焦糖尾韵的日常口粮', '中烘水洗豆，坚果与焦糖的平衡感，口感圆润，适合滴滤与法压壶。', 42, '哥伦比亚 慧兰', '中烘', '焦糖、榛果、可可', 'roasted-beans-close.jpg', 1, '2026-11-25 17:01:24');
INSERT INTO wp_products (id, category_id, name, subtitle, description, price, origin, roast, flavor, image, status, created_at) VALUES (3, 1, '肯尼亚 AA', '黑加仑般的明亮酸质', '中浅烘，层次丰富，黑加仑与番茄的独特风味，冷却后甜感更明显。', 52, '肯尼亚 涅里', '中浅烘', '黑加仑、番茄、红糖', 'pour-over-kettle.jpg', 1, '2026-11-26 17:01:24');
INSERT INTO wp_products (id, category_id, name, subtitle, description, price, origin, roast, flavor, image, status, created_at) VALUES (4, 1, '危地马拉 安提瓜', '烟熏巧克力的醇厚', '中深烘，可可与烟熏风味突出，适合搭配牛奶或黑咖啡。', 46, '危地马拉 安提瓜', '中深烘', '黑巧克力、烟熏、橙皮', 'brand-roastery.jpg', 1, '2026-11-27 17:01:24');
INSERT INTO wp_products (id, category_id, name, subtitle, description, price, origin, roast, flavor, image, status, created_at) VALUES (5, 2, '经典意式浓缩', '一口饱满的 crema', '拼配豆现磨萃取，油脂丰厚，坚果与黑巧的尾韵，30ml 的浓度恰到好处。', 28, '巴西 / 哥伦比亚拼配', '中深烘', '黑巧、烤坚果、焦糖', 'espresso-shot.jpg', 1, '2026-11-28 17:01:24');
INSERT INTO wp_products (id, category_id, name, subtitle, description, price, origin, roast, flavor, image, status, created_at) VALUES (6, 2, '丝绒拿铁', '绵密奶泡与拉花', '双份浓缩搭配蒸汽牛奶，奶泡细腻，入口顺滑，是门店最受欢迎的经典款。', 36, '巴西 / 哥伦比亚拼配', '中深烘', '牛奶、焦糖、坚果', 'latte-art-cup.jpg', 1, '2026-11-29 17:01:24');
INSERT INTO wp_products (id, category_id, name, subtitle, description, price, origin, roast, flavor, image, status, created_at) VALUES (7, 2, '海盐焦糖拿铁', '咸甜交织的层次', '自制海盐焦糖酱与浓缩咖啡融合，顶部点缀海盐颗粒，甜而不腻。', 39, '哥伦比亚 慧兰', '中烘', '海盐、焦糖、奶油', 'latte-glass-flowers.jpg', 1, '2026-11-30 17:01:24');
INSERT INTO wp_products (id, category_id, name, subtitle, description, price, origin, roast, flavor, image, status, created_at) VALUES (8, 2, '燕麦卡布奇诺', '植物基的温柔', '燕麦奶打发的绵密奶泡，与浓缩咖啡形成干爽的平衡。', 38, '巴西 喜拉多', '中深烘', '燕麦、肉桂、可可', 'coffee-cup-desk.jpg', 1, '2026-12-01 17:01:24');
INSERT INTO wp_products (id, category_id, name, subtitle, description, price, origin, roast, flavor, image, status, created_at) VALUES (9, 3, '冷萃黑咖啡', '16 小时低温萃取', '冷水与粗研磨咖啡粉慢萃 16 小时，口感顺滑，带有天然的甜感与果香。', 32, '埃塞俄比亚 / 巴西拼配', '中烘', '黑糖、蓝莓、可可', 'cold-brew-glass.jpg', 1, '2026-12-02 17:01:24');
INSERT INTO wp_products (id, category_id, name, subtitle, description, price, origin, roast, flavor, image, status, created_at) VALUES (10, 3, '冰摇柠檬美式', '清爽的夏日气泡感', '双份浓缩加入柠檬汁与苏打水，手摇 20 秒，泡沫细腻，酸甜解腻。', 34, '哥伦比亚 慧兰', '中烘', '柠檬、柑橘、苏打', 'iced-latte.jpg', 1, '2026-12-03 17:01:24');
INSERT INTO wp_products (id, category_id, name, subtitle, description, price, origin, roast, flavor, image, status, created_at) VALUES (11, 3, '氮气冷萃', '丝滑如生啤', '冷萃咖啡注入氮气，形成绵密泡沫与奶油质地，不加糖也有甜感。', 38, '巴西 喜拉多', '中深烘', '奶油、可可、坚果', 'hero-pour-over.jpg', 1, '2026-12-01 17:01:24');
INSERT INTO wp_products (id, category_id, name, subtitle, description, price, origin, roast, flavor, image, status, created_at) VALUES (12, 4, '蓝瓶经典拼配豆', '门店同款配方 200g', '巴西与哥伦比亚拼配，平衡耐喝，适合滴滤、法压与意式机。烘焙后 48 小时内发出。', 88, '巴西 / 哥伦比亚', '中深烘', '焦糖、坚果、黑巧', 'coffee-bag.jpg', 1, '2026-11-23 17:01:24');

-- wp_users：8 条测试数据
INSERT INTO wp_users (id, username, password_hash, email, phone, avatar, role, created_at) VALUES (1, 'admin', '90aa977cd581044c6a9fd0ebd76d00e0:356782223756fcdee51b3aa2bc9276b8f0e7bb6346f7ff8bcaf0e33d490b76061680b0aef9d6e684162e3694b8274813d50da94e5c93dd83ee10ca234285da28', 'admin@weipeng.coffee', '13800000000', 'wp', 'admin', '2026-11-13 17:01:24');
INSERT INTO wp_users (id, username, password_hash, email, phone, avatar, role, created_at) VALUES (2, 'weipeng', '6142b053fcbc376ee9c72b867e3aef22:9d4438840ee5951f634e72abdd22289660fda30521dd7b225f82299df9773d96a046a5f405606aba62fc57f556dce6b371316dcb4641a2c9d781c5669e6ec92b', 'weipeng@weipeng.coffee', '13800000001', 'wp', 'user', '2026-11-27 17:01:25');
INSERT INTO wp_users (id, username, password_hash, email, phone, avatar, role, created_at) VALUES (3, 'barista_liu', '457abf1f34bd7a1c4a90d02a8e1b8e36:fc2ecc1613a03cc986f0b4d7a5c3eac4be55c1e050b93cd107cf9c22335aa248022025ef17370d2c8baf8186db2c7ca987d068270ac6f7b5bbfe58e919b58f67', 'liu@weipeng.coffee', '13800000002', '', 'user', '2026-11-28 17:01:25');
INSERT INTO wp_users (id, username, password_hash, email, phone, avatar, role, created_at) VALUES (4, 'latte_anna', '2113ee5ac3008c9dab3f3a4669bb32d7:8fa8b00d55f3ec5170054187270c3e12f68850d2dee00db38e49fba26c2c0418b8c2d0ac2c4c246a5dfeed5bd1d3d93cf36b8082cf1e2d5de8e086ff8a815c3f', 'anna@weipeng.coffee', '13800000003', '', 'user', '2026-11-29 17:01:25');
INSERT INTO wp_users (id, username, password_hash, email, phone, avatar, role, created_at) VALUES (5, 'bean_lover', '553bc51fa80fe8e52f9e2180d0607adc:e878aa5cb4b8ac97abdd9503468b570af0528e16ec7dd85e2f4d5ea1151a424c2800d1e1014352a4418dea6a2300ee67bd41949e88a81d0a88ff979c5df0c9ab', 'bean@weipeng.coffee', '13800000004', '', 'user', '2026-11-30 17:01:25');
INSERT INTO wp_users (id, username, password_hash, email, phone, avatar, role, created_at) VALUES (6, 'moka_home', '233e84c18f53d9fc5e16725aa1cf4738:2c958baf5c92df4edb403ac413daa5d49c0040451ab537571321a51d77185e59feae0fd4e5e879dfb5f47292ba5c4361be01301211677523ce9190557250b566', 'moka@weipeng.coffee', '13800000005', '', 'user', '2026-12-01 17:01:25');
INSERT INTO wp_users (id, username, password_hash, email, phone, avatar, role, created_at) VALUES (7, 'aeropress_fan', 'a698a222954836c5e540a91cd5daa6cd:256213fbe3f7e3ff7b14b6536bcbcb1ab03a98797c9e117ee0d6aafd7db47957eab84168f42d69e3356c12189685d31dba4127e8ffda3b52f305bfa5f2b30340', 'aero@weipeng.coffee', '13800000006', '', 'user', '2026-12-02 17:01:25');
INSERT INTO wp_users (id, username, password_hash, email, phone, avatar, role, created_at) VALUES (8, 'coldbrew_kid', '9117dc6daa851dbf6541a2a383d1c822:928de26f3d8907feb23451bd4fe0f66e0e5e730856463bf1a1730038baf1fe45039bf6bc133112d1c523d4aa6c41838d6b48a2129d5d5ce1a109cfb6e7f42402', 'cold@weipeng.coffee', '13800000007', '', 'user', '2026-12-03 17:01:25');

-- wp_favorites：10 条测试数据
INSERT INTO wp_favorites (id, user_id, product_id, created_at) VALUES (1, 2, 1, '2026-12-03 17:01:25');
INSERT INTO wp_favorites (id, user_id, product_id, created_at) VALUES (2, 2, 6, '2026-12-03 17:01:25');
INSERT INTO wp_favorites (id, user_id, product_id, created_at) VALUES (3, 2, 9, '2026-12-03 17:01:25');
INSERT INTO wp_favorites (id, user_id, product_id, created_at) VALUES (4, 3, 2, '2026-12-03 17:01:25');
INSERT INTO wp_favorites (id, user_id, product_id, created_at) VALUES (5, 3, 12, '2026-12-03 17:01:25');
INSERT INTO wp_favorites (id, user_id, product_id, created_at) VALUES (6, 4, 6, '2026-12-03 17:01:25');
INSERT INTO wp_favorites (id, user_id, product_id, created_at) VALUES (7, 4, 7, '2026-12-03 17:01:25');
INSERT INTO wp_favorites (id, user_id, product_id, created_at) VALUES (8, 5, 3, '2026-12-03 17:01:25');
INSERT INTO wp_favorites (id, user_id, product_id, created_at) VALUES (9, 6, 10, '2026-12-03 17:01:25');
INSERT INTO wp_favorites (id, user_id, product_id, created_at) VALUES (10, 7, 11, '2026-12-03 17:01:25');

COMMIT;
