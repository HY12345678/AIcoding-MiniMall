@AGENTS.md

# AIcoding-MiniMall — 微型电商

## 技术栈

- Next.js 16 (App Router, Turbopack) + TypeScript
- Prisma 5 + SQLite
- TailwindCSS 4
- iron-session（认证）、bcryptjs（密码哈希）

## 项目结构

```
src/
├── app/
│   ├── layout.tsx                   # 根布局
│   ├── globals.css                  # Tailwind 入口
│   ├── (shop)/                      # 前台路由组
│   │   ├── layout.tsx               # 前台布局：Navbar + Footer
│   │   ├── page.tsx                 # 首页 → 商品列表
│   │   ├── products/[id]/page.tsx   # 商品详情
│   │   ├── cart/page.tsx            # 购物车（需登录）
│   │   ├── orders/                  # 订单（需登录）
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (admin)/                     # 后台路由组（独立 layout）
│   │   ├── layout.tsx               # 后台布局：Sidebar + Header
│   │   ├── page.tsx                 # 仪表盘
│   │   ├── products/                # 商品 CRUD
│   │   ├── categories/page.tsx      # 分类管理
│   │   └── orders/                  # 订单管理
│   └── api/                         # API Routes
├── components/
│   └── shared/                      # 前后台共用组件
├── lib/
│   ├── prisma.ts                    # Prisma client 单例
│   └── session.ts                   # iron-session 封装
├── hooks/                           # 自定义 hooks
└── types/                           # TypeScript 类型定义
prisma/
├── schema.prisma
├── seed.ts
└── dev.db                           # SQLite 数据库文件（gitignore）
```

## 数据模型

| 实体 | 关键字段 | 约束 |
|------|---------|------|
| User | email(unique), passwordHash, role(USER\|ADMIN) | — |
| Category | name(unique), slug(unique) | 商品 N:1 |
| Product | name, price(分), image(路径), stock, status(ACTIVE\|ARCHIVED), categoryId | 单图无 SKU |
| CartItem | userId, productId, quantity | (userId,productId) 唯一 |
| Order | userId, status(PENDING\|PAID\|SHIPPED\|CANCELLED), total(分) | — |
| OrderItem | orderId, productId, price(快照分), quantity | — |

## 认证

- iron-session 加密 cookie，服务端无状态
- session 结构：`{ userId: number, role: string }`
- 密码 bcrypt hash（saltRounds=10）
- 中间件保护：(admin) 检查 role=ADMIN；(shop) 的 cart/orders 要求已登录

## 关键流程

- **加购**：CartItem upsert（同商品 → quantity 累加）
- **下单**：prisma.$transaction → 校验库存 → 创建 Order+OrderItem → 扣库存 → 清购物车
- **支付**：模拟，PENDING→PAID 直接切换
- **取消**：仅 PENDING 可取消，恢复库存
- **价格**：全部以分为单位存储，OrderItem 快照下单时价格

## 开发约定

- 组件优先 Server Component，需要交互时用 Client Component
- 数据读写优先 Server Actions（form action），跨页面状态用 API Route fetch
- 组件命名 PascalCase，工具函数 camelCase
- 禁止 any，Props 显式类型定义
- 样式只用 TailwindCSS 4，不引入 CSS Modules
- (shop) 和 (admin) 各自独立 layout，样式不共享

## 常用命令

```bash
npm run dev          # 开发服务器 (Turbopack)
npm run build        # 生产构建
npm run lint         # ESLint
npm run db:seed      # 填充测试数据
npm run db:studio    # Prisma Studio 数据浏览
npx prisma migrate dev --name <name>  # 数据库迁移
```

## 测试账号

| 角色 | 邮箱 | 密码 |
|------|------|------|
| 管理员 | admin@minimall.com | admin123 |
| 普通用户 | user@minimall.com | user123 |

<!-- superpowers-zh:begin (do not edit between these markers) -->
# Superpowers-ZH 中文增强版

本项目已安装 superpowers-zh 技能框架（20 个 skills）。

## 核心规则

