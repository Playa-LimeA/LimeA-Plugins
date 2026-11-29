import { createHash } from 'node:crypto';
import { seatKey } from './life-geometry.mjs';
import { isTownOpen } from './life-hours.mjs';
import { calendarDay } from './routine.mjs';

export const townEventSampleMs = 5_000;
const minute = 60_000;
const cooldownMs = 20 * minute;
const dailyLimit = 8;
const logLimit = 40;
const clockLabel = new Intl.DateTimeFormat('zh', {
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

const sites = [
  {
    scene: 'cafe',
    point: 'window_table_2',
    slots: ['cafe_window_table_2l', 'cafe_window_table_2r'],
    templates: [
      [(a, b) => a + '和' + b + '在咖啡厅二号窗边桌碰面，坐着聊了几句。',
        (a, b) => a + ' and ' + b + ' met at window table two and chatted for a while.'],
      [(a, b) => a + '和' + b + '在咖啡厅同一张窗边桌坐了会儿，聊起窗外的街景。',
        (a, b) => a + ' and ' + b + ' talked about the view from their window table.'],
    ],
  },
  {
    scene: 'park',
    point: 'pond_deck',
    slots: ['park_deck_l', 'park_deck_r'],
    templates: [
      [(a, b) => a + '和' + b + '在公园的池边木平台偶遇，一起看了会儿水。',
        (a, b) => a + ' and ' + b + ' ran into each other at the park’s pond deck and watched the water.'],
      [(a, b) => a + '和' + b + '在公园木平台打了声招呼，又并肩看了一会儿池水。',
        (a, b) => a + ' and ' + b + ' said hello on the pond deck and stayed a while by the water.'],
    ],
  },
  {
    scene: 'bakery',
    point: 'bread_display',
    slots: ['bakery_display_a', 'bakery_display_b'],
    templates: [
      [(a, b) => a + '和' + b + '在面包店玻璃展示柜前碰见，聊了聊各自喜欢的面包。',
        (a, b) => a + ' and ' + b + ' met by the bakery display and talked about their favourite bread.'],
      [(a, b) => a + '和' + b + '在面包店并排看了看展示柜，互相指了指喜欢的款式。',
        (a, b) => a + ' and ' + b + ' stopped by the bakery display and pointed out what looked good.'],
    ],
  },
];

const siteByScene = new Map(sites.map((site) => [
  site.scene, { ...site, slots: site.slots.map((point) => seatKey(site.scene, point)) },
]));

const eventMigrations = [
  {
    id: '1000_template_events',
    sql: 'CREATE TABLE town_event_receipts ('
      + 'event_id TEXT PRIMARY KEY NOT NULL, town_day TEXT NOT NULL, '
      + 'town_at INTEGER NOT NULL, wall_at INTEGER NOT NULL, clock_revision INTEGER NOT NULL'
      + ') STRICT;'
      + 'CREATE INDEX town_event_receipts_day ON town_event_receipts(town_day);'
      + 'CREATE TABLE town_event_log ('
      + 'event_id TEXT PRIMARY KEY NOT NULL REFERENCES town_event_receipts(event_id), '
      + 'scene TEXT NOT NULL, summary_zh TEXT NOT NULL, summary_en TEXT NOT NULL'
      + ') STRICT;'
      + 'CREATE TABLE town_event_people ('
      + 'event_id TEXT NOT NULL REFERENCES town_event_log(event_id) ON DELETE CASCADE, '
      + 'character_id TEXT NOT NULL, resident_generation INTEGER NOT NULL, name TEXT NOT NULL, '
      + 'PRIMARY KEY(event_id, character_id)'
      + ') STRICT;'
      + 'CREATE INDEX town_event_people_identity ON town_event_people(character_id, resident_generation);',
  },
];

function getPairs(roles, townAt, wallAt) {
  const sceneSlots = new Map();
  for (const [id, { snapshot, checkpoint, generation }] of roles) {
    const site = siteByScene.get(snapshot.scene);
    if (!site || !checkpoint.stay || snapshot.paused || snapshot.motion ||
        !(snapshot.nextAt > wallAt) || !(checkpoint.stay.endsAt > wallAt)) continue;
    const actualSlot = seatKey(site.scene, snapshot.point);
    if (!actualSlot) continue;
    const slot = site.slots.indexOf(actualSlot);
    if (slot < 0) continue;
    const entries = sceneSlots.get(site.scene) ?? [[], []];
    entries[slot].push({ id, generation, slot, sequence: checkpoint.sequence, until: checkpoint.stay.endsAt });
    sceneSlots.set(site.scene, entries);
  }
  return [...sceneSlots].flatMap(([scene, [left, right]]) => {
    if (left.length !== 1 || right.length !== 1 || !isTownOpen(scene, townAt, { admission: false })) {
      return [];
    }
    const people = [left[0], right[0]];
    if (people[0].id > people[1].id) people.reverse();
    return [{ site: siteByScene.get(scene), people }];
  });
}

function eventIdentity(day, site, people) {
  const ids = people.map(({ id, generation }) => [id, generation]);
  const key = JSON.stringify([day, site.scene, site.point, ids]);
  return createHash('sha256').update(key).digest('hex');
}

function displayName(value) {
  return typeof value === 'string'
    ? [...value.replace(/\s+/g, ' ').trim()].slice(0, 24).join('')
    : '';
}

function coolingDown(last, clock, townAt, wallAt) {
  if (!last || wallAt < last.wall_at) return false;
  return last.clock_revision === clock.revision && townAt >= last.town_at
    ? townAt - last.town_at < cooldownMs
    : wallAt - last.wall_at < cooldownMs;
}

async function readEventData(read) {
  let timer;
  try {
    const value = read();
    const timeout = new Promise((resolve) => {
      timer = setTimeout(resolve, 100, null);
      timer.unref?.();
    });
    return await Promise.race([value, timeout]);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function openTownEvents(context) {
  if (!context.townEvents) return undefined;
  const db = await context.storage.openDatabase({ name: 'town-events', migrations: eventMigrations });
  const eventsEnabled = async () =>
    (await readEventData(() => context.townEvents.getSettings()))?.enabled === true;
  let overlapping = new Map();
  let observedAt;
  let clockRevision;

  function reset() {
    overlapping.clear();
    observedAt = undefined;
    clockRevision = undefined;
  }

  async function observe(roles, clock, wallAt, residentNames) {
    const townAt = clock.at(wallAt);
    if (observedAt === undefined || wallAt < observedAt ||
        wallAt - observedAt > townEventSampleMs * 3 || clockRevision !== clock.revision) {
      reset();
    }
    observedAt = wallAt;
    clockRevision = clock.revision;
    const pairs = getPairs(roles, townAt, wallAt);
    if (!pairs.length || !(await eventsEnabled())) {
      overlapping.clear();
      return;
    }

    const day = calendarDay(townAt);
    const current = new Map();
    for (const { site, people } of pairs) {
      const eventId = eventIdentity(day, site, people);
      const stay = JSON.stringify(people.map(({ slot, sequence, until }) => [slot, sequence, until]));
      const observed = overlapping.get(eventId);
      current.set(eventId, observed?.stay === stay
        ? observed
        : { since: townAt, stay, site, people, eventId });
    }
    overlapping = current;
    const ready = [...current.values()].filter((entry) => townAt - entry.since >= minute);
    if (!ready.length) return;

    const last = await db.get(
      'SELECT town_at, wall_at, clock_revision FROM town_event_receipts ORDER BY rowid DESC LIMIT 1',
    );
    if (coolingDown(last, clock, townAt, wallAt)) return;
    const { count } = await db.get('SELECT COUNT(*) AS count FROM town_event_receipts WHERE town_day=?', [day]);
    if (count >= dailyLimit) return;
    for (const { eventId, site, people } of ready.sort((a, b) => a.since - b.since)) {
      if (await db.get('SELECT event_id FROM town_event_receipts WHERE event_id=?', [eventId])) continue;
      const names = await readEventData(() => residentNames(people.map(({ id }) => id)));
      if (!names) continue;
      const participants = people.map(({ id, generation }) => {
        const resident = names.get(id);
        return resident?.generation === generation ? displayName(resident.name) : '';
      });
      if (!participants.every(Boolean)) continue;
      if (!(await eventsEnabled())) {
        overlapping.clear();
        return;
      }
      const template = site.templates[Number.parseInt(eventId.slice(0, 2), 16) % site.templates.length];
      await db.transaction([
        {
          sql: 'INSERT INTO town_event_receipts(event_id, town_day, town_at, wall_at, clock_revision) VALUES(?,?,?,?,?)',
          params: [eventId, day, townAt, wallAt, clock.revision],
        },
        {
          sql: 'INSERT INTO town_event_log(event_id, scene, summary_zh, summary_en) VALUES(?,?,?,?)',
          params: [eventId, site.scene, template[0](...participants), template[1](...participants)],
        },
        ...people.map(({ id, generation }, index) => ({
          sql: 'INSERT INTO town_event_people(event_id, character_id, resident_generation, name) VALUES(?,?,?,?)',
          params: [eventId, id, generation, participants[index]],
        })),
      ]);
      return;
    }
  }

  return {
    observe,
    reset,
    async recent(id, generation) {
      const rows = await readEventData(() => db.all(
        'SELECT e.summary_zh, r.town_at FROM town_event_people p '
        + 'JOIN town_event_log e USING(event_id) JOIN town_event_receipts r USING(event_id) '
        + 'WHERE p.character_id=? AND p.resident_generation=? ORDER BY r.rowid DESC LIMIT 2',
        [id, generation],
      ));
      return (rows ?? []).map(({ summary_zh, town_at }) => clockLabel.format(town_at) + ' · ' + summary_zh);
    },
    async list() {
      const rows = await db.all(
        'SELECT e.event_id, e.scene, e.summary_zh, e.summary_en, r.town_at '
        + 'FROM town_event_log e JOIN town_event_receipts r USING(event_id) ORDER BY r.rowid DESC LIMIT ?',
        [logLimit],
      );
      if (!rows.length) return [];
      const people = await db.all(
        'SELECT event_id, character_id AS characterId, resident_generation AS residentGeneration, name '
        + 'FROM town_event_people WHERE event_id IN (SELECT value FROM json_each(?)) ORDER BY character_id',
        [JSON.stringify(rows.map(({ event_id }) => event_id))],
      );
      return rows.map(({ event_id, scene, summary_zh, summary_en, town_at }) => ({
        eventId: event_id,
        scene,
        occurredAt: town_at,
        summaryText: summary_zh,
        summaryTextEn: summary_en,
        participants: people.filter((person) => person.event_id === event_id)
          .map(({ event_id: _eventId, ...person }) => person),
      }));
    },
    async clear() {
      await db.run('DELETE FROM town_event_log', []);
    },
  };
}
