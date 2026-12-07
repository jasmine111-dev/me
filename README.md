# BLUE CUP 蓝杯咖啡 · 咖啡厅品牌设计

《高级网页设计I》三级项目（PC 端）。以「咖啡厅品牌设计」为题，模仿 Blue Bottle Coffee 的品牌视觉与版式，完成前台 8 个页面、后台管理、真实数据库与接口、登录鉴权、仪表盘图表与 AI 咖啡推荐。

- 姓名：魏鹏
- 学号：24001011115
- 技术路径：路径 A（真实后端 + 真实数据库）
- 端：PC 端（内容区定宽 1280px）

## 技术架构

| 层次 | 技术 |
|---|---|
| 前端 | 原生 HTML5、CSS3、ES6+ JavaScript，本地 iconfont 字体图标，本地 ECharts 图表 |
| 后端 | Node.js 24 + Express 4 |
| 数据库 | Node 内置 `node:sqlite`（SQLite，文件 `backend/db/coffee.db`） |
| 鉴权 | scrypt 密码哈希 + HMAC-SHA256 自定义 token + SVG 图形验证码 |
| 数据交互 | `fetch` 调用 `/api/*`，统一响应 `{ code, message, data }` |

前端不使用 Vue / React / jQuery / Bootstrap，不使用任何 CDN，图片、图标、字体、图表库全部本地。

## 目录结构

```
大作业/
├── frontend/                 前端（Express 静态托管根目录）
│   ├── index.html            首页（hero + canvas 粒子 + 轮播 + 分类 tab + AI 推荐）
│   ├── list.html             菜单列表页（分类筛选 + 分页）
│   ├── detail.html           商品详情页（URL 传参 + 收藏 + 相关推荐）
│   ├── login.html            登录页（图形验证码）
│   ├── register.html         注册页
│   ├── profile.html          我的（收藏、最近浏览、管理端入口）
│   ├── search.html           搜索结果页（搜索历史）
│   ├── about.html            品牌故事页
│   ├── 404.html              404 页面
│   ├── admin/                管理端（仪表盘、商品、分类、用户）
│   ├── css/weipeng.css       全站样式（命名以 wp_ 开头）
│   ├── css/admin.css         管理端样式
│   ├── js/                   公共脚本与各页面脚本
│   ├── images/               本地图片（英文语义命名）
│   ├── fonts/                iconfont 字体文件
│   └── vendor/echarts.min.js 本地图表库
├── backend/
│   ├── server.js             Express 入口（静态托管 + API 挂载）
│   ├── db.js                 SQLite 连接与建表
│   ├── security.js           密码哈希、token、鉴权中间件、统一响应
│   ├── captcha.js            SVG 图形验证码
│   ├── db/schema.sql         建表脚本
│   ├── db/seed.js            种子数据
│   ├── db/coffee.db          SQLite 数据库文件（运行时生成）
│   ├── routes/auth.js        登录、注册、验证码、当前用户
│   ├── routes/public.js      分类、商品列表/详情/搜索、收藏
│   ├── routes/admin.js       商品/分类/用户 CRUD、统计
│   ├── routes/ai.js          AI 咖啡推荐（无密钥时规则兜底）
│   └── .env.example          环境变量示例
├── docs/
│   ├── reference/            品牌视觉参考
│   ├── screenshots/          运行截图
│   └── api-test/             接口测试记录
├── agents.md                 项目规则（命名、目录、代码风格、Git、安全）
├── 24001011115-魏鹏-prompt.md      提示词记录
├── 24001011115-魏鹏-interface.md   接口文档
├── 24001011115-魏鹏-database.md    数据库文档
└── 24001011115-魏鹏.sql            数据库导出（含测试数据）
```

## 本地运行步骤

最快方式：双击根目录 `start.bat`，脚本会自动检查依赖、初始化数据库、启动服务并打开浏览器。

手动方式：

1. 进入后端目录并安装依赖：
   ```bash
   cd backend
   npm install
   ```
2. 初始化数据库与种子数据（首次或需要重置时执行）：
   ```bash
   node db/seed.js --force
   ```
3. 启动服务：
   ```bash
   npm start
   ```
4. 浏览器访问 <http://localhost:3000>，服务同时托管前台与后台页面。
5. 测试账号：
   - 管理员：`admin / admin123`
   - 普通用户：`weipeng / user123`

> 数据库文件 `backend/db/coffee.db` 已加入 `.gitignore`，克隆后执行第 2 步即可重建；也可直接执行根目录 `24001011115-魏鹏.sql`。

## 功能清单

### 前台（8 页）
- 首页：全屏 hero、canvas 咖啡蒸汽粒子、精选咖啡轮播（自动 + 指示点）、分类选项卡、品牌故事数字、AI 推荐面板
- 菜单列表：分类筛选、卡片网格、接口分页、搜索入口
- 商品详情：URL `id` 传参、规格参数、收藏、相关推荐、最近浏览
- 登录 / 注册：正则校验、SVG 图形验证码、token 登录态保持、登录后回跳
- 我的：用户信息、收藏列表、最近浏览，管理员可见「进入管理后台」入口
- 搜索：关键词检索、搜索历史（localStorage）、分页
- 关于：品牌故事、门店信息、联系方式

### 后台（4 页）
- 仪表盘：概览卡片 + 分类占比饼图 + 近 7 天注册折线（ECharts，数据来自统计接口）
- 商品管理、分类管理、用户管理：列表、搜索、分页、新增、编辑、删除
- 未登录或非管理员访问后台页面与 `/api/admin/*` 均被拦截

### 交互与动画
轮播图、分类 tab、搜索过滤、滚动吸顶、返回顶部、表单校验、收藏、分页、最近浏览；transition 悬停、animation 呼吸指示点、canvas 蒸汽粒子。

### AI 咖啡推荐
`POST /api/ai/recommend`：配置 `AI_API_KEY` 时由后端代理调用兼容 OpenAI 协议的大模型接口；未配置时按口味关键词从数据库商品中规则推荐，前端不暴露任何密钥。

## 接口与文档

- 接口文档：[24001011115-魏鹏-interface.md](24001011115-魏鹏-interface.md)
- 数据库文档：[24001011115-魏鹏-database.md](24001011115-魏鹏-database.md)
- 提示词记录：[24001011115-魏鹏-prompt.md](24001011115-魏鹏-prompt.md)
- 项目规则：[agents.md](agents.md)

## 说明

- 所有页面文件头注释包含姓名、学号、日期与功能名称。
- 所有 CSS 类名、ID、JS 变量函数与数据库表名统一使用 `wp_` 前缀（魏鹏 → wp）。
- 资源文件名全部为英文，无汉字文件名。
- 前台依赖后端接口，因此不部署到纯静态托管平台，按上述步骤本地运行验收。
