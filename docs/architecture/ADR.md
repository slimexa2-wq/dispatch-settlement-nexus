# dispatch-settlement-nexus 架构决策记录 (ADR)

## ADR-001: 修复 Prisma `User` 反向关系与 `reimbursements.ts` 重复定义
- **决策**：补齐 `prisma/schema.prisma` 中 `model User` 缺失的 5 个虚拟反向关系（零 DB 表结构变更），恢复 `prisma generate`；删除 `apps/api/src/services/reimbursements.ts` 尾部 4 个重复粘贴函数。
- **已知遗留基线（待确认）**：`apps/api` 中 `workflows.ts`、`access-request-provisioner.ts`、`migration-targets.ts`、`workflow-runtime.ts`、`dispatch-settlement-nexus/nexus.ts` 存在历史 Prisma 枚举/字段漂移，需产品确认后再同步 Schema。

## ADR-002: 与 `xiangneng-hrms` 同源双仓边界（待确认）
- **决策**：本仓与 `xiangneng-hrms` 共享约 497 个核心文件；建议产品明确「外部交付分支 vs 内部主仓」合并或分治路线图。`.github/source-download-diagnostic.txt` 因被 `publish-full-source.yml` 引用暂保留。
