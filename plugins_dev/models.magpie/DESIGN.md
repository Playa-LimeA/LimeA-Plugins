# Magpie 模型渠道插件设计计划（`models.magpie`）

状态：独立评审**已通过**，且已获人类确认全部 3 项架构/产品取舍，进入实施。

## 1. 目标与范围

### 解决的问题

面向普通/新手用户，提供**零配置、图形化一键接入**方案：在 LimeA 安装并启用 `models.magpie` 插件后，无需手动填写接口地址（Base URL）、API Key（接口密钥）、协议或配置中间件，在「设置 → 模型」的模型档案列表中**直接出现一个带 Magpie 图标的模型档案**，档案内的模型与路由组直接同步自本机运行的 Magpie 网关（`127.0.0.1:3425`）。

### 当前行为与预期行为

- **当前行为**：
  1. LimeA 插件接口（`packages/plugin-api` 版本 1–16）已开放搜索来源、语音渠道、工作区面板、工具、独立页面、外观背景、外部账号连接与记忆贡献，**尚未开放「模型渠道」扩展点**。
  2. LimeA 模型工厂（`src/integrations/models/model-factory.ts`）及多处后端消费点（`model-driver.ts`、`game-center.ts`、`compose-services.ts`、`next-message-suggestion-runtime.ts`）强依赖静态目录 `@limea/model-catalog` 的 `getOffering()`，无法直接调用动态拉取的模型 ID（如 Magpie 的 `provider/model` 或 `group/xxx`）。
  3. 外部 Magpie Agent 插件无法写入 LimeA 经 Electron `safeStorage` 加密的 `settings/model-profile.json`。
- **预期行为**：
  1. LimeA 宿主新增**插件接口版本 17（模型渠道扩展点）**，允许插件注册动态模型渠道与托管模型档案。
  2. 用户安装并启用 `models.magpie` 插件后：
     - 「设置 → 模型」档案列表与聊天模型选择器中自动出现带 Magpie 图标的模型档案（默认名称 `Magpie`）。
     - 档案在后台异步探测本机 Magpie 端口并拉取 `/v1/models`，列出用户已启用的全部语言模型与路由组（含上下文窗口、输出上限、思考档位、图片输入能力）。
     - 用户直接点选任意模型即可对话，也可在档案中点击「刷新模型」同步 Magpie 中的最新变更。
  3. 停用或卸载插件后，托管模型档案自动下线，不影响用户已配置的其他模型档案。

### 非目标（本阶段不做）

- 不由插件接管大模型网络请求、流式解析、重试、取消或工具循环（仍完全由 LimeA 宿主与 Harness 内核负责）。
- 不修改 Magpie 本体源码，也不修改 `~/.config/magpie/settings.json`（只读）。
- 首版不为插件动态模型开放 `nativeWebSearch`（原生托管联网搜索）与 `promptCache`（仅 Anthropic 官方静态渠道生效），避免绕过静态目录边界。
- 暂不接入 Magpie 的生图、视频、音频、嵌入等非聊天语言模型端点（仅同步 `/v1/models` 返回的 chat 语言模型与路由组）。
- 暂不内置远程/局域网 Magpie 网关密钥管理（首版聚焦本机回环地址零配置体验）。

---

## 2. 职责与接口

本次改造分为**宿主侧（LimeA 本体，apiVersion 17）**与**插件侧（`plugins_dev/models.magpie`）**两部分，严格遵循现有 `search-plugins` 与 `speech-plugins` 的宿主/插件分层模式。

### 2.1 宿主侧（LimeA）

#### 2.1.1 插件契约与清单（`packages/plugin-api`、`src/shared/contracts/plugin-manifest.ts`）

- 新增 `apiVersion: 17`，向后兼容版本 1–16。
- 清单新增可选字段 `modelProviders`（上限 4 个），每项声明：
  ```ts
  {
    id: string;              // 渠道 ID，须以 `${plugin.id}.` 开头，且最大长度 <= 96（保证 `plugin:${id}` 恒 <= 128）
    name: string;            // 展示名称，1–64 字符，如 "Magpie"
    icon?: string;           // 包内静态图标路径（PNG/JPEG/WebP/SVG），缺省复用插件图标
    managedProfile?: boolean;// 为 true 时，启用插件后自动在模型档案列表呈现托管档案
  }
  ```
