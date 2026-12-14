# SeedAsk（JuneX）

一句话说清你要干什么，App 用七轮取舍把它变成一份能开工的执行清单。

## 结构

```
app/          界面本体（index.html + style.css + app.js），浏览器直接打开就能跑
android/      Android WebView 壳（MainActivity 负责热更新）
tools/        build.ps1 构建脚本、pack_apk.py、shot.py 页面自检
docs/         构建与热更新说明
```

## 热更新怎么工作

1. App 启动读 `main` 分支最新 commit sha（GitHub API）。
2. 用 `https://cdn.jsdelivr.net/gh/dkcoinlj/junex-seedask@<sha>/app/index.html` 加载界面。
3. 每个 sha 的 CDN 缓存不可变，换 sha 等于换版本，不用重装 APK。
4. 取不到 sha 或断网 → 回落 APK 内置的离线版（同一份 app/ 目录打进 assets）。

## 迭代约定

- 改界面只动 `app/`，推到 `main`，用户下次打开自动生效。
- 要改壳（权限、菜单、启动逻辑）才需要重新打 APK。
- 每次推送前先跑 `tools/shot.py` 自检：手机 390×844 渲染、无横向溢出、七轮可走完、导出可生成。
