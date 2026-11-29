import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import test from 'node:test';
import { isTownOpen } from '../plugin/life-hours.mjs';
import { staffData } from '../plugin/life-staff-data.mjs';
import { onDutyStaff, staffRoster } from '../plugin/life-staff.mjs';
import { navigation } from '../plugin/navigation.mjs';
import { staffPortrait } from '../plugin/staff-portraits.mjs';
import { changeTownClock, realTownClock } from '../plugin/town-clock.mjs';

const monday = (hour, minute, second = 0) => new Date(2026, 10, 30, hour, minute, second).getTime();
const read = (scene, hour, minute, second) =>
  onDutyStaff(scene, realTownClock, monday(hour, minute, second));

test('keeps documented scene and resident counts and resolvable endpoints', () => {
  const people = Object.values(staffRoster).flatMap((jobs) => jobs.flatMap(({ workers }) => workers));
  assert.equal(people.length, 37);
  assert.equal(new Set(people.map(({ id }) => id)).size, 37);
  assert.equal(Object.keys(staffRoster).length, 17);
  assert.deepEqual(Object.keys(staffData), Object.keys(staffRoster));
  for (const [scene, { points, staffRoutes, guestRoutes }] of Object.entries(staffData)) {
    for (const { point, alternate } of staffRoster[scene]) {
      assert.equal(points[point]?.use, 'staff');
      if (alternate) assert.equal(points[alternate]?.use, 'staff');
    }
    for (const route of [...staffRoutes, ...guestRoutes]) {
      for (const id of route) {
        assert.ok(points[id] || navigation[scene][id], scene + '/' + id);
      }
    }
    for (const route of guestRoutes) {
      assert.ok(route.every((id) => points[id]?.use !== 'staff'), scene);
    }
    for (const { position, use, facing, activityName, modelPoint } of Object.values(points)) {
      assert.ok(position.length === 3 && position.every(Number.isFinite));
      if (use !== 'turn') {
        assert.ok(facing >= 0 && facing < 360);
        assert.ok(activityName.zh && activityName.en);
      }
      if (modelPoint) assert.ok(navigation[scene][modelPoint], scene + '/' + modelPoint);
    }
  }
});

test('staff portraits cover the roster and every image is included in the plugin', async () => {
  const base = new URL('../plugin/', import.meta.url);
  const manifest = JSON.parse(await readFile(new URL('limea.plugin.json', base), 'utf8'));
  assert.ok(manifest.resources.includes('staff-portraits.mjs'));
  const artwork = new Set();
  for (const [scene, jobs] of Object.entries(staffRoster)) {
    const faces = new Set();
    for (const { id } of jobs.flatMap(({ workers }) => workers)) {
      const portrait = staffPortrait('town-staff:' + id, base);
      assert.ok(portrait, id);
      assert.ok(!faces.has(portrait.avatar), scene + '/' + id);
      faces.add(portrait.avatar);
      artwork.add(portrait.avatar);
      artwork.add(portrait.accessory);
    }
  }
  assert.equal(artwork.size, 12);
  for (const url of artwork) {
    assert.ok(url.startsWith(base.href));
    assert.ok(manifest.resources.includes(url.slice(base.href.length)), url);
    await access(new URL(url));
  }
  assert.equal(staffPortrait('card:cheng-zhou', base), undefined);
  assert.equal(staffPortrait('town-staff:constructor', base), undefined);
});

test('covers all 17 sites without overlapping shifts or losing coverage', () => {
  const start = monday(0, 0);
  for (let offset = 0; offset < 7 * 24 * 60; offset += 1) {
    const now = start + offset * 60_000;
    for (const scene of Object.keys(staffRoster)) {
      const staff = onDutyStaff(scene, realTownClock, now);
      const open = isTownOpen(scene, now, { admission: false });
      const expected = scene === 'restaurant'
        ? open ? 2 : isTownOpen(scene, now + 30 * 60_000, { admission: false }) ? 1 : 0
        : Number(open);
      assert.equal(staff.length, expected, scene + ' ' + new Date(now).toISOString());
      assert.equal(new Set(staff.map(({ point }) => point)).size, staff.length);
    }
  }
});

test('switches the convenience store shifts at the three exact boundaries', () => {
  for (const [hour, minute, id] of [
    [5, 59, 'jiang-ye'], [6, 0, 'xu-chen'], [13, 59, 'xu-chen'], [14, 0, 'meng-he'],
    [21, 59, 'meng-he'], [22, 0, 'jiang-ye'],
  ]) {
    assert.deepEqual(read('convenience_store', hour, minute).map(({ characterId }) => characterId), [
      'town-staff:' + id,
    ]);
  }
  const first = monday(5, 59);
  const clock = changeTownClock(realTownClock, 'virtual', first);
  assert.equal(onDutyStaff('convenience_store', clock, first + 5_999)[0].name, '江夜');
  assert.equal(onDutyStaff('convenience_store', clock, first + 6_000)[0].name, '许晨');
});

test('front of house meets the chef across the kitchen pass during both meal services', () => {
  assert.deepEqual(read('restaurant', 10, 30).map(({ point }) => point), ['restaurant_kitchen_prep']);
  assert.deepEqual(read('restaurant', 11, 17).map(({ point }) => point), [
    'restaurant_pickup_left', 'restaurant_chef_pass',
  ]);
  assert.deepEqual(read('restaurant', 14, 30), []);
  assert.deepEqual(read('restaurant', 16, 30).map(({ point }) => point), ['restaurant_kitchen_prep']);
  assert.deepEqual(read('restaurant', 17, 17).map(({ point }) => point), [
    'restaurant_pickup_left', 'restaurant_chef_pass',
  ]);
  assert.deepEqual(read('restaurant', 22, 0), []);
});

test('uses the same pet store worker inside the shop and in the yard', () => {
  const [shop] = read('pet_store', 10, 25);
  const [yard] = read('pet_store', 10, 45);
  assert.equal(yard.characterId, shop.characterId);
  assert.equal(shop.point, 'pet_staff_counter');
  assert.equal(yard.point, 'pet_staff_yard');
  assert.equal(read('pet_store', 12, 0)[0].point, 'pet_staff_counter');
  assert.equal(read('pet_store', 17, 30)[0].point, 'pet_staff_counter');
});

test('ticketing turns into departure directions after last admission', () => {
  for (const [scene, hour, minute, lastHour, lastMinute] of [
    ['cinema', 21, 30, 23, 0], ['amusement_park', 18, 30, 19, 0],
  ]) {
    const [worker] = read(scene, hour, minute, 30);
    assert.equal(worker.activityName.zh, '正在指引离场');
    assert.deepEqual(read(scene, lastHour, lastMinute), []);
  }
});

test('returns walk timings in real time when the shared clock is accelerated', () => {
  const base = monday(6, 0);
  const clock = changeTownClock(realTownClock, 'virtual', base);
  const wall = base + 24 * 6_000;
  const [worker] = onDutyStaff('convenience_store', clock, wall);
  assert.equal(worker.point, 'cashier_station');
  assert.equal(worker.motion.from, worker.point);
  assert.equal(worker.motion.to, 'convenience_staff_hot_food');
  assert.equal(worker.motion.startsAt, wall);
  assert.ok(worker.motion.endsAt - wall > 500);
  const [restocking] = onDutyStaff('convenience_store', clock, worker.motion.endsAt);
  assert.equal(restocking.point, worker.motion.to);
  assert.equal(restocking.motion, undefined);
});
