# demo_2d web-preview 说明

## 1. 文档目的

`web-preview` 用来解释 `demo_2d` 的纯网页预览版是如何从 Cocos 工程思路迁移出来的，以及它和“Cocos 官方 Web 构建”之间的区别。

这份文档主要回答三个问题：

- `web-preview` 是什么
- 它和 `demo_2d` Cocos 工程是什么关系
- 后续如果 Cocos 工程继续迭代，网页预览版应该如何同步维护

## 2. 先说结论

当前仓库中的 `demo_2d/web-preview/` 不是由 Cocos Creator 直接导出的浏览器构建产物，而是一个基于浏览器原生能力重新实现的“玩法预览层”。

它保留了 `demo_2d` 的核心规则：

- 状态切换
- 单步 / 双步跳跃
- 道路随机生成
- 相机横向跟随
- HUD 与结算
- 本地最高分存储

但它替换了 Cocos 的运行时能力：

- 不再使用 `Node / Component / Graphics / Camera / Input`
- 改为使用 `HTML / CSS / Canvas 2D / DOM Event / localStorage`

所以它的本质是：

“复刻玩法逻辑，重写表现层和运行环境。”

## 3. 它和 Cocos Web 构建有什么不同

这两个概念很容易混在一起，但实际上并不相同。

### 3.1 Cocos 官方 Web 构建

这是 Cocos Creator 的正式发布能力。

- 输入：Cocos 项目、场景、资源、脚本
- 输出：可在浏览器中运行的一组构建文件
- 特点：保留 Cocos 引擎运行时、资源管线、组件生命周期和场景结构

### 3.2 当前仓库的 web-preview

这是一个独立编写的静态网页版本。

- 输入：`demo_2d` 的设计规则与实现思路
- 输出：一个纯静态网页目录
- 特点：不依赖 Cocos 编辑器，也不依赖 Cocos 引擎运行时

### 3.3 实际区别

最直接的理解方式是：

- Cocos Web 构建：同一套工程，换一个发布平台
- `web-preview`：同一套玩法，换一个实现载体

## 4. 迁移的核心原理

从 Cocos 工程生成 `web-preview` 的关键，不是“复制场景文件”，而是把系统拆成两层：

- 规则层：和引擎无关，可以迁移
- 引擎层：依赖 Cocos，需要替换

### 4.1 规则层保留

这些内容在 Cocos 和网页版本中基本一致：

- 游戏状态机
- 输入动作定义
- 跳跃时长与抛物线公式
- 道路生成约束
- 落地判定
- 分数与最高分
- 世界横向滚动阈值

### 4.2 引擎层替换

这些内容在网页版中被重新实现：

- 场景节点树
- 组件生命周期
- 图形绘制接口
- 相机节点
- 事件输入系统
- UI 节点与按钮系统

也就是说，迁移时真正需要做的是：

1. 提取玩法规则
2. 用浏览器 API 重写渲染
3. 用浏览器事件重写输入
4. 用 DOM 重写 UI

## 5. 模块映射关系

下面是 `demo_2d` Cocos 工程和 `web-preview` 的主要对应关系。

| Cocos 工程模块 | 职责 | web-preview 对应实现 |
| --- | --- | --- |
| `assets/scripts/core/GameBootstrap.ts` | 搭建场景、背景、世界层、UI 层、相机与控制器 | `web-preview/index.html` 提供页面骨架，`web-preview/app.js` 负责初始化运行时 |
| `assets/scripts/core/GameManager.ts` | 维护状态机、分数、开始/重开、落地判定 | `app.js` 中的 `STATE`、`startRound()`、`finishRound()`、`handleJumpEnd()` |
| `assets/scripts/world/RoadGenerator.ts` | 道路数组生成、地块创建、安全判定 | `app.js` 中的 `generateRoad()`、`game.road`、`game.blocks` |
| `assets/scripts/player/PlayerController.ts` | 输入响应、跳跃状态、角色表现、落地事件 | `app.js` 中的 `tryJump()`、`update()`、`drawPlayer()`、`bindEvents()` |
| `assets/scripts/world/CameraFollow.ts` | 按阈值平滑跟随角色横向移动 | `app.js` 中的 `cameraOffset` 计算 |
| `assets/scripts/ui/UIController.ts` | 开始菜单、HUD、结算、触摸提示 | `index.html` 里的 HUD / Overlay / Touch Zones，配合 `app.js` 控制显隐 |

## 6. 三层替换方式

### 6.1 场景与节点

在 Cocos 里，场景是节点树，角色、地块、HUD 都是节点。

在 `web-preview` 里，结构拆成两部分：

- `index.html` 负责静态层级
- `canvas` 负责动态绘制

当前页面主要结构如下：

