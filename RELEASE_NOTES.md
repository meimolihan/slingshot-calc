本轮更新：
- 新增 vercel.json：指定 Go Framework Preset，buildCommand 从 VERSION 注入版本号
- 新增 .vercelignore：排除 bin/dist/*.exe，避免 CLI 上传时 Windows 二进制被误认为服务端产物
- .gitignore 忽略本地 vercel build 产物 server
- 支持直接部署到 Vercel（Go runtime），无需改动业务代码

> Docker Hub 镜像（`mobufan/slingshot-calc`）暂未上架：仓库未配置 `DOCKERHUB_USERNAME` / `DOCKERHUB_TOKEN`，
> 本次发版自动降级为只推 GHCR。补齐这两个 Secret 后重跑发版即可同步上架。

```bash
docker pull ghcr.io/meimolihan/slingshot-calc:latest
```
```bash
docker pull ghcr.io/meimolihan/slingshot-calc:v1.0.9
```

## 二进制安装
```bash
bash -c "$(curl -sSL https://raw.githubusercontent.com/meimolihan/slingshot-calc/main/scripts/install.sh)" -p 8080 -d /var/lib/slingshot-calc
```

## 二进制卸载
```bash
bash -c "$(curl -sSL https://raw.githubusercontent.com/meimolihan/slingshot-calc/main/scripts/uninstall.sh)" -y --purge
```
