// 姓名：魏鹏 学号：24001011115 日期：2026-12-03
// 功能：数据库种子数据（分类、商品、用户、收藏）

const { wp_db } = require('../db');
const { wp_hashPassword } = require('../security');

const wp_force = process.argv.includes('--force');

function wp_count(table) {
  return wp_db.prepare(`SELECT COUNT(*) AS wp_total FROM ${table}`).get().wp_total;
}

if (wp_force) {
  wp_db.exec('DELETE FROM wp_favorites; DELETE FROM wp_products; DELETE FROM wp_categories; DELETE FROM wp_users;');
}

if (wp_count('wp_categories') === 0) {
  const wp_insertCategory = wp_db.prepare(
    'INSERT INTO wp_categories (name, slug, description, sort) VALUES (?, ?, ?, ?)'
  );
  const wp_categories = [
    ['单品咖啡', 'single-origin', '来自单一产区的咖啡豆，手冲或虹吸冲煮，突出产地风味。', 1],
    ['意式咖啡', 'espresso', '以浓缩咖啡为基底，搭配牛奶与奶泡的经典饮品。', 2],
    ['冷萃冰饮', 'cold-brew', '低温长时间萃取的清爽咖啡，夏季限定。', 3],
    ['咖啡豆与器具', 'beans-gear', '新鲜烘焙咖啡豆与手冲器具，把咖啡馆带回家。', 4]
  ];
  for (const wp_row of wp_categories) wp_insertCategory.run(...wp_row);
  console.log('已写入 4 个分类');
}

if (wp_count('wp_products') === 0) {
  const wp_insertProduct = wp_db.prepare(
    `INSERT INTO wp_products (category_id, name, subtitle, description, price, origin, roast, flavor, image, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', 'localtime', ?))`
  );

  const wp_products = [
    [1, '埃塞俄比亚 耶加雪菲', '花香与柑橘的清晨', '水洗处理，杯中浮现茉莉与佛手柑的香气，酸质明亮，回甘干净。适合手冲，建议水温 92℃。', 48, '埃塞俄比亚 耶加雪菲', '浅烘', '茉莉、柑橘、蜂蜜', 'coffee-beans.jpg', 1, '-9 days'],
    [1, '哥伦比亚 慧兰', '焦糖尾韵的日常口粮', '中烘水洗豆，坚果与焦糖的平衡感，口感圆润，适合滴滤与法压壶。', 42, '哥伦比亚 慧兰', '中烘', '焦糖、榛果、可可', 'roasted-beans-close.jpg', 1, '-8 days'],
    [1, '肯尼亚 AA', '黑加仑般的明亮酸质', '中浅烘，层次丰富，黑加仑与番茄的独特风味，冷却后甜感更明显。', 52, '肯尼亚 涅里', '中浅烘', '黑加仑、番茄、红糖', 'pour-over-kettle.jpg', 1, '-7 days'],
    [1, '危地马拉 安提瓜', '烟熏巧克力的醇厚', '中深烘，可可与烟熏风味突出，适合搭配牛奶或黑咖啡。', 46, '危地马拉 安提瓜', '中深烘', '黑巧克力、烟熏、橙皮', 'brand-roastery.jpg', 1, '-6 days'],
    [2, '经典意式浓缩', '一口饱满的 crema', '拼配豆现磨萃取，油脂丰厚，坚果与黑巧的尾韵，30ml 的浓度恰到好处。', 28, '巴西 / 哥伦比亚拼配', '中深烘', '黑巧、烤坚果、焦糖', 'espresso-shot.jpg', 1, '-5 days'],
    [2, '丝绒拿铁', '绵密奶泡与拉花', '双份浓缩搭配蒸汽牛奶，奶泡细腻，入口顺滑，是门店最受欢迎的经典款。', 36, '巴西 / 哥伦比亚拼配', '中深烘', '牛奶、焦糖、坚果', 'latte-art-cup.jpg', 1, '-4 days'],
    [2, '海盐焦糖拿铁', '咸甜交织的层次', '自制海盐焦糖酱与浓缩咖啡融合，顶部点缀海盐颗粒，甜而不腻。', 39, '哥伦比亚 慧兰', '中烘', '海盐、焦糖、奶油', 'latte-glass-flowers.jpg', 1, '-3 days'],
    [2, '燕麦卡布奇诺', '植物基的温柔', '燕麦奶打发的绵密奶泡，与浓缩咖啡形成干爽的平衡。', 38, '巴西 喜拉多', '中深烘', '燕麦、肉桂、可可', 'coffee-cup-desk.jpg', 1, '-2 days'],
    [3, '冷萃黑咖啡', '16 小时低温萃取', '冷水与粗研磨咖啡粉慢萃 16 小时，口感顺滑，带有天然的甜感与果香。', 32, '埃塞俄比亚 / 巴西拼配', '中烘', '黑糖、蓝莓、可可', 'cold-brew-glass.jpg', 1, '-1 days'],
    [3, '冰摇柠檬美式', '清爽的夏日气泡感', '双份浓缩加入柠檬汁与苏打水，手摇 20 秒，泡沫细腻，酸甜解腻。', 34, '哥伦比亚 慧兰', '中烘', '柠檬、柑橘、苏打', 'iced-latte.jpg', 1, '0 days'],
    [3, '氮气冷萃', '丝滑如生啤', '冷萃咖啡注入氮气，形成绵密泡沫与奶油质地，不加糖也有甜感。', 38, '巴西 喜拉多', '中深烘', '奶油、可可、坚果', 'hero-pour-over.jpg', 1, '-2 days'],
    [4, '蓝瓶经典拼配豆', '门店同款配方 200g', '巴西与哥伦比亚拼配，平衡耐喝，适合滴滤、法压与意式机。烘焙后 48 小时内发出。', 88, '巴西 / 哥伦比亚', '中深烘', '焦糖、坚果、黑巧', 'coffee-bag.jpg', 1, '-10 days']
  ];
  for (const wp_row of wp_products) wp_insertProduct.run(...wp_row);
  console.log('已写入 12 款商品');
}

