# 自有服务器与子域名部署指南（3 分钟上线）

本项目构建完成后是 **100% 纯静态 HTML / CSS / JS 文件**（位于 `docs/.vitepress/dist/`），没有任何数据库和后端进程需要维护，哪怕 1 核 1G 的轻量服务器也能轻松抗住高并发访问。

---

## 第一步：上线前修改唯一配置中心（30 秒）

打开 [`docs/.vitepress/siteConfig.ts`](../docs/.vitepress/siteConfig.ts)，把以下 4 项替换为你自己的真实信息：

1. `brandName` / `brandEn`：你的网站品牌名
2. `domain` / `siteUrl`：你打算开启的子域名（如 `codex.你的域名.com`）
3. `githubRepo` / `githubEditBase`：你新建的 GitHub 开源仓库地址
4. `creator`：你的小红书名称、公众号和交流提示

同时，记得同步修改 [`xiaohongshu/cards-template.html`](../xiaohongshu/cards-template.html) 第 7 张卡片里的域名与仓库名，然后运行：

```bash
pnpm cards
```

即可一键重新生成带有你真实子域名的 7 张高清小红书卡片！

---

## 第二步：本地打包静态文件

```bash
pnpm install
pnpm build
```

打包完成后，所有线上文件都在 **`docs/.vitepress/dist/`** 目录里。

---

## 第三步：配置子域名解析与服务器托管

### 1. 域名 DNS 解析
登录你的域名服务商（阿里云 / 腾讯云 / Cloudflare 等），添加一条 **A 记录**：
- 主机记录：`codex`（对应子域名 `codex.你的域名.com`）
- 记录值：你服务器的公网 IP 地址

### 2. 上传并托管静态文件（二选一）

#### 方式 A：使用宝塔 / 1Panel 面板（最省心）
1. 在面板中新建纯静态站点，绑定域名 `codex.你的域名.com`，一键申请免费 Let's Encrypt SSL 证书并开启强制 HTTPS。
2. 将本地 `docs/.vitepress/dist/` 里的**全部文件**上传解压到站点根目录。
3. 在站点「伪静态 / Nginx 配置」中加上这一段，支持 Clean URL 无 `.html` 访问：
   ```nginx
   location / {
       try_files $uri $uri.html $uri/ /index.html;
   }
   ```

#### 方式 B：原生 Linux + Nginx
1. 在服务器创建目录：
   ```bash
   sudo mkdir -p /var/www/codex101
   ```
2. 使用 `scp` / `rsync` 上传 `docs/.vitepress/dist/` 下的全部文件到 `/var/www/codex101/`。
3. 复制 [`deploy/nginx.conf`](./nginx.conf) 到 `/etc/nginx/conf.d/codex101.conf`，替换里面的 `codex.example.com`，执行 `sudo nginx -t && sudo systemctl reload nginx`。
4. 执行 `sudo certbot --nginx -d codex.你的域名.com` 自动配置免费 HTTPS 证书。

---

## 进阶：推送 GitHub 自动同步更新你的服务器

如果你希望以后每次写完新案例只需 `git push`，GitHub 开源仓库和你的自有服务器网站**同时自动更新**，直接使用仓库内置的 [`.github/workflows/deploy-server.yml`](../.github/workflows/deploy-server.yml)：

在你的 GitHub 仓库 → `Settings` → `Secrets and variables` → `Actions` 中填入 4 个密钥即可生效：
- `SERVER_HOST`：你的服务器 IP
- `SERVER_USER`：登录用户名（如 `root` 或 `ubuntu`）
- `SERVER_SSH_KEY`：SSH 私钥内容
- `SERVER_TARGET_DIR`：服务器静态目录（如 `/var/www/codex101`）
