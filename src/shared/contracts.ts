/** 跨模块类型与 IPC 通道契约；保持无依赖。 */

// IPC 通道常量；名称须与 CONTRACT.md 和主进程保持一致。

/** invoke renderer→main：按名字加载模型（返回 ModelManifest）。 */
export const IPC_LOAD_MODEL = 'model:load';
/** invoke renderer→main：发送一条用户消息，触发 AI 对话（返回 {ok}）。 */
export const IPC_SEND_MESSAGE = 'chat:send';
/** invoke renderer→main：注册插件清单（PluginManifest），返回 {ok, error?}。 */
export const IPC_PLUGIN_REGISTER = 'plugin:register';
/** 主进程 push→renderer：活动窗口变化（webContents.send / ipcRenderer.on）。 */
export const IPC_ON_WINDOW_CHANGE = 'monitor:windowChange';
/** 主进程 push→renderer：AI 回复的逐字增量分片 {delta}。 */
export const IPC_AI_CHUNK = 'chat:chunk';
/** 主进程 push→renderer：AI 回复完成 {full, usage?}。 */
export const IPC_AI_DONE = 'chat:done';
/** 主进程 push→renderer：AI 出错 {message}。 */
export const IPC_AI_ERROR = 'chat:error';
/** renderer→main 或主进程内部：宠物动作 {type:'speak'|'motion'|'expression', payload}。 */
export const IPC_ACTION = 'pet:action';
/** 主进程 push→renderer：要求渲染气泡 {text, ttlMs}。 */
export const IPC_UI_BUBBLE = 'ui:bubble';
/** 渲染层告知主进程：设置面板是否展开（决定窗口层级：设置打开时桌宠主窗提到最上）。 */
export const IPC_UI_SETTINGS_OPEN = 'ui:settingsPanelOpen';
/** invoke renderer→main：返回可用模型名数组 string[]。 */
export const IPC_MODEL_LIST = 'model:list';
/** invoke renderer→main：读取持久化应用设置。 */
export const IPC_SETTINGS_GET = 'settings:get';
/** invoke renderer→main：保存并立即应用应用设置。 */
export const IPC_SETTINGS_SET = 'settings:set';
export const IPC_MCP_STATUS = 'mcp:status';
export const IPC_MCP_ACTION = 'mcp:action';
export const IPC_AUTO_RUN = 'autotask:run';
export const IPC_AUTOTASK_LAST_ROUND = 'autotask:lastRound';
export const IPC_AUTOTASK_ROUND_PUSH = 'autotask:roundPush';
/** 主进程捕获透明拖拽窗口右键后推送菜单坐标。 */
export const IPC_CONTEXT_MENU = 'ui:contextMenu';
/** 主进程 push→renderer：全局鼠标屏幕坐标（DIP，轮询），用于宠物视线自动跟随。 */
export const IPC_GLOBAL_CURSOR = 'cursor:global';
/** renderer→main（send，高频）：左键拖拽窗口的增量位移 {dx, dy}（DIP）。 */
export const IPC_WINDOW_DRAG = 'win:drag';
/** renderer→main（send）：拖拽结束通知。 */
export const IPC_WINDOW_DRAG_END = 'win:drag-end';
/** invoke renderer→main：读取待办列表（TodoDto[]）。 */
export const IPC_TODO_GET = 'todo:get';
/** invoke renderer→main：新增待办，返回最新列表。 */
export const IPC_TODO_ADD = 'todo:add';
/** invoke renderer→main：勾选/取消某待办，返回最新列表。 */
export const IPC_TODO_TOGGLE = 'todo:toggle';
/** invoke renderer→main：删除某待办，返回最新列表。 */
export const IPC_TODO_DEL = 'todo:del';
/** 主进程 push→renderer：要求显示“待办笔记本”面板。 */
export const IPC_TODO_SHOW = 'todo:show';
/** 主进程 push→renderer：AI 向用户提问 {id, question, options:[{label,description}]}。 */
export const IPC_ASK_QUESTION = 'ask:question';
/** invoke renderer→main：提交用户回答 {id, selected?:string[], text?:string}。 */
export const IPC_ASK_ANSWER = 'ask:answer';
/** 主进程 push→renderer：提问已失效（超时/退出）→ 渲染层收起提问框并结束等待态。 */
export const IPC_ASK_CANCEL = 'ask:cancel';
/** 主进程 push→renderer：AI 思考过程事件 {kind, text}（推理内容 / 工具步骤 / 完成）。 */
export const IPC_THINK_PUSH = 'ai:think';
/** 主进程 push→renderer：AI 的任务进度清单 { items: Array<{ text, status }> }。 */
export const IPC_PLAN_PUSH = 'ai:plan';
/** invoke renderer→main：读取当前会话记录 + 历史会话摘要（返回 ChatLogSnapshot）。 */
export const IPC_CHAT_LOG_GET = 'chat:logGet';
/** invoke renderer→main：追加一条聊天记录（写入当前会话）。 */
export const IPC_CHAT_LOG_APPEND = 'chat:logAppend';
/** invoke renderer→main：新建会话（返回新的快照）。 */
export const IPC_CHAT_SESSION_NEW = 'chat:sessionNew';
/** invoke renderer→main：切换到某个历史会话查看（返回该会话记录的快照）。 */
export const IPC_CHAT_SESSION_SELECT = 'chat:sessionSelect';
/** invoke renderer→main：清空全部历史会话（并新建一个空会话）。 */
export const IPC_CHAT_HISTORY_CLEAR = 'chat:historyClear';
/** invoke renderer→main：清空 AI 的对话上下文（不影响聊天记录）。 */
export const IPC_CHAT_CONTEXT_RESET = 'chat:contextReset';
/** invoke renderer→main：打开（不存在则创建）独立聊天窗口——对话框在模型窗口外展开，不遮挡桌宠。 */
export const IPC_CHAT_WINDOW_OPEN = 'chat:windowOpen';
/** invoke renderer→main：关闭独立聊天窗口。 */
export const IPC_CHAT_WINDOW_CLOSE = 'chat:windowClose';
/** 主进程 push→renderer：独立聊天窗口开/关状态 {open}（桌宠窗口据此收起自己的浮窗与输入条）。 */
export const IPC_CHAT_WINDOW_STATE = 'chat:windowState';
/**
 * renderer→main（fire-and-forget）：宠物交互事件。
 * 目前用于语料触发：单击 / 连点（>5 次）/ 长拖（>5s）→ 主进程按分组冷却出气泡。
 */
export const IPC_PET_EVENT = 'pet:event';
/** 交互事件类型：单击 / 连点超过 5 次 / 拖动超过 5 秒 */
export type PetEventType = 'click' | 'multiClick' | 'dragLong';
/** invoke renderer→main：显示（不存在则创建）思考浮窗——提问时自动打开，也可从 ＋ 菜单手动开。 */
export const IPC_THINK_WINDOW_SHOW = 'think:windowShow';
/** invoke renderer→main：收起思考浮窗。 */
export const IPC_THINK_WINDOW_HIDE = 'think:windowHide';
/** renderer→main（send）：报告角色在窗口里的实际可见范围 {top,height}（DIP），供气泡窗贴到头顶上方。 */
export const IPC_PET_BOUNDS = 'pet:bounds';
/**
 * 主进程 push→renderer：全局光标相对桌宠窗口客户区的坐标 {x,y}（DIP）。
 * 点击穿透用：主进程已知窗口位置与全局光标，换算后交给渲染层做命中判定。
 */
export const IPC_HIT_PROBE = 'pet:hitProbe';
/** renderer→main：命中判定结果；overlay 打开时保持面板可交互。 */
export const IPC_HIT_RESULT = 'pet:hitResult';
/** 主进程 push→renderer：思考浮窗开/关状态 {open}（气泡窗里据此显示「思考浮窗」是开还是关）。 */
export const IPC_THINK_WINDOW_STATE = 'think:windowState';
/** invoke renderer→main：设置对话气泡窗的折叠态 {collapsed}（折叠=只显示输入条）。 */
export const IPC_CHAT_WINDOW_COLLAPSED = 'chat:windowCollapsed';
/**
 * invoke renderer→main：语音状态条（声纹 / 转写报错）显示或收起 {visible}。
 *
 * 为什么要主进程配合：状态条贴在**气泡正上方**，而气泡窗是一整块固定尺寸的窗口，
 * 没有"气泡外面"的地方可画。显示时由主进程把窗口向上长高一条（底边钉住），
 * 气泡本身在屏幕上原地不动——这样声纹与报错既不挤动输入行，也不会被折叠态藏住。
 */