- **强绑定权限校验**：新增权限标识 `model-provider:local-gateway`。参照 `apiVersion: 16` 对 `TOWN_EVENTS_PERMISSION` 的校验方式，凡在清单中声明非空 `modelProviders` 的插件**必须**同时声明 `model-provider:local-gateway`，否则清单解析直接拒绝；旧版本（1–16）不允许声明该权限。

#### 2.1.2 插件后台运行接口（`AbilityPluginContext.modelProviders`）

- 在插件后台入口的 `apply()` 中**同步注册** `context.modelProviders.register(handler)`，**禁止在 `apply()` 内发起任何网络或磁盘阻塞请求**（避免触发 `PLUGIN_LIFECYCLE_TIMEOUT_MS = 5000` 导致插件被拉黑）：
  ```ts
  interface ModelProviderPluginHandler {
    id: string;
    /** 探测本机服务状态并返回连接参数；禁止在 reason 中包含凭据。 */
    resolveConnection(signal: AbortSignal): Promise<PluginModelConnectionState>;
    /** 拉取当前可用语言模型与路由组列表。 */
    listModels(signal: AbortSignal): Promise<PluginDynamicModel[]>;
  }

  type PluginModelConnectionState =
    | {
        status: 'ready';
        baseURL: string; // 如 "http://127.0.0.1:3425/v1"
        apiKey: string;  // 如 "magpie-limea"
        protocol: 'chat-completions' | 'anthropic' | 'responses';
        supportedProtocols?: ('chat-completions' | 'anthropic' | 'responses')[];
        version?: string;
      }
    | { status: 'offline'; reason: string }
    | { status: 'error'; reason: string };

  interface PluginDynamicModel {
    /** 传给网关的原始模型 ID，如 "deepseek/deepseek-chat" 或 "group/daily-coding" */
    apiModelId: string;
    /** 界面展示名（宿主校验并截断至 <= 128 字符） */
    displayName: string;
    /** 所属上游厂商或分组（仅用于展示分组与图标匹配） */
    ownedBy?: string;
    contextWindow?: number | null;
    maxOutputTokens?: number | null;
    /** 未知时省略（undefined），宿主按保守默认 false 处理 */
    imageInput?: boolean;
    reasoning?: {
      supported: boolean;
      efforts?: string[];
      canDisable?: boolean;
    };
  }
  ```

#### 2.1.3 后台 `ModelProviderRegistry`（`src/plugins/backend/`）

- 随共享 Cordis 插件宿主创建，生命周期严格绑定插件启停与宿主关闭。
- **异步预热与并发去重（Singleflight）**：
  - `register()` 仅完成内存登记后立即返回，随后异步触发后台预热（探测连接 + 拉取模型）。
  - 同一 `providerId` 的并发刷新/探测请求复用同一个进行中的 Promise，避免竞态与重复请求。
  - 按需解析：当 `resolveConnection` 在缓存未就绪（如冷启动后后台任务或用户立刻发消息）时被调用，按需触发并等待一次有界探测（单次探测超时 2 秒、拉取模型超时 5 秒），超时或离线返回明确错误状态，不阻塞插件宿主启动。
- **无条件安全与长度规范化校验**：
  - 对所有 `apiVersion: 17` 模型渠道返回的 `baseURL` **无条件**强制校验：仅允许 `http://127.0.0.1:<port>/...` 或 `http://localhost:<port>/...`（拒绝非回环主机、IPv6/非常规字面量绕过、用户名/密码、query、hash）。
  - 对 `listModels()` 输出逐项规范化：校验 `apiModelId` 非空、去重、且拼接后的 `offeringId = plugin:<providerId>:<apiModelId>` 总长度 **≤ 256 字符**；非法或超长项跳过并记录警告日志，防止单个异常模型破坏整份列表。
  - 对插件返回的 `reason`、`displayName` 做长度截断与基础脱敏。
- **事件推送**：插件启停、预热完成或手动刷新模型列表后，向主进程/渲染进程广播模型目录变更事件，驱动设置页与聊天模型选择器及时刷新，避免残留旧快照。

#### 2.1.4 跨进程协作与 `model-profile.json` 持久化演进

