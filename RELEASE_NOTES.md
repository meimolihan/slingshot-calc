本轮更新：
- 页头 logo 换成彩色弹弓图标（浅底卡片包裹，深浅主题都能看全配色）
- 新增 favicon.svg 与 apple-touch-icon.png，index.html 补齐 icon / apple-touch-icon / mask-icon
- SVG viewBox 收紧到图形包围盒，小尺寸下不再糊成一团
- 深/浅色预览图按新页头重拍

> Docker Hub 镜像（`mobufan/slingshot-calc`）暂未上架：仓库未配置 `DOCKERHUB_USERNAME` / `DOCKERHUB_TOKEN`，
> 本次发版自动降级为只推 GHCR。补齐这两个 Secret 后重跑发版即可同步上架。

```bash
docker pull ghcr.io/meimolihan/slingshot-calc:latest
```
```bash
docker pull ghcr.io/meimolihan/slingshot-calc:v1.0.7
```

## 二进制安装
```bash
bash -c "$(curl -sSL https://raw.githubusercontent.com/meimolihan/slingshot-calc/main/scripts/install.sh)" -p 8080 -d /var/lib/slingshot-calc
```

## 二进制卸载
```bash
bash -c "$(curl -sSL https://raw.githubusercontent.com/meimolihan/slingshot-calc/main/scripts/uninstall.sh)" -y --purge
```