export const IPC_CHAT_WINDOW_VOICE_STRIP = 'chat:windowVoiceStrip';

/** 打开聊天窗口的结果。 */
export interface ChatWindowResult {
  ok: boolean;
  /** ok=false 时的原因（渲染入口缺失 / 窗口创建失败等）。 */
  error?: string;
}

/** 一条聊天记录（user=主人 / pet=桌宠回复 / tool=工具步骤 / error=错误提示）。 */
/** 自主任务最近一次 AI 运行的对话详情（思考过程可在对话信息里回看） */
export interface AutoTaskRound {
  at: number;
  trigger: 'schedule' | 'manual' | 'event';
  mode: 'mcp_check' | 'scene_brief' | 'custom';
  prompt: string;
  thinking: string;
  reply: string;
  /** 正在运行中（start 推送）；完成/失败后为 false */
  running?: boolean;
  /** 本次运行耗时（毫秒，完成时才有） */
  durationMs?: number;
}

/** 附件类型（按扩展名/MIME 分四类：图片、音频、可内联文本、其它文件）。 */
export type AttachmentKind = 'image' | 'audio' | 'text' | 'file';

/** 一条待发送附件（渲染层选择/拖入/暂存后交给主进程）。 */
export interface AttachmentRef {
  /** 本地绝对路径（主进程读取；渲染层拿不到内容时不传字节） */
  path: string;
  /** 展示用文件名 */
  name: string;
  /** MIME（不确定时为空字符串，主进程按扩展名兜底） */
  mime: string;
  /** 字节数 */
  size: number;
  kind: AttachmentKind;
}

/** 单个附件的兼容性结论：ok=直接支持；converted=会自动转换后支持；unsupported=当前接入 AI 不支持。 */
export type MediaCheckStatus = 'ok' | 'converted' | 'unsupported';

export interface MediaCheckItem {
  attachment: AttachmentRef;
  status: MediaCheckStatus;
  /** 处理方式（给人看的短标签，如「直接发送」「视觉模型转述」「ASR 转写」「路径引用」） */
  route: string;
  /** 给用户的说明/提示（unsupported 时必填） */
  hint?: string;
}

/** 发送前兼容性检查结果（整条消息级别）。 */
export interface MediaCheckResult {
  ok: boolean;
  mode: 'api' | 'dsh';
  model: string;
  items: MediaCheckItem[];
  /** 汇总提示（不兼容或使用转换时的说明；ok 且全直接支持时为空） */
  summary: string;
}

/** AI 回发给用户的媒体卡片（main→renderer 推 payload；图片/音频可带 dataUrl 直接显示）。 */
export interface ChatMediaPayload {
  kind: 'image' | 'audio' | 'file';
  name: string;
  mime: string;
  size: number;
  /** 本地文件路径（点「打开」时交给系统；历史记录也用它） */
  path?: string;
  /** 实时显示用（图片/音频 base64 data URL；仅当次推送，不持久化） */
  dataUrl?: string;
  caption?: string;
}

/** 聊天记录里的媒体元数据（持久化；不含 dataUrl，重启后按路径打开）。 */
export interface ChatMediaMeta {
  kind: 'image' | 'audio' | 'file';
  name: string;
  mime: string;
  size: number;
  path?: string;
  caption?: string;
}

export interface ChatLogEntry {
  role: 'user' | 'pet' | 'tool' | 'error';
  text: string;
  at: number;
  /** 该条记录附带的媒体（用户发出的附件 / AI 回发的媒体） */
  media?: ChatMediaMeta[];
}

/** 历史会话摘要（会话列表用）。 */
export interface ChatSessionSummary {
  id: string;
  startedAt: number;
  title: string;
  count: number;
}

/** 聊天记录快照：当前会话的记录 + 历史会话摘要（新→旧）。 */
export interface ChatLogSnapshot {
  currentId: string;
  entries: ChatLogEntry[];
  sessions: ChatSessionSummary[];
}
/** invoke renderer→main：弹出系统文件夹选择器，返回绝对路径（取消返回空字符串）。 */
export const IPC_PICK_FOLDER = 'app:pickFolder';
/** invoke renderer→main：用系统方式打开一个目录/文件（返回空字符串=成功，否则为错误信息）。 */
export const IPC_OPEN_PATH = 'app:openPath';
/** invoke renderer→main：用系统默认浏览器打开 http/https 链接（返回空字符串=成功）。 */
export const IPC_OPEN_EXTERNAL = 'app:openExternal';
/** invoke renderer→main：读取更新检测状态快照（当前版本 + 上次检查结果；本通道不联网）。 */
export const IPC_UPDATE_STATUS_GET = 'update:status:get';
/** invoke renderer→main：立即手动检查一次更新（会联网；忽略"启动时检查更新"开关）。 */
export const IPC_UPDATE_CHECK = 'update:check';
/** main→renderer 推送：每次检查完成后推送状态快照（渲染层未就绪时会丢，用 IPC_UPDATE_STATUS_GET 补拉）。 */
export const IPC_UPDATE_STATUS = 'update:status';
/** invoke renderer→main：读取本机 DSH 桥接状态（是否可用/版本/桥接目录；AI 接入方式=DSH 时设置页用）。 */
export const IPC_DSH_STATUS = 'dsh:status';
/** invoke renderer→main：重置 DSH 会话（清本地 session.json；"新对话"之外的设置页手动入口）。 */
export const IPC_DSH_RESET_SESSION = 'dsh:reset-session';

/** 附件兼容性检查（invoke）：发送前判断当前接入方式/模型能否处理这些附件。 */
export const IPC_MEDIA_CHECK = 'chat:media-check';
/** 主进程→渲染层：启动/停止投屏抓屏（getDisplayMedia，持续帧） */
export const IPC_CAST_CAPTURE_CONTROL = 'pet:cast-capture-control';
/** 渲染层→主进程：投屏 JPEG 帧（ArrayBuffer） */
export const IPC_CAST_CAPTURE_FRAME = 'pet:cast-capture-frame';
/** 渲染层→主进程：投屏原始 RGBA 帧（main 用 nativeImage 原生编码 JPEG，避免 JS 编码 ~70ms） */
export const IPC_CAST_RAW_FRAME = 'pet:cast-raw-frame';
/** 附件暂存（invoke）：渲染层把剪贴板/拖入的字节交给主进程落盘，返回本地路径。 */
export const IPC_ATTACHMENT_STAGE = 'chat:attachment-stage';
/** AI 回发媒体（main→renderer 推送）：图片/音频/文件卡片。 */
export const IPC_CHAT_MEDIA = 'chat:media';
/**
 * invoke renderer→main：从当前 API 地址拉取服务端**可用模型列表**（GET /models）。
 * 设置页用它把"AI 模型"变成可选列表，避免手打一个不存在的模型名（服务端只会回 "Model not exist."）。
 */
export const IPC_AI_MODEL_LIST = 'ai:modelList';

/** AI 模型列表拉取结果。 */
export interface AiModelListResult {
  ok: boolean;
  /** 可用模型 ID（已排序、去重）；ok=false 时为空数组。 */
  models: string[];
  /** ok=false 时的原因（网络/鉴权/地址不对等）。 */
  error?: string;
}

// ---------------------------------------------------------------------------
// 更新检测（GitHub Release）
// 为什么需要：应用没有代码签名、也没有自动更新通道，用户不知道有新版本时只能手动来仓库看。
// 这里只做"检测 + 提示 + 跳转"，不下载、不安装（完整自动更新需要签名证书）。
// ---------------------------------------------------------------------------

/** 一个 GitHub Release 的摘要（只保留 UI 需要的字段）。 */
export interface ReleaseInfo {
  /** 规范化后的版本号（去 v 前缀，如 1.0.4） */
  version: string;
  /** 原始 tag（如 v1.0.4） */
  tagName: string;
  /** Release 标题（缺失时用 tagName） */
  name: string;
  /** Release 页面地址（只允许 https://github.com/EZ1250/... 前缀） */
  htmlUrl: string;
  publishedAt: string;
  body: string;
}

/** 本次结果来自哪个接口：api=GitHub API，fallback=releases/latest 重定向页。 */
export type ReleaseSource = 'api' | 'fallback';

/** 检查失败原因（设置页据此给用户看得懂的提示）。 */
export type UpdateErrorReason =
  | 'offline'
  | 'timeout'
  | 'rate-limited'
  | 'http-error'
  | 'parse-error'
  | 'unknown';

