/**
 * thinkingOverlay.test.js —— 思考浮窗的流式推理合并（防"一个词一行"回归）。
 *
 * 背景：DSH 的推理是逐 token 推的（每个 reasoning-delta 一条事件）。浮窗早期对每条事件
 * 都新建一行 <div>，于是浮窗变成"一个词一行"；修复后同一轮内的推理增量应合并成一段。
 *
 * 测试方式：用最小 DOM 桩 + vm 运行编译后的 dist/renderer/thinkingOverlay.js（它是不带
 * import/export 的全局脚本），直接驱动 pushThinkLine 并检查生成的节点。
 */
'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const OVERLAY = path.join(__dirname, '..', 'dist', 'renderer', 'thinkingOverlay.js');

/** 最小 DOM 元素桩：className/classList 双向同步（setter 会更新内部集合） */
function makeEl(tag) {
  const el = {
    tagName: tag,
    _className: '',
    textContent: '',
    title: '',
    hidden: false,
    dataset: {},
    children: [],
    scrollTop: 0,
    scrollHeight: 0,
    style: {},
    setAttribute() {},
    getAttribute() {
      return '';
    },
    removeAttribute() {},
    addEventListener() {},
    removeEventListener() {},
    appendChild(child) {
      this.children.push(child);
      return child;
    },
    replaceChildren(...kids) {
      this.children = kids;
    },
    removeChild(child) {
      const i = this.children.indexOf(child);
      if (i >= 0) this.children.splice(i, 1);
    },
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
    closest() {
      return null;
    },
    append() {},
    insertBefore(child) {
      this.children.push(child);
    },
    get firstElementChild() {
      return this.children[0] || null;
    },
    get lastElementChild() {
      return this.children[this.children.length - 1] || null;
    },
    get childElementCount() {
      return this.children.length;
    },
  };
  el.classList = {
    add(c) {
      const s = new Set(el._className.split(/\s+/).filter(Boolean));
      s.add(c);
      el._className = [...s].join(' ');
    },
    remove(c) {
      el._className = el._className.split(/\s+/).filter((x) => x && x !== c).join(' ');
    },
    contains(c) {
      return el._className.split(/\s+/).includes(c);
    },
    toggle(c, on) {
      if (on === undefined) this.contains(c) ? this.remove(c) : this.add(c);
      else if (on) this.add(c);
      else this.remove(c);
    },
  };
  Object.defineProperty(el, 'className', {
    get: () => el._className,
    set: (v) => {
      el._className = v;
    },
  });
  return el;
}

/** 起一个独立的浮窗运行环境，返回 { pushThinkLine, list, title } */
function bootOverlay() {
  const panels = {
    'think-panel': makeEl('div'),
    'think-list': makeEl('div'),
    'think-title': makeEl('div'),
    'think-plan': makeEl('div'),
    'think-capsule': makeEl('button'),
  };
  const timers = [];
  const sandbox = {
    console,
    THINK_PANEL_MODE: true, // 思考窗模式：不做自动折叠，便于断言
    elementById: (id) => panels[id] || null,
    window: {
      setTimeout: (fn, ms) => {
        timers.push({ fn, ms });
        return timers.length;
      },
      clearTimeout: () => {},
    },
    document: { createElement: (tag) => makeEl(tag) },
  };
  sandbox.globalThis = sandbox;
  const src = fs.readFileSync(OVERLAY, 'utf8');
  // 脚本顶层只有声明；追加一段驱动代码，把内部函数暴露到 sandbox 上
  vm.runInNewContext(
    `${src}\n;globalThis.__push = pushThinkLine; globalThis.__list = () => elementById('think-list'); globalThis.__title = () => elementById('think-title'); globalThis.__open = () => { chatSessionOpen = true; };`,
    sandbox,
    { filename: 'thinkingOverlay.js' },
  );
  sandbox.__open();
  return {
    push: sandbox.__push,
    list: sandbox.__list(),
    title: sandbox.__title(),
    timers,
  };
}

