# demo_2d 设计稿

## 1. 参考来源

本设计参考了 Cocos Creator 3.8 官方教程《快速上手：制作第一个 2D 游戏》，并在其“单步 / 双步跳跃、地图动态生成、相机跟随、菜单与触摸输入”的基础上，整理为一个更适合本仓库后续落地实现的 demo 方案。

- 官方教程：<https://docs.cocos.com/creator/3.8/manual/zh/getting-started/first-game-2d/>
- 本地参考：`cocos-docs-master/versions/3.8/zh/getting-started/first-game-2d/index.md`
- 触摸扩展：`cocos-docs-master/versions/3.8/zh/getting-started/first-game-2d/touch.md`

## 1.1 相关文档

- [实现清单](./TASKS.md)
- [web-preview 原理说明](./WEB_PREVIEW.md)

## 2. Demo 定位

`demo_2d` 是一个轻量级 2D 横版跳跃原型，核心目标不是做复杂关卡，而是验证以下四件事：

- Cocos Creator 3.8 的 2D 基础工作流是否跑通
- 节点、预制体、动画、输入、UI 和状态机是否能串起来
- 桌面端和移动端是否能共用一套核心玩法
- 后续仓库是否可以在此基础上继续扩展成更完整的游戏示例

## 3. 核心玩法

### 3.1 一句话描述

玩家在不断向右延展的平台上前进，通过“短跳一步”和“长跳两步”跨越空缺地块，尽可能走得更远。

### 3.2 操作方式

- PC：
  - 鼠标左键：跳 1 格
  - 鼠标右键：跳 2 格
- Mobile：
  - 屏幕左半区：跳 1 格
  - 屏幕右半区：跳 2 格

### 3.3 失败条件

- 落到空地块
- 跳出道路最大长度

### 3.4 胜负表达

这是一个偏“挑战分数”的 demo，不设置传统通关条件。

- 分数：成功落地后的最远步数
- 最终目标：尽可能走得更远

## 4. 设计主题

### 4.1 主题方向

相比官方教程的纯教学方块，本 demo 建议采用“霓虹屋顶试跑”的视觉包装：

- 玩家：红色信使方块
- 地块：浅灰或蓝灰色屋顶平台
- 背景：夜色天空渐变
- UI：简洁、偏街机风格

### 4.2 设计原则

- 第一阶段优先使用内置资源，快速验证玩法
- 第二阶段再替换为自定义精灵、音效和更完整的 UI
- 保持低资源成本，重点验证结构与交互

## 5. 核心循环

```text
开始游戏 -> 生成道路 -> 等待输入 -> 执行跳跃 -> 播放动画 -> 落地判定 -> 更新分数
       -> 成功则继续输入
       -> 失败则显示结算并重开
```

## 6. 游戏状态

建议沿用官方教程的状态思路，但稍微扩展得更清晰：

- `INIT`
  - 初始化地图
  - 重置角色位置
  - 显示开始面板
- `PLAYING`
  - 接收输入
  - 执行跳跃和相机跟随
  - 更新步数、分数和难度
- `RESULT`
  - 停止输入
  - 显示结算信息
  - 提供重新开始入口

## 7. 场景结构

建议将场景拆成“世界层”和“UI 层”，避免相机跟随时把 UI 一起带走。

```text
Game.scene
|- Canvas
|  |- GameManager
|  |- RoadRoot
|  |- Player
|  |  |- Body
|  |  |- MainCamera
|  |- Background
|
|- UICanvas
|  |- StartMenu
|  |  |- Bg
|  |  |- Title
|  |  |- TipShortJump
|  |  |- TipLongJump
|  |  |- PlayButton
|  |- HUD
|  |  |- StepLabel
|  |  |- BestLabel
|  |- ResultPanel
|  |  |- ResultTitle
|  |  |- ResultScore
|  |  |- RetryButton
|  |- LeftTouch
|  |- RightTouch
```

## 8. 组件职责

### 8.1 `PlayerController`

负责角色运动和输入响应。

- 接收短跳 / 长跳指令
- 计算位移目标点
- 播放 `oneStep` / `twoStep` 动画
- 在跳跃结束后发出事件
- 暴露 `setInputActive()` 给状态机控制

### 8.2 `GameManager`

负责整局游戏状态与规则。