1. **收到任务时，先检查是否有匹配的 skill** — 哪怕只有 1% 的可能性也要检查
2. **设计先于编码** — 收到功能需求时，先用 brainstorming skill 做需求分析
3. **测试先于实现** — 写代码前先写测试（TDD）
4. **验证先于完成** — 声称完成前必须运行验证命令

## 可用 Skills

Skills 位于 `.claude/skills/` 目录，每个 skill 有独立的 `SKILL.md` 文件。

- **brainstorming**: 在任何创造性工作之前必须使用此技能——创建功能、构建组件、添加功能或修改行为。在实现之前先探索用户意图、需求和设计。
- **chinese-code-review**: 中文 review 沟通参考——话术模板、分级标注（必须修复/建议修改/仅供参考）、国内团队常见反模式应对。仅在用户显式 /chinese-code-review 时调用，不要根据上下文自动触发。
- **chinese-commit-conventions**: 中文 commit 与 changelog 配置参考——Conventional Commits 中文适配、commitlint/husky/commitizen 中文模板、conventional-changelog 中文配置。仅在用户显式 /chinese-commit-conventions 时调用，不要根据上下文自动触发。
- **chinese-documentation**: 中文文档排版参考——中英文空格、全半角标点、术语保留、链接格式、中文文案排版指北约定。仅在用户显式 /chinese-documentation 时调用，不要根据上下文自动触发。
- **chinese-git-workflow**: 国内 Git 平台配置参考——Gitee、Coding.net、极狐 GitLab、CNB 的 SSH/HTTPS/凭据/CI 接入差异与镜像同步配置。仅在用户显式 /chinese-git-workflow 时调用，不要根据上下文自动触发。
- **dispatching-parallel-agents**: 当面对 2 个以上可以独立进行、无共享状态或顺序依赖的任务时使用
- **executing-plans**: 当你有一份书面实现计划需要在单独的会话中执行，并设有审查检查点时使用
- **finishing-a-development-branch**: 当实现完成、所有测试通过、需要决定如何集成工作时使用——通过提供合并、PR 或清理等结构化选项来引导开发工作的收尾
- **mcp-builder**: MCP 服务器构建方法论 — 系统化构建生产级 MCP 工具，让 AI 助手连接外部能力
- **receiving-code-review**: 收到代码审查反馈后、实施建议之前使用，尤其当反馈不明确或技术上有疑问时——需要技术严谨性和验证，而非敷衍附和或盲目执行
- **requesting-code-review**: 完成任务、实现重要功能或合并前使用，用于验证工作成果是否符合要求
- **subagent-driven-development**: 当在当前会话中执行包含独立任务的实现计划时使用
- **systematic-debugging**: 遇到任何 bug、测试失败或异常行为时使用，在提出修复方案之前执行
- **test-driven-development**: 在实现任何功能或修复 bug 时使用，在编写实现代码之前
- **using-git-worktrees**: 当需要开始与当前工作区隔离的功能开发，或在执行实现计划之前使用——通过原生工具或 git worktree 回退机制确保隔离工作区存在
- **using-superpowers**: 在开始任何对话时使用——确立如何查找和使用技能，要求在任何响应（包括澄清性问题）之前调用 Skill 工具
- **verification-before-completion**: 在宣称工作完成、已修复或测试通过之前使用，在提交或创建 PR 之前——必须运行验证命令并确认输出后才能声称成功；始终用证据支撑断言
- **workflow-runner**: 在 Claude Code / OpenClaw / Cursor 中直接运行 agency-orchestrator YAML 工作流——无需 API key，使用当前会话的 LLM 作为执行引擎。当用户提供 .yaml 工作流文件或要求多角色协作完成任务时触发。
- **writing-plans**: 当你有规格说明或需求用于多步骤任务时使用，在动手写代码之前
- **writing-skills**: 当创建新技能、编辑现有技能或在部署前验证技能是否有效时使用

## 如何使用

当任务匹配某个 skill 时，使用 `Skill` 工具加载对应 skill 并严格遵循其流程。绝不要用 Read 工具读取 SKILL.md 文件。

如果你认为哪怕只有 1% 的可能性某个 skill 适用于你正在做的事情，你必须调用该 skill 检查。
<!-- superpowers-zh:end -->