- 左侧说明面板
- 右侧游戏区域
- 游戏区域中的 `canvas`
- HUD
- 开始面板
- 结算面板
- 触摸按钮

因此，网页版并没有“把 Cocos 节点导出来”，而是把节点职责重新分配到 DOM 和 Canvas 上。

### 6.2 渲染与表现

在 Cocos 中：

- 背景用 `Graphics` 画
- 屋顶块用节点和 `Graphics` 画
- 玩家由多个子节点组成
- 镜头通过移动世界根节点来产生滚动效果

在 `web-preview` 中：

- 背景由 `drawBackground()` 绘制
- 屋顶和赛道由 `drawRoad()`、`drawTrackGlow()` 绘制
- 玩家由 `drawPlayer()` 绘制
- 镜头通过 `cameraOffset` 改变世界到屏幕的坐标映射

也就是说，Cocos 版本是“对象在场景里”，网页版是“对象在每一帧重新画出来”。

### 6.3 输入与交互

在 Cocos 中，输入依赖引擎事件：

- 鼠标事件
- 键盘事件
- 触摸事件

在网页版中，对应改成浏览器原生事件：

- `pointerdown`
- `contextmenu`
- `keydown`
- 触摸按钮点击

但动作抽象保持一致，仍然只有两类：

- 跳 1 格
- 跳 2 格

因此迁移时的原则是：

- 输入来源可以变
- 输入语义不能变

## 7. 为什么这种方式适合当前仓库

为这个仓库补 `web-preview`，主要有几个现实原因：

- 没安装 Cocos Creator 也能快速预览玩法
- 不需要打开编辑器就能确认节奏、布局和视觉方向
- 改网页布局、文案、交互提示的成本更低
- 适合在 PR、文档或录屏前做快速验证

对于当前这个轻量 demo 来说，这样做的收益很高，因为玩法规则简单、资源依赖少、运行时结构清晰。

## 8. 它的边界与限制

`web-preview` 不是 Cocos 版的完全替代品，存在明确边界。

### 8.1 一致性边界

它会尽量保持这些内容一致：

- 核心玩法
- 规则约束
- 操作方式
- 节奏体感

但不保证这些内容完全一致：

- 像素级视觉表现
- 动画细节
- 引擎渲染结果
- 资源加载与打包行为
- 不同设备上的性能特征

### 8.2 维护边界

当前 `web-preview` 不是自动生成的，因此：

- Cocos 逻辑改动后，网页版需要手动同步
- 如果后续玩法越来越复杂，双实现维护成本会升高
- 一旦进入资源驱动、动画驱动或特效驱动阶段，网页版和 Cocos 版差异会逐渐扩大

## 9. 推荐维护策略

为了降低后续分叉成本，建议按下面的原则维护。

### 9.1 先同步规则，再同步表现

当 `demo_2d` 发生变化时，优先检查这些内容是否需要同步：

- 状态机是否变化
- 输入映射是否变化
- 跳跃参数是否变化
- 地图生成规则是否变化
- 分数规则是否变化
- 镜头阈值是否变化

这些属于“高优先级同步项”。

### 9.2 表现层允许近似

这些内容可以允许保留近似实现：

- 背景细节
- HUD 风格
- 角色发光和拖尾
- 触摸按钮样式
- 过场面板动效

### 9.3 文档上明确声明

建议始终在 `web-preview/README.md` 中明确说明：

- 这是独立实现的网页预览层
- 主要用于快速验证玩法和视觉方向
- 不保证与 Cocos 最终版本逐像素一致

## 10. 一个可执行的同步流程

后续如果要继续维护 `web-preview`，可以采用下面的同步步骤：

1. 先看 `demo_2d` Cocos 脚本中哪些规则发生了变化
2. 判断变化属于“规则层”还是“表现层”
3. 如果是规则层变化，优先同步到 `web-preview/app.js`
4. 如果是表现层变化，再评估是否有必要同步到 `styles.css` 或 Canvas 绘制
5. 最后通过浏览器快速验证输入、步数、失败判定和最高分

## 11. 当前仓库中的文档入口

与 `web-preview` 相关的文档入口如下：

- 设计文档：`docs/demo_2d/README.md`
- 实现任务：`docs/demo_2d/TASKS.md`
- Cocos 工程说明：`demo_2d/README.md`
- 网页预览版说明：`demo_2d/web-preview/README.md`

## 12. 总结

`web-preview` 的生成原理可以概括为一句话：

“保留玩法规则，替换引擎运行时。”

对当前 `demo_2d` 而言，这是一种很适合原型验证和快速展示的做法。它不等同于 Cocos 官方 Web 构建，但非常适合在没有安装编辑器的情况下，先验证玩法和视觉方向是否成立。
