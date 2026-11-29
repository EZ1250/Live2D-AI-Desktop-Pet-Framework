/**
 * auditFixes.test.js —— 代码审查（功能冲突/契约漂移/边界遗漏）修复的回归测试：
 *  1) 长任务上下文裁剪：必须保护"本轮用户请求"，且不能留下缺 assistant 的孤儿 tool 消息；
 *  2) 错误归类：纯文本 400 不能误报成"图片直传被拒"，超时不能因模型名被改写成"不是聊天模型"；
 *  3) 视觉路由：兼容检查与真正发送共用同一判定（chat 强制直读），直读 20MB 上限在发送前拦住。
 */
'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const chatAi = require(path.join(__dirname, '..', 'dist', 'main', 'ai', 'chatClient.js'));
const media = require(path.join(__dirname, '..', 'dist', 'main', 'ai', 'mediaAttachments.js'));

// ---------------------------------------------------------------- 上下文裁剪
function step(index, size = 2000) {
  return {
    assistant: {
      role: 'assistant',
      content: '',
      tool_calls: [{ id: `c${index}`, type: 'function', function: { name: 'tool_x', arguments: '{}' } }],
    },
    tool: { role: 'tool', tool_call_id: `c${index}`, content: 'R'.repeat(size) },
  };
}

/** 每个 tool 消息都必须紧跟在包含该 id 的 assistant(tool_calls) 之后（否则协议会 400） */
function assertNoOrphanTool(messages) {
  for (let i = 0; i < messages.length; i += 1) {
    if (messages[i].role !== 'tool') continue;
    const id = messages[i].tool_call_id;
    let j = i - 1;
    while (j >= 0 && messages[j].role === 'tool') j -= 1;
    assert.equal(messages[j]?.role, 'assistant', `tool ${id} 前面缺少 assistant`);
    const hasCall = (messages[j].tool_calls || []).some((c) => c.id === id);
    assert.equal(hasCall, true, `assistant 消息里没有 tool_call ${id}`);
  }
}

describe('trimToolLoopMessagesForBudget（50 步长任务的上下文裁剪）', () => {
  it('保留 system + 本轮用户请求；先删旧历史，再删较早的整步', () => {
    const system = { role: 'system', content: 'S'.repeat(400) };
    const oldUser = { role: 'user', content: '旧问题'.repeat(80) };
    const oldAsst = { role: 'assistant', content: '旧回答'.repeat(80) };
    const request = { role: 'user', content: '本轮请求'.repeat(60) };
    const s1 = step(1);
    const s2 = step(2);
    const messages = [system, oldUser, oldAsst, request, s1.assistant, s1.tool, s2.assistant, s2.tool];

    chatAi.trimToolLoopMessagesForBudget(messages, 700, request);

    assert.equal(messages[0], system, 'system 必须保留在第一位');
    assert.ok(messages.includes(request), '本轮用户请求不能被裁剪掉');
    assertNoOrphanTool(messages);
    assert.ok(messages.length < 8, '超预算时必须真的裁掉内容');
  });

  it('预算极紧时也不动本轮请求与当前步骤（宁可超也不破坏协议）', () => {
    const system = { role: 'system', content: 'S' };
    const request = { role: 'user', content: 'Q' };
    const s1 = step(1, 5000);
    const messages = [system, request, s1.assistant, s1.tool];

    chatAi.trimToolLoopMessagesForBudget(messages, 10, request);

    assert.equal(messages.length, 4);
    assert.equal(messages[1], request);
    assertNoOrphanTool(messages);
  });
});

// ---------------------------------------------------------------- 错误归类
describe('friendlyAiError 归类边界', () => {
  it('纯文本 400（invalid content type）不会被误报成图片直传被拒', () => {
    const text = chatAi.friendlyAiError('AI 服务错误(400): invalid content type', 'qwen-flash');
    assert.equal(text.includes('接口不接受图片直传'), false);
  });

  it('超时不会因为模型名像实时模型就被改写成"不是聊天模型"', () => {
    const text = chatAi.friendlyAiError('AI 请求超时', 'qwen3.8-omni-flash-realtime');
    assert.equal(text.includes('不是可对话的聊天模型'), false);
    assert.equal(text.includes('AI 请求超时'), true);
  });

  it('真·图片直传被拒仍然给改路由建议', () => {
    const text = chatAi.friendlyAiError('AI 服务错误(400): invalid content part type image_url', 'qwen3-vl-plus');
    assert.equal(text.includes('视觉路由'), true);
  });
});

// ---------------------------------------------------------------- 视觉路由一致性
function settings(extra = {}) {
  return {
    aiMode: 'api',
    aiBaseUrl: 'https://example.com/v1',
    aiApiKey: 'sk-test',
    aiModel: 'qwen-flash',
    voiceBaseUrl: '',
    voiceApiKey: '',
    voiceModel: '',
    ...extra,
  };
}

function imageAttachment(name, size) {
  return { path: `C:\\fake\\${name}`, name, mime: 'image/png', size, kind: 'image' };
}

describe('视觉路由：兼容检查与实际发送同一判定', () => {
  it('visionRoute=chat 时，非 vl 命名模型也判为可直发（不再被兼容门拦成不支持）', () => {
    const r = media.checkMediaCompatibilityCore(settings({ aiModel: 'qwen-flash', visionRoute: 'chat' }), [
      imageAttachment('a.png', 1024),
    ]);
    assert.equal(r.ok, true);
    assert.ok(r.items.some((i) => String(i.route).includes('直接发送')));
  });

  it('图片直读合计超 20MB 在发送前的兼容检查就拦住（不是等到 buildDirectImageParts 才抛）', () => {
    const r = media.checkMediaCompatibilityCore(settings({ aiModel: 'qwen3-vl-plus' }), [
      imageAttachment('a.png', 11 * 1024 * 1024),
      imageAttachment('b.png', 11 * 1024 * 1024),
    ]);
    assert.equal(r.ok, false);
    assert.ok(String(r.summary).includes('20MB'));
  });
});

// ---------------------------------------------------------------- 保存设置的行为
describe('updateSettings：无关设置不再吞回复/清上下文', () => {
  const base = {
    aiMode: 'api',
    aiBaseUrl: 'https://example.com/v1',
    aiApiKey: 'sk-test',
    aiModel: 'qwen-flash',
    provider: '',
    azureApiVersion: '',
    temperature: 0.7,
    contextRounds: 10,
    maxContextTokens: 16000,
    showThinking: true,
    petName: 'Pet',
  };
  function makeClient() {
    return new chatAi.ChatClient(base, { onChunk() {}, onDone() {}, onError() {} });
  }

  it('只改桌宠名字等无关设置：保留对话上下文（不 cancel、不清空）', () => {
    const client = makeClient();
    client.messages = [
      { role: 'user', content: '你好' },
      { role: 'assistant', content: '你好呀' },
    ];
    client.updateSettings({ ...base, petName: '新名字' });
    assert.equal(client.messages.length, 2);
    assert.equal(client.isBusy(), false);
  });

  it('真的换了模型/后端：清空上下文（避免把旧模型上下文发给新模型）', () => {
    const client = makeClient();
    client.messages = [{ role: 'user', content: '你好' }];
    client.updateSettings({ ...base, aiModel: 'another-model' });
    assert.equal(client.messages.length, 0);
  });
});
