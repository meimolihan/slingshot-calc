安装脚本：下载改为加速镜像优先（ghfast.top → ghproxy.net → gh.xxooo.cf → githubproxy.cc → 原始地址兜底）；名称统一为「弹弓皮筋助手」（含 systemd Description、镜像标签、CNB 仓库描述）

> Docker Hub 镜像（`mobufan/slingshot-calc`）暂未上架：仓库未配置 `DOCKERHUB_USERNAME` / `DOCKERHUB_TOKEN`，
> 本次发版自动降级为只推 GHCR。补齐这两个 Secret 后重跑发版即可同步上架。

```bash
docker pull ghcr.io/meimolihan/slingshot-calc:latest
```
```bash
docker pull ghcr.io/meimolihan/slingshot-calc:v1.0.2
```

## 二进制安装
```bash
bash -c "$(curl -sSL https://raw.githubusercontent.com/meimolihan/slingshot-calc/main/scripts/install.sh)" -p 8080 -d /var/lib/slingshot-calc
```

## 二进制卸载
```bash
bash -c "$(curl -sSL https://raw.githubusercontent.com/meimolihan/slingshot-calc/main/scripts/uninstall.sh)" -y --purge
```
