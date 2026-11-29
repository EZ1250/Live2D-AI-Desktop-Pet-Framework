/**
 * src/preload/preload.ts
 *
 * preload runs with contextIsolation.
 *
 * 本文件运行于 preload 隔离上下文（BrowserWindow webPreferences 中
 * contextIsolation:true、nodeIntegration:false）。只通过 contextBridge 暴露
 * CONTRACT.md 定义的 window.electron（ElectronAPI）窄接口：
 *  - 绝不暴露 ipcRenderer 或任何 node 原对象；
 *  - 通道名与类型全部 import 自 ../shared/contracts，杜绝字符串漂移。
 * Runs inside the isolated preload world; exposes only window.electron.
 */
import { contextBridge, ipcRenderer, webUtils } from 'electron';
import {
  IPC_ACTION,
  IPC_AI_CHUNK,
  IPC_AI_DONE,
  IPC_AI_ERROR,
  IPC_AUTOTASK_LAST_ROUND,
  IPC_AUTOTASK_ROUND_PUSH,
  IPC_AI_MODEL_LIST,
  IPC_ASK_ANSWER,
  IPC_ASK_CANCEL,
  IPC_ASK_QUESTION,
  IPC_ASSET_IMPORT,
  IPC_ASSET_IMPORT_PATH,
  IPC_ASSET_OPEN_DIR,
  IPC_ASSET_PRESET,
  IPC_ASSET_REMOVE,
  IPC_ASSET_SCAN,
  IPC_ATTACHMENT_STAGE,
  IPC_CAST_CAPTURE_CONTROL,
  IPC_CAST_CAPTURE_FRAME,
  IPC_CAST_RAW_FRAME,
  IPC_MEDIA_CHECK,
  IPC_CHAT_CONTEXT_RESET,
  IPC_CHAT_HISTORY_CLEAR,
  IPC_CHAT_LOG_APPEND,
  IPC_CHAT_LOG_GET,
  IPC_CHAT_MEDIA,
  IPC_CHAT_SESSION_NEW,
  IPC_CHAT_SESSION_SELECT,
  IPC_CHAT_WINDOW_CLOSE,
  IPC_CHAT_WINDOW_COLLAPSED,
  IPC_CHAT_WINDOW_OPEN,
  IPC_CHAT_WINDOW_STATE,
  IPC_CHAT_WINDOW_VOICE_STRIP,
  IPC_CONTEXT_MENU,
  IPC_DSH_RESET_SESSION,
  IPC_DSH_STATUS,
  IPC_GLOBAL_CURSOR,
  IPC_HIT_PROBE,
  IPC_HIT_RESULT,
  IPC_LOAD_MODEL,
  IPC_MODEL_LIST,
  IPC_ON_WINDOW_CHANGE,
  IPC_OPEN_EXTERNAL,
  IPC_OPEN_PATH,
  IPC_PET_BOUNDS,
  IPC_PET_EVENT,
  IPC_PICK_FOLDER,
  IPC_PLAN_PUSH,
  IPC_PLUGIN_REGISTER,
  IPC_SEND_MESSAGE,
  IPC_SETTINGS_GET,
  IPC_SETTINGS_SET,
  IPC_UI_SETTINGS_OPEN,
  IPC_MCP_STATUS,
  IPC_MCP_ACTION,
  IPC_AUTO_RUN,
  IPC_THINK_PUSH,
  IPC_THINK_WINDOW_HIDE,
  IPC_THINK_WINDOW_SHOW,
  IPC_THINK_WINDOW_STATE,
  IPC_TODO_ADD,
  IPC_TODO_DEL,
  IPC_TODO_GET,
  IPC_TODO_SHOW,
  IPC_TODO_TOGGLE,
  IPC_TTS_AUDIO,
  IPC_TTS_SPEAK,
  IPC_TTS_VOICES,
  IPC_UI_BUBBLE,
  IPC_UPDATE_CHECK,
  IPC_UPDATE_STATUS,
  IPC_UPDATE_STATUS_GET,
  IPC_VOICE_CHECK,
  IPC_VOICE_MODELS,
  IPC_VOICE_STATUS,
  IPC_VOICE_TRANSCRIBE,
  IPC_VTS_ACTION,
  IPC_VTS_EVENT_PUSH,
  IPC_VTS_STATUS,
  IPC_VTS_STATUS_PUSH,
  IPC_VTS_TRACKING,
  IPC_WINDOW_DRAG,
  IPC_WINDOW_DRAG_END,
} from '../shared/contracts';
import type {
  ElectronAPI,
  ModelManifest,
  PluginManifest,
  AppSettings,
  PetEventType,
  ChatLogEntry, AutoTaskRound,
  ChatLogSnapshot,
  ChatMediaPayload,
  ChatWindowResult,
  AttachmentRef,
  MediaCheckResult,
  DshStatus,
  TodoDto,
  TtsAudioPayload,
  TtsVoiceListResult,
  UpdateSnapshot,
  VoiceCheckResult,
  VoiceModelIndexResult,
  VoiceStatusResult,
  VoiceTranscribeRequest,
  VoiceTranscribeResult,
  VtsActionName,
  VtsActionResult,
  VtsEventDto,
  VtsStatusDto,
  VtsTrackingValues,
  WindowInfo,
} from '../shared/contracts';

