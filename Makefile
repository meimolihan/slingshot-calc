APP      := slingshot-calc
PORT     ?= 8080
VERSION  ?= $(shell tr -d ' \r\n' < VERSION 2>/dev/null || echo 0.1.0)
IMAGE    ?= mobufan/slingshot-calc
LDFLAGS  := -s -w -X main.Version=$(VERSION)

.PHONY: help run build test vet fmt image image-run docker-up docker-down cross clean

help:
	@echo "可用命令："
	@echo "  make run           本地运行（端口默认 8080，可用 PORT=xxxx 覆盖）"
	@echo "  make build         编译当前平台二进制到 bin/$(APP)（版本取自 VERSION）"
	@echo "  make test          运行单元测试"
	@echo "  make vet           静态检查"
	@echo "  make fmt           格式化代码"
	@echo "  make image         构建 Docker 镜像 $(IMAGE):$(VERSION)"
	@echo "  make image-run     前台运行容器（端口 $(PORT)）"
	@echo "  make cross         交叉编译 Linux amd64 / arm64 到 dist/"
	@echo "  make docker-up     后台运行（docker compose）"
	@echo "  make docker-down   停止 docker compose"
	@echo "  make clean         清理产物"

run:
	PORT=$(PORT) go run .

build:
	@mkdir -p bin
	CGO_ENABLED=0 go build -trimpath -ldflags "$(LDFLAGS)" -o bin/$(APP)$(if $(findstring windows,$(shell go env GOOS)),.exe,) .

test:
	go test ./...

vet:
	go vet ./...

fmt:
	go fmt ./...

image:
	docker build --build-arg APP_VERSION=$(VERSION) -t $(IMAGE):$(VERSION) -t $(IMAGE):latest .

image-run:
	docker run --rm -p $(PORT):8080 -e TZ=Asia/Shanghai $(IMAGE):latest

# 产物名与 GitHub Release 资产名保持一致，install.sh 按此下载
cross:
	mkdir -p dist
	GOOS=linux   GOARCH=amd64 CGO_ENABLED=0 go build -trimpath -ldflags "$(LDFLAGS)" -o dist/$(APP)_linux_amd64 .
	GOOS=linux   GOARCH=arm64 CGO_ENABLED=0 go build -trimpath -ldflags "$(LDFLAGS)" -o dist/$(APP)_linux_arm64 .
	GOOS=darwin  GOARCH=arm64 CGO_ENABLED=0 go build -trimpath -ldflags "$(LDFLAGS)" -o dist/$(APP)_darwin_arm64 .
	GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -trimpath -ldflags "$(LDFLAGS)" -o dist/$(APP)_windows_amd64.exe .
	@echo "已输出到 dist/"

docker-up:
	docker compose up -d --build

docker-down:
	docker compose down

clean:
	rm -rf dist bin $(APP) $(APP).exe
