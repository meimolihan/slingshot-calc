package main

// Version 构建版本号，由 release 流水线通过 -ldflags 注入：
//
//	go build -ldflags "-X main.Version=$(cat VERSION)"
//
// 仓库根目录的 VERSION 文件是版本号的唯一来源：scripts/build-and-push.sh
// 先改写它、提交并打 tag，release.yml 再校验两者一致，避免版本漂移。
// 本文件只承载工程信息，不参与任何计算逻辑。
var Version = "1.0.0"
