// 姓名：魏鹏 学号：24001011115 日期：2026-12-03
// 功能：AI 咖啡推荐接口（服务端代理大模型，无密钥时按口味规则兜底）

const express = require('express');
const { wp_db } = require('../db');
const { wp_ok, wp_fail } = require('../security');

const wp_router = express.Router();

const wp_tasteRules = {
  fruity: { label: '果香明亮', keywords: ['柑橘', '黑加仑', '蓝莓', '柠檬', '佛手柑', '橙皮'] },
  nutty: { label: '坚果焦糖', keywords: ['坚果', '榛果', '焦糖', '燕麦', '奶油'] },
  chocolate: { label: '黑巧醇厚', keywords: ['黑巧', '可可', '烟熏', '巧克力'] },
  light: { label: '清爽轻盈', keywords: ['浅烘', '花香', '茉莉', '蜂蜜'] }
};

function wp_localRecommend(taste) {
  const wp_rule = wp_tasteRules[taste] || wp_tasteRules.nutty;
  const wp_conditions = wp_rule.keywords.map(() => 'flavor LIKE ?').join(' OR ');
  const wp_params = wp_rule.keywords.map((wp_kw) => `%${wp_kw}%`);

  let wp_list = wp_db.prepare(
    `SELECT id, name, subtitle, price, flavor, image FROM wp_products
     WHERE status = 1 AND (${wp_conditions}) ORDER BY price ASC LIMIT 3`
  ).all(...wp_params);

  if (!wp_list.length) {
    wp_list = wp_db.prepare(
      'SELECT id, name, subtitle, price, flavor, image FROM wp_products WHERE status = 1 ORDER BY id ASC LIMIT 3'
    ).all();
  }

  return {
    mode: 'local',
    taste: wp_rule.label,
    summary: `根据「${wp_rule.label}」偏好，从门店在售咖啡中为你挑选了 ${wp_list.length} 款：`,
    list: wp_list
  };
}

async function wp_remoteRecommend(taste, question) {
  const wp_apiKey = process.env.AI_API_KEY;
  if (!wp_apiKey) return null;

  const wp_base = (process.env.AI_BASE_URL || 'https://dashscope.aliyuncs.com/compatible-mode/v1').replace(/\/$/, '');
  const wp_model = process.env.AI_MODEL || 'qwen-plus';
  const wp_menu = wp_db.prepare('SELECT id, name, flavor, price FROM wp_products WHERE status = 1').all();
  const wp_rule = wp_tasteRules[taste] || wp_tasteRules.nutty;

  const wp_prompt = `你是咖啡厅的咖啡顾问。门店商品如下：${JSON.stringify(wp_menu)}。顾客偏好：${wp_rule.label}。补充需求：${question || '无'}。请挑选不超过 3 款商品，仅返回 JSON：{"summary":"推荐理由","ids":[商品id]}`;

  const wp_response = await fetch(`${wp_base}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${wp_apiKey}`
    },
    body: JSON.stringify({
      model: wp_model,
      messages: [{ role: 'user', content: wp_prompt }],
      temperature: 0.4
    })
  });
  if (!wp_response.ok) return null;

  const wp_data = await wp_response.json();
  const wp_text = wp_data.choices?.[0]?.message?.content || '';
  const wp_match = wp_text.match(/\{[\s\S]*\}/);
  if (!wp_match) return null;

  const wp_parsed = JSON.parse(wp_match[0]);
  const wp_ids = Array.isArray(wp_parsed.ids) ? wp_parsed.ids.map(Number).filter(Boolean).slice(0, 3) : [];
  if (!wp_ids.length) return null;

  const wp_marks = wp_ids.map(() => '?').join(',');
  const wp_list = wp_db.prepare(
    `SELECT id, name, subtitle, price, flavor, image FROM wp_products WHERE id IN (${wp_marks})`
  ).all(...wp_ids);

  return {
    mode: 'model',
    taste: wp_rule.label,
    summary: wp_parsed.summary || '为你推荐以下咖啡：',
    list: wp_list
  };
}

wp_router.post('/recommend', async (req, res) => {
  const taste = String(req.body?.taste || 'nutty');
  const question = String(req.body?.question || '').slice(0, 200);

  try {
    const wp_remote = await wp_remoteRecommend(taste, question);
    if (wp_remote) return wp_ok(res, wp_remote);
    wp_ok(res, wp_localRecommend(taste));
  } catch (wp_error) {
    wp_ok(res, wp_localRecommend(taste));
  }
});

module.exports = wp_router;
