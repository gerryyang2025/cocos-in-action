# Contributing

感谢你愿意一起完善这个仓库。

## 贡献范围

欢迎提交以下类型的改进：

- 学习笔记、示例项目和实践总结
- 文档修正、链接修复、目录整理
- GitHub 工程化建设，例如 CI、模板、自动化脚本
- Cocos Creator 相关的最佳实践、性能调优记录和踩坑说明

## 开始之前

- 先搜索现有 Issue 和 PR，避免重复提交
- 如果改动较大，建议先开 Issue 说明目标和方案
- 尽量保证一次 PR 只解决一类问题，便于审阅和回滚

## 分支命名建议

- `feat/...`：新功能或新示例
- `fix/...`：问题修复
- `docs/...`：文档类更新
- `chore/...`：工具链、流程、配置类调整

示例：

- `feat/add-first-2d-demo`
- `docs/refresh-readme`
- `chore/add-docs-ci`

## 提交信息建议

推荐使用简洁、可搜索的提交格式：

```text
type(scope): summary
```

示例：

```text
docs(readme): add project quick start
fix(ci): pin node version for docs build
chore(github): add issue and pr templates
```

## 本地验证

如果改动涉及 `cocos-docs-master/`，提交前请至少执行：

```bash
cd cocos-docs-master
npm ci
npm run docs:build
```

如果本次变更仅涉及仓库治理文件，也请至少自查：

- 文档链接是否正确
- 新增模板是否可直接用于 GitHub
- 工作流路径、分支名、目录名是否与仓库实际结构一致

## Pull Request 要求

- 说明变更目的和背景
- 描述影响范围
- 提供验证方式
- 关联对应 Issue；如果没有，可在 PR 描述中说明原因
- 不要混入无关格式化或大批量噪音修改

## 版权与第三方内容

提交涉及第三方资料时，请务必注明来源，并确认是否允许复制、再分发或二次修改。

`cocos-docs-master/` 当前视为第三方参考资料目录，处理相关内容时请优先遵循上游仓库约定，并同步更新 [NOTICE.md](NOTICE.md)。
