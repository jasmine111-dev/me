# agents.md — 咖啡厅品牌设计项目规则

> 课程：高级网页设计I 三级项目　学生：魏鹏　学号：24001011115
> 项目：PC 端「咖啡厅品牌设计」，高精度模仿 Blue Bottle Coffee 官网的品牌视觉与版式。

## 一、技术栈与硬性约束

1. 前端只使用原生 HTML5、CSS3、ES6+ JavaScript；图标使用本地 iconfont 字体，图表使用本地 ECharts。
2. 禁止 Vue、React、jQuery、Bootstrap、任何 UI 组件库与 CSS 框架。
3. 禁止 CDN 与任何在线资源引入；图片、图标、字体、脚本全部位于 `frontend/` 本地目录。
4. 后端使用 Node.js + Express + Node 内置 `node:sqlite`（路径 A：真实后端 + 真实数据库）。
5. 页面文字一律由 HTML + CSS 实现，不得使用带文字的截图充当页面图片。
6. 前后端分离：前端只通过 `fetch` 调用 `/api/*` 获取 JSON，不直接读写数据库。

## 二、命名约定

1. 所有 CSS 类名、ID、JS 变量/函数、数据库表名统一以小写 `wp_` 开头（魏鹏 → wp），例如 `wp_nav`、`wp_productGrid`、`wp_renderList`、`wp_products`。
2. 源码、页面、样式、脚本、图片、字体文件名全部使用英文小写短横线命名，禁止汉字文件名或目录名。
3. 图片使用语义化英文名，如 `hero-pour-over.jpg`、`latte-art-cup.jpg`。
4. 数据库字段使用小写下划线，如 `category_id`、`created_at`。
5. 接口路径使用复数资源名：`/api/products`、`/api/categories`、`/api/admin/users`。

## 三、目录约定

```
大作业/
├── frontend/            前台与后台页面（静态资源全部在此）
│   ├── index.html       首页
│   ├── list.html        菜单列表页
│   ├── detail.html      商品详情页
│   ├── login.html       登录页
│   ├── register.html    注册页
│   ├── profile.html     我的（含管理端入口）
│   ├── search.html      搜索结果页
│   ├── about.html       关于页
│   ├── admin/           管理端（仪表盘、商品、分类、用户）
│   ├── css/             全站样式 weipeng.css 与后台样式
│   ├── js/              页面脚本与公共脚本
│   ├── images/          本地图片
│   ├── fonts/           iconfont 字体文件
│   └── vendor/          本地第三方库（echarts）
├── backend/             Express 服务与 SQLite 数据库
│   ├── server.js        入口，静态托管 frontend/
│   ├── db.js            数据库连接与初始化
│   ├── db/              schema.sql、seed.js、coffee.db
│   └── routes/          接口路由
├── docs/                参考截图、运行截图、接口测试截图
├── agents.md            本文件
├── README.md            项目说明与运行步骤
├── 24001011115-魏鹏-prompt.md      提示词记录（追加不覆盖）
├── 24001011115-魏鹏-interface.md   接口文档
├── 24001011115-魏鹏-database.md    数据库文档
└── 24001011115-魏鹏.sql            数据库导出
```

## 四、代码风格

1. HTML：语义化标签（header/nav/main/section/footer/article），缩进 2 空格，属性用双引号。
2. CSS：按「变量 → 基础 → 布局 → 组件 → 页面」分区，类选择器优先，避免深层嵌套与 `!important`。
3. JS：使用 `const/let`、`async/await`，函数命名为 `wp_` + 动词短语（如 `wp_loadProducts`），DOM 查询集中且判空。
4. 每个页面复用公共页头页脚；每页只引入 `weipeng.css`，后台页面额外引入 `admin.css`。
5. 所有接口返回统一结构：`{ "code": 0, "message": "ok", "data": ... }`；错误返回非 0 code 与中文 message。

## 五、文件头注释

每个 HTML 文件首行必须包含：

```html
<!-- 姓名：魏鹏 学号：24001011115 日期：2026-12-03 功能名称：首页 -->
```

JS/CSS 文件使用对应的块注释，同样写明姓名、学号、日期与用途。

## 六、提示词记录

1. 每次向 AI 提问前或完成后，将提示词追加写入 `24001011115-魏鹏-prompt.md`，只追加不覆盖。
2. 每条记录包含：时间（`yyyy-mm-dd-hh-mm`）、使用模型、提示词全文、产出与修改说明。
3. 项目结束时不少于 10 条。

## 七、Git 规范

1. 每完成一个功能提交一次，禁止一次性 push 全部代码。
2. 提交信息使用 Conventional Commits 前缀：`feat:`、`fix:`、`docs:`、`style:`、`chore:`。
3. 提交前确认无 `node_modules/`、`backend/.env`、日志与临时文件。

## 八、安全约定

1. 密码使用 Node `crypto.scrypt` 加盐哈希存储，禁止明文。
2. 登录 token 由服务端 HMAC-SHA256 签名，前端存入 `localStorage`，请求头 `Authorization: Bearer <token>`。
3. 管理端页面与 `/api/admin/*` 接口均校验 token 与管理员角色，未登录返回 401 并跳转登录页。
4. 大模型密钥只存在于 `backend/.env`，不得出现在前端代码或提交记录中。
