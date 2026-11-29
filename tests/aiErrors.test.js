/**
 * aiErrors.test.js —— AI 服务端错误 → 用户可读提示（额度耗尽 / 模型不适用 / Key 失效）。
 *
 * 背景：百炼等网关的错误体有两种形状（OpenAI 的 error.message / 顶层 code+message），
 * 而且"额度耗尽"也是 403——如果不先识别额度，就会被误判成"鉴权失败"。
 * 另外实时/翻译/画图/语音模型不能当聊天模型用，必须给出可执行的换模型建议。
 */
'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const ai = require(path.join(__dirname, '..', 'dist', 'main', 'ai', 'chatClient.js'));

describe('describeHttpError', () => {
  it('解析 OpenAI 形状的 error.message/code，并带上 status 与 request_id', () => {
    const raw = JSON.stringify({
      error: { message: 'Free quota exhausted', code: 'insufficient_quota', type: 'insufficient_quota' },
      request_id: 'req-123',
    });
    const text = ai.describeHttpError(403, raw);
    assert.equal(text.includes('403'), true);
    assert.equal(text.includes('code=insufficient_quota'), true);
    assert.equal(text.includes('Free quota exhausted'), true);
    assert.equal(text.includes('request_id=req-123'), true);
  });

  it('解析百炼顶层 code/message 形状', () => {
    const text = ai.describeHttpError(400, JSON.stringify({ code: 'InvalidApiKey', message: 'Invalid API key' }));
    assert.equal(text.includes('400'), true);
    assert.equal(text.includes('code=InvalidApiKey'), true);
    assert.equal(text.includes('Invalid API key'), true);
  });

  it('非 JSON 响应体给出片段，不吞错误', () => {
    const text = ai.describeHttpError(502, '<html>bad gateway</html>');
    assert.equal(text.includes('502'), true);
    assert.equal(text.includes('bad gateway'), true);
  });

  it('空响应体也有可读提示', () => {
    const text = ai.describeHttpError(500, '');
    assert.equal(text.includes('500'), true);
    assert.equal(text.includes('响应体为空'), true);
  });
});

describe('friendlyAiError', () => {
  it('额度耗尽优先判为"额度"而不是鉴权失败', () => {
    const msg = ai.describeHttpError(403, JSON.stringify({ error: { message: 'Free quota exhausted' } }));
    const friendly = ai.friendlyAiError(msg, 'qwen-flash');
    assert.equal(friendly.includes('额度'), true);
    assert.equal(friendly.includes('充值'), true);
    assert.equal(friendly.includes('鉴权失败'), false);
  });

  it('实时模型给出"换聊天模型"的可执行提示', () => {
    const friendly = ai.friendlyAiError('AI 服务错误(400): url error, please check url', 'qwen3.8-omni-flash-realtime');
    assert.equal(friendly.includes('不是可对话的聊天模型'), true);
    assert.equal(friendly.includes('qwen-flash'), true);
  });

  it('翻译/画图等非聊天模型名也能识别', () => {
    const friendly = ai.friendlyAiError('AI 服务错误(400): url error', 'qwen-mt-uni');
    assert.equal(friendly.includes('聊天模型'), true);
    assert.equal(friendly.includes('qwen-plus'), true);
  });

  it('模型不存在仍然提示拉取可用模型', () => {
    const friendly = ai.friendlyAiError('Model not exist.', 'qwen-nope');
    assert.equal(friendly.includes('不存在'), true);
    assert.equal(friendly.includes('拉取可用模型'), true);
  });

  it('图片直传被拒时提示改视觉路由/换多模态模型', () => {
    const friendly = ai.friendlyAiError(
      'AI 服务错误(400): invalid content part type image_url',
      'qwen3-vl-plus',
    );
    assert.equal(friendly.includes('视觉路由'), true);
    assert.equal(friendly.includes('qwen3-vl-plus'), true);
  });

  it('未知错误原样返回，不吞原始信息', () => {
    assert.equal(ai.friendlyAiError('some weird failure', 'qwen-flash'), 'some weird failure');
  });
});

describe('looksLikeNonChatModel', () => {
  it('识别实时/翻译/画图/语音模型', () => {
    for (const id of [
      'qwen3.8-omni-flash-realtime',
      'qwen-mt-uni',
      'wanx2.1-t2i',
      'wan2.2-t2v',
      'cosyvoice-v2',
      'text-embedding-v4',
      'paraformer-realtime-v2',
      'qwen-image-plus',
    ]) {
      assert.equal(ai.looksLikeNonChatModel(id), true, `应识别为非聊天：${id}`);
    }
  });

  it('聊天/视觉聊天模型不误判', () => {
    for (const id of ['qwen-flash', 'qwen-plus', 'qwen3-max', 'qwen-vl-max', 'gpt-4o-mini', 'deepseek-chat']) {
      assert.equal(ai.looksLikeNonChatModel(id), false, `不应误判：${id}`);
    }
  });
});