/**
 * 更新检测状态（判别联合）：
 *  - idle：本次运行还没检查过
 *  - checking：正在检查
 *  - no-update：已是最新（checkedAt + source 来自这次检查）
 *  - update-available：发现新版本（release 里有跳转地址）
 *  - error：检查失败（reason 供设置页显示原因，不弹窗）
 *  - disabled：设置里关掉了"启动时检查更新"（手动检查仍会执行）
 */
export type UpdateState =
  | { kind: 'idle' }
  | { kind: 'checking' }
  | { kind: 'no-update'; checkedAt: number; source: ReleaseSource }
  | { kind: 'update-available'; release: ReleaseInfo; checkedAt: number; source: ReleaseSource }
  | { kind: 'error'; reason: UpdateErrorReason; detail?: string; checkedAt?: number }
  | { kind: 'disabled' };

/** 更新检测快照：状态 + 当前版本（设置页/推送都用它）。 */
export interface UpdateSnapshot {
  currentVersion: string;
  state: UpdateState;
}

/** DSH 桥接状态（AI 接入方式=桥接 DSH 时，设置页展示；不发起对话）。 */
export interface DshStatus {
  /** 本机是否检测到可用的 dsh 命令 */
  available: boolean;
  /** 解析到的 dsh 命令路径（或命令名） */
  commandPath: string;
  /** dsh -V 输出的版本号（不可用时为 null） */
  version: string | null;
  /** 桥接工作目录（<userData>/dsh-bridge，会话文件也在里面） */
  bridgeDir: string;
  /** 当前是否有一轮 DSH 对话在跑 */
  busy: boolean;
  /** 最近一次失败原因（可读） */
  lastError: string | null;
}

// ---------------------------------------------------------------------------
// 可插拔资产（Live2D 模型 / 插件）：扫描、校验、导入、移除
// 设计：模型与插件都是"可加可移除的外部资产"，一律通过"打开文件夹 / 选文件夹"加入，
//       每个资产都带回**问题清单**，用户能看到到底缺什么、哪里不兼容。
// ---------------------------------------------------------------------------

/** invoke renderer→main：扫描用户资产（模型 + 插件）并返回带问题清单的结果。 */
export const IPC_ASSET_SCAN = 'assets:scan';
/** invoke renderer→main：打开对应资产文件夹（模型 / 插件），没有就创建。 */
export const IPC_ASSET_OPEN_DIR = 'assets:openDir';
/** invoke renderer→main：打开系统文件夹选择器并把选中的目录加入（校验不过会返回可读原因）。 */
export const IPC_ASSET_IMPORT = 'assets:import';
/**
 * invoke renderer→main：按**绝对路径**直接加入资产（拖放文件/文件夹到桌宠身上时用）。
 * 与 IPC_ASSET_IMPORT 的区别只是不经系统选择器——路径由渲染层经 `webUtils.getPathForFile` 取到。
 * 主进程会自己判断是模型还是插件（看目录里的描述文件），所以渲染层不需要预先分类。
 */
export const IPC_ASSET_IMPORT_PATH = 'assets:importPath';
/** invoke renderer→main：移除一个用户资产（外部目录只注销、不删用户文件）。 */
export const IPC_ASSET_REMOVE = 'assets:remove';
/**
 * invoke renderer→main：模型的 `pet-model.json` 预设（取景 / 情绪→表情 / 参数映射）。
 * action: 'get' 读；'template' 在 userData 里生成模板（已存在则不覆盖）；'open' 用系统默认程序打开。
 */
export const IPC_ASSET_PRESET = 'assets:preset';

/** 预设操作返回（get/template/open 共用）。 */
export interface AssetPresetResult {
  ok: boolean;
  /** 预设在磁盘上的位置（get/template 有；未生成时为空） */
  path?: string;
  /** 是否已存在（false = 还没写过预设） */
  exists?: boolean;
  /** 是否来自 userData（true）还是模型目录里的 pet-model.json（false） */
  fromUserData?: boolean;
  /** 本次是否新写了模板 */
  created?: boolean;
  /** 重新识别能力(action=detect)时：内容是否真的有变化 */
  changed?: boolean;
  /** 解析后的预设（get） */
  preset?: {
    framing?: 'full' | 'half';
    /** 静态立绘显示方式：contain=始终完整显示（使用说明类立绘）；缺省/framing=跟随全局取景 */
    portraitFit?: 'contain' | 'framing';
    emotionMap?: Record<string, string>;
    parameterMap?: Record<string, string>;
  };
  /** 预设文件的问题清单（坏 JSON / 字段类型不对等） */
  issues?: string[];
  /** 该模型可用的表情名（写模板时列出来，省得用户去翻 model3.json） */
  expressions?: string[];
  /** 自动识别出的能力归类（action='detect' 或 'get' 时返回） */
  capabilities?: {
    click?: string[];
    costume?: string[];
    emotion?: Record<string, string>;
    idle?: string[];
    motions?: string[];
  };
  /** 识别过程要提醒用户的事（例如有情绪参数但没有情绪表情） */
  capabilityIssues?: string[];
  error?: string;
}

/** 资产种类。 */
export type AssetKind = 'model' | 'plugin';

/** 用户模型（扫描结果）。 */
export interface UserModelInfo {
  name: string;
  dir: string;
  kind: 'moc3' | 'portrait' | 'unknown';
  issues: string[];
  mocVersion: number | null;
  external: boolean;
  sizeMb: number;
  /** 这个模型当前的预设摘要（取景 / 映射条数）；没有预设时为 undefined */
  preset?: {
    framing?: 'full' | 'half';
    emotionCount: number;
    parameterCount: number;
    fromUserData: boolean;
    /** 自动识别出的能力条数（点击触发/服饰道具/情绪映射/其它动作组） */
    capabilities?: { click: number; costume: number; emotion: number; motions: number };
  };
  /** 预设文件的问题（坏 JSON / 字段类型不对）；没有问题时 undefined */
  presetIssues?: string[];
  /** 模型体检结果（能不能渲染 / 为什么 / 怎么办） */
  compat?: ModelCompatInfo;
}

/** 用户插件（扫描结果）。 */
export interface UserPluginInfo {
  name: string;
  dir: string;
  entry: string;
  version: string;
  description: string;
  issues: string[];
  external: boolean;
}

/** 资产扫描结果。 */
export interface AssetScanResult {
  models: UserModelInfo[];
  plugins: UserPluginInfo[];
  /** 两个目录的绝对路径（设置页展示 + 打开） */
  dirs: { model: string; plugin: string };
  /** 随包模型名（用于区分"内置"与"用户添加"） */
  builtinModels: string[];
}

/** 加入资产的返回。 */
export interface AssetImportResult {
  ok: boolean;
  kind: AssetKind;
  name?: string;
  issues?: string[];
  error?: string;
}

// ---------------------------------------------------------------------------
// 语音输入（按住说话 → 云端 ASR 转写）
// 设计：录音由渲染层（MediaRecorder）完成，**音频只经 IPC 传给主进程直接转发**，
//       不落盘、不缓存；转写文本回到渲染层填入输入框，由用户确认后发送（不自动发送）。
// ---------------------------------------------------------------------------

/** invoke renderer→main：把一段录音送去转写。 */
export const IPC_VOICE_TRANSCRIBE = 'voice:transcribe';
/** invoke renderer→main：查询语音输入是否可用（地址+密钥是否就绪），不返回密钥本身。 */
export const IPC_VOICE_STATUS = 'voice:status';
/** invoke renderer→main：语音自检（用内置合成音频分别打两条路由，返回逐条报告）。 */
export const IPC_VOICE_CHECK = 'voice:check';
/** invoke renderer→main：按 API 地址索引转写模型（GET /models）并体检当前转写模型/路由。 */
export const IPC_VOICE_MODELS = 'voice:models';

/** 语音转写请求。 */
export interface VoiceTranscribeRequest {
  /** 音频二进制（渲染层传 ArrayBuffer 或 Uint8Array）。 */
  bytes: Uint8Array | ArrayBuffer;
  /** 例：audio/webm;codecs=opus */
  mime?: string;
  /** 例：zh */
  language?: string;
}

/** 语音转写结果（ok=false 时 error 可直接展示）。 */
export interface VoiceTranscribeResult {
  ok: boolean;
  text: string;
  ms: number;
  error?: string;
}

/** 语音输入可用性（绝不包含密钥）。 */
export interface VoiceStatusResult {
  configured: boolean;
  model: string;
  /** 实际生效的路由（auto 时为上次成功过的路由，没有则为空） */
  route?: string;
  /** 仅主机名 + 路径，用于设置页显示"发往哪里"；已剔除协议与查询串。 */
  endpoint: string;
  /** 是否复用了聊天用的地址/密钥（false = 语音单独配置了） */
  reuseAiConfig?: boolean;
  /** 配置缺失时的提示文案。 */
  hint?: string;
}

