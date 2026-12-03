/* 姓名：魏鹏 学号：24001011115 日期：2026-12-03 */
/* 功能：仪表盘概览卡片与 ECharts 图表（数据来自统计接口） */

(function () {
  let wp_categoryChart = null;
  let wp_userChart = null;

  function wp_renderStats(wp_data) {
    const wp_cards = [
      { label: '在售商品', value: wp_data.productCount, tip: '商品总数' },
      { label: '商品分类', value: wp_data.categoryCount, tip: '菜单分类数' },
      { label: '注册用户', value: wp_data.userCount, tip: '含管理员账号' },
      { label: '收藏总数', value: wp_data.favoriteCount, tip: '用户收藏记录' }
    ];
    document.getElementById('wp_statGrid').innerHTML = wp_cards.map((wp_item) => `
      <div class="wp_statCard">
        <span>${wp_item.label}</span>
        <strong>${wp_item.value}</strong>
        <em>${wp_item.tip}</em>
      </div>
    `).join('');
  }

  function wp_initCharts(wp_data) {
    wp_categoryChart = echarts.init(document.getElementById('wp_chartCategory'));
    wp_categoryChart.setOption({
      color: ['#17457a', '#7a4a2b', '#c8a06a', '#2f4b3f', '#9c9486'],
      tooltip: { trigger: 'item', formatter: '{b}: {c} 款（{d}%）' },
      legend: { bottom: 0, icon: 'circle', textStyle: { color: '#6f6a61', fontSize: 12 } },
      series: [{
        name: '分类商品数',
        type: 'pie',
        radius: ['46%', '68%'],
        center: ['50%', '44%'],
        avoidLabelOverlap: true,
        itemStyle: { borderColor: '#fffdf8', borderWidth: 3 },
        label: { formatter: '{b}\n{c} 款', color: '#17150f', fontSize: 12 },
        data: wp_data.categoryStats.map((wp_item) => ({ name: wp_item.name, value: wp_item.value }))
      }]
    });

    wp_userChart = echarts.init(document.getElementById('wp_chartUsers'));
    wp_userChart.setOption({
      grid: { left: 40, right: 24, top: 30, bottom: 36 },
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'category',
        data: wp_data.recentUsers.map((wp_item) => wp_item.date),
        axisLine: { lineStyle: { color: '#d8d1c4' } },
        axisLabel: { color: '#6f6a61', fontSize: 12 }
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        splitLine: { lineStyle: { color: '#eee7db' } },
        axisLabel: { color: '#6f6a61', fontSize: 12 }
      },
      series: [{
        name: '新增用户',
        type: 'line',
        smooth: true,
        symbolSize: 8,
        data: wp_data.recentUsers.map((wp_item) => wp_item.value),
        lineStyle: { width: 3, color: '#17457a' },
        itemStyle: { color: '#17457a' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(23, 69, 122, 0.26)' },
            { offset: 1, color: 'rgba(23, 69, 122, 0.02)' }
          ])
        }
      }]
    });

    window.addEventListener('resize', () => {
      wp_categoryChart.resize();
      wp_userChart.resize();
    });
  }

  async function wp_init() {
    try {
      const wp_data = await wp_get('/api/admin/stats/overview');
      wp_renderStats(wp_data);
      wp_initCharts(wp_data);
    } catch (wp_error) {
      document.getElementById('wp_statGrid').innerHTML =
        `<div class="wp_empty" style="grid-column: 1 / -1;">统计数据加载失败：${wp_escapeHtml(wp_error.message)}</div>`;
    }
  }

  document.addEventListener('DOMContentLoaded', wp_init);
})();
