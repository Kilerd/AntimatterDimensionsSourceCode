# 反物质维度 · 手机版 / 简体中文

[Antimatter Dimensions](https://github.com/IvarK/AntimatterDimensionsSourceCode) 的非官方改版：重做了手机界面，加入简体中文。

- 手机浏览器打开后可“添加到主屏幕”，当作 App 使用。
- 部署：`docker build -t antimatter-dimensions .`，容器以非 root 用户运行，监听 8080，健康检查 `/healthz`。
- 语言：选项 → 画面 → 语言，默认简体中文，可切换英文。
- 存档与官方版本完全互通，可以直接导入、导出。
- 译文在 `src/i18n/zh-CN/`，术语见 `src/i18n/GLOSSARY.md`；`node build/i18n/extract.js` 查看覆盖率，`--missing` 列出未翻译的文本，`--check` 校验。
- 手机布局在宽度小于 1024px 时启用，样式是 `public/stylesheets/mobile*.css`。

以下是原项目的说明。

# Antimatter Dimensions

## Run

To run the game locally, you will need to install
[Node.js](https://nodejs.org/) (LTS suggested).

First, run the following command in your terminal (or command line) while being
inside the checked out repository:

```
npm ci
```

After all the packages are installed, start up the game:

```
npm run serve
```

This will make the game served via your localhost, and the playable link will
be displayed in your terminal. The server **doesn't** need to be restarted
after you've made changes - just reload the page. The server **can**
occasionally crash, so check your terminal from time to time and run `serve`
again if needed.
