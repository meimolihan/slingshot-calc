本轮更新：
- 侧视图可拖拽皮兜模拟真实击发：位移换算为拉距与瞄点偏移，松手撒放
- 合成撒放/命中音效，命中后播报环数与修正方向
- 靶面改 10 环制，下坠刻度标签避让靶环
- A4 配置单合并为单页，只输出当前选择的配置明细
- docker-compose.yml 精简：移除与 Dockerfile 重复的 TZ/PORT/healthcheck

> Docker Hub 镜像（`mobufan/slingshot-calc`）暂未上架：仓库未配置 `DOCKERHUB_USERNAME` / `DOCKERHUB_TOKEN`，
> 本次发版自动降级为只推 GHCR。补齐这两个 Secret 后重跑发版即可同步上架。

```bash
docker pull ghcr.io/meimolihan/slingshot-calc:latest
```
```bash
docker pull ghcr.io/meimolihan/slingshot-calc:v1.0.6
```

## 二进制安装
```bash
bash -c "$(curl -sSL https://raw.githubusercontent.com/meimolihan/slingshot-calc/main/scripts/install.sh)" -p 8080 -d /var/lib/slingshot-calc
```

## 二进制卸载
```bash
bash -c "$(curl -sSL https://raw.githubusercontent.com/meimolihan/slingshot-calc/main/scripts/uninstall.sh)" -y --purge
```
