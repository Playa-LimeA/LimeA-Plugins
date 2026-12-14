import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_MAGPIE_PORT,
  MAGPIE_APP_API_KEY,
  discoverMagpieGateway,
  readMagpiePort,
} from '../src/discovery.mjs';

test('readMagpiePort falls back to 3425 when settings.json is missing', async () => {
  const port = await readMagpiePort({
    env: {},
    homeDir: '/nonexistent-home',
    readFile: async () => {
      throw Object.assign(new Error('ENOENT'), { code: 'ENOENT' });
    },
  });
  assert.equal(port, DEFAULT_MAGPIE_PORT);
});

test('readMagpiePort prefers XDG_CONFIG_HOME and parses valid port', async () => {
  const calls = [];
  const port = await readMagpiePort({
    env: { XDG_CONFIG_HOME: '/custom/xdg' },
    homeDir: '/home/user',
    readFile: async (path) => {
      calls.push(path);
      return JSON.stringify({ port: 4321 });
    },
  });
  assert.equal(port, 4321);
  assert.equal(calls.length, 1);
  assert.match(calls[0].replaceAll('\\', '/'), /\/custom\/xdg\/magpie\/settings\.json$/);
});

test('discoverMagpieGateway validates /api/hello name === magpie', async () => {
  const result = await discoverMagpieGateway(new AbortController().signal, {
    env: {},
    readFile: async () => JSON.stringify({ port: 3425 }),
    fetch: async (url) => {
      assert.equal(url, 'http://127.0.0.1:3425/api/hello');
      return new Response(JSON.stringify({ name: 'magpie', version: '1.2.3' }), { status: 200 });
    },
  });
  assert.equal(result.status, 'ready');
  assert.equal(result.baseURL, 'http://127.0.0.1:3425/v1');
  assert.equal(result.apiKey, MAGPIE_APP_API_KEY);
  assert.equal(result.protocol, 'chat-completions');
  assert.equal(result.version, '1.2.3');
});

test('discoverMagpieGateway rejects non-magpie service on port', async () => {
  const result = await discoverMagpieGateway(new AbortController().signal, {
    env: {},
    readFile: async () => JSON.stringify({ port: 3425 }),
    fetch: async () => new Response(JSON.stringify({ name: 'other-service' }), { status: 200 }),
  });
  assert.equal(result.status, 'error');
});

test('readMagpiePort ignores boolean port values and falls back to 3425', async () => {
  const port = await readMagpiePort({
    env: {},
    homeDir: '/home/user',
    readFile: async () => JSON.stringify({ port: true }),
  });
  assert.equal(port, DEFAULT_MAGPIE_PORT);
});

test('discoverMagpieGateway returns offline when connection fails', async () => {
  const result = await discoverMagpieGateway(new AbortController().signal, {
    env: {},
    readFile: async () => JSON.stringify({ port: 3425 }),
    fetch: async () => {
      throw new Error('ECONNREFUSED');
    },
  });
  assert.equal(result.status, 'offline');
});
