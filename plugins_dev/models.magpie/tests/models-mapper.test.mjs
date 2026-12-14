import assert from 'node:assert/strict';
import test from 'node:test';
import { fetchMagpieModels, mapMagpieModelsResponse } from '../src/models-mapper.mjs';

test('mapMagpieModelsResponse maps chat models, routing groups, reasoning, and vision', () => {
  const mapped = mapMagpieModelsResponse({
    data: [
      {
        id: 'deepseek/deepseek-chat',
        display_name: 'DeepSeek Chat',
        owned_by: 'deepseek',
        context_window: 131072,
        max_output_tokens: 8192,
        modalities: ['text', 'image'],
        reasoning: true,
        reasoning_levels: ['low', 'medium', 'high'],
      },
      {
        id: 'group/daily-coding',
        display_name: 'Daily Coding',
        owned_by: 'group',
        reasoning: true,
        supported_reasoning_levels: [{ effort: 'medium' }, { effort: 'high' }],
      },
      {
        id: 'anthropic/claude-fixed-think',
        reasoning: true,
      },
      {
        id: 'openai/dall-e-3',
        kind: 'image',
      },
    ],
  });

  assert.equal(mapped.length, 3);
  assert.deepEqual(mapped[0], {
    apiModelId: 'deepseek/deepseek-chat',
    displayName: 'DeepSeek Chat',
    ownedBy: 'deepseek',
    contextWindow: 131072,
    maxOutputTokens: 8192,
    imageInput: true,
    reasoning: { supported: true, efforts: ['low', 'medium', 'high'] },
  });
  assert.deepEqual(mapped[1], {
    apiModelId: 'group/daily-coding',
    displayName: 'Daily Coding',
    ownedBy: 'group',
    contextWindow: null,
    maxOutputTokens: null,
    reasoning: { supported: true, efforts: ['medium', 'high'] },
  });
  assert.deepEqual(mapped[2], {
    apiModelId: 'anthropic/claude-fixed-think',
    displayName: 'anthropic/claude-fixed-think',
    contextWindow: null,
    maxOutputTokens: null,
    reasoning: { supported: true },
  });
});

test('fetchMagpieModels sends magpie-limea bearer token', async () => {
  let seenAuth = '';
  const models = await fetchMagpieModels('http://127.0.0.1:3425/v1', new AbortController().signal, {
    fetch: async (url, init) => {
      assert.equal(url, 'http://127.0.0.1:3425/v1/models');
      seenAuth = init.headers.Authorization;
      return new Response(JSON.stringify({ data: [{ id: 'codex/gpt-5.4' }] }), { status: 200 });
    },
  });
  assert.equal(seenAuth, 'Bearer magpie-limea');
  assert.equal(models.length, 1);
  assert.equal(models[0].apiModelId, 'codex/gpt-5.4');
});
