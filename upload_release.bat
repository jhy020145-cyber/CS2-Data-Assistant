@echo off
chcp 65001 >nul
REM 一键上传大文件到 GitHub Release（双击运行）
REM 用法：直接双击，或 upload_release.bat v1.2.0 指定版本号

setlocal
cd /d "%~dp0"

set "VER=%~1"
if "%VER%"=="" set "VER=v1.2.0"
set "REPO=CS2-Data-Assistant"

echo === 上传版本 %VER% 到 %REPO% ===

REM 先推送代码（如有新改动）
git add -A
git commit -m "更新 %VER%" 2>nul
git push origin main

REM 创建 Release（已存在则跳过）
gh release view %VER% --repo %REPO% >nul 2>&1
if errorlevel 1 (
  gh release create %VER% --repo %REPO% --title "%VER%" --notes "见仓库 README / 前端代码。"
) else (
  echo Release %VER% 已存在，直接上传文件。
)

REM 上传所有 exe 和 dem 文件
for %%f in (*.exe *.dem) do (
  echo 上传 %%f ...
  gh release upload %VER% "%%f" --repo %REPO% --clobber
)

echo === 完成 ===
pause
