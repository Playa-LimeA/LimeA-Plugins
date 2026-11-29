import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import { createTownClock, realTownClock } from '../plugin/town-clock.mjs';
import { openTownEvents, townEventSampleMs } from '../plugin/town-events.mjs';

const start = new Date(2026, 10, 30, 14).getTime();
const second = 1_000;
const minute = 60 * second;
const virtualClock = createTownClock({
  mode: 'virtual', revision: 1, wallAnchor: start, townAnchor: start,
});

async function fixture(t) {
  const sqlite = new DatabaseSync(':memory:');
  t.after(() => sqlite.close());
  let migrated = false;
  let enabled = true;
  const context = {
    townEvents: {
      async getSettings() { return { enabled, dailyPolishLimit: 5 }; },
      async polish() { throw new Error('The template edition must not call polish'); },
    },
    storage: {
      async openDatabase({ name, migrations }) {
        assert.equal(name, 'town-events');
        if (!migrated) {
          for (const { sql } of migrations) sqlite.exec(sql);
          migrated = true;
        }
        function run(sql, args = []) { return sqlite.prepare(sql).run(...args); }
        return {
          async run(sql, args) { return run(sql, args); },
          async get(sql, args = []) { return sqlite.prepare(sql).get(...args); },
          async all(sql, args = []) { return sqlite.prepare(sql).all(...args); },
          async transaction(statements) {
            sqlite.exec('BEGIN');
            try {
              for (const { sql, params } of statements) run(sql, params);
              sqlite.exec('COMMIT');
            } catch (error) {
              sqlite.exec('ROLLBACK');
              throw error;
            }
          },
        };
      },
    },
  };
  return {
    sqlite,
    events: await openTownEvents(context),
    restart: () => openTownEvents(context),
    setEnabled(value) { enabled = value; },
  };
}

function twoResidents(scene, points, ids = ['lin', 'bai'], until = start + 4 * 60 * minute) {
  const names = new Map(ids.map((id) => [id, { name: id, generation: 2 }]));
  const roles = new Map(ids.map((id, index) => [id, {
    generation: 2,
    snapshot: { scene, point: points[index], activity: 'idle', nextAt: until, paused: false },
    checkpoint: { stay: { endsAt: until }, sequence: 1 },
  }]));
  return { roles, names: async () => names };
}

async function samples(events, { roles, names }, from, count = 3, clock = virtualClock) {
  for (let index = 0; index < count; index++) {
    await events.observe(roles, clock, from + index * townEventSampleMs, names);
  }
}

for (const [scene, points, expected] of [
  ['cafe', ['cafe_window_table_2l', 'cafe_window_table_2r'], /咖啡厅.*窗边桌/],
  ['park', ['park_deck_l', 'park_lookout'], /公园.*木平台/],
  ['bakery', ['browse_bread', 'bakery_display_b'], /面包店.*展示柜/],
]) {
  test(scene + ' records an actual same-site stay, with resident-scoped prompt history', async (t) => {
    const f = await fixture(t);
    const pair = twoResidents(scene, points);
    await samples(f.events, pair, start, 2);
    assert.deepEqual(await f.events.list(), []);
    await samples(f.events, pair, start + 2 * townEventSampleMs, 1);
    const [event] = await f.events.list();
    assert.equal(event.scene, scene);
    assert.match(event.summaryText, expected);
    assert.equal(event.occurredAt, virtualClock.at(start + 2 * townEventSampleMs));
    assert.deepEqual(event.participants.map((person) => person.characterId), ['bai', 'lin']);
    for (const id of ['lin', 'bai']) {
      const [summary] = await f.events.recent(id, 2);
      assert.ok(summary.endsWith(event.summaryText));
      assert.deepEqual(await f.events.recent(id, 3), []);
    }
    assert.deepEqual(await f.events.recent('visitor', 2), []);

    await f.events.clear();
    assert.deepEqual(await f.events.list(), []);
    assert.equal(f.sqlite.prepare('SELECT COUNT(*) AS count FROM town_event_people').get().count, 0);
    const receipt = f.sqlite.prepare('SELECT event_id FROM town_event_receipts').get();
    assert.match(receipt.event_id, /^[a-f0-9]{64}$/);
    const restarted = await f.restart();
    await samples(restarted, pair, start + 3 * minute);
    assert.deepEqual(await restarted.list(), []);
  });
}