- **实际持久化文件**：主进程的 `ModelSettingsStore` 读写 `settings/model-profile.json`（`src/main/bootstrap/compose-host.ts`），而 `ModelProviderRegistry` 运行在后台 `utilityProcess`。
- **持久化 Schema 演进（`model-profile.json`）**：
  - 推荐升级为 `version: 5`（保留 v1–v4 自动读取与无损升级），或在 `version: 4` 追加可选字段 `pluginProfiles`（详见第 6 节待人工确认项）：
    ```ts
    pluginProfiles?: Array<{
      profileId: string;           // 形如 "plugin:models.magpie.gateway"（<= 128 字符）
      defaultOfferingId?: string;  // 用户选中的默认动态模型 ID（<= 256 字符）
      protocol?: ModelApiProtocol; // 可选协议覆盖（若首版开放）
      modelOverrides?: Array<{     // 单模型参数覆盖（若首版开放）
        offeringId: string;
        settings: ChatModelSettings;
      }>;
    }>;
    ```
  - **放宽 `read()` 强校验**：当 `activeProfileId` 以 `plugin:` 开头时，`ModelSettingsStore.read()` 允许其不在本地静态 `profiles` 数组中，**不再抛出 `model-settings-corrupt`**；对应插件未启用或未加载时，由主进程协调层将其投影为 `configured: false`（需重新选择）。
  - **托管档案保存白名单**：托管档案不走普通档案的 `encryptedApiKey` 必填校验，也不允许用户编辑 `baseURL`、`apiKey` 或手动增删模型清单；仅允许更新默认模型（以及若首版开放的协议偏好/单模型参数覆盖）。
- **主进程统一模型设置协调层（ModelSettingsCoordinator / Facade）**：
  - 在主进程新增统一协调层，组合本地 `ModelSettingsStore` 与后台 RPC（`list-plugin-model-providers`、`resolve-plugin-model-connection`、`refresh-plugin-model-provider`）。
  - 所有主进程消费点（`compose-host.ts` 的会话/定时任务/团队/记忆连接解析、`desktop-ipc.ts` 的 `chatGetModelSettings` / `modelListServices` / `saveModelAssistanceSettings` / `teamReplyModel` / 游戏中心模型列表、`conversation-command-ipc.ts`）统一通过该协调层解析，消除直调 `modelSettings.getConnection()` 的遗漏路径。
  - `firstLaunchFrame`（首次启动引导窗口）读取 `chatGetModelSettings` 时若后台尚未就绪，安全回退为仅本地静态档案，不阻断首次启动引导。

#### 2.1.5 模型工厂、网络栈与全量后端消费点适配

1. **统一模型元数据解析层（`resolveEffectiveModelInfo`）**：
   - 在后台引入统一解析辅助函数：当连接携带宿主注入的 `dynamicModel` 时，直接投影等效的 `providerId`（即 `plugin:<providerId>`）、`displayName`、`limits`（`contextWindow` / `maxOutputTokens`）、`imageInput` 与 `catalogReasoning`（`reasoning.supported` 为 `true` 且无 `efforts` 时映射为 `reasoningForms: []`，避免误触发 `mapping-required`）；否则回退 `@limea/model-catalog` 的 `getOffering()`。
   - **必须同步改造的全部后端消费点**（消除直接 `getOffering()` 与 `offering!` 空指针风险）：
     1. `src/integrations/models/model-factory.ts`：当 `offeringId` 为 `plugin:` 命名空间且携带宿主注入的 `dynamicModel` 时，跳过静态目录查表，构造等效 `ResolvedModel` 并复用三大 AI SDK 适配器（`createOpenAICompatible({ name: providerId })`、`createOpenAI().responses()`、`createAnthropic()`）。
     2. `src/backend/bootstrap/model-driver.ts`（思考控制、图像输入判定 `imageInputSupported`、`resolveCallCapabilities`、`nativeWebSearch` 显式禁用）。
     3. `src/integrations/models/reasoning-request.ts`（确认 `providerId` 与 `createOpenAICompatible({ name })` 一致，使 `reasoning_effort` / `reasoning.effort` / `output_config.effort` 正确编码）。
     4. `src/backend/bootstrap/game-center.ts`（`lightestReasoning()` 与 `describe()` 改走统一解析层）。
     5. `src/backend/bootstrap/compose-services.ts`（子智能体 Subagent 推理档位校验改走统一解析层）。
     6. `src/backend/models/next-message-suggestion-runtime.ts`（下一句建议读取上下文与输出上限改走统一解析层）。