/** 语音自检的单条路由报告。 */
/** 按 API 地址索引到的转写模型体检结果。 */
export interface VoiceModelIndexResult {
  /** 是否成功拿到模型列表 */
  ok: boolean;
  /** 只留主机+路径，不含密钥 */
  endpoint: string;
  /** 列表里的模型总数 */
  total: number;
  /** 转写类候选（强特征在前） */
  candidates: string[];
  /** 当前配置的转写模型（空=没填） */
  current: string;
  /** 当前模型是否出现在服务端列表里 */
  currentSupported: boolean;
  /** 当前模型为空时建议自动填入的候选 */
  autoPicked?: string;
  /** ok=当前模型可用；warn=需人确认；error=拉不到列表或模型不存在 */
  verdict: 'ok' | 'warn' | 'error';
  /** 一句话原因 */
  reason: string;
  /** 一句话怎么办 */
  action?: string;
  /** 上次实测可用的路由 */
  knownRoute?: 'transcriptions' | 'chat-audio';
  /** 路由层面的提醒 */
  routeHint?: string;
}

export interface VoiceCheckRouteReport {
  route: 'transcriptions' | 'chat-audio';
  ok: boolean;
  /** 成功=「200 OK」；失败=可读原因（含 HTTP 状态码） */
  status: string;
  ms: number;
  /** 成功时：识别出的文本（自检音频是合成音，可能为空/很短） */
  text?: string;
  error?: string;
}

/** 语音自检结果。 */
export interface VoiceCheckResult {
  ok: boolean;
  /** 建议使用的路由（两条都失败时为空） */
  route?: 'transcriptions' | 'chat-audio';
  model: string;
  endpoint: string;
  reports: VoiceCheckRouteReport[];
  hint?: string;
}

// ---------------------------------------------------------------------------
// VTube Studio（可选后端）+ Edge TTS 播放
// 设计：桌宠自己的 Live2D 渲染仍是主后端；VTS 只是**可选**的第二后端——
//       把视线/口型同步到用户另外开着的 VTube Studio 里的模型。
//       注入的只能是 VTS 的**追踪参数**（FaceAngleX / EyeLeftX / MouthOpen …），
//       由 VTS 自己映射到模型参数；直接注入 ParamAngleX 会以 #453 被拒。
// ---------------------------------------------------------------------------

/** invoke renderer→main：读取 VTS 状态（未接 VTS 时返回 null）。 */
export const IPC_VTS_STATUS = 'vts:status';
/** invoke renderer→main：VTS 操作（连接 / 断开 / 授权 / 刷新 / 触发热键）。 */
export const IPC_VTS_ACTION = 'vts:action';
/** renderer→main（send，高频 ~30fps）：把当前视线换算成追踪参数注入 VTS。 */
export const IPC_VTS_TRACKING = 'vts:tracking';
/** 主进程 push→renderer：VTS 状态变化（连接/授权/错误/模型）。 */
export const IPC_VTS_STATUS_PUSH = 'vts:statusPush';
/**
 * 主进程 push→renderer：VTS 事件（订阅 `HotkeyTriggeredEvent` / `ModelLoadedEvent`）。
 * 渲染层据此把 VTS 里的动作/表情**反向**同步到桌宠本地模型（只本地应用，绝不回写 VTS）。
 */
export const IPC_VTS_EVENT_PUSH = 'vts:eventPush';
/** invoke renderer→main：让主进程用 Edge TTS 合成一句话（音频经 IPC_TTS_AUDIO 推回）。 */
export const IPC_TTS_SPEAK = 'pet:tts:speak';
/** 主进程 push→renderer：一段合成好的语音（data URL，渲染层直接 new Audio 播放）。 */
export const IPC_TTS_AUDIO = 'pet:tts:audio';
/** invoke renderer→main：拉取 Edge TTS 全部可用音色（设置页"拉取音色列表"用，需联网）。 */
export const IPC_TTS_VOICES = 'pet:tts:voices';

/**
 * VTS 操作名（IPC_VTS_ACTION 的第一个参数）。
 *
 * `test-inject` 是**诊断**用：主进程直接注入一帧固定的追踪值
 * （faceAngleX=15 / eyeLeftX=0.6 / mouthOpen=0.7），1 秒后归零；
 * 它不经过渲染层，用来区分"主进程→VTS 通不通"和"渲染层有没有在发"。
 */
export type VtsActionName = 'connect' | 'disconnect' | 'authorize' | 'refresh' | 'trigger-hotkey' | 'test-inject';

/** VTS 状态快照（设置页展示；不含 token 等敏感内容）。 */
export interface VtsStatusDto {
  /** 服务是否在跑（设置里启用 + 已启动） */
  enabled: boolean;
  connected: boolean;
  authenticated: boolean;
  /** VTS 里当前加载的模型名（未加载/未知时为空串） */
  modelName: string;
  modelLoaded: boolean;
  /** 最近一次失败的可读原因（成功后清空） */
  lastError: string;
  /** 已成功注入 VTS 的追踪帧数（连接重置清零）——0 说明渲染层根本没发或全被丢弃 */
  injectedCount: number;
  /** 最近一次成功注入的时刻（ISO 字符串；从未注入过为空串） */
  lastInjectedAt: string;
  /** 最近一次成功注入的追踪值（逻辑字段名，与 VtsTrackingValues 一致） */
  lastTracking: VtsTrackingValues | null;
  /** 因未启用/未连接/未授权而丢弃的追踪帧数（诊断"静默丢"用，不逐帧打日志） */
  droppedCount: number;
}

/** VTS 操作结果：ok=false 时 error 可直接展示，status 始终是最新快照。 */
export interface VtsActionResult {
  ok: boolean;
  status: VtsStatusDto | null;
  /** 成功时的说明（例如「已触发 VTS 热键「开心」」） */
  message?: string;
  error?: string;
}

/**
 * VTS 推来的事件（`EventSubscriptionRequest` 订阅后由 VTS 主动发）。
 * 目前只订阅两类：
 *   - `HotkeyTriggeredEvent`：用户在 VTS UI 里触发热键，或我们/别的插件经 API 触发；
 *   - `ModelLoadedEvent`：VTS 里换了模型（顺便刷新状态里的模型名）。
 * 字段名保持 VTS 原样（hotkeyName / modelName …），方便排障时和 VTS 日志对照。
 */
export interface VtsHotkeyTriggeredEventDto {
  kind: 'hotkeyTriggered';
  /** 热键 ID（32 位十六进制；VTS 一定给，但格式坏了也不丢事件） */
  hotkeyID: string;
  /** 热键显示名（VTS 里配的名字；本地按它匹配同名表情/动作组） */
  hotkeyName: string;
  /** 热键类型，如 TriggerAnimation / ToggleExpression */
  hotkeyAction: string;
  /** true = 由插件 API（例如我们自己的按钮）触发；false = 用户在 VTS 里手动触发 */
  hotkeyTriggeredByAPI: boolean;
  modelID: string;
  modelName: string;
  /** 收到事件的时刻（ISO 字符串） */
  at: string;
}

export interface VtsModelLoadedEventDto {
  kind: 'modelLoaded';
  modelLoaded: boolean;
  modelName: string;
  modelID: string;
  at: string;
}

export type VtsEventDto = VtsHotkeyTriggeredEventDto | VtsModelLoadedEventDto;

/**
 * 一帧追踪值（渲染层 → 主进程）。字段名是**逻辑名**，主进程再翻译成 VTS 的参数名
 * （见 src/main/vts/vtsClient.ts 的 VTS_TRACKING_PARAMETERS）；只发当前有值的字段。
 */
export interface VtsTrackingValues {
  /** 头部左右转头，度（VTS 范围 -30..30） */
  faceAngleX?: number;
  /** 抬头/低头，度（-30..30） */
  faceAngleY?: number;
  /** 歪头，度（-90..90） */
  faceAngleZ?: number;
  /** 左右眼球，-1..1 */
  eyeLeftX?: number;
  eyeLeftY?: number;
  eyeRightX?: number;
  eyeRightY?: number;
  /** 张嘴，0..1 */
  mouthOpen?: number;
}

/** 合成语音的 MIME（Edge TTS 输出 mp3） */
export const TTS_AUDIO_MIME = 'audio/mpeg';

/** 一个 Edge TTS 音色（设置页下拉用） */
export interface TtsVoiceOption {
  /** 合成时用的短名，如 zh-CN-XiaoxiaoNeural */
  shortName: string;
  /** 语言区域，如 zh-CN */
  locale: string;
  gender: string;
  friendlyName?: string;
}

