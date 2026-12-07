-- 种子数据：仅在对应表为空时插入，重复启动不会覆盖/复活已删除的数据

INSERT INTO article (id, title, summary, content, tag, publish_date, read_time, status)
SELECT id, title, summary, content, tag, publish_date, read_time, status FROM (
  SELECT 1 AS id,
         'Vue3 组件通信总结' AS title,
         '一文搞懂 defineProps / defineEmits / defineModel 三件套的使用场景与区别。' AS summary,
         'Vue3 的 <script setup> 提供了三个编译宏来处理组件通信。\n\n## defineProps\n父 → 子单向传值，子组件只读。适合传递列表数据、配置项。\n\n## defineEmits\n子 → 父事件上报。适合按钮点击、表单提交等需要父组件响应的场景。\n\n## defineModel\n父子双向绑定，是 props + emit 的语法糖。适合输入框等可编辑字段。\n\n三者的核心区别在于数据流向：props 单向下发、emit 单向上报、model 双向同步。' AS content,
         'Vue' AS tag,
         '2026-09-20' AS publish_date,
         5 AS read_time,
         'published' AS status
  UNION ALL
  SELECT 2,
         '从前端小白到独立交付项目',
         '记录我从大二接触 HTML 到现在能独立做小项目的学习路径与踩坑经验。',
         '回头看这一年多的前端学习路径，大致经历了这几个阶段：\n\n1. HTML/CSS 基础：先把页面"画"出来，理解盒子模型、Flex 布局\n2. JavaScript 进阶：闭包、this、异步是三座大山，跨过去就入门了\n3. 框架实战：Vue2 到 Vue3，组件化思维是最大转变\n4. 工程化：npm、Vite、构建部署，真正能"交付"项目\n\n最大的体会是：别只看视频，一定要动手做小项目，哪怕是接金币小游戏这种。',
         '成长',
         '2026-09-15',
         8,
         'published'
  UNION ALL
  SELECT 3,
         '我的第一个微信小程序上线了',
         '从需求分析到上线审核，分享独立开发一个小程序的完整流程与踩坑。',
         '小程序开发流程分享：\n\n- 需求分析：确定核心功能，别贪多\n- 注册账号 + AppID：个人主体也能注册\n- WXML/WXSS：类 HTML/CSS 但有差异\n- 调接口：注意域名白名单配置\n- 提交审核：第一次被拒了，改了交互描述才过\n\n最坑的是审核，文案要避免"最""第一"这类绝对化用语。',
         '小程序',
         '2026-09-10',
         6,
         'published'
) AS seed
WHERE NOT EXISTS (SELECT 1 FROM article);