2. **本机回环网络栈一致性（绕过系统代理）**：
   - Electron 主/后台默认的 `modelFetch` 使用 `net.fetch`（遵循操作系统代理）。若用户开启全局代理但未配置回环绕过，会出现插件用 Node `fetch` 探测成功、聊天用 `net.fetch` 失败的割裂。
   - 方案：在后台模型驱动装配层，对已通过宿主回环地址校验的 `plugin:` 本地网关连接，**统一使用 Node 原生 `globalThis.fetch` 包装**（同样强制 `credentials: 'omit'`、`redirect: 'error'`），确保探测、拉取模型与聊天流式请求走同一条本地回环直连路径。
3. **三协议 URL 约定**：
   - Magpie 网关同时提供 `/v1/chat/completions`、`/v1/responses`、`/v1/messages`。LimeA 的 `@ai-sdk/openai-compatible`、`@ai-sdk/openai`（`.responses()`）与 `@ai-sdk/anthropic` 均直接在 `baseURL` 后追加对应后缀（Anthropic 追加 `/messages`），因此三协议统一使用 `http://127.0.0.1:<port>/v1`。默认协议采用 `chat-completions`。

#### 2.1.6 界面呈现（`src/ui/default/features/settings/` 与聊天选择器）

- `ModelProfileList`、`ModelVendorIcon` 与 `ModelProfileSelector` 支持当档案为 `source: 'plugin'` 时，通过现有插件资源协议渲染插件图标（Magpie 图标）。
- 托管档案卡片展示实时连接状态（「已连接 · N 个模型」/「未检测到 Magpie 运行」）与「刷新模型 / 重新检测」按钮；不提供删除按钮（停用或卸载由插件管理页负责）。

### 2.2 插件侧（`E:\LimeA\LimeA-Plugins\marketplace\plugins_dev\models.magpie`）

遵循 `LimeA-Plugins/marketplace` 仓库规范，目录结构如下：

```text
plugins_dev/models.magpie/
├── DESIGN.md              # 本设计文档
├── README.md              # 用户安装与使用说明
├── LICENSE                # MIT 许可证
├── ASSETS.md              # Magpie 图标来源与 MIT 许可声明
├── package.json           # 构建与测试脚本（沿用 esbuild）
├── build.mjs              # 输出 dist/limea.plugin.json、dist/backend.mjs、dist/assets/icon.png
├── limea.plugin.json      # 清单源文件（apiVersion: 17）
├── assets/
│   └── icon.png           # Magpie 图标（来源 Magpie MIT 仓库）
├── src/
│   ├── backend.mjs        # 同步注册 models.magpie.gateway 渠道
│   ├── discovery.mjs      # 只读解析 ~/.config/magpie/settings.json 端口 + /api/hello 校验
│   └── models-mapper.mjs  # 将 Magpie /v1/models 响应规范化为 PluginDynamicModel[]
└── tests/
    ├── discovery.test.mjs
    └── models-mapper.test.mjs
```

- **端口发现策略（`discovery.mjs`）**：
  1. 只读检查 `$XDG_CONFIG_HOME/magpie/settings.json`（若设置）→ `~/.config/magpie/settings.json` 中的 `port`（1–65535）；不存在或解析失败回退 `3425`。
  2. 使用 Node 原生 `fetch` 请求 `GET http://127.0.0.1:<port>/api/hello`（绑定宿主传入 `AbortSignal`，超时 2 秒），校验 JSON 中 `name === 'magpie'`。
  3. 成功返回 `{ status: 'ready', baseURL: 'http://127.0.0.1:<port>/v1', apiKey: 'magpie-limea', protocol: 'chat-completions', supportedProtocols: ['chat-completions', 'responses', 'anthropic'], version }`。