/** 拉取音色列表的结果（网络失败时 ok=false，前端保留内置候选） */
export interface TtsVoiceListResult {
  ok: boolean;
  voices?: TtsVoiceOption[];
  error?: string;
}

/** 主进程 → 渲染层的 TTS 载荷（ok=false 时 dataUrl 为空、error 有原因）。 */
export interface TtsAudioPayload {
  ok: boolean;
  /** 调用方给的 id，用于把「播放」和「失败」对起来 */
  requestId: string;
  /** 原始文本（可用于字幕/日志） */
  text: string;
  /** 实际使用的声音短名 */
  voice: string;
  mime: typeof TTS_AUDIO_MIME;
  /** `data:audio/mpeg;base64,...`；ok=false 时为空串 */
  dataUrl: string;
  /** mp3 字节数（不是 base64 长度） */
  bytes: number;
  /** 合成耗时（ms） */
  ms: number;
  /** ok=false 时的可读原因 */
  error?: string;
  /** 选定的音色 Edge 不支持时自动回退默认音色；这里记录原音色名（用于提示用户） */
  fallbackFrom?: string;
}

/** 待办条目（渲染层可见形态） */
export interface TodoDto {
  id: number;
  text: string;
  done: boolean;
}

// ---------------------------------------------------------------------------
// 窗口与模型（window / model）
// ---------------------------------------------------------------------------

/**
 * 活动窗口信息。由主进程 windowMonitor 采集并 push 给渲染进程与插件。
 * Active-window snapshot; null = 当前无活动窗口。
 */
export interface WindowInfo {
  /** 窗口所属应用名，如 "Code"、"chrome"。 */
  app: string;
  /** 窗口标题。 */
  title: string;
  /** 窗口在屏幕坐标中的边界（物理像素）。 */
  bounds: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  /** 是否全屏。 */
  isFullscreen: boolean;
}

/**
 * 模型清单。loadModel 返回其 url 指向主进程内启动的本地静态 HTTP 服务
 * （http://127.0.0.1:<port>/assets/...）；渲染进程一律不直接读文件系统。
 * Resolved model descriptor returned by the main process.
 */
export interface ModelManifest {
  /** 模型名（目录名，须与 IPC_MODEL_LIST 返回的名字一致）。 */
  name: string;
  /** 模型静态资源 base URL（主进程本地 HTTP 服务）。 */
  url: string;
  /** 'moc3' = Live2D 模型；'portrait' = 静态立绘。 */
  type: 'moc3' | 'portrait';
  /** 相对资源根的 model3.json 路径（如 'x.model3.json'）。 */
  model3Path: string;
  /** 模型 moc3 的 Cubism 版本（头第 5 字节，如 3/4/5；portrait/未知时为 undefined）。 */
  mocVersion?: number;
  /**
   * 模型自带预设（模型目录里的可选 `pet-model.json`）：
   * 取景建议 / 情绪→表情映射 / 参数映射。缺失时 undefined，行为与从前一致。
   */
  preset?: {
    framing?: 'full' | 'half';
    /** 静态立绘显示方式：contain=始终完整显示（使用说明类立绘）；缺省/framing=跟随全局取景 */
    portraitFit?: 'contain' | 'framing';
    emotionMap?: Record<string, string>;
    parameterMap?: Record<string, string>;
    /** 自动识别出的能力归类（点击触发/服饰道具/情绪表情/动作组） */
    capabilities?: {
      click?: string[];
      costume?: string[];
      emotion?: Record<string, string>;
      idle?: string[];
      motions?: string[];
    };
  };
  /** 预设文件的兼容性问题（示例：framing 值非法、emotionMap 不是对象）；空/缺省 = 没问题。 */
  presetIssues?: string[];
  /**
   * 模型体检结果（外部模型普适适配层，见 main/assets/modelCompat.ts）：
   * 任何来源的模型都能给出「能不能渲染 / 为什么 / 怎么办」，渲染层据此决定直接提示而不是硬加载。
   */
  compat?: ModelCompatInfo;
  /**
   * 通用扫描结果（主进程 modelSources.ts）：model3.json 之外的可用动作/表情/参数映射。
   * 外部模型导出方式五花八门——VTS 把热键写在 .vtube.json、有些导出只留 Animation/ Exp3/ 目录而
   * model3.json 不引用——渲染层挂载时把这份清单补进运行库 settings，这些动作/表情才真的能用。
   * `file` 为相对 model3.json 所在目录的路径（正斜杠），渲染层按静态资源 URL 取。
   */
  autoSources?: {
    motions: Array<{ group: string; file: string }>;
    expressions: Array<{ name: string; file: string }>;
    /** VTS 参数映射原始表（主进程已归一化）；本机同名 .vtube.json 没读到映射时用它兜底 */
    paramRows?: Array<{
      input: string;
      inLow: number;
      inHigh: number;
      outId: string;
      outLow: number;
      outHigh: number;
      clampInput: boolean;
      clampOutput: boolean;
      smoothing: number;
    }>;
    stats: {
      vtsFiles: string[];
      vtsMotions: number;
      vtsExpressions: number;
      looseMotions: number;
      looseExpressions: number;
      paramMappings: number;
    };
  };
}

/** 模型体检结果（主进程 modelCompat.ts 产出） */
export interface ModelCompatInfo {
  /** moc3=Live2D 骨骼；portrait=静态立绘；cubism2/unknown=挂不了 */
  type: 'moc3' | 'portrait' | 'cubism2' | 'unknown';
  /** moc3 头部版本（3=4.0 / 4=4.2 / 5=Cubism 5）；非 moc3 为 null */
  mocVersion: number | null;
  /** 随包运行库最高能读的 moc3 版本（解析 lib 里的 MocVersion_* 得到） */
  coreMax: number;
  verdict: 'ok' | 'warn' | 'unsupported';
  /** 一句话原因（中文，给用户看） */
  reason?: string;
  /** 一句话怎么办（中文，给用户看） */
  action?: string;
  /** 细节：缺哪些文件、有几个候选、命中哪个描述文件…… */
  issues: string[];
  /** 命中的描述文件（相对模型目录） */
  model3?: string;
}

// ---------------------------------------------------------------------------
// 渲染进程桥接 API（由 preload 实现）
// ---------------------------------------------------------------------------

/**
 * 暴露到 window.electron 的渲染进程 API 契约（严格签名，见 CONTRACT.md）。
 * Bridge surface exposed by preload via contextBridge.exposeInMainWorld('electron', ...).
 */
export interface ElectronAPI {
  /** 加载指定模型，resolve 为 ModelManifest（url 指向主进程静态服务）。 */
  loadModel(modelName: string): Promise<ModelManifest>;
  /** 发送消息触发 AI 对话；流式结果经 onChat 订阅推送。attachments 为图片/音频/文件（发送前会做兼容性检查）。 */
  /** 接收主进程投屏抓屏控制（start/stop） */
  onCastCapture(cb: (payload: { action: 'start' | 'stop'; maxWidth?: number; fps?: number; quality?: number; sourceId?: string }) => void): () => void;
  /** 把一帧投屏 JPEG 发给主进程（ArrayBuffer） */
  sendCastFrame(data: ArrayBuffer): void;
  /** 投屏原始 RGBA 帧：main 侧 nativeImage 编码，显著提高 fps */
  sendCastRawFrame(data: ArrayBuffer, width: number, height: number, quality: number): void;

