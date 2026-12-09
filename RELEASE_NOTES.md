工程化降噪：Docker Hub / CNB 凭据缺失时改用 notice 提示（不再产生黄色告警），发版备注不再给出未上架的 Docker Hub 镜像地址

> Docker Hub 镜像（`mobufan/slingshot-calc`）暂未上架：仓库未配置 `DOCKERHUB_USERNAME` / `DOCKERHUB_TOKEN`，
> 本次发版自动降级为只推 GHCR。补齐这两个 Secret 后重跑发版即可同步上架。

```bash
docker pull ghcr.io/meimolihan/slingshot-calc:latest
```
```bash
docker pull ghcr.io/meimolihan/slingshot-calc:v1.0.1
```

## 二进制安装
```bash
bash -c "$(curl -sSL https://raw.githubusercontent.com/meimolihan/slingshot-calc/main/scripts/install.sh)" -p 8080 -d /var/lib/slingshot-calc
```

## 二进制卸载
```bash
bash -c "$(curl -sSL https://raw.githubusercontent.com/meimolihan/slingshot-calc/main/scripts/uninstall.sh)" -y --purge
```
