/* 姓名：魏鹏 学号：24001011115 日期：2026-12-03 */
/* 功能：首页精选轮播、分类选项卡、AI 推荐与 hero canvas 粒子 */

(function () {
  const wp_state = {
    featured: [],
    slide: 0,
    perView: 3,
    autoTimer: null,
    taste: 'nutty'
  };

  function wp_cardHtml(item) {
    const wp_safeName = wp_escapeHtml(item.name);
    return `
      <article class="wp_card wp_carouselItem">
        <a class="wp_cardMedia" href="detail.html?id=${item.id}">
          <img src="images/${wp_escapeHtml(item.image)}" alt="${wp_safeName}">
          <span class="wp_cardBadge">${wp_escapeHtml(item.category_name || item.category_slug || '')}</span>
        </a>
        <button class="wp_cardFav" type="button" data-fav="${item.id}" title="收藏">
          <i class="iconfont icon-dianzan"></i>
        </button>
        <div class="wp_cardBody">
          <h3 class="wp_cardTitle"><a href="detail.html?id=${item.id}">${wp_safeName}</a></h3>
          <p class="wp_cardSub">${wp_escapeHtml(item.subtitle || item.flavor || '')}</p>
          <div class="wp_cardMeta">
            <span class="wp_price">${wp_fmtPrice(item.price)}</span>
            <a class="wp_linkMore" href="detail.html?id=${item.id}">查看详情</a>
          </div>
        </div>
      </article>
    `;
  }

  function wp_bindFavButtons(wp_root) {
    wp_root.querySelectorAll('[data-fav]').forEach((wp_btn) => {
      wp_btn.addEventListener('click', async (wp_event) => {
        wp_event.preventDefault();
        const wp_user = window.wp_getUser();
        if (!wp_user) {
          wp_toast('请先登录后再收藏');
          setTimeout(() => { location.href = window.wp_loginUrl(); }, 800);
          return;
        }
        const wp_id = wp_btn.dataset.fav;
        const wp_on = wp_btn.classList.contains('wp_on');
        try {
          if (wp_on) {
            await wp_del(`/api/favorites/${wp_id}`);
            wp_btn.classList.remove('wp_on');
            wp_toast('已取消收藏');
          } else {
            await wp_post(`/api/favorites/${wp_id}`, {});
            wp_btn.classList.add('wp_on');
            wp_toast('已加入我的收藏');
          }
        } catch (wp_error) {
          wp_toast(wp_error.message);
        }
      });
    });
  }

  /* ==================== 精选轮播 ==================== */
  function wp_slideTo(wp_index) {
    const wp_track = document.getElementById('wp_featuredTrack');
    const wp_items = wp_track.children;
    if (!wp_items.length) return;
    const wp_max = Math.max(0, wp_items.length - wp_state.perView);
    wp_state.slide = Math.max(0, Math.min(wp_index, wp_max));
    const wp_first = wp_items[0];
    const wp_gap = 24;
    const wp_step = wp_first.getBoundingClientRect().width + wp_gap;
    wp_track.style.transform = `translateX(${-wp_state.slide * wp_step}px)`;

    document.querySelectorAll('#wp_featuredDots .wp_dot').forEach((wp_dot, wp_i) => {
      wp_dot.classList.toggle('wp_active', wp_i === wp_state.slide);
    });
  }

  function wp_nextSlide() {
    const wp_max = Math.max(0, wp_state.featured.length - wp_state.perView);
    const wp_next = wp_state.slide >= wp_max ? 0 : wp_state.slide + 1;
    wp_slideTo(wp_next);
  }

  async function wp_loadFeatured() {
    const wp_track = document.getElementById('wp_featuredTrack');
    try {
      const wp_data = await wp_get('/api/products?page=1&size=6');
      wp_state.featured = wp_data.list;
      wp_track.innerHTML = wp_data.list.map(wp_cardHtml).join('');
      const wp_dots = document.getElementById('wp_featuredDots');
      wp_dots.innerHTML = '';
      const wp_count = Math.max(1, wp_data.list.length - wp_state.perView + 1);
      for (let wp_i = 0; wp_i < wp_count; wp_i += 1) {
        const wp_dot = document.createElement('button');
        wp_dot.type = 'button';
        wp_dot.className = `wp_dot${wp_i === 0 ? ' wp_active' : ''}`;
        wp_dot.setAttribute('aria-label', `第 ${wp_i + 1} 组`);
        wp_dot.addEventListener('click', () => wp_slideTo(wp_i));
        wp_dots.appendChild(wp_dot);
      }
      wp_bindFavButtons(wp_track);
      wp_slideTo(0);
      clearInterval(wp_state.autoTimer);
      wp_state.autoTimer = setInterval(wp_nextSlide, 5000);
    } catch (wp_error) {
      wp_track.innerHTML = `<div class="wp_empty">精选咖啡加载失败：${wp_escapeHtml(wp_error.message)}</div>`;
    }
  }

  function wp_initCarousel() {
    const wp_box = document.getElementById('wp_featuredCarousel');
    document.getElementById('wp_prevBtn').addEventListener('click', () => wp_slideTo(wp_state.slide - 1));
    document.getElementById('wp_nextBtn').addEventListener('click', wp_nextSlide);
    wp_box.addEventListener('mouseenter', () => clearInterval(wp_state.autoTimer));
    wp_box.addEventListener('mouseleave', () => {
      clearInterval(wp_state.autoTimer);
      wp_state.autoTimer = setInterval(wp_nextSlide, 5000);
    });
    window.addEventListener('resize', () => wp_slideTo(wp_state.slide));
  }

  /* ==================== 分类选项卡 ==================== */
  async function wp_loadCategory(slug) {
    const wp_grid = document.getElementById('wp_homeGrid');
    wp_grid.innerHTML = '<div class="wp_empty">正在加载菜单…</div>';
    try {
      const wp_query = slug ? `&category=${encodeURIComponent(slug)}` : '';
      const wp_data = await wp_get(`/api/products?page=1&size=4${wp_query}`);
      if (!wp_data.list.length) {
        wp_grid.innerHTML = '<div class="wp_empty">该分类暂无在售商品</div>';
        return;
      }
      wp_grid.innerHTML = wp_data.list.map((wp_item) => wp_cardHtml(wp_item).replace('wp_carouselItem', '')).join('');
      wp_bindFavButtons(wp_grid);
    } catch (wp_error) {
      wp_grid.innerHTML = `<div class="wp_empty">菜单加载失败：${wp_escapeHtml(wp_error.message)}</div>`;
    }
  }

  async function wp_initTabs() {
    const wp_tabs = document.getElementById('wp_homeTabs');
    try {
      const wp_categories = await wp_get('/api/categories');
      wp_tabs.innerHTML = [
        '<button class="wp_tab wp_active" type="button" data-slug="">全部</button>',
        ...wp_categories.map((wp_item) => `<button class="wp_tab" type="button" data-slug="${wp_escapeHtml(wp_item.slug)}">${wp_escapeHtml(wp_item.name)}</button>`)
      ].join('');
      wp_tabs.addEventListener('click', (wp_event) => {
        const wp_tab = wp_event.target.closest('.wp_tab');
        if (!wp_tab) return;
        wp_tabs.querySelectorAll('.wp_tab').forEach((wp_el) => wp_el.classList.remove('wp_active'));
        wp_tab.classList.add('wp_active');
        wp_loadCategory(wp_tab.dataset.slug);
      });
    } catch (wp_error) {
      wp_tabs.innerHTML = `<span class="wp_empty">分类加载失败：${wp_escapeHtml(wp_error.message)}</span>`;
    }
  }

  /* ==================== AI 推荐 ==================== */
  function wp_initAI() {
    const wp_chips = document.getElementById('wp_aiChips');
    const wp_result = document.getElementById('wp_aiResult');
    const wp_button = document.getElementById('wp_aiBtn');
    const wp_mode = document.getElementById('wp_aiMode');

    wp_chips.addEventListener('click', (wp_event) => {
      const wp_chip = wp_event.target.closest('.wp_chip');
      if (!wp_chip) return;
      wp_chips.querySelectorAll('.wp_chip').forEach((wp_el) => wp_el.classList.remove('wp_active'));
      wp_chip.classList.add('wp_active');
      wp_state.taste = wp_chip.dataset.taste;
    });

    wp_button.addEventListener('click', async () => {
      wp_button.disabled = true;
      wp_button.textContent = '正在为你挑选…';
      wp_result.innerHTML = '<p class="wp_aiSummary">咖啡顾问正在分析菜单…</p>';
      try {
        const wp_question = document.getElementById('wp_aiQuestion').value.trim();
        const wp_data = await wp_post('/api/ai/recommend', { taste: wp_state.taste, question: wp_question });
        wp_mode.textContent = wp_data.mode === 'model' ? 'MODE · LLM' : 'MODE · LOCAL RULES';
        wp_result.innerHTML = `
          <p class="wp_aiSummary">${wp_escapeHtml(wp_data.summary)}</p>
          ${wp_data.list.map((wp_item) => `
            <a class="wp_aiItem" href="detail.html?id=${wp_item.id}">
              <img src="images/${wp_escapeHtml(wp_item.image)}" alt="${wp_escapeHtml(wp_item.name)}">
              <div>
                <h4>${wp_escapeHtml(wp_item.name)}</h4>
                <p>${wp_escapeHtml(wp_item.flavor || '')} · ${wp_fmtPrice(wp_item.price)}</p>
              </div>
            </a>
          `).join('')}
        `;
      } catch (wp_error) {
        wp_result.innerHTML = `<p class="wp_aiSummary">推荐失败：${wp_escapeHtml(wp_error.message)}</p>`;
      } finally {
        wp_button.disabled = false;
        wp_button.textContent = '生成我的推荐';
      }
    });
  }

  /* ==================== hero canvas 蒸汽粒子 ==================== */
  function wp_initCanvas() {
    const wp_canvas = document.getElementById('wp_steamCanvas');
    if (!wp_canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const wp_ctx = wp_canvas.getContext('2d');
    const wp_dpr = Math.min(window.devicePixelRatio || 1, 2);
    let wp_width = 0;
    let wp_height = 0;
    const wp_particles = [];

    function wp_resize() {
      const wp_rect = wp_canvas.getBoundingClientRect();
      wp_width = wp_rect.width;
      wp_height = wp_rect.height;
      wp_canvas.width = wp_width * wp_dpr;
      wp_canvas.height = wp_height * wp_dpr;
      wp_ctx.setTransform(wp_dpr, 0, 0, wp_dpr, 0, 0);
    }

    function wp_createParticle() {
      return {
        x: wp_width * 0.58 + (Math.random() - 0.5) * 140,
        y: wp_height + Math.random() * 60,
        r: 14 + Math.random() * 34,
        vy: 0.35 + Math.random() * 0.7,
        drift: (Math.random() - 0.5) * 0.35,
        alpha: 0.04 + Math.random() * 0.08
      };
    }

    for (let wp_i = 0; wp_i < 26; wp_i += 1) {
      const wp_p = wp_createParticle();
      wp_p.y = wp_height - Math.random() * wp_height;
      wp_particles.push(wp_p);
    }

    function wp_draw() {
      wp_ctx.clearRect(0, 0, wp_width, wp_height);
      wp_particles.forEach((wp_p) => {
        wp_p.y -= wp_p.vy;
        wp_p.x += wp_p.drift;
        if (wp_p.y < -80) Object.assign(wp_p, wp_createParticle());
        const wp_gradient = wp_ctx.createRadialGradient(wp_p.x, wp_p.y, 0, wp_p.x, wp_p.y, wp_p.r);
        wp_gradient.addColorStop(0, `rgba(255, 250, 240, ${wp_p.alpha})`);
        wp_gradient.addColorStop(1, 'rgba(255, 250, 240, 0)');
        wp_ctx.fillStyle = wp_gradient;
        wp_ctx.beginPath();
        wp_ctx.arc(wp_p.x, wp_p.y, wp_p.r, 0, Math.PI * 2);
        wp_ctx.fill();
      });
      requestAnimationFrame(wp_draw);
    }

    wp_resize();
    window.addEventListener('resize', wp_resize);
    requestAnimationFrame(wp_draw);
  }

  document.addEventListener('DOMContentLoaded', () => {
    wp_initCarousel();
    wp_loadFeatured();
    wp_initTabs();
    wp_loadCategory('');
    wp_initAI();
    wp_initCanvas();
  });
})();