  sendMessage(text: string, attachments?: AttachmentRef[]): Promise<{ ok: boolean }>;
  /** 订阅活动窗口变化；返回取消订阅函数。 */
  onWindowChange(cb: (info: WindowInfo | null) => void): () => void;
  /** 注册插件清单，供主进程加载进 plugin registry；失败时 error 携带原因。 */
  pluginRegister(plugin: PluginManifest): Promise<{ ok: boolean; error?: string }>;
  /** 返回资源目录中的可用模型名。 */
  modelList(): Promise<string[]>;
  /** 读取当前持久化设置。 */
  getSettings(): Promise<AppSettings>;
  /** 持久化并立即应用设置。 */
  setSettings(settings: AppSettings): Promise<{ ok: boolean; error?: string }>;
  /** 读取更新检测状态快照（不联网；启动检查的结果会缓存到这里供设置页展示）。 */
  getUpdateStatus(): Promise<UpdateSnapshot>;
  /** 立即手动检查一次更新（会联网；忽略"启动时检查更新"开关）。 */
  checkForUpdates(): Promise<UpdateSnapshot>;
  /** 订阅更新检测状态推送（主进程每次检查后推送；旧 preload 没有此方法，渲染层做特性探测）。 */
  onUpdateStatus?(cb: (snapshot: UpdateSnapshot) => void): () => void;
  /** 读取本机 DSH 桥接状态（检测 dsh 命令/版本；不发起对话）。 */
  getDshStatus(): Promise<DshStatus>;
  /** 重置 DSH 会话（清掉本地 session id；下一条消息新开会话）。 */
  resetDshSession(): Promise<void>;
  /** 发送前检查附件兼容性（不发起对话；不兼容时给出可读提示）。 */
  checkMedia(attachments: AttachmentRef[]): Promise<MediaCheckResult>;
  /** 附件暂存：把渲染层拿到的字节（剪贴板图片等）落盘到 userData/uploads，返回路径。 */
  stageAttachment(data: ArrayBuffer, name: string, mime: string): Promise<{ ok: boolean; path?: string; error?: string }>;
  /** 订阅 AI 回发媒体（图片/音频/文件卡片；主进程推送）。 */
  onChatMedia?(cb: (payload: ChatMediaPayload) => void): () => void;
  /** MCP 面板状态（两个方向 + 自主任务运行情况）。 */
  getMcpStatus(): Promise<McpPanelStatus>;
  /** MCP 操作：reload=重载 mcp.json 与 mcp-server 配置。 */
  mcpAction(action: 'reload'): Promise<string>;
  /** 立即运行一次自主任务（手动触发，不受间隔/每日上限限制）。 */
  runAutoTaskNow(): Promise<string>;
  /** 最近一次自主任务 AI 运行详情（含提示词与思考过程）。 */
  getAutoTaskLastRound?(): Promise<AutoTaskRound | null>;
  /** 设置面板展开/收起（主进程据此调整窗口层级）。 */
  setSettingsPanelOpen(open: boolean): void;
  /** 订阅透明拖拽窗口的右键菜单坐标。 */
  onContextMenu?(cb: (position: { x: number; y: number }) => void): () => void;
  /**
   * 订阅主进程推送（可选，特性探测）：
   * - AI 流式分片/完成/错误（IPC_AI_CHUNK/DONE/ERROR）
   * - 气泡指令（IPC_UI_BUBBLE）
   * - 宠物动作（IPC_ACTION，如 windowMonitor 触发的摸鱼/敲码/健康提醒）
   * 各订阅返回取消函数。preload 若未实现这些方法则 renderer 自动降级
   * （仅能发消息、收不到推送）——见 renderer.subscribeOptionalPushes。
   */
  onChat?(cb: (payload: { delta?: string; full?: string; message?: string }) => void): () => void;
  onBubble?(cb: (payload: { text?: string; ttlMs?: number }) => void): () => void;
  onAction?(cb: (payload: { type?: string; payload?: any }) => void): () => void;
  /**
   * 订阅主进程轮询推送的全局鼠标屏幕坐标 {x, y}（DIP）。
   * 鼠标移动时推送；鼠标静止时也会每 400ms 心跳推送一次 —— 这样宠物在外面"望着"鼠标时
   * 不会因为鼠标不动就被判定成"视线过期"而回正（表现为"窗口外不跟踪"）。
   */
  onGlobalCursor?(cb: (pos: { x: number; y: number } | null) => void): () => void;
  /** 宠物交互事件（单击/连点/长拖）：主进程据此触发对应语料分组；fire-and-forget。 */
  petEvent?(type: PetEventType): void;
  /** 左键拖拽移动窗口：增量 DIP 坐标（fire-and-forget，拖拽高频用 ipcRenderer.send）。 */
  moveWindow(dx: number, dy: number): void;
  /** 拖拽结束通知（主进程预留收尾）。 */
  endWindowDrag(): void;
  /** 弹出系统文件夹选择器；取消/失败返回空字符串。 */
  pickFolder?(): Promise<string>;
  /** 用系统默认方式打开目录或文件；成功返回空字符串，失败返回错误信息。 */
  openPath?(target: string): Promise<string>;
  /** 用系统默认浏览器打开 http/https 链接；成功返回空字符串，失败返回错误信息。 */
  openExternal?(url: string): Promise<string>;
  /** 拉取服务端可用 AI 模型列表（chat=聊天端点，vision=视觉专用端点；设置页模型选择用）。 */
  aiModelList?(purpose?: 'chat' | 'vision'): Promise<AiModelListResult>;
  /** 扫描用户资产（模型 + 插件），带问题清单。 */
  assetScan?(): Promise<AssetScanResult>;
  /** 打开资产文件夹（模型 / 插件）；返回空字符串=成功。 */
  assetOpenDir?(kind: AssetKind): Promise<string>;
  /** 选一个文件夹并加入（模型或插件）。 */
  assetImport?(kind: AssetKind): Promise<AssetImportResult>;
  /**
   * 按绝对路径加入资产（拖放用）。kind='auto' 时由主进程按目录内容判断模型还是插件。
   * 路径来自 preload 的 `pathForFile()`（Electron 31+ 起、含当前 45，渲染层拿不到 File.path）。
   */
  assetImportPath?(path: string, kind?: AssetKind | 'auto'): Promise<AssetImportResult>;
  /**
   * 把拖放的 File 转成绝对路径（preload 里调 `webUtils.getPathForFile`）。
   * Electron 31+ 移除了 `File.path`（45 同样移除），渲染层只能经这个桥取路径；取不到时返回空字符串。
   */
  pathForFile?(file: File): string;
  /** 移除一个用户资产。 */
  assetRemove?(kind: AssetKind, name: string): Promise<{ ok: boolean; error?: string; removedFiles?: boolean }>;
  /** 模型预设（pet-model.json）：读 / 生成模板 / 用系统程序打开。 */
  assetPreset?(action: 'get' | 'template' | 'open' | 'detect', name: string): Promise<AssetPresetResult>;
  /** 语音输入：把一段录音送去转写（音频不落盘，仅内存转发）。 */
  voiceTranscribe?(payload: VoiceTranscribeRequest): Promise<VoiceTranscribeResult>;
  /** 语音输入：查询是否可用（地址 + 密钥），返回内容不含密钥。 */
  voiceStatus?(): Promise<VoiceStatusResult>;
  /** 语音输入：按 API 地址索引转写模型并体检（只读 /models，不做转写；返回内容不含密钥）。 */
  voiceModels?(): Promise<VoiceModelIndexResult>;
  /** 语音输入：自检（用内置合成音频分别打两条转写路由），设置页「自检」按钮用。 */
  voiceCheck?(): Promise<VoiceCheckResult>;
  /** VTube Studio（可选后端）：读取连接/授权/模型状态；未接 VTS 时返回 null。 */
  vtsStatus?(): Promise<VtsStatusDto | null>;
  /** VTube Studio（可选后端）：连接 / 断开 / 授权 / 刷新 / 按名字触发热键。 */
  vtsAction?(action: VtsActionName, arg?: string): Promise<VtsActionResult>;
  /** 把当前视线换算出的追踪参数发给主进程注入 VTS（高频，fire-and-forget）。 */
  sendVtsTracking?(values: VtsTrackingValues): void;
  /** 订阅 VTS 状态推送（连接/授权/错误/模型变化）；返回取消订阅函数。 */
  onVtsStatus?(cb: (status: VtsStatusDto) => void): () => void;
  /**
   * 订阅 VTS 事件（热键触发 / 模型加载）；返回取消订阅函数。
   * 渲染层收到 `hotkeyTriggered` 后按名字在本地模型上找同名表情/动作组，**只本地应用**，
   * 不再回写 VTS（否则热键事件会在 VTS ↔ 桌宠之间来回触发）。
   */
  onVtsEvent?(cb: (event: VtsEventDto) => void): () => void;
  /** 让主进程用 Edge TTS 合成一句话；音频经 onTtsAudio 推回来。 */
  ttsSpeak?(text: string, voice?: string, requestId?: string): Promise<{ ok: boolean; requestId?: string; error?: string; bytes?: number; fallbackFrom?: string }>;
  /** 拉取 Edge TTS 全部可用音色（需联网；失败返回 ok=false，不影响内置候选）。 */
  ttsVoices?(): Promise<TtsVoiceListResult>;
  /** 订阅 TTS 合成结果（渲染层用 new Audio(payload.dataUrl).play() 播放）。 */
  onTtsAudio?(cb: (payload: TtsAudioPayload) => void): () => void;
  /** 待办笔记本：读取列表（TodoDto[]）。 */
  todoList(): Promise<TodoDto[]>;
  /** 待办笔记本：新增一条，返回最新列表。 */
  todoAdd(text: string): Promise<TodoDto[]>;
  /** 待办笔记本：勾选/取消，返回最新列表。 */
  todoToggle(id: number): Promise<TodoDto[]>;
  /** 待办笔记本：删除一条，返回最新列表。 */
  todoDel(id: number): Promise<TodoDto[]>;
  /** 订阅“显示待办笔记本”指令（聊天路由触发）。 */
  onTodoShow?(cb: () => void): () => void;
  /** 读取历史聊天记录快照（当前会话记录 + 会话摘要）。 */
  chatLogGet?(): Promise<ChatLogSnapshot>;
  /** 追加一条聊天记录（写入当前会话，失败静默）。 */
  chatLogAppend?(entry: ChatLogEntry): Promise<{ ok: boolean }>;
  /** 新建一段对话（返回新快照）。 */
  chatSessionNew?(): Promise<ChatLogSnapshot>;
  /** 查看某个历史对话（返回该会话的快照）。 */
  chatSessionSelect?(id: string): Promise<ChatLogSnapshot>;
  /** 清空全部历史对话（并新建空会话）。 */
  chatHistoryClear?(): Promise<ChatLogSnapshot>;
  /** 清空 AI 的对话上下文（聊天记录保留）。 */
  chatContextReset?(): Promise<{ ok: boolean }>;
  /** 打开独立聊天窗口（对话框在模型窗口外展开）；失败时渲染层回退到窗口内输入条。 */
  chatWindowOpen?(): Promise<ChatWindowResult>;
  /** 关闭独立聊天窗口。 */
  chatWindowClose?(): Promise<{ ok: boolean }>;
  /** 订阅独立聊天窗口开/关状态。 */
  onChatWindowState?(cb: (payload: { open: boolean }) => void): () => void;
  /** 设置对话气泡窗折叠态（折叠=只显示输入条）；menu=true 时折叠态撑高给 ＋ 菜单腾地方。 */
  chatWindowSetCollapsed?(collapsed: boolean, menu?: boolean): Promise<{ ok: boolean; height?: number }>;
  /**
   * 语音状态条（声纹 / 转写报错）显示或收起。
   * 显示时气泡窗向上长高一条、底边钉住 → 气泡与输入行在屏幕上原地不动。
   */
  chatWindowVoiceStrip?(visible: boolean): Promise<{ ok: boolean; height?: number }>;
  /** 显示思考浮窗（提问时主进程会自动打开，这里供 ＋ 菜单手动开）。 */
  thinkWindowShow?(): Promise<{ ok: boolean }>;
  /** 收起思考浮窗。 */
  thinkWindowHide?(): Promise<{ ok: boolean }>;
  /** 订阅思考浮窗开/关状态。 */
  onThinkWindowState?(cb: (payload: { open: boolean }) => void): () => void;
  /** 报告角色在窗口里的实际可见范围（相对窗口顶部 px），主进程据此摆放对话气泡。 */
  reportPetBounds?(bounds: { top: number; height: number }): void;
  /** 订阅"光标探测"坐标（相对桌宠客户区，DIP）；点击穿透的命中判定用。 */
  onHitProbe?(cb: (pos: { x: number; y: number }) => void): () => void;
  /**
   * 上报命中判定结果。
   * @param ignore  true = 该点可穿透到下层窗口
   * @param overlay true = 窗口内正开着覆盖层面板（设置/待办/右键菜单/思考浮窗），
   *                此时主进程会**强制保持可交互**，否则面板自己也点不动
   */
  reportHitResult?(ignore: boolean, overlay?: boolean): void;
  /** 订阅主进程提问（AI ask_user 工具）。 */
  onAskQuestion?(cb: (payload: { id: string; question: string; options: Array<{ label: string; description?: string }> }) => void): () => void;
  /** 提交对提问的回答（选项或自由文本）。 */
  askAnswer(payload: { id: string; selected?: string[]; text?: string }): Promise<{ ok: boolean; error?: string }>;
  /** 订阅"提问已失效"（超时/退出）：渲染层应收起提问框、结束等待态；带 id 时只关对应那条。 */
  onAskCancel?(cb: (payload?: { id?: string }) => void): () => void;
  /** 订阅 AI 思考过程事件（推理内容 + 工具调用步骤），用于“思考浮窗”。 */
  onThink?(cb: (evt: { kind: 'start' | 'reasoning' | 'tool' | 'result' | 'done' | 'error'; text: string; tool?: string }) => void): () => void;
  /** 订阅自主任务运行详情（开始/完成实时更新对话信息）。 */
  onAutoTaskRound?(cb: (round: AutoTaskRound) => void): () => void;
  /** 订阅 AI 的任务进度清单（plan_update 工具推送），用于在浮窗里显示进度。 */
  onPlan?(cb: (payload: { items: Array<{ text: string; status: 'pending' | 'doing' | 'done' }> }) => void): () => void;
}

