/* 姓名：魏鹏 学号：24001011115 日期：2026-12-03 */
/* 功能：登录与注册表单校验、图形验证码、登录态写入与回跳 */

(function () {
  const wp_isRegister = !!document.getElementById('wp_email');
  const wp_redirect = new URLSearchParams(location.search).get('redirect') || 'index.html';
  let wp_captchaId = '';

  const wp_errorBox = document.getElementById('wp_formError');
  const wp_captchaBox = document.getElementById('wp_captchaBox');
  const wp_submitBtn = document.getElementById('wp_submitBtn');

  function wp_showError(message) {
    wp_errorBox.textContent = message || '';
  }

  async function wp_loadCaptcha() {
    wp_captchaBox.textContent = '加载中…';
    try {
      const wp_data = await wp_get('/api/captcha');
      wp_captchaId = wp_data.id;
      wp_captchaBox.innerHTML = wp_data.svg;
    } catch {
      wp_captchaBox.textContent = '点击重试';
      wp_captchaId = '';
    }
  }

  function wp_validate(wp_form) {
    const wp_username = wp_form.username.value.trim();
    const wp_password = wp_form.password.value;
    const wp_captcha = wp_form.captcha.value.trim();

    if (!/^[A-Za-z0-9_]{3,16}$/.test(wp_username)) {
      return '用户名需为 3-16 位字母、数字或下划线';
    }
    if (wp_password.length < 6) {
      return '密码长度不少于 6 位';
    }
    if (wp_isRegister) {
      const wp_email = wp_form.email.value.trim();
      const wp_phone = wp_form.phone.value.trim();
      if (!/^[\w.+-]+@[\w-]+\.[\w.]+$/.test(wp_email)) {
        return '请输入正确的邮箱地址';
      }
      if (wp_phone && !/^1[3-9]\d{9}$/.test(wp_phone)) {
        return '手机号格式不正确';
      }
      if (wp_password !== wp_form.password2.value) {
        return '两次输入的密码不一致';
      }
    }
    if (!/^[A-Za-z0-9]{4}$/.test(wp_captcha)) {
      return '请输入 4 位图形验证码';
    }
    if (!wp_captchaId) {
      return '验证码未加载，请点击验证码刷新';
    }
    return '';
  }

  async function wp_submit(wp_event) {
    wp_event.preventDefault();
    wp_showError('');

    const wp_form = wp_event.target;
    const wp_message = wp_validate(wp_form);
    if (wp_message) {
      wp_showError(wp_message);
      wp_loadCaptcha();
      return;
    }

    const wp_body = {
      username: wp_form.username.value.trim(),
      password: wp_form.password.value,
      captchaId: wp_captchaId,
      captchaCode: wp_form.captcha.value.trim()
    };

    wp_submitBtn.disabled = true;
    wp_submitBtn.textContent = wp_isRegister ? '注册中…' : '登录中…';

    try {
      if (wp_isRegister) {
        wp_body.email = wp_form.email.value.trim();
        wp_body.phone = wp_form.phone.value.trim();
        await wp_post('/api/auth/register', wp_body);
        wp_toast('注册成功，请登录');
        setTimeout(() => {
          location.href = `login.html?redirect=${encodeURIComponent(wp_redirect)}`;
        }, 900);
        return;
      }

      const wp_data = await wp_post('/api/auth/login', wp_body);
      window.wp_setAuth(wp_data.token, wp_data.user);
      wp_toast(`欢迎回来，${wp_data.user.username}`);
      setTimeout(() => {
        location.href = wp_redirect;
      }, 700);
    } catch (wp_error) {
      wp_showError(wp_error.message);
      wp_loadCaptcha();
      wp_form.captcha.value = '';
      wp_submitBtn.disabled = false;
      wp_submitBtn.textContent = wp_isRegister ? '注 册' : '登 录';
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const wp_form = document.getElementById('wp_authForm');
    wp_captchaBox.addEventListener('click', wp_loadCaptcha);
    wp_form.addEventListener('submit', wp_submit);
    wp_loadCaptcha();

    if (window.wp_getUser()) {
      wp_toast('你已登录，可直接进入个人中心');
    }
  });
})();