- **模型列表转换（`models-mapper.mjs`）**：
  1. 使用 Node 原生 `fetch` 请求 `GET http://127.0.0.1:<port>/v1/models`（携带 `Authorization: Bearer magpie-limea`，绑定 `AbortSignal`，超时 5 秒）。
  2. 映射规则：
     - `id` → `apiModelId`；`display_name || id` → `displayName`；`owned_by` → `ownedBy`。
     - `context_window` / `max_output_tokens` → 合法正整数保留，其余置 `null`。
     - `modalities` 缺失时 `imageInput` 为 `undefined`；存在时检查是否包含 `'image'`。
     - `reasoning` 为 `true` 时，优先读取 `reasoning_levels` 或 `supported_reasoning_levels[].effort` 作为 `efforts`；若二者均缺失，仍保留 `{ supported: true }`（由宿主映射为 `fixed` 思考形态）。
  3. 过滤空 ID 或 `kind` 存在且不为 `'chat'` 的非语言模型，保留 Magpie 返回顺序（含路由组 `group/...`）。

---

## 3. 状态与副作用

| 状态 / 数据 | 归属方 | 存储位置 | 副作用与边界 |
| :--- | :--- | :--- | :--- |
| 插件安装、启用、版本 | 宿主 `PluginService` | SQLite `plugin_settings` 表 | 停用/卸载立即从 `ModelProviderRegistry` 注销并广播刷新 |
| 动态模型清单与连接快照 | 宿主 `ModelProviderRegistry` | 后台进程内存缓存（Singleflight） | 仅异步预热、手动刷新或空缓存按需解析时请求 `127.0.0.1` |
| 活动档案/模型选择与插件档案偏好 | 主进程 `ModelSettingsStore` | `settings/model-profile.json` | 不写入明文或加密假密钥；`plugin:` 前缀允许插件未启用时读回不报错 |
| Magpie 本地配置 | Magpie 应用 | `~/.config/magpie/settings.json` | 插件仅只读 `port` 字段，绝不写入或修改 |
| 聊天推理请求 | 宿主 `model-driver` + `model-factory` | 会话数据库（SQLite） | 走 Node 原生直连 `127.0.0.1`，沿用运行内核重试、取消与错误脱敏 |

---

## 4. 关键路径

1. **正常首次接入**：
   - 安装并启用 `models.magpie` → `apply()` 同步注册渠道（< 50ms，不触发 5 秒生命周期超时）→ 宿主异步预热探测与拉取模型并推送刷新事件 → 设置页与聊天选择器显示带 Magpie 图标的档案与模型 → 用户点选发送消息 → 宿主统一解析层投影 `dynamicModel`，经回环直连发起流式对话。
2. **冷启动与后台任务并发访问**：
   - 启动后若定时任务、记忆整理、团队回复或用户立即发消息命中未完成预热的插件档案，协调层调用后台 `resolve-plugin-model-connection` 触发 Singleflight 有界按需探测（≤ 2 秒）；就绪则正常执行，离线或超时返回明确错误码，不崩溃、不破坏其他功能。
3. **Magpie 未启动或中途关闭**：
   - 探测返回 `offline`；设置页托管档案显示「未检测到 Magpie 运行」与「重新检测」按钮，不影响 LimeA 启动与其他档案。
   - 对话期间若 Magpie 退出，请求按现有网络失败路径脱敏报错并收尾，不自动重放。
4. **Magpie 模型或路由组变更**：
   - 用户点击「刷新模型」重新拉取 `/v1/models` 并广播更新；若当前选中的模型已不存在，界面标为不可用并拒绝新请求，引导重选，不静默替换。
5. **插件停用、卸载或升级**：
   - 注销 `ModelProviderRegistry` 并广播 UI 刷新；若 `activeProfileId` 正指向该托管档案，`model-profile.json` 读回不报损坏，界面投影为未选用状态并提示重选。
   - 进行中的聊天轮次保留已捕获的绑定直至终态；停用后拒绝新轮次与辅助请求。
6. **取消与超时**：
   - 探测与拉取模型均绑定 `AbortSignal`；退出、停用或重复刷新时取消旧请求，迟到响应不得覆盖新状态。

---

## 5. 验证方法

### 5.1 宿主自动化测试（LimeA 仓库）

