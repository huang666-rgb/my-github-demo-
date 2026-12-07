# 个人作品集（Vue3 + NestJS + MySQL + DeepSeek）

一个可用于求职展示的个人站点：关于我、技能、作品集、文章、AI 助手。前端 Vue3 + Vite + Pinia + Element Plus，后端 NestJS + TypeORM + MySQL，AI 对话通过后端代理 DeepSeek 的流式接口（API Key 不出现在浏览器）。

## 架构

```
浏览器 ──► Nginx(:80) ──┬── /            Vue 构建产物（history 路由）
                        └── /api/*       反向代理 ──► NestJS(:8080) ──► MySQL(:3306)
                                                          └──► api.deepseek.com（SSE 流式）
```

## 目录

```
frontend/              前端（Vue3 + Vite）
  src/                 api/ stores/ views/ components/
  nginx.conf           Nginx 配置（静态资源 + /api 反代 + SSE 关闭缓冲）
backend-nest/          NestJS 后端
  src/db/schema.sql    建表脚本（幂等）
  src/db/data.sql      种子数据（表为空时才插入）
docker-compose.yml     mysql / backend / web 三容器
.env.example           部署环境变量模板
```

## 本地开发

前置：Node 22+、MySQL 8。

1. 建库（只需一次）：

```sql
CREATE DATABASE portfolio CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

2. 启动后端（表结构与种子数据会在启动时自动创建）：

```bash
cd backend-nest
npm install
# 可用环境变量覆盖，默认连 root/123456@localhost:3306/portfolio
# export DB_PASSWORD=你的密码
# export DEEPSEEK_API_KEY=sk-xxx
npm run start:dev
```

3. 启动前端：

```bash
cd frontend
npm install
npm run dev
```

打开 http://localhost:5173 。开发服务器会把 `/api` 代理到 `http://localhost:8080`。

## 账号与配置

| 配置 | 环境变量 | 默认值 |
|---|---|---|
| 管理员初始密码（仅首次创建时使用） | `APP_ADMIN_PASSWORD` | `12345678` |
| token 签名密钥 | `APP_AUTH_SECRET` | 占位串，生产必须修改 |
| DeepSeek Key | `DEEPSEEK_API_KEY` | 空（未配置时 AI 接口返回提示） |
| DeepSeek 模型 | `DEEPSEEK_MODEL` | `deepseek-chat` |
| 数据库连接 | `DB_HOST` / `DB_PORT` / `DB_USER` / `DB_PASSWORD` / `DB_NAME` | localhost / 3306 / root / 123456 / portfolio |

登录入口在右上角「🔐 登录」，登录后可编辑资料、上传头像/大图、管理文章。修改密码在认证页内完成，密码以 BCrypt 密文存库。

## 部署到云服务器（Docker，一步上线）

1. 服务器安装 Docker 与 Docker Compose（2C4G 起，安全组放行 80 端口）。
2. 克隆仓库并准备环境变量：

```bash
git clone <你的仓库地址> && cd my-github-demo--main
cp .env.example .env
vim .env    # 填 MYSQL_ROOT_PASSWORD、APP_AUTH_SECRET、DEEPSEEK_API_KEY
```

3. 构建并启动：

```bash
docker compose up -d --build
docker compose ps        # 三个服务应为 running / healthy
```

4. 浏览器访问 `http://服务器公网IP`（国内服务器绑定域名需 ICP 备案，未备案直接用 IP 演示）。

## 数据说明与备份

- `schema.sql` / `data.sql` 只在**对应表为空时**播种，重复启动不会覆盖或复活已删除的数据。
- 之后在页面里新增/修改的文章、资料、图片全部只存 MySQL（容器数据卷 `mysql-data`），不会回写到仓库。
- 备份：

```bash
docker exec portfolio-mysql mysqldump -uroot -p"$MYSQL_ROOT_PASSWORD" portfolio > backup.sql
```

- 恢复：`docker exec -i portfolio-mysql mysql -uroot -p"密码" portfolio < backup.sql`

## 安全提示

- `.env` 已被 `.gitignore` 排除，切勿把数据库密码、DeepSeek Key、`APP_AUTH_SECRET` 提交到 GitHub。
- 上线后第一时间登录并修改默认管理员密码。
- AI 接口按 IP 限流（10 次/分钟），单条消息长度上限 2000 字。
