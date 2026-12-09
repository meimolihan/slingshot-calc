界面改造为赛博朋克 HUD 主题：霓虹青 / 品红双色、36px 网格底纹、CRT 扫描线、渐变描边面板 + HUD 角标、切角按钮与菱形滑块；数字统一等宽字体并加辉光；主卡改深底浅字修正对比；默认深色、浅色保留白昼霓虹、打印自动降级白底；修复窄视口横向溢出

> Docker Hub 镜像（`mobufan/slingshot-calc`）暂未上架：仓库未配置 `DOCKERHUB_USERNAME` / `DOCKERHUB_TOKEN`，
> 本次发版自动降级为只推 GHCR。补齐这两个 Secret 后重跑发版即可同步上架。

```bash
docker pull ghcr.io/meimolihan/slingshot-calc:latest
```
```bash
docker pull ghcr.io/meimolihan/slingshot-calc:v1.0.3
```

## 二进制安装
```bash
bash -c "$(curl -sSL https://raw.githubusercontent.com/meimolihan/slingshot-calc/main/scripts/install.sh)" -p 8080 -d /var/lib/slingshot-calc
```

## 二进制卸载
```bash
bash -c "$(curl -sSL https://raw.githubusercontent.com/meimolihan/slingshot-calc/main/scripts/uninstall.sh)" -y --purge
```
