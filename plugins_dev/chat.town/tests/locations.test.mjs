import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { guestAreas } from '../plugin/life-guest-data.mjs';
import { approachPoint, pointFor, seatKey } from '../plugin/life-geometry.mjs';
import { staffData } from '../plugin/life-staff-data.mjs';
import { destinationOrder, locations } from '../plugin/locations.mjs';
import { navigation } from '../plugin/navigation.mjs';
import { findWalk, getPortal, nextStop } from '../plugin/routes.mjs';

async function assetMarkers(id) {
  const payload = await readFile(new URL(`../plugin/assets/${id}.glb`, import.meta.url));
  assert.equal(payload.toString('ascii', 0, 4), 'glTF');
  const jsonEnd = 20 + payload.readUInt32LE(12);
  const { nodes } = JSON.parse(payload.toString('utf8', 20, jsonEnd));
  const points = new Map();
  for (const { extras } of nodes) {
    if (extras?.scene_id !== id || !extras.point_id) continue;
    assert.equal(points.has(extras.point_id), false, `duplicate ${id}/${extras.point_id}`);
    points.set(extras.point_id, extras);
  }
  return points;
}

test('each pair of locations connects through its entrance and an accessible visit point', async () => {
  const markers = new Map(
    await Promise.all(destinationOrder.map(async (id) => [id, await assetMarkers(id)])),
  );
  for (const start of destinationOrder) {
    const visit = locations[start].visit;
    assert.ok(markers.get(start).has(visit));
    for (const [from, to] of locations[start].baseEdges) {
      assert.ok(markers.get(start).has(from), `missing route marker ${start}/${from}`);
      assert.ok(markers.get(start).has(to), `missing route marker ${start}/${to}`);
    }
    for (const destination of destinationOrder) {
      let current = start;
      let position = visit;
      const seen = new Set();
      while (current !== destination) {
        assert.ok(!seen.has(current), `${start} → ${destination} looped through ${current}`);
        seen.add(current);
        const { point, next } = nextStop(locations, current, destination, position);
        findWalk(locations[current].edges, position, point);
        position = getPortal(markers.get(current), point, next);
        assert.ok(markers.get(next).has(position), `missing ${next}/${position}`);
        current = next;
      }
      findWalk(locations[destination].edges, position, locations[destination].visit);
    }
  }
});

test('published guest positions are reachable and keep real seat approaches', () => {
  assert.deepEqual(Object.keys(guestAreas), destinationOrder);
  for (const scene of destinationOrder) {
    const { edges, visit, baseEdges } = locations[scene];
    assert.deepEqual(edges.slice(0, baseEdges.length), baseEdges);
    for (const { id, kind } of guestAreas[scene]) {
      const route = findWalk(edges, visit, id);
      assert.ok(route.every((point) => pointFor(scene, point)), `${scene}/${id} has a missing marker`);
      const point = pointFor(scene, id);
      assert.ok(point?.position.every(Number.isFinite), `${scene}/${id} has an invalid position`);
      assert.ok(point.facing >= 0 && point.facing < 360, `${scene}/${id} has an invalid bearing`);
      assert.ok(seatKey(scene, id), `${scene}/${id} has no occupancy key`);
      if (kind !== 'seat') continue;
      const approach = approachPoint(scene, id);
      assert.equal(route.at(-2) ?? visit, approach, `${scene}/${id} has no separate approach`);
      assert.notDeepEqual(pointFor(scene, approach).position, point.position);
    }
  }
  assert.equal(seatKey('home', 'home_sofa_tv'), seatKey('home', 'home_sofa'));
  assert.equal(seatKey('cafe', 'cafe_counter_order'), seatKey('cafe', 'order_at_counter'));
  assert.notEqual(seatKey('home', 'home_sofa_center'), seatKey('home', 'home_sofa_far'));
  assert.equal(seatKey('street_corner', 'crosswalk_road_north'), undefined);
  assert.deepEqual(pointFor('home', 'home_sofa').position, navigation.home.home_sofa.position);
});

test('service approaches add public branches without introducing passages through staff areas', () => {
  for (const scene of destinationOrder) {
    const { baseEdges, edges, visit } = locations[scene];
    const linked = new Set([visit, ...baseEdges.flat()]);
    for (const [from, to] of edges.slice(baseEdges.length)) {
      assert.ok(linked.has(from), `${scene}/${from} must attach to the public graph`);
      assert.ok(!linked.has(to), `${scene}/${to} must not shorten an existing public route`);
      linked.add(to);
    }
    for (const [id, point] of Object.entries(staffData[scene]?.points ?? {})) {
      if (point.use === 'staff') {
        assert.ok(!linked.has(id), `${scene}/${id} is a staff-only stop`);
      } else if (point.use !== 'turn') {
        assert.ok(linked.has(id), `${scene}/${id} is not reachable by a visitor`);
      }
    }
  }
});

test('the home route crosses the main street and both shops use the second crossing', () => {
  const { edges } = locations.street_corner;
  for (const shop of ['enter_bakery', 'enter_supermarket']) {
    const route = findWalk(edges, 'from_home', shop);
    assert.equal(route[0], 'home_door_bypass');
    const crossings = route.filter((point) => point.includes('road_'));
    assert.deepEqual(crossings, [
      'crosswalk_road_south',
      'crosswalk_road_north',
      'side_crosswalk_road_west',
      'side_crosswalk_road_east',
    ]);
  }
});

test('disconnected walking points and disabled doors fail without a route', () => {
  assert.throws(() => findWalk([['from', 'aisle']], 'from', 'finish'), /No walking route/);
  const markers = new Map([
    ['door', { connection_ready: false, target_scene: 'shop', arrival_point: 'from_street' }],
  ]);
  assert.throws(() => getPortal(markers, 'door', 'shop'), /disconnected/);
});