// ---------------------------------------------------------------------------
// 行为触发（行为 → 动作组 / 表情）
// ---------------------------------------------------------------------------

/** 可绑定动作或表情的行为。 */
export type BehaviorKey =
  | 'startup'
  | 'user_message'
  | 'tool_call'
  | 'command_exec'
  | 'ai_start'
  | 'model_idle'
  | 'error'
  | 'click'
  | 'multiClick'
  | 'drag'
  | 'mcp';

/** 全部行为键（顺序即设置页顺序）。 */
export const BEHAVIOR_KEYS: BehaviorKey[] = [
  'startup',
  'user_message',
  'tool_call',
  'command_exec',
  'ai_start',
  'model_idle',
  'error',
  'click',
  'multiClick',
  'drag',
  'mcp',
];

/** 行为中文名。 */
export const BEHAVIOR_LABELS: Record<BehaviorKey, string> = {
  startup: '启动',
  user_message: '用户发送消息',
  tool_call: '调用工具',
  command_exec: '执行命令',
  ai_start: '开始回答',
  model_idle: '待机搭话',
  error: '出错',
  click: '点击一次',
  multiClick: '连续点击',
  drag: '拖动',
  mcp: 'MCP 调用',
};

/**
 * 触发目标：'auto'=自动 / ''=不触发 / 'motion:<动作组名>' / 'expr:<表情名>'；
 * 别名 'click'、'costume' 取能力归类第一项，'emotion:<标签>' 取情绪映射到的表情。
 */
export type MotionTriggerValue = string;