INSERT INTO project (id, name, description, link, image, tech, highlights, sort_order)
SELECT id, name, description, link, image, tech, highlights, sort_order FROM (
  SELECT 1 AS id,
         '接金币小游戏' AS name,
         '60 秒接金币（+2 / 漏接 -0.5 / 炸弹 -1），难度递增，新纪录本地保存，支持键鼠触屏与暂停。' AS description,
         'https://huang666-rgb.github.io/collect-coins/' AS link,
         '/image/coin-game.png' AS image,
         '["Canvas 2D","原生 JS","Web Audio 音效","localStorage 存档"]' AS tech,
         '["卡通动画风（旋转金币、眨眼小篮子、粒子震屏）","双击即玩","难度可见","破纪录有仪式感"]' AS highlights,
         1 AS sort_order
  UNION ALL
  SELECT 2,
         '滇品会管理系统',
         '买家收购票、卖家自产自销、销项发票开具（蓝票/红票管理）；基础设置含开票信息、附加信息、账号管理、角色管理、信息管理、消息中心。账号模块实现完整增删改查、搜索分页、转移超管。',
         '',
         '/image/dianpin.png',
         '["Umi Max 4","React 18","TypeScript","Ant Design 5","Spring Boot","MyBatis","MySQL"]',
         '["三级权限：菜单隐藏、页面 403 守卫、后端接口鉴权联动，角色变更实时生效","超管内置保护：不可改删，转移需确认且写库后回拉校验，杜绝假成功","交互细节：消息角标实时联动、详情抽屉、搜索后刷新自动重置条件","交付 69 条测试用例并按禅道格式导入验证通过"]',
         2
  UNION ALL
  SELECT 3,
         '奶茶点餐动画',
         '交互动画风格的奶茶点餐小应用，可选配料、实时结算，购物车数量增减联动。',
         'https://huang666-rgb.github.io/-milk-tea-ordering-animation-/',
         '/image/milktea.png',
         '["Vue 3","CSS 动画","组件通信"]',
         '["点餐动效流畅自然","结算实时联动","视觉风格清新可爱且适配手机端"]',
         3
  UNION ALL
  SELECT 4,
         'AI 跨境电商文案生成与合规检测系统',
         '面向跨境卖家，输入商品信息后自动生成多平台 Listing 文案（标题、五点描述、关键词），并进行合规检测，输出违规项与修改建议；支持两级品类联动、AI 文案改写与修复。',
         '',
         '/image/crossborder.png',
         '["Vue 3","TypeScript","Element Plus","Pinia","NestJS","TypeORM","MySQL"]',
         '["合规规则采用可插拔架构——规则以数据记录形式存储，分为通用规则与品类规则两层，新增品类只需添加配置、无需修改代码","基于真实亚马逊案例（CB650R 水箱护罩适配声明）设计头盔专用与配件专用两套词表，避免跨品类误判"]',
         4
) AS seed
WHERE NOT EXISTS (SELECT 1 FROM project);

INSERT INTO profile (id, name, major_class, direction, intro, motto, email, github, avatar_url, photo_url)
SELECT 1, '黄晨语', '计算机科学与技术', '前端开发 / Frontend Development',
       '我是一名热爱前端开发的在校大学生，目前大三，专注于 Vue2 / Vue3 与 微信小程序 开发方向。\n从大二开始系统学习前端，从 HTML/CSS/JS 基础入手，逐步掌握了组件化开发、前后端交互、前端工程化等核心技能。\n平时喜欢通过做小项目来巩固知识，比如接金币小游戏、购物车网页等。\n目前正在寻找前端实习机会，希望能在真实业务场景中进一步提升自己的工程能力与团队协作能力。',
       '认真做事，快乐写码 ✨', 'hcy8886@qq.com', 'https://github.com/huang666',
       '/image/头像.jpg', '/image/hero.jpg'
WHERE NOT EXISTS (SELECT 1 FROM profile WHERE id = 1);

INSERT INTO skill (id, type, text, detail, sort_order)
SELECT id, type, text, detail, sort_order FROM (
  SELECT 1 AS id, 'tech' AS type, 'HTML5 / CSS3' AS text,
         '掌握语义化标签、Flex/Grid 布局，能还原设计稿，熟悉 CSS 动画。' AS detail, 1 AS sort_order
  UNION ALL SELECT 2, 'tech', 'JavaScript（ES6+）', '熟悉闭包、this 指向、作用域链、异步编程（Promise/async）。', 2
  UNION ALL SELECT 3, 'tech', 'Vue2 / Vue3', '掌握组件化开发、父子通信、computed/watch、生命周期。', 3
  UNION ALL SELECT 4, 'tech', 'React', '掌握函数组件、Hooks、组件通信与状态管理。', 4
  UNION ALL SELECT 5, 'tech', 'SpringBoot', '掌握 Spring Boot 基础开发，能搭建 RESTful 接口。', 5
  UNION ALL SELECT 6, 'tech', '前端工程化', '了解 npm、Webpack、Vite，能配置基础开发环境。', 6
  UNION ALL SELECT 7, 'hobby', '打篮球 🏀', '每周打 2–3 次，喜欢团队配合，抗压能力强。', 7
) AS seed
WHERE NOT EXISTS (SELECT 1 FROM skill);
