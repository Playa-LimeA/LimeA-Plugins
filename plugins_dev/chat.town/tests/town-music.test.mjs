import assert from 'node:assert/strict';
import { setImmediate } from 'node:timers/promises';
import test from 'node:test';
import { createTownMusic } from '../plugin/town-music.mjs';

function fixture(t) {
  const download = Promise.withResolvers();
  const changes = [];
  const plays = [];
  const revoked = [];
  const fetch = t.mock.method(globalThis, 'fetch', () => download.promise);
  t.mock.method(URL, 'createObjectURL', () => 'blob:town-music');
  t.mock.method(URL, 'revokeObjectURL', (url) => revoked.push(url));
  let media;
  Object.defineProperty(globalThis, 'Audio', {
    configurable: true,
    value: class {
      paused = true;
      currentTime = 0;

      constructor() {
        media = this;
      }
      pause() {
        this.paused = true;
      }
      play() {
        this.paused = false;
        const request = Promise.withResolvers();
        plays.push(request);
        return request.promise;
      }
      removeAttribute() {
        this.src = '';
      }
      load() {}
    },
  });
  t.after(() => delete globalThis.Audio);
  const music = createTownMusic('https://example.test/town/', (...state) => changes.push(state));
  t.after(() => music.dispose());
  return {
    changes,
    fetch,
    music,
    plays,
    revoked,
    media: () => media,
    finishDownload: () => download.resolve(new Response('audio')),
  };
}

test('音乐默认关闭，加载中收起右栏不会出声，重新展开会从暂停处继续', async (t) => {
  const f = fixture(t);
  f.music.setVisible(true);
  assert.equal(f.fetch.mock.callCount(), 0);
  f.music.toggle();
  assert.match(f.fetch.mock.calls[0].arguments[0].href, /quiet-village-4\.ogg$/);
  f.music.setVisible(false);
  f.finishDownload();
  await setImmediate();
  assert.equal(f.plays.length, 0);

  f.music.setVisible(true);
  assert.equal(f.media().loop, true);
  assert.equal(f.media().volume, 0.14);
  f.plays[0].resolve();
  f.media().currentTime = 15;
  f.music.setVisible(false);
  assert.equal(f.media().paused, true);
  f.music.setVisible(true);
  assert.equal(f.media().currentTime, 15);
  assert.equal(f.plays.length, 2);
  assert.equal(f.fetch.mock.callCount(), 1);
});

test('旧播放请求失败不会关闭新请求，销毁会暂停并释放音频', async (t) => {
  const f = fixture(t);
  f.music.setVisible(true);
  f.music.toggle();
  f.finishDownload();
  await setImmediate();
  f.music.toggle();
  f.music.toggle();
  f.plays[0].reject(new DOMException('Interrupted', 'AbortError'));
  await setImmediate();
  assert.deepEqual(f.changes.at(-1), [true, false]);
  assert.equal(f.media().paused, false);

  f.music.dispose();
  assert.equal(f.media().paused, true);
  assert.deepEqual(f.revoked, ['blob:town-music']);
  assert.equal(f.fetch.mock.calls[0].arguments[1].signal.aborted, true);
});
