@echo off
REM ============================================================
REM slingshot-calc - Windows 本地运行脚本
REM 用法：build 后再运行，或直接双击（自动查找二进制）
REM   run-server.bat            默认端口 8080
REM   run-server.bat 18080      指定端口
REM 说明：Windows 上等价于 scripts/install.sh 的「后台运行模式」，
REM       不注册系统服务；生产部署请用 Linux systemd 或 Docker。
REM ============================================================
setlocal enabledelayedexpansion

set "APP=slingshot-calc"
set "PORT=%~1"
if "%PORT%"=="" set "PORT=8080"

set "ROOT=%~dp0.."
set "BIN="
for %%F in ("%ROOT%\bin\%APP%.exe" "%ROOT%\%APP%.exe") do (
    if exist %%F if not defined BIN set "BIN=%%~F"
)

if not defined BIN (
    echo [错误] 未找到 %APP%.exe，请先执行: make build  或  go build -o bin\%APP%.exe .
    exit /b 1
)

echo [信息] 二进制: %BIN%
echo [信息] 端口  : %PORT%
echo [信息] 访问  : http://127.0.0.1:%PORT%
echo.

set "PORT=%PORT%"
"%BIN%"

endlocal
