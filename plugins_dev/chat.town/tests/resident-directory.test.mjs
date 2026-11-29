import assert from 'node:assert/strict';
import test from 'node:test';
import { projectResidentDirectory } from '../plugin/resident-directory.mjs';

function prepare(entries) {
  const roles = new Map();
  const names = new Map();
  for (const [id, name = id, snapshot, generation = 1] of entries) {
    roles.set(id, { generation, snapshot });
    if (name !== null) names.set(id, { generation, name });
  }
  const projectState = (_id, role) => role.snapshot;
  return { roles, names, query: (request, project = projectState) =>
    projectResidentDirectory(roles, names, request, 5, project) };
}

test('resident directory keeps a bounded preview and pages large groups and global name searches', () => {
  const atCafe = { scene: 'cafe', point: 'order_at_counter', activity: 'idle' };
  const { roles, query } = prepare([
    ['selected', 'Current resident', atCafe],
    ['hidden', null, atCafe],
    ...Array.from({ length: 250 }, (_, index) => [`id-${index + 1}`, `Guest ${index + 1}`, atCafe]).reverse(),
  ]);
  let projected = 0;
  const preview = query({ characterId: 'selected', language: 'en' }, (_id, role) => {
    projected++;
    return role.snapshot;
  });
  assert.equal(preview.revision, 5);
  assert.equal(preview.total, 250);
  assert.equal(preview.nearbyCount, 250);
  assert.deepEqual(preview.groups, [{ id: 'cafe', count: 250 }]);
  assert.equal(preview.matchCount, 250);
  assert.deepEqual(preview.rows.map(({ name }) => name), ['Guest 1', 'Guest 2', 'Guest 3', 'Guest 4']);
  assert.equal(projected, 4);

  const page = query({ characterId: 'selected', group: 'cafe', page: 1, language: 'en' });
  assert.equal(page.rows.length, 24);
  assert.equal(page.rows[0].name, 'Guest 25');
  assert.equal(page.rows.at(-1).name, 'Guest 48');
  const search = query({ characterId: 'selected', group: 'home', query: ' ＧＵＥＳＴ ２５０ ', language: 'en' });
  assert.equal(search.matchCount, 1);
  assert.equal(search.rows[0].characterId, 'id-250');

  for (let index = 1; index <= 20; index++) roles.delete(`id-${index}`);
  const lastPage = query({ characterId: 'selected', group: 'nearby', page: 10 });
  assert.equal(lastPage.page, 9);
  assert.equal(lastPage.rows.length, 14);
});

test('the same residence uses the home owner and generation and travel tracks actual location', () => {
  const atHome = { scene: 'home', point: 'home_idle', activity: 'idle' };
  const visit = (characterId, generation = 1) => ({
    ...atHome, residence: { characterId, generation },
  });
  const crossing = {
    scene: 'street_corner', point: 'south_crosswalk', activity: 'crossing',
    destination: 'supermarket', paused: true,
  };
  const { query } = prepare([
    ['guest', 'Current guest', visit('host', 2)],
    ['host', 'House owner', atHome, 2],
    ['visitor', 'Second guest', visit('host', 2)],
    ['stale-guest', 'Former guest', visit('host')],
    ['other', 'Other homeowner', atHome],
    ['traveler', 'Traveler', crossing],
  ]);

  const followed = query({ characterId: 'guest', group: 'nearby' });
  assert.equal(followed.nearbyCount, 2);
  assert.deepEqual(new Set(followed.rows.map(({ characterId }) => characterId)), new Set(['host', 'visitor']));
  assert.equal(query({ characterId: 'guest', scene: 'home' }).nearbyCount, 0);
  assert.equal(query({ characterId: null }).nearbyCount, 0);

  const publicView = query({ characterId: 'guest', scene: 'street_corner', group: 'travel' });
  assert.equal(publicView.nearbyCount, 1);
  assert.deepEqual(publicView.groups, [{ id: 'home', count: 4 }, { id: 'travel', count: 1 }]);
  assert.deepEqual(publicView.rows, [{
    characterId: 'traveler', name: 'Traveler', nearby: true, state: crossing,
  }]);
  assert.deepEqual(query({ characterId: 'guest', group: 'supermarket' }).rows, []);
});
