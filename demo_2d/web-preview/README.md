# web-preview

`web-preview` 是 `demo_2d` 的纯静态网页预览版，用来在没有安装 Cocos Creator 编辑器的情况下先验证玩法和视觉方向。

## 运行方式

### 方式一：直接打开

直接双击 [index.html](/Users/gerry/Proj/github/new/cocos-in-action/demo_2d/web-preview/index.html) 即可。

### 方式二：本地静态服务器

如果浏览器对 `file://` 有限制，建议在当前目录起一个静态服务：

```bash
cd demo_2d/web-preview
python3 -m http.server 8080
```

然后访问：

```text
http://127.0.0.1:8080/
```

## 支持的操作

- 鼠标左键：跳 1 格
- 鼠标右键：跳 2 格
- 键盘 `A` / `J` / `Space` / `Left`：跳 1 格
- 键盘 `D` / `K` / `Enter` / `Right`：跳 2 格
- 触摸左半区：跳 1 格
- 触摸右半区：跳 2 格

## 说明

这个版本不是 Cocos 运行时产物，而是一个独立实现的网页玩法预览层：

- 用来快速验证玩法和视觉方向
- 不依赖 Cocos Creator 编辑器
- 不保证和最终 Cocos 版本逐像素一致

如果你想了解它和 `demo_2d` Cocos 工程之间的关系、模块映射和维护方式，可以阅读：[../../docs/demo_2d/WEB_PREVIEW.md](../../docs/demo_2d/WEB_PREVIEW.md)。
