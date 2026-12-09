本轮更新：
- 弹道改为从弹弓两撑头中间穿出：弓整体对齐到弓门中点（世界原点=枪口）
- 瞄准面板皮兜提示移到底部，避免压住弓柄
- 赛博朋克风格 UI 复查：统一过渡时长、锥度选中态改 HUD 风、面板描边分层
- 文字与背景对比度提亮，光晕与扫描线强度收敛，避免刺眼
- 滑块热区从 6px 撑到 26px（移动端 44px），移动端按钮补到 44px

> Docker Hub 镜像（`mobufan/slingshot-calc`）暂未上架：仓库未配置 `DOCKERHUB_USERNAME` / `DOCKERHUB_TOKEN`，
> 本次发版自动降级为只推 GHCR。补齐这两个 Secret 后重跑发版即可同步上架。

```bash
docker pull ghcr.io/meimolihan/slingshot-calc:latest
```
```bash
docker pull ghcr.io/meimolihan/slingshot-calc:v1.0.8
```

## 二进制安装
```bash
bash -c "$(curl -sSL https://raw.githubusercontent.com/meimolihan/slingshot-calc/main/scripts/install.sh)" -p 8080 -d /var/lib/slingshot-calc
```

## 二进制卸载
```bash
bash -c "$(curl -sSL https://raw.githubusercontent.com/meimolihan/slingshot-calc/main/scripts/uninstall.sh)" -y --purge
```