- 控制 `INIT / PLAYING / RESULT`
- 调用地图生成
- 监听角色跳跃结束
- 判定落地是否安全
- 更新 HUD 与结算界面
- 管理重开流程

### 8.3 `RoadGenerator`

建议从 `GameManager` 中拆出道路逻辑，避免单脚本过重。

- 生成道路数组
- 保证不会出现“连续无法跨越”的坑
- 生成和清理地块预制体
- 对外提供 `isSafe(index)` 和 `reset()` 接口

### 8.4 `CameraFollow`

负责横向跟随。

- 只跟随 X 轴
- 允许轻微平滑过渡
- 避免 UI 相机被错误影响

### 8.5 `UIController`

负责菜单、HUD、结算面板的显示和按钮事件。

- 控制开始菜单显示
- 控制结算面板显示
- 更新当前步数和最高分
- 统一绑定 Play / Retry 按钮

## 9. 关键规则设计

### 9.1 地图生成规则

在教程基础上建议保留“单格坑可跨越、连续两格坑禁止”的规则。

生成约束：

- 第一个地块必须存在
- 连续空地块最大长度为 1
- 可选增强：
  - 每经过 10 步，提高空地块概率
  - 但始终保证存在可解路径

### 9.2 跳跃规则

- 短跳：位移 `1 * BLOCK_SIZE`
- 长跳：位移 `2 * BLOCK_SIZE`
- 动画时长决定移动时长，而不是写死常量
- 跳跃过程中禁止再次输入

### 9.3 分数规则

- 每次成功落地后更新步数
- `best score` 存本地缓存，便于下次打开继续展示

## 10. 视觉与交互建议

### 10.1 第一阶段原型

- 使用内置 `default_btn_normal` 做角色和地块
- 角色 Body 调成红色
- 背景使用纯色或渐变 Sprite
- 先验证玩法，再替换美术

### 10.2 第二阶段优化

- 角色加入压缩 / 拉伸式跳跃动效
- 安全落地时增加轻微 squash 效果
- 失败时增加下落和淡出
- 地块可增加两到三种配色，减少视觉单调

### 10.3 UI 风格

- Title：偏街机感，字重明显
- HUD：左上角步数，右上角最高分
- 结果页：强调“本局分数”和“再来一局”

## 11. 输入适配

为保持桌面端与移动端体验一致，建议输入层统一抽象成两类动作：

- `jumpOneStep()`
- `jumpTwoStep()`

鼠标和触摸只负责映射到动作，不直接耦合角色逻辑。

这样后续如果接入键盘：

- `A / LeftArrow` -> `jumpOneStep()`
- `D / RightArrow` -> `jumpTwoStep()`

也不会改动核心跳跃逻辑。

## 12. 推荐资源结构

以下为后续真正创建 Cocos 工程时，建议采用的资源目录：

```text
assets/
|- animation/
|  |- oneStep.anim
|  |- twoStep.anim
|- prefab/
|  |- Box.prefab
|- scene/
|  |- Game.scene
|- script/
|  |- core/
|  |  |- GameManager.ts
|  |  |- GameDefine.ts
|  |- player/
|  |  |- PlayerController.ts
|  |- world/
|  |  |- RoadGenerator.ts
|  |  |- CameraFollow.ts
|  |- ui/
|  |  |- UIController.ts
|- texture/
|  |- prototype/
|  |- final/
```

## 13. 最小可交付版本

`demo_2d` 的第一版建议只做到以下能力：

- 能开始游戏
- 能短跳和长跳
- 能随机生成道路
- 能跟随相机滚动
- 能在失败后显示结果并重新开始
- 能在移动端通过左右触摸区域操作

只要这六项跑通，这个 demo 就已经具备“教学示例 + 后续扩展示例”的价值。

## 14. 后续扩展方向

- 加入音效：起跳、落地、失败
- 加入不同平台类型：普通、碎裂、加分
- 加入金币或电池收集
- 加入角色皮肤切换
- 加入节奏化背景滚动
- 加入简单新手引导

## 15. 实施建议

建议按下面顺序实现：

1. 先做世界层：角色、道路、跳跃、判定
2. 再做相机和滚动
3. 再做 UI 和状态切换
4. 最后做移动端触摸适配和表现优化

对应任务拆分见 [TASKS.md](TASKS.md)。
