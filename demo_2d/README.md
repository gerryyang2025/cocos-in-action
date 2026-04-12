# demo_2d

一个基于 Cocos Creator 3.8 的 2D 跳跃 demo，按仓库中的 [docs/demo_2d/README.md](../docs/demo_2d/README.md) 设计文档实现。

## 打开方式

1. 打开 Cocos Dashboard
2. 选择 **导入项目**
3. 选中当前仓库下的 `demo_2d/` 目录
4. 使用 Cocos Creator 3.8.x 打开项目

## 玩法

- 鼠标左键：跳 1 格
- 鼠标右键：跳 2 格
- 键盘 `J` / `A` / `Left` / `Space`：跳 1 格
- 键盘 `K` / `D` / `Right` / `Enter`：跳 2 格
- 触摸屏左半区：跳 1 格
- 触摸屏右半区：跳 2 格

## 项目说明

这个 demo 采用“最小场景 + 运行时生成节点”的实现方式：

- 场景文件只挂载了一个 `GameBootstrap`
- 角色、道路、UI 和世界结构都在运行时由脚本生成
- 这样更利于在代码层维护结构，也方便后续继续扩展

另外补充了一个无需安装 Cocos Editor 的纯网页预览版：[web-preview/README.md](./web-preview/README.md)。

如果你想了解这个网页版是如何从 Cocos 工程思路迁移出来的，可以继续阅读：[docs/demo_2d/WEB_PREVIEW.md](../docs/demo_2d/WEB_PREVIEW.md)。

## 当前实现

- 开始菜单
- HUD 步数与最高分
- 随机道路生成
- 单步 / 双步跳跃
- 世界跟随滚动
- 失败结算与重开
- 触摸输入适配