describe('思考浮窗：流式推理合并', () => {
  it('逐 token 的推理增量合并成一段，而不是一个词一行', () => {
    const h = bootOverlay();
    h.push({ kind: 'start', text: '开始思考…' });
    for (const chunk of ['Perhaps ', 'just ', 'that ', '.']) h.push({ kind: 'reasoning', text: chunk });
    h.push({ kind: 'reasoning', text: ' Given the pattern , my long replies may be the problem .' });
    h.push({ kind: 'done', text: '思考完成' });

    const lines = h.list.children;
    // start 行 + 一段合并后的推理行；done 不再往正文补重复的「思考完成」行
    assert.equal(lines.length, 2);
    assert.equal(lines[1].className.includes('is-reasoning'), true);
    assert.equal(lines[1].textContent, 'Perhaps just that . Given the pattern , my long replies may be the problem .');
    assert.equal(h.title.textContent, '思考完成');
  });

  it('新一轮 start 会清空上一轮内容，新推理重新成段', () => {
    const h = bootOverlay();
    h.push({ kind: 'start', text: '开始思考…' });
    h.push({ kind: 'reasoning', text: 'old' });
    h.push({ kind: 'done', text: '思考完成' });
    h.push({ kind: 'start', text: '开始思考…' });
    h.push({ kind: 'reasoning', text: 'new ' });
    h.push({ kind: 'reasoning', text: 'turn' });
    const lines = h.list.children;
    assert.equal(lines.length, 2);
    assert.equal(lines[1].textContent, 'new turn');
  });

  it('超长推理只在正文显示前 4000 字，全文进 title（悬浮可看）', () => {
    const h = bootOverlay();
    h.push({ kind: 'start', text: '开始思考…' });
    const chunk = 'x'.repeat(500); // 12 块 = 6000 字
    for (let i = 0; i < 12; i += 1) h.push({ kind: 'reasoning', text: chunk });
    const line = h.list.children[h.list.children.length - 1];
    assert.equal(line.textContent.includes('…（共 6000 字）'), true);
    assert.equal(line.title.length, 6000);
  });

  it('start 事件丢失（思考窗加载慢）时，连续推理仍能合并成一段', () => {
    const h = bootOverlay();
    // 模拟真实情况：思考窗当轮才加载，主进程推的 start 事件没收到
    for (const chunk of ['let ', 'me ', 'answer ', 'briefly']) h.push({ kind: 'reasoning', text: chunk });
    const lines = h.list.children;
    assert.equal(lines.length, 1);
    assert.equal(lines[0].textContent, 'let me answer briefly');
    assert.equal(h.title.textContent, '思考中…');
  });

  it('start 丢失时，上一轮结束后的新推理不会接在旧内容后面', () => {
    const h = bootOverlay();
    h.push({ kind: 'reasoning', text: '上一轮思考' });
    h.push({ kind: 'done', text: '思考完成' });
    h.push({ kind: 'reasoning', text: '新一轮' });
    h.push({ kind: 'reasoning', text: '思考' });
    const lines = h.list.children;
    assert.equal(lines.length, 1); // 新一轮先清空旧内容
    assert.equal(lines[0].textContent, '新一轮思考');
  });

  it('不同轮次交错时不会把工具/结果行并进推理段', () => {
    const h = bootOverlay();
    h.push({ kind: 'start', text: '开始思考…' });
    h.push({ kind: 'reasoning', text: '先想一下' });
    h.push({ kind: 'tool', text: 'pet_status' });
    h.push({ kind: 'reasoning', text: '工具回来了' });
    const lines = h.list.children;
    assert.equal(lines.length, 4); // start / 推理 / tool / 新推理
    assert.equal(lines[1].textContent, '先想一下');
    assert.equal(lines[3].textContent, '工具回来了');
  });
});
