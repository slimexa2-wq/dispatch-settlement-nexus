# dispatch-settlement-nexus 架构说明

## Monorepo 分层与包边界
- `packages/shared/`：全局共享枚举、Zod Schema、权限矩阵与 API 契约（唯一权威源，禁止反向依赖 `apps/*`）。
- `packages/data-import/`、`packages/supplier-commission-audit/`：领域数据导入与供应商结款核算包。
- `apps/api/`：Fastify + Prisma 后端服务（`routes/` 负责 HTTP 适配，`services/` 负责业务规则）。
- `apps/admin/`、`apps/portal/`：React 管理端与员工/候选人门户（禁止直接导入 `apps/api/` 源码）。
- `apps/miniapp/`、`apps/website/`：小程序与官网。