/** 订阅单个主进程推送通道；返回取消订阅函数（用具名 handler，安全移除单个监听）。 */
function subscribeChannel<T>(channel: string, cb: (payload: T) => void): () => void {
  const handler = (_event: Electron.IpcRendererEvent, payload: T): void => {
    cb(payload);
  };
  ipcRenderer.on(channel, handler);
  return () => {
    ipcRenderer.removeListener(channel, handler);
  };
}

/**
 * ElectronAPI 的 preload 实现。
 * invoke 通道为 renderer→main 单向请求/响应；on* 系列为主进程→renderer 推送订阅。
 */
const api: ElectronAPI = {
  loadModel(modelName: string): Promise<ModelManifest> {
    return ipcRenderer.invoke(IPC_LOAD_MODEL, modelName);
  },

  sendMessage(text: string, attachments?: AttachmentRef[]): Promise<{ ok: boolean }> {
    return ipcRenderer.invoke(IPC_SEND_MESSAGE, { text, attachments });
  },

  onWindowChange(cb: (info: WindowInfo | null) => void): () => void {
    return subscribeChannel<WindowInfo | null>(IPC_ON_WINDOW_CHANGE, cb);
  },

  pluginRegister(plugin: PluginManifest): Promise<{ ok: boolean; error?: string }> {
    return ipcRenderer.invoke(IPC_PLUGIN_REGISTER, plugin);
  },

  modelList(): Promise<string[]> {
    return ipcRenderer.invoke(IPC_MODEL_LIST);
  },

  getSettings(): Promise<AppSettings> {
    return ipcRenderer.invoke(IPC_SETTINGS_GET);
  },

  setSettings(settings: AppSettings): Promise<{ ok: boolean; error?: string }> {
    return ipcRenderer.invoke(IPC_SETTINGS_SET, settings);
  },
  /** 读取更新检测状态快照（不联网；启动检查结果会缓存）。 */
  getUpdateStatus(): Promise<UpdateSnapshot> {
    return ipcRenderer.invoke(IPC_UPDATE_STATUS_GET);
  },
  /** 立即手动检查一次更新（会联网；忽略"启动时检查更新"开关）。 */
  checkForUpdates(): Promise<UpdateSnapshot> {
    return ipcRenderer.invoke(IPC_UPDATE_CHECK);
  },
  /** 读取本机 DSH 桥接状态（检测 dsh 命令/版本；不发起对话）。 */
  getDshStatus(): Promise<DshStatus> {
    return ipcRenderer.invoke(IPC_DSH_STATUS);
  },
  /** 重置 DSH 会话（清掉本地 session id；下一条消息新开会话）。 */
  resetDshSession(): Promise<void> {
    return ipcRenderer.invoke(IPC_DSH_RESET_SESSION);
  },
  /** 发送前检查附件兼容性（不发起对话）。 */
  checkMedia(attachments: AttachmentRef[]): Promise<MediaCheckResult> {
    return ipcRenderer.invoke(IPC_MEDIA_CHECK, attachments);
  },
  /** 附件暂存：渲染层字节（剪贴板图片等）→ userData/uploads，返回本地路径。 */
  stageAttachment(data: ArrayBuffer, name: string, mime: string): Promise<{ ok: boolean; path?: string; error?: string }> {
    return ipcRenderer.invoke(IPC_ATTACHMENT_STAGE, { data, name, mime });
  },
  /** 订阅 AI 回发媒体（图片/音频/文件卡片）。 */
  onChatMedia(cb: (payload: ChatMediaPayload) => void): () => void {
    return subscribeChannel<ChatMediaPayload>(IPC_CHAT_MEDIA, cb);
  },
  /** 订阅更新检测状态推送（主进程每次检查后推送）。 */
  onUpdateStatus(cb: (snapshot: UpdateSnapshot) => void): () => void {
    return subscribeChannel<UpdateSnapshot>(IPC_UPDATE_STATUS, cb);
  },
  getMcpStatus(): Promise<import('../shared/contracts').McpPanelStatus> {
    return ipcRenderer.invoke(IPC_MCP_STATUS);
  },
  mcpAction(action: 'reload'): Promise<string> {
    return ipcRenderer.invoke(IPC_MCP_ACTION, action);
  },
  setSettingsPanelOpen(open: boolean): void {
    ipcRenderer.send(IPC_UI_SETTINGS_OPEN, Boolean(open));
  },
  runAutoTaskNow(): Promise<string> {
    return ipcRenderer.invoke(IPC_AUTO_RUN);
  },

  /** 最近一次自主任务详情（含思考过程）。 */
  getAutoTaskLastRound(): Promise<AutoTaskRound | null> {
    return ipcRenderer.invoke(IPC_AUTOTASK_LAST_ROUND);
  },

  /** 订阅自主任务运行详情（实时更新对话信息）。 */
  onAutoTaskRound(cb: (round: AutoTaskRound) => void): () => void {
    return subscribeChannel<AutoTaskRound>(IPC_AUTOTASK_ROUND_PUSH, cb);
  },

  /** 开发辅助：弹出系统文件夹选择器（取消返回空字符串）。 */
  pickFolder(): Promise<string> {
    return ipcRenderer.invoke(IPC_PICK_FOLDER);
  },

  /** 开发辅助：用系统默认方式打开目录/文件（成功返回空字符串）。 */
  openPath(target: string): Promise<string> {
    return ipcRenderer.invoke(IPC_OPEN_PATH, target);
  },
  /** 用系统默认浏览器打开 http/https 链接（成功返回空字符串）。 */
  openExternal(url: string): Promise<string> {
    return ipcRenderer.invoke(IPC_OPEN_EXTERNAL, url);
  },

  /** 拉取服务端可用 AI 模型列表（设置页的模型选择用；vision=视觉专用端点）。 */
  aiModelList(purpose: 'chat' | 'vision' = 'chat') {
    return ipcRenderer.invoke(IPC_AI_MODEL_LIST, purpose);
  },

  /** 可插拔资产（模型 / 插件）：扫描 / 打开文件夹 / 加入 / 移除。 */
  assetScan() {
    return ipcRenderer.invoke(IPC_ASSET_SCAN);
  },
  assetOpenDir(kind) {
    return ipcRenderer.invoke(IPC_ASSET_OPEN_DIR, kind);
  },
  assetImport(kind) {
    return ipcRenderer.invoke(IPC_ASSET_IMPORT, kind);
  },
  /** 拖放加入：路径来自 webUtils（Electron 31+ 起、含当前 45，渲染层已拿不到 File.path）。 */
  assetImportPath(path, kind) {
    return ipcRenderer.invoke(IPC_ASSET_IMPORT_PATH, path, kind ?? 'auto');
  },
  /**
   * 把拖放进来的 File 换成绝对路径。
   * Electron 32 起 `File.path` 被移除，唯一受支持的方式就是 webUtils.getPathForFile()，
   * 而且它只能在 preload（有 Electron 上下文）里调用——所以必须经这一层转出去。
   */
  pathForFile(file) {
    try {
      return webUtils.getPathForFile(file) || '';
    } catch {
      return '';
    }
  },
  assetRemove(kind, name) {
    return ipcRenderer.invoke(IPC_ASSET_REMOVE, kind, name);
  },
  /** 模型预设（pet-model.json）：读 / 生成模板 / 用系统程序打开。 */
  assetPreset(action, name) {
    return ipcRenderer.invoke(IPC_ASSET_PRESET, action, name);
  },

  onContextMenu(cb: (position: { x: number; y: number }) => void): () => void {
    return subscribeChannel<{ x: number; y: number }>(IPC_CONTEXT_MENU, cb);
  },

  // ---- 可选推送订阅（renderer 特性探测；renderer.subscribeOptionalPushes 自动接线）----

  /** AI 流式对话：合并 CHUNK(delta)/DONE(full)/ERROR(message) 到单一回调。 */
  onChat(cb) {
    const offs = [
      subscribeChannel<{ delta: string }>(IPC_AI_CHUNK, (p) => cb({ delta: p.delta })),
      subscribeChannel<{ full: string; usage?: unknown }>(IPC_AI_DONE, (p) => cb({ full: p.full })),
      subscribeChannel<{ message: string }>(IPC_AI_ERROR, (p) => cb({ message: p.message })),
    ];
    return () => offs.forEach((off) => off());
  },

  /** 主进程气泡指令（如 windowMonitor 的 speak:health）。 */
  onBubble(cb) {
    return subscribeChannel<{ text?: string; ttlMs?: number }>(IPC_UI_BUBBLE, cb);
  },

  /** 宠物动作（windowMonitor 触发的 slacking/coding/health 等）。 */
  onAction(cb) {
    return subscribeChannel<{ type?: string; payload?: unknown }>(IPC_ACTION, cb);
  },

  /** 全局鼠标屏幕坐标推送（视线自动跟随）。 */
  onGlobalCursor(cb) {
    return subscribeChannel<{ x: number; y: number } | null>(IPC_GLOBAL_CURSOR, cb);
  },

  /** 左键拖拽：增量移动窗口（高频 send，无回执）。 */
  moveWindow(dx: number, dy: number) {
    ipcRenderer.send(IPC_WINDOW_DRAG, { dx, dy });
  },

  /** 拖拽结束（预留）。 */
  endWindowDrag() {
    ipcRenderer.send(IPC_WINDOW_DRAG_END);
  },

  /** 宠物交互事件（单击 / 连点 / 长拖）：主进程据此触发对应语料。 */
  petEvent(type: PetEventType) {
    if (typeof type === 'string') ipcRenderer.send(IPC_PET_EVENT, type);
  },

  /** 待办笔记本：读取列表。 */
  todoList(): Promise<TodoDto[]> {
    return ipcRenderer.invoke(IPC_TODO_GET);
  },

  /** 待办笔记本：新增一条。 */
  todoAdd(text: string): Promise<TodoDto[]> {
    return ipcRenderer.invoke(IPC_TODO_ADD, text);
  },

  /** 待办笔记本：勾选/取消。 */
  todoToggle(id: number): Promise<TodoDto[]> {
    return ipcRenderer.invoke(IPC_TODO_TOGGLE, id);
  },

  /** 待办笔记本：删除一条。 */
  todoDel(id: number): Promise<TodoDto[]> {
    return ipcRenderer.invoke(IPC_TODO_DEL, id);
  },

  /** 订阅“显示待办笔记本”。 */
  onTodoShow(cb) {
    return subscribeChannel<unknown>(IPC_TODO_SHOW, cb);
  },

  /** 订阅主进程提问（AI ask_user）。 */
  onAskQuestion(cb) {
    return subscribeChannel<{ id: string; question: string; options: Array<{ label: string; description?: string }> }>(
      IPC_ASK_QUESTION,
      cb,
    );
  },

  /** 提交对提问的回答。 */
  askAnswer(payload) {
    return ipcRenderer.invoke(IPC_ASK_ANSWER, payload);
  },

  /** 订阅"提问已失效"（超时/退出）：渲染层收起提问框；带上 id 以便只关掉那一条（不误关新提问）。 */
  onAskCancel(cb) {
    return subscribeChannel<{ id?: string } | undefined>(IPC_ASK_CANCEL, (payload) => cb(payload ?? undefined));
  },

  /**
   * 语音输入：把一段录音送去转写（音频经 IPC 直接转发，不落盘）。
   * 传 ArrayBuffer/Uint8Array 均可；返回 { ok, text, ms, error? }，永不抛异常。
   */
  voiceTranscribe(payload: VoiceTranscribeRequest): Promise<VoiceTranscribeResult> {
    return ipcRenderer.invoke(IPC_VOICE_TRANSCRIBE, payload);
  },

  /** 语音输入是否可用（是否配好接口地址与密钥；不返回密钥）。 */
  voiceStatus(): Promise<VoiceStatusResult> {
    return ipcRenderer.invoke(IPC_VOICE_STATUS);
  },

  /** 按 API 地址索引转写模型并体检（设置页用；不会返回密钥）。 */
  voiceModels(): Promise<VoiceModelIndexResult> {
    return ipcRenderer.invoke(IPC_VOICE_MODELS);
  },

  /** 语音自检：用内置合成音频分别打两条转写路由，返回逐条报告（设置页「自检」按钮用）。 */
  voiceCheck(): Promise<VoiceCheckResult> {
    return ipcRenderer.invoke(IPC_VOICE_CHECK);
  },

  /* ---- VTube Studio（可选后端）---- */

  /** 读取 VTS 连接/授权/模型状态（未接 VTS 时主进程返回 null）。 */
  vtsStatus(): Promise<VtsStatusDto | null> {
    return ipcRenderer.invoke(IPC_VTS_STATUS);
  },

  /** VTS 操作：connect / disconnect / authorize / refresh / trigger-hotkey（arg=热键名）。 */
  vtsAction(action: VtsActionName, arg?: string): Promise<VtsActionResult> {
    return ipcRenderer.invoke(IPC_VTS_ACTION, action, arg ?? '');
  },

  /** 把当前视线换算出的追踪参数发给主进程注入 VTS（高频，无回执）。 */
  sendVtsTracking(values: VtsTrackingValues): void {
    if (!values || typeof values !== 'object') return;
    ipcRenderer.send(IPC_VTS_TRACKING, values);
  },

  /** 订阅 VTS 状态推送（连接/授权/错误/模型变化）。 */
  onVtsStatus(cb: (status: VtsStatusDto) => void): () => void {
    return subscribeChannel<VtsStatusDto>(IPC_VTS_STATUS_PUSH, cb);
  },

  /** 订阅 VTS 事件（热键触发 / 模型加载）→ 渲染层把事件本地应用到桌宠模型。 */
  onVtsEvent(cb: (event: VtsEventDto) => void): () => void {
    return subscribeChannel<VtsEventDto>(IPC_VTS_EVENT_PUSH, cb);
  },

  /* ---- Edge TTS 播放 ---- */

  /** 让主进程合成一句话；音频经 onTtsAudio 推回来（失败时 ok=false + error）。 */
  ttsSpeak(
    text: string,
    voice?: string,
    requestId?: string,
  ): Promise<{ ok: boolean; requestId?: string; error?: string; bytes?: number }> {
    return ipcRenderer.invoke(IPC_TTS_SPEAK, text, voice, requestId);
  },

  /** 订阅 TTS 合成结果：渲染层用 new Audio(payload.dataUrl).play() 播放。 */
  onTtsAudio(cb: (payload: TtsAudioPayload) => void): () => void {
    return subscribeChannel<TtsAudioPayload>(IPC_TTS_AUDIO, cb);
  },
  /** 拉取 Edge TTS 全部可用音色（设置页"拉取音色列表"；失败返回 ok=false）。 */
  ttsVoices(): Promise<TtsVoiceListResult> {
    return ipcRenderer.invoke(IPC_TTS_VOICES);
  },

  /** 聊天记录：读取快照（当前会话记录 + 会话摘要）。 */
  chatLogGet(): Promise<ChatLogSnapshot> {
    return ipcRenderer.invoke(IPC_CHAT_LOG_GET);
  },
  /** 聊天记录：追加一条到当前会话（失败静默）。 */
  chatLogAppend(entry: ChatLogEntry): Promise<{ ok: boolean }> {
    return ipcRenderer.invoke(IPC_CHAT_LOG_APPEND, entry);
  },
  /** 新对话：新建会话并返回新快照。 */
  chatSessionNew(): Promise<ChatLogSnapshot> {
    return ipcRenderer.invoke(IPC_CHAT_SESSION_NEW);
  },
  /** 历史对话：切到某个会话查看。 */
  chatSessionSelect(id: string): Promise<ChatLogSnapshot> {
    return ipcRenderer.invoke(IPC_CHAT_SESSION_SELECT, id);
  },
  /** 清空全部历史对话。 */
  chatHistoryClear(): Promise<ChatLogSnapshot> {
    return ipcRenderer.invoke(IPC_CHAT_HISTORY_CLEAR);
  },
  /** 清空 AI 上下文（聊天记录保留）。 */
  chatContextReset(): Promise<{ ok: boolean }> {
    return ipcRenderer.invoke(IPC_CHAT_CONTEXT_RESET);
  },
  /** 打开独立聊天窗口（对话框在模型窗口外展开，不遮挡桌宠）。 */
  chatWindowOpen(): Promise<ChatWindowResult> {
    return ipcRenderer.invoke(IPC_CHAT_WINDOW_OPEN);
  },
  /** 关闭独立聊天窗口。 */
  chatWindowClose(): Promise<{ ok: boolean }> {
    return ipcRenderer.invoke(IPC_CHAT_WINDOW_CLOSE);
  },
  /** 订阅独立聊天窗口开/关状态（桌宠窗口据此决定是否收起自己的对话浮窗）。 */
  onChatWindowState(cb) {
    return subscribeChannel<{ open: boolean }>(IPC_CHAT_WINDOW_STATE, cb);
  },
  /** 设置对话气泡窗折叠态（折叠=只显示输入条）；menu=true 让折叠态临时撑高给菜单腾地方。 */
  chatWindowSetCollapsed(collapsed: boolean, menu = false): Promise<{ ok: boolean; height?: number }> {
    return ipcRenderer.invoke(IPC_CHAT_WINDOW_COLLAPSED, { collapsed: Boolean(collapsed), menu: Boolean(menu) });
  },
  /** 语音状态条（声纹 / 转写报错）：显示时气泡窗向上长高一条（底边钉住，气泡不动）。 */
  chatWindowVoiceStrip(visible: boolean): Promise<{ ok: boolean; height?: number }> {
    return ipcRenderer.invoke(IPC_CHAT_WINDOW_VOICE_STRIP, { visible: Boolean(visible) });
  },
  /** 显示思考浮窗。 */
  thinkWindowShow(): Promise<{ ok: boolean }> {
    return ipcRenderer.invoke(IPC_THINK_WINDOW_SHOW);
  },
  /** 收起思考浮窗。 */
  thinkWindowHide(): Promise<{ ok: boolean }> {
    return ipcRenderer.invoke(IPC_THINK_WINDOW_HIDE);
  },
  /** 订阅思考浮窗开/关状态。 */
  onThinkWindowState(cb) {
    return subscribeChannel<{ open: boolean }>(IPC_THINK_WINDOW_STATE, cb);
  },
  /** 报告角色在窗口里的实际可见范围（气泡窗据此贴在头顶上方）。 */
  reportPetBounds(bounds: { top: number; height: number }): void {
    ipcRenderer.send(IPC_PET_BOUNDS, bounds);
  },

  /** 订阅"光标探测"坐标（相对客户区）；点击穿透的命中判定用。 */
  onHitProbe(cb) {
    return subscribeChannel<{ x: number; y: number }>(IPC_HIT_PROBE, cb);
  },

  /**
   * 上报命中结果。
   * @param ignore  true = 该点穿透到下层窗口
   * @param overlay true = 窗口内开着覆盖层面板（设置/待办/菜单/思考浮窗）→ 主进程强制保持可交互
   */
  reportHitResult(ignore: boolean, overlay = false): void {
    ipcRenderer.send(IPC_HIT_RESULT, { ignore: Boolean(ignore), overlay: Boolean(overlay) });
  },

  /** 订阅 AI 的任务进度清单（plan_update）。 */
  onPlan(cb) {
    return subscribeChannel<{ items: Array<{ text: string; status: 'pending' | 'doing' | 'done' }> }>(IPC_PLAN_PUSH, cb);
  },

  /** 订阅 AI 思考过程（推理内容 + 工具步骤）。 */
  onThink(cb) {
    return subscribeChannel<{ kind: 'start' | 'reasoning' | 'tool' | 'result' | 'done' | 'error'; text: string; tool?: string }>(
      IPC_THINK_PUSH,
      cb,
    );
  },
  onCastCapture(cb) {
    return subscribeChannel(IPC_CAST_CAPTURE_CONTROL, cb);
  },
  sendCastFrame(data) {
    ipcRenderer.send(IPC_CAST_CAPTURE_FRAME, data);
  },
  sendCastRawFrame(data, width, height, quality) {
    ipcRenderer.send(IPC_CAST_RAW_FRAME, { data, width, height, quality });
  },
};

// 暴露到渲染进程 window.electron（类型声明见 ../shared/contracts 的
// declare global { interface Window { electron: ElectronAPI } }）。
contextBridge.exposeInMainWorld('electron', api);