if (wp_count('wp_users') === 0) {
  const wp_insertUser = wp_db.prepare(
    `INSERT INTO wp_users (username, password_hash, email, phone, avatar, role, created_at)
     VALUES (?, ?, ?, ?, ?, ?, datetime('now', 'localtime', ?))`
  );
  const wp_users = [
    ['admin', 'admin123', 'admin@weipeng.coffee', '13800000000', 'wp', 'admin', '-20 days'],
    ['weipeng', 'user123', 'weipeng@weipeng.coffee', '13800000001', 'wp', 'user', '-6 days'],
    ['barista_liu', 'user123', 'liu@weipeng.coffee', '13800000002', '', 'user', '-5 days'],
    ['latte_anna', 'user123', 'anna@weipeng.coffee', '13800000003', '', 'user', '-4 days'],
    ['bean_lover', 'user123', 'bean@weipeng.coffee', '13800000004', '', 'user', '-3 days'],
    ['moka_home', 'user123', 'moka@weipeng.coffee', '13800000005', '', 'user', '-2 days'],
    ['aeropress_fan', 'user123', 'aero@weipeng.coffee', '13800000006', '', 'user', '-1 days'],
    ['coldbrew_kid', 'user123', 'cold@weipeng.coffee', '13800000007', '', 'user', '0 days']
  ];
  for (const [wp_username, wp_password, wp_email, wp_phone, wp_avatar, wp_role, wp_offset] of wp_users) {
    wp_insertUser.run(wp_username, wp_hashPassword(wp_password), wp_email, wp_phone, wp_avatar, wp_role, wp_offset);
  }
  console.log('已写入 8 个用户（admin / admin123）');
}

if (wp_count('wp_favorites') === 0) {
  const wp_insertFavorite = wp_db.prepare(
    'INSERT OR IGNORE INTO wp_favorites (user_id, product_id) VALUES (?, ?)'
  );
  const wp_favorites = [
    [2, 1], [2, 6], [2, 9], [3, 2], [3, 12], [4, 6], [4, 7], [5, 3], [6, 10], [7, 11]
  ];
  for (const wp_row of wp_favorites) wp_insertFavorite.run(...wp_row);
  console.log('已写入收藏数据');
}

console.log('数据库种子数据准备完成');
