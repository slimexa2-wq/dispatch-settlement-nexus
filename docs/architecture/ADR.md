# dispatch-settlement-nexus 架构决策记录 (ADR)

## ADR-001: 修复 Prisma `User` 反向关系与 `reimbursements.ts` 重复定义
- **决策**：补齐 `prisma/schema.prisma` 中 `model User` 缺失的 5 个虚拟反向关系，恢复 `prisma generate`；删除 `apps/api/src/services/reimbursements.ts` 尾部 4 个重复粘贴函数；修复 `nexus.ts` 3 处 `undefined` 类型报错。
- **已知遗留基线**：`apps/api` 中 `workflows.ts`、`access-request-provisioner.ts`、`migration-targets.ts`、`workflow-runtime.ts` 存在历史 Prisma 枚举/字段漂移，建议对齐权威主干 `xiangneng-hrms`。

## ADR-002: 剥离零引用的 Python `ultra_modules/` 与双仓定位
- **决策**：本仓为 TypeScript Monorepo，生产代码对 `ultra_modules/` 引用为 0。已删除 `ultra_modules/` 与 `tests/ultra_modules/`（保留在 Git 历史），并通过 `scripts/arch-check.mjs` 禁止回流。本仓定位为衍生专题库，内部权威主干为 `xiangneng-hrms`。