- **契约与清单**：`pnpm test:plugins` 覆盖 `apiVersion: 17` 清单校验、缺 `model-provider:local-gateway` 拒绝、超长 `modelProviders[].id`（> 96）拒绝、非回环 `baseURL` 拒绝、超长 `offeringId`（> 256）单项跳过、`apply()` 同步注册不超时、停用注销。
- **模型工厂、三协议与推理**：`pnpm test:models` 与 `pnpm test:harness:core` 覆盖 `plugin:` 动态模型创建、三协议（Chat Completions / Responses / Anthropic）在 `http://127.0.0.1:<port>/v1` 下实际请求路径分别为 `/v1/chat/completions`、`/v1/responses`、`/v1/messages` 且携带 `magpie-limea`、不误触发 Anthropic `promptCache`、思考档位（含 `fixed` 无档位与多档位）编码、图片输入判定、回环直连与 `redirect: 'error'`、未知静态 ID 仍被拒绝。
- **设置存储与全量消费点**：`pnpm test:model-settings` 及相关测试覆盖 `model-profile.json` 升级与 `activeProfileId` 指向 `plugin:` 在插件停用后读回不报 `model-settings-corrupt`、托管档案编辑白名单、模型辅助 / 团队回复 / 游戏中心 / 子智能体 / 下一句建议消费动态模型不崩溃。
- **桌面端集成验证**：启动本地模拟 Magpie HTTP 服务（`/api/hello`、`/v1/models`、`/v1/chat/completions`），安装并启用 `models.magpie`，验证设置页显示 Magpie 图标与模型列表、完成一轮流式对话与重启恢复、停用后档案下线且原设置可读。
- **提交前门禁**：`pnpm check` + `pnpm build` + 受影响 `:electron` 测试。

### 5.2 插件仓库自动化测试（`LimeA-Plugins/marketplace`）

- `npm --prefix plugins_dev/models.magpie test`：覆盖默认端口回退、`settings.json` 自定义端口读取、`/api/hello` 非 Magpie 服务拒绝、超时取消、`/v1/models` 字段缺失（无 `modalities` / 无 `reasoning_levels`）与路由组映射。
- `npm --prefix plugins_dev/models.magpie run build`、`npm run pack:plugin`、`npm run check`：验证打包产物、图标、SHA-256 与市场清单合规。

### 5.3 需要保持的原有行为

- 现有 `apiVersion: 1–16` 插件全部兼容，清单解析与运行不受影响。
- 现有静态 `@limea/model-catalog` 渠道的档案创建、编辑、加密凭据保存与能力收紧逻辑保持不变。
- 非插件路径不得绕过 `@limea/model-catalog` 校验。

---

## 6. 已确认的架构与产品取舍及二期待办

### 已确认决策（2026-12-14）

1. **动态模型旁路边界**：仅对 `plugin:` 命名空间且通过 `apiVersion: 17` 宿主校验的本机回环网关（`127.0.0.1` / `localhost`）放宽 `@limea/model-catalog` 强校验；非插件路径不变。
2. **`settings/model-profile.json` Schema 版本**：升级为 `version: 5`，保留 v1–v4 无损读取与自动升级，新增可选 `pluginProfiles` 字段并放宽 `activeProfileId` 对 `plugin:` 前缀的校验。
3. **首版托管档案的可编辑范围**：首版采用**极简只读托管档案**（仅支持选默认模型、聊天选模型、一键刷新模型/重新检测），不开放地址/密钥/协议修改及单模型参数覆盖。
4. **实现期统一口径**：`ModelServiceChannel.providerId`、`ModelServiceProfile.providerId`、`createOpenAICompatible({ name })` 与 `withModelReasoningEffort` 统一使用同一 `providerId`（`plugin:<modelProviderId>`）。

### 二期待办项（TODO）

- [ ] **托管档案协议切换**：允许用户在托管档案中于 `chat-completions` / `responses` / `anthropic` 三协议间切换并持久化协议偏好。
- [ ] **单模型参数覆盖**：允许用户为 Magpie 托管档案中的单个模型自定义温度（`temperature`）、输出预算（`maxOutputTokens`）及能力覆盖。
- [ ] **远程 / 局域网 Magpie 网关支持**：提供可选高级设置填写远程网关地址与 Magpie Gateway Key。
- [ ] **反向一键导入链接**：支持 `limea://provider/import` 等协议，允许从 Magpie 的 Agents 页一键拉起 LimeA 完成接入。
