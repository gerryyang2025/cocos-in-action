# cocos-in-action

一个面向 Cocos Creator 3.8 学习、实践与资料沉淀的仓库。

当前仓库以官方文档参考、工程化规范和可运行示例为主，适合作为个人学习记录，也适合作为团队内部的 Cocos 起步模板。

目前仓库已经落地了一个可玩的 `demo_2d` 示例，并补充了一个无需安装 Cocos Creator 的 `web-preview` 纯网页预览版。

## 项目目标

- 沉淀 Cocos Creator 3.8 的学习路径、资料索引与实践经验
- 为后续示例项目、实验代码和游戏原型预留清晰的仓库结构
- 按 GitHub 常见工程规范补齐协作、提交流程和自动化检查能力
- 保留上游 `cocos-docs-master/` 作为本地参考资料来源

## 仓库结构

- `README.md`：项目说明与使用入口
- `docs/`：设计稿、任务拆分与实现说明
- `docs/demo_2d/`：`demo_2d` 的设计文档、任务清单与 `web-preview` 原理说明
- `demo_2d/`：基于 Cocos Creator 3.8 的 2D 可玩 demo 工程
- `demo_2d/web-preview/`：`demo_2d` 的纯静态网页预览版
- `cocos-docs-master/`：Cocos Creator 文档参考目录
- `.github/`：Issue 模板、PR 模板、CI 工作流、依赖更新配置
- `CONTRIBUTING.md`：贡献指南
- `CODE_OF_CONDUCT.md`：协作行为准则
- `SECURITY.md`：安全问题提交流程
- `CHANGELOG.md`：变更记录
- `NOTICE.md`：第三方内容与版权说明

## 当前示例

### demo_2d

`demo_2d` 是一个“霓虹屋顶试跑”主题的 2D 跳跃 demo，当前已实现：

- 开始菜单
- HUD 步数与最高分
- 随机道路生成
- 单步 / 双步跳跃
- 世界横向跟随
- 失败结算与重开
- 触摸输入适配

相关入口：

- 设计文档：[docs/demo_2d/README.md](docs/demo_2d/README.md)
- 实现清单：[docs/demo_2d/TASKS.md](docs/demo_2d/TASKS.md)
- `web-preview` 原理说明：[docs/demo_2d/WEB_PREVIEW.md](docs/demo_2d/WEB_PREVIEW.md)
- 工程说明：[demo_2d/README.md](demo_2d/README.md)
- 网页预览版说明：[demo_2d/web-preview/README.md](demo_2d/web-preview/README.md)

## 快速开始

本仓库当前没有根目录级别的 Node.js 工作区，文档相关操作在 `cocos-docs-master/` 中执行。

1. 克隆仓库

```bash
git clone https://github.com/gerryyang2025/cocos-in-action.git
cd cocos-in-action
```

2. 如果你要本地查看文档站点，安装文档依赖

```bash
cd cocos-docs-master
npm ci
```

3. 本地启动文档站点

```bash
npm run docs:dev
```

4. 本地构建校验

```bash
npm run docs:build
```

### 打开 demo_2d Cocos 工程

1. 打开 Cocos Dashboard
2. 选择 **导入项目**
3. 选中仓库下的 `demo_2d/` 目录
4. 使用 Cocos Creator `3.8.x` 打开

### 在没有 Cocos Creator 时预览 demo_2d

可以直接使用 `web-preview`：

1. 打开 [demo_2d/web-preview/index.html](demo_2d/web-preview/index.html)
2. 或进入 `demo_2d/web-preview/` 后执行 `python3 -m http.server 8080`
3. 然后访问 `http://127.0.0.1:8080/`

## 协作方式

- 提交前先查看是否已有相关 Issue 或 PR，避免重复工作
- 建议使用短分支名，例如 `feat/init-example`、`fix/readme-links`、`docs/add-notes`
- 建议使用规范化提交信息，例如 `docs(readme): clarify quick start`
- 发起 PR 时请说明变更动机、影响范围、验证方式和关联 Issue

详细协作约定见 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 质量保障

仓库已补充以下 GitHub 工程化能力：

- Issue 模板：统一问题反馈与需求建议格式
- PR 模板：统一变更说明与自检清单
- `CODEOWNERS`：默认代码归属与审阅入口
- GitHub Actions：执行仓库基础文件检查与文档构建检查
- Dependabot：定期检查 `cocos-docs-master/` 下的 npm 依赖更新
- `.editorconfig`、`.gitattributes`、`.gitignore`：统一基础工程约定

## 参考资料

- [Cocos Creator 3.8 用户手册](https://docs.cocos.com/creator/3.8/manual/zh/)
- [新手入门](https://docs.cocos.com/creator/3.8/manual/zh/getting-started/)
- [Hello World 项目](https://docs.cocos.com/creator/3.8/manual/zh/getting-started/helloworld/)
- [快速上手：制作第一个 2D 游戏](https://docs.cocos.com/creator/3.8/manual/zh/getting-started/first-game-2d/)
- [快速上手：制作第一个 3D 游戏](https://docs.cocos.com/creator/3.8/manual/zh/getting-started/first-game/)
- 上游文档仓库参考：<https://github.com/cocos/cocos-docs>

## 版权与第三方说明

根目录 [LICENSE](LICENSE) 主要用于覆盖仓库维护者新增的原创文件与治理文件。

`cocos-docs-master/` 为第三方参考资料目录，不自动视为受根目录许可证完全覆盖；具体说明见 [NOTICE.md](NOTICE.md)。

## 后续建议

- 增加 `examples/` 或 `projects/` 目录，沉淀可运行示例
- 为关键示例补充截图、录屏与使用说明
- 将上游资料目录替换为 `git submodule` 或单独同步脚本，降低直接拷贝维护成本