test('disabled, paused, moving, expired and overlapping seat aliases do not create events', async (t) => {
  const f = await fixture(t);
  const pair = twoResidents('park', ['park_deck_l', 'park_deck_r']);
  const role = pair.roles.get('bai');
  f.setEnabled(false);
  await samples(f.events, pair, start);
  f.setEnabled(true);
  for (const [index, changes] of [
    { paused: true },
    { motion: { to: 'park_deck_l' } },
    { point: 'park_deck_l' },
    { nextAt: start },
  ].entries()) {
    const original = role.snapshot;
    role.snapshot = { ...original, ...changes };
    await samples(f.events, pair, start + (index + 1) * 15 * second);
    role.snapshot = original;
  }
  assert.deepEqual(await f.events.list(), []);
  await samples(f.events, pair, start + 5 * 15 * second, 1);
  role.checkpoint.sequence++;
  await samples(f.events, pair, start + 5 * 15 * second + townEventSampleMs, 2);
  assert.deepEqual(await f.events.list(), []);
  await samples(f.events, pair, start + 6 * 15 * second, 1);
  assert.equal((await f.events.list()).length, 1);
});

test('no event is inferred during an offline gap or at a closed venue', async (t) => {
  const f = await fixture(t);
  const pair = twoResidents('bakery', ['bakery_display_a', 'bakery_display_b']);
  await samples(f.events, pair, start, 1);
  const later = start + 60 * second;
  await samples(f.events, pair, later, 2);
  assert.deepEqual(await f.events.list(), []);

  const closedAt = new Date(2026, 10, 30, 20).getTime();
  const closed = twoResidents('bakery', ['bakery_display_a', 'bakery_display_b'], undefined, closedAt + 30 * minute);
  await samples(f.events, closed, closedAt, 15, realTownClock);
  assert.deepEqual(await f.events.list(), []);
});

test('turning events off during the last participant check prevents the log write', async (t) => {
  const f = await fixture(t);
  const pair = twoResidents('cafe', ['cafe_window_table_2l', 'cafe_window_table_2r']);
  const names = pair.names;
  pair.names = async (ids) => {
    assert.deepEqual(ids, ['bai', 'lin']);
    f.setEnabled(false);
    return names();
  };
  await samples(f.events, pair, start);
  assert.deepEqual(await f.events.list(), []);

  f.setEnabled(true);
  pair.names = names;
  await samples(f.events, pair, start + 15 * second);
  assert.equal((await f.events.list()).length, 1);
});

test('a clock switch waits real time before admitting a new encounter and supports the daily cap', async (t) => {
  const f = await fixture(t);
  const points = ['park_deck_l', 'park_deck_r'];
  await samples(f.events, twoResidents('park', points), start);
  const switched = createTownClock({
    mode: 'real', revision: 2, wallAnchor: start, townAnchor: start,
  });
  const differentPair = twoResidents('park', points, ['dan', 'ling']);
  await samples(f.events, differentPair, start + 17 * minute, 13, switched);
  assert.equal((await f.events.list()).length, 1);
  const justAfter = start + 21 * minute;
  await samples(f.events, differentPair, justAfter, 13, switched);
  assert.equal((await f.events.list()).length, 2);

  for (let index = 0; index < 7; index++) {
    const next = start + (42 + index * 21) * minute;
    const room = twoResidents('park', points, ['resident-' + index, 'companion-' + index]);
    await samples(f.events, room, next, 13, switched);
  }
  assert.equal((await f.events.list()).length, 8);
});