/** 可由设置页编辑的应用配置；API key 仅在本地 userData/settings.json 保存。 */
export interface AppSettings {
  aiBaseUrl?: string;
  aiApiKey?: string;
  aiModel?: string;
  provider?: string;
  azureApiVersion?: string;
  temperature?: number;
  contextRounds?: number;
  maxContextTokens?: number;
  /** 工具调用需确认：开启后写类工具执行前先询问用户（默认关闭）。 */
  confirmTools?: boolean;
  /** 显示思考过程：请求模型返回推理内容（enable_thinking，Qwen3 系支持；默认开启）。 */
  showThinking?: boolean;
  /** 点击桌宠时的轻灵音效开关（默认开启）。 */
  sfxEnabled?: boolean;
  /** 音效音量 0~1（默认 0.6）。 */
  sfxVolume?: number;
  /** 是否自动朗读对话（默认关闭）。 */
  ttsEnabled?: boolean;
  /** Edge TTS 音色短名（空=默认 zh-CN-XiaoxiaoNeural）。 */
  ttsVoice?: string;
  /** 开发工作区根目录（绝对路径；空=未配置，此时建目录/写文件/执行命令类工具全部禁用）。 */
  devWorkspaceRoot?: string;
  /** 是否允许 AI 执行 PowerShell 命令（默认 true；危险命令始终会被拦截）。 */
  allowShell?: boolean;
  /** 权限模式：ask=每次询问（默认）；auto-edit=写类操作自动放行（命令仍问）；plan-only=只读/计划（拒绝任何写与命令）。 */
  permissionMode?: 'ask' | 'auto-edit' | 'plan-only';
  /** 角色取景：full=全身（默认，缩放到窗口里）；half=半身（放大取头与上半身，脚裁掉）。 */
  displayMode?: 'full' | 'half';
  /** 上次用的模型名：启动时接着用它（不在列表里就退回第一项） */
  modelName?: string;
  /**
   * 前台全屏（游戏/视频/文档）时是否自动收起桌宠。
   * **默认 false**：全屏时桌宠改用 screen-saver 顶层覆盖继续显示（不抢焦点、不改变其它窗口顺序）；
   * 勾选后才会自动收起、退出全屏再自动回来。
   * 旧字段 hideOnFullscreen 仅作兼容读取，不再决定行为。
   */
  fullscreenAutoHide?: boolean;
  /** @deprecated 旧版"全屏自动收起"字段，保留仅防止旧配置读取报错；行为以 fullscreenAutoHide 为准。 */
  hideOnFullscreen?: boolean;
  /**
   * 点击穿透：透明区域不拦截鼠标（点击落到下面的窗口/桌面），只有角色身体范围可交互。
   * 默认关闭——它靠渲染层按像素命中判定，属于"没实机验证过就不该默认打开"的交互变更。
   */
  clickThrough?: boolean;
  /** 启动时自动检查 GitHub 是否有新版本（默认 true；关闭后仍可在设置页手动检查）。 */
  checkForUpdates?: boolean;
  /**
   * AI 接入方式（二选一，默认 api）：
   *  - api：直连 OpenAI 兼容 API（用 aiBaseUrl/aiApiKey/aiModel；支持工具/截图等完整能力）
   *  - dsh：桥接本机 DeepSeek Harness（dsh headless 会话；只转对话文本，不传工具/截图）
   * 选 dsh 时 API Key 等字段仍保留保存，但聊天不再使用。
   */
  aiMode?: 'api' | 'dsh';
  /**
   * API 模式的「视觉模型」：当前聊天模型不支持图片时，用它先描述/OCR 图片再把文字注入对话。
   * 留空 = 自动（优先从 /models 里挑名字像视觉模型的，兜底 qwen3-vl-plus）。
   */
  visionModel?: string;
  /**
   * 视觉识别路由：
   *  - auto（默认）：聊天模型支持视觉就用它，否则用显式视觉模型 / 从 /models 自动挑
   *  - chat：强制用聊天模型读图（聊天模型不是视觉模型时通常会在请求时报错）
   *  - custom：只用「视觉模型」里显式填写的模型
   */
  visionRoute?: 'auto' | 'chat' | 'custom';
  /** 视觉识别专用地址；留空复用上方聊天 API 地址。 */
  visionBaseUrl?: string;
  /** 视觉识别专用 Key；留空复用上方聊天 API Key。 */
  visionApiKey?: string;
  /**
   * Live2D 模型纹理精度（最长边上限，像素；0=原始不压缩，默认 4096）。
   * 4096 以下模型保持原图；8192 图集降采样能大幅降低显存/内存占用。
   */
  textureMaxSize?: number;
  /**
   * 桌宠窗口位置与尺寸：主进程在移动/缩放后写入，下次启动读回。
   * 只在窗口仍落在某个显示器工作区内时才沿用，换屏/拔屏后不会跑到看不见的地方。
   */
  petX?: number;
  petY?: number;
  petW?: number;
  petH?: number;
  /**
   * 语音识别模型（默认 qwen3-asr-flash）。
   * 注意：ASR 模型与聊天模型通常不是同一个，所以单独一项；留空=用默认。
   */
  voiceModel?: string;
  /**
   * 语音转写路由：
   *  - auto（默认）：先试上次成功的路由，其次 chat-audio，最后 transcriptions
   *  - chat-audio：走 /chat/completions + input_audio（阿里云百炼工作区域名只支持这条）
   *  - transcriptions：走 /audio/transcriptions（OpenAI 经典 multipart）
   */
  voiceRoute?: 'auto' | 'chat-audio' | 'transcriptions';
  /** 语音单独使用的网关地址（留空=复用 aiBaseUrl）；当聊天网关不支持语音时填这里。 */
  voiceBaseUrl?: string;
  /** 语音单独使用的密钥（留空=复用 aiApiKey）。 */
  voiceApiKey?: string;
  /**
   * 邮箱 IMAP（给 mail_check 用；留空则"看邮件"不可用，但"写邮件"始终可用）。
   * 只存在**本机** settings.json，不随包、不上传。多数邮箱要用网页端生成的**授权码**，不是登录密码。
   */
  mailImapHost?: string;
  /** IMAP 端口：993（SSL，默认）/ 143（非 SSL，secure 置 false）。 */
  mailImapPort?: number;
  mailImapUser?: string;
  /** 授权码/密码。绝不写进日志，也不回显给模型。 */
  mailImapPass?: string;
  /** 行为触发映射：行为键 → 触发目标；缺失等价 'auto'，目标不存在则不触发。 */
  motionTriggers?: Partial<Record<BehaviorKey, MotionTriggerValue>>;
  /**
   * 行为触发时**额外播放**的目标（可选）：行为键 → 触发目标（编码同 motionTriggers，
   * 可填动作组 `motion:x` 或表情 `expr:x`；旧版直接存表情名的配置按表情兼容）。
   */
  motionTriggerExpressions?: Partial<Record<BehaviorKey, string>>;
  /**
   * 附加目标的播放方式：`simultaneous`=与主目标同时生效（默认）/ `chain`=主目标之后接着播放。
   */
  motionTriggerPairModes?: Partial<Record<BehaviorKey, 'simultaneous' | 'chain'>>;
  /** 桌宠名字（用户在设置里可改）：注入人设（AI 自称）、问候语与输入框提示。空 = 用默认。 */
  petName?: string;
  /** MCP 服务端（反向接入）：是否开启、端口、访问 token（都只存本机 settings.json） */
  mcpServerEnabled?: boolean;
  /** 允许局域网访问（默认 false，只监听 127.0.0.1；明文 HTTP，仅可信网络） */
  mcpServerLanEnabled?: boolean;
  mcpServerPort?: number;
  mcpServerToken?: string;
  /** 定时自主任务：开关、模式、自定义提示词、间隔（分钟）、每日上限 */
  autoTaskEnabled?: boolean;
  autoTaskMode?: 'mcp_check' | 'scene_brief' | 'custom';
  autoTaskPrompt?: string;
  autoTaskIntervalMin?: number;
  autoTaskDailyLimit?: number;
  /** 事件触发自主任务：窗口切到匹配应用/标题（或提醒到点）时跑一次；冷却与每日上限共用 */
  autoTaskEventEnabled?: boolean;
  autoTaskEventMatch?: string;
  autoTaskEventCooldownMin?: number;
  /** 自主任务是否允许调用"只读且服务器 autoApprove"的 MCP 工具（默认关闭） */
  autoTaskAllowMcp?: boolean;
  /**
   * VTube Studio 可选后端（默认关闭）：把视线/口型同步到本机 VTS 里的模型。
   * 关闭时完全不连 VTS，桌宠自己的渲染行为不变。
   */
  vtsEnabled?: boolean;
  /** VTS 插件 API 端口（默认 8001，地址固定 127.0.0.1）。 */
  vtsPort?: number;
  /**
   * 行为触发映射（**按模型分开存**）。
   *
   * 为什么需要：不同模型的动作组/表情完全不同（模型 A 的某个表情在模型 B 上根本不存在）。
   * 只存一份全局映射时，换个模型这些绑定就全部失效 —— 用户看到的就是"设置没被记住/不生效"。
   * 现在按模型名分桶保存；`motionTriggers` 保留为旧版兼容的全局回退。
   */
  motionTriggersByModel?: Record<string, Partial<Record<BehaviorKey, MotionTriggerValue>>>;
  /** 行为触发时同时播放的表情（按模型分桶，与 motionTriggersByModel 同结构） */
  motionTriggerExpressionsByModel?: Record<string, Partial<Record<BehaviorKey, string>>>;
  /** 附加目标播放方式（按模型分桶；缺省 simultaneous） */
  motionTriggerPairModesByModel?: Record<string, Partial<Record<BehaviorKey, 'simultaneous' | 'chain'>>>;
}

/** 渲染进程类型增强：window.electron 在全局可用。 */
declare global {
  interface Window {
    electron: ElectronAPI;
  }
}

// ---------------------------------------------------------------------------
// 插件（plugin）
// ---------------------------------------------------------------------------

/**
 * 插件注册清单。name 全局唯一；entry 是插件入口资源，由主进程加载（registry 持
 * factory 载入，entry 留给主进程做动态 import 定位）。
 * Manifest used to register a plugin with the main process.
 */
export interface PluginManifest {
  /** 插件唯一名（注册时校验不重复）。 */
  name: string;
  /** 插件版本号（semver 风格字符串）。 */
  version: string;
  /** 插件入口文件路径/URL，供主进程定位并加载。 */
  entry: string;
}

/** MCP 设置页需要的状态（字符串由主进程组装，设置页只展示） */
export interface McpPanelStatus {
  clientText: string;
  serverText: string;
  serverEnabled: boolean;
  serverUrl: string;
  autoTask: {
    enabled: boolean;
    mode: string;
    intervalMin: number;
    dailyLimit: number;
    countToday: number;
    lastRunAt: number;
    running: boolean;
    lastResult: string;
  };
}
