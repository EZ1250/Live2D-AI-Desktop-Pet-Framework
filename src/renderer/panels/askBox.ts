/**
 * panels/askBox.ts —— AI 提问框（全局脚本，挂 window.PetAskBox）
 *
 * ask_user 工具的问题/确认弹窗：只做 DOM 与交互，思考浮窗的状态联动经注入回调完成，
 * 这样它不需要知道 renderer 内部有哪些状态。
 */
(() => {
  'use strict';

  type Any = any;

  type AskQuestionPayload = {
    id: string;
    question: string;
    options: Array<{ label: string; description?: string }>;
  };

  interface AskBoxDeps {
    byId<T extends HTMLElement = HTMLElement>(id: string): T | null;
    bridge: Any;
    hideContextMenu(): void;
    installDragScroll(el: HTMLElement | null): void;
    setThinkWaiting(on: boolean): void;
    pushThinkLine(evt: { kind: 'tool'; text: string }): void;
    expandThinkPanel(): void;
    isChatPanel: boolean;
    isThinkPanel: boolean;
    setChatCollapsed(collapsed: boolean): void;
    isChatCollapsed(): boolean;
  }

  let deps: AskBoxDeps | null = null;

  /**
   * 收起提问框。
   * @param onlyQuestionId 只关这一条提问（回答提交是异步的：旧回答的 hide 回调
   *   可能在新提问已经显示之后才执行，若不校验 id 会把新弹窗误关、用户回答丢失）。
   */
  function hide(onlyQuestionId?: string): void {
    const d = deps;
    if (!d) return;
    const box = d.byId<HTMLElement>('ask-box');
    if (!box) return;
    if (onlyQuestionId && box.dataset.questionId !== onlyQuestionId) return;
    box.hidden = true;
    box.setAttribute('aria-hidden', 'true');
    delete box.dataset.questionId;
    // 收起时把输入框状态复位，避免下一条提问还带着上一条的"已失效/发送失败"占位提示和旧文字
    const input = d.byId<HTMLInputElement>('ask-input');
    if (input) {
      input.value = '';
      input.placeholder = '或直接输入你的回答…';
    }
    d.setThinkWaiting(false); // 用户已作答 → 结束「暂停」状态，思考浮窗恢复
  }

  function show(payload: AskQuestionPayload): void {
    const d = deps;
    if (!d) return;
    const box = d.byId<HTMLElement>('ask-box');
    const questionEl = d.byId<HTMLElement>('ask-question');
    const optionsEl = d.byId<HTMLElement>('ask-options');
    const input = d.byId<HTMLInputElement>('ask-input');
    if (!box || !questionEl || !optionsEl || !input) {
      console.error('[ask] 提问框 DOM 不完整，问题无法显示：', payload?.id);
      return;
    }
    // 主进程会在窗口刚加载时重发同一条提问（防丢事件）：同 id 且已显示就不重绘，
    // 避免把用户已经输入一半的回答清掉。
    if (!box.hidden && box.dataset.questionId === payload.id) return;
    const options = Array.isArray(payload?.options) ? payload.options : [];
    // 折叠态看不到提问框 → 先展开
    if (d.isChatPanel && d.isChatCollapsed()) d.setChatCollapsed(false);
    // 思考浮窗里提问 = "思考到一半停下来问你"：面板必须展开着，否则问题被折叠藏住
    if (d.isThinkPanel) d.expandThinkPanel();
    d.hideContextMenu();
    const chatBar = d.byId<HTMLElement>('chatbar');
    if (chatBar) chatBar.classList.remove('is-open'); // 只收输入条，保留思考浮窗
    box.dataset.questionId = payload.id;
    questionEl.textContent = payload.question;
    optionsEl.replaceChildren();
    for (const opt of options.slice(0, 4)) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ask-option-btn';
      const label = document.createElement('span');
      label.className = 'ask-option-label';
      label.textContent = opt.label;
      btn.appendChild(label);
      if (opt.description) {
        const desc = document.createElement('span');
        desc.className = 'ask-option-desc';
        desc.textContent = opt.description;
        btn.appendChild(desc);
      }
      btn.addEventListener('click', () => {
        void d.bridge.askAnswer({ id: payload.id, selected: [opt.label] }).catch(() => undefined);
        hide(payload.id);
      });
      optionsEl.appendChild(btn);
    }
    input.value = '';
    box.hidden = false;
    box.setAttribute('aria-hidden', 'false');

    // 弹窗即"暂停"：思考浮窗切成等待态，并在记录里留一行，避免看起来还在自顾自思考
    d.setThinkWaiting(true);
    d.pushThinkLine({ kind: 'tool', text: `⏸ 暂停，等待你确认：${String(payload.question ?? '').split('\n')[0]}` });
    window.setTimeout(() => {
      try {
        input.focus();
      } catch {
        /* ignore */
      }
    }, 60);
  }

  let installed = false;
  let offAsk: (() => void) | null = null;
  let offCancel: (() => void) | null = null;

  function install(next: AskBoxDeps): void {
    deps = next;
    const d = next;
    if (installed) return; // 同一窗口只绑定一次，避免重复监听
    installed = true;
    d.installDragScroll(d.byId<HTMLElement>('ask-question'));
    offAsk = d.bridge.onAskQuestion?.((payload: AskQuestionPayload) => {
      show(payload);
    }) ?? null;
    // 提问超时/失效：主进程会推 cancel（带 id），只收起对应那条，避免误关刚到的下一条提问
    offCancel = d.bridge.onAskCancel?.((payload?: { id?: string }) => hide(payload?.id)) ?? null;
    // 页面卸载时退订，避免窗口重建后旧监听残留
    window.addEventListener('beforeunload', () => {
      offAsk?.();
      offCancel?.();
      offAsk = null;
      offCancel = null;
      installed = false;
    });
    const input = d.byId<HTMLInputElement>('ask-input');
    input?.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      // 长按回车会连续触发 keydown：只认第一次（主进程侧重复提交只会拿到 ok:false）
      if (e.repeat) return;
      // 中文输入法组合中的 Enter 是"上屏候选词"，不能拦也不能当成发送，
      // 否则会把半截输入法内容发出去，或让输入法停在半路（表现为"按了回车后没反应/窗口消失"）。
      if (e.isComposing || (e as Any).keyCode === 229) return;
      e.preventDefault();
      e.stopPropagation();
      const box = d.byId<HTMLElement>('ask-box');
      const id = box?.dataset.questionId;
      const text = input.value.trim();
      if (!id) return;
      if (!text) {
        // 空文本不再静默：提示先输入或直接点选项
        input.placeholder = '先输入回答（或直接点上面的选项）…';
        return;
      }
      // 不管发送成功还是失败都收起弹窗：提问一旦超时/失效就应该消失，
      // 不要把过期弹窗留在屏幕上（主进程侧超时也会推 IPC_ASK_CANCEL 收起，这里兜底）。
      void d.bridge
        .askAnswer({ id, text })
        .catch((err: unknown) => {
          console.warn('[ask] 回答提交失败（可能是提问已超时/主进程已取消）：', err);
        })
        .then(() => hide(id));
    });
  }

  const g: Any = typeof globalThis !== 'undefined' ? globalThis : null;
  if (g) g.PetAskBox = { install };
})();
