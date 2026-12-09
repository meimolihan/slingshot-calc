首次发布：整表拉伸比重标定（6.2→5.0，四锥度同步钳入 5.0–6.3 安全区）+ 工程化对齐（scripts 安装/卸载、单条链式发版流水线、systemd 部署、镜像 mobufan/slingshot-calc）

```bash
docker pull mobufan/slingshot-calc:latest
```
```bash
docker pull mobufan/slingshot-calc:v1.0.0
```

```bash
docker pull ghcr.io/meimolihan/slingshot-calc:latest
```
```bash
docker pull ghcr.io/meimolihan/slingshot-calc:v1.0.0
```

## 二进制安装
```bash
bash -c "$(curl -sSL https://raw.githubusercontent.com/meimolihan/slingshot-calc/main/scripts/install.sh)" -p 8080 -d /var/lib/slingshot-calc
```

## 二进制卸载
```bash
bash -c "$(curl -sSL https://raw.githubusercontent.com/meimolihan/slingshot-calc/main/scripts/uninstall.sh)" -y --purge
```
