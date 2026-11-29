import assert from 'node:assert/strict';
import test from 'node:test';
import { makeTownJourney } from '../plugin/journey.mjs';
import { seatAvailability } from '../plugin/life-occupancy.mjs';
import { makePreferences } from '../plugin/routine.mjs';
import { createTownClock } from '../plugin/town-clock.mjs';
import { activityCatalog } from '../plugin/town-state.mjs';

const local = (hour, minute, second = 0) => new Date(2026, 10, 26, hour, minute, second).getTime();
const home = { scene: 'home', point: 'home_idle', activity: 'idle' };
const order = { scene: 'restaurant', point: 'restaurant_middle_table', activity: 'eating_at_restaurant' };
const preference = { ...makePreferences('resident-a'), outing: 0 };

test('manual activities reject a closed venue and a trip that would arrive after lunch service', () => {
  for (const at of [local(14, 29, 59), local(14, 30), local(16, 59, 59)]) {
    const journey = makeTownJourney(home, at, { life: true, preference });
    const result = journey.setAction(order, at);
    assert.equal(result.status, 'closed');
    assert.equal(result.snapshot.scene, 'home');
    assert.equal(journey.checkpoint().requested, undefined);
  }
});

test('a cafe trip misses admission when the town clock changes before arrival', () => {
  const at = local(20, 25);
  const target = { scene: 'cafe', point: 'order_at_counter', activity: 'browsing_cafe' };
  const journey = makeTownJourney(home, at, { life: true, preference });
  assert.equal(journey.setAction(target, at).status, 'accepted');
  const clock = createTownClock({ mode: 'virtual', revision: 1, wallAnchor: at, townAnchor: local(20, 31) });
  const restored = makeTownJourney(null, at, {
    life: true, preference, checkpoint: journey.checkpoint(), townClock: clock,
  });
  assert.equal(restored.read(at).destination, 'cafe');
  const state = restored.read(at + 20_000);
  assert.notEqual(state.scene, 'cafe');
  assert.notEqual(state.destination, 'cafe');
});

test('a request made on a crosswalk first accounts for reaching the far curb', () => {
  const at = local(20, 29, 56);
  const startsNorth = { scene: 'street_corner', point: 'north_crosswalk', activity: 'idle' };
  const target = { scene: 'cafe', point: 'order_at_counter', activity: 'browsing_cafe' };
  const direct = makeTownJourney(startsNorth, at, { life: true, preference });
  assert.equal(direct.setAction(target, at).status, 'accepted');
  const crossing = makeTownJourney(startsNorth, at, { life: true, preference });
  crossing.setAction(home, at);
  assert.equal(crossing.checkpoint().crosswalkExit, 'south_crosswalk');
  assert.equal(crossing.setAction(target, at).status, 'closed');
  assert.equal(crossing.read(at).destination, 'home');
});

test('outside points remain accessible and the last admission only applies outside', () => {
  const outside = { scene: 'cinema', point: 'cinema_forecourt_meet', activity: 'daily_cinema_forecourt_meet' };
  const afterClose = local(23, 1);
  const walk = makeTownJourney(home, afterClose, { life: true, preference });
  assert.equal(walk.setAction(outside, afterClose).status, 'accepted');
  assert.equal(walk.read(afterClose + 90_000).activity, outside.activity);

  const at = local(22, 31);
  const tread = { scene: 'gym', point: 'gym_treadmill', activity: 'gym_running' };
  const inside = makeTownJourney({ scene: 'gym', point: 'gym_main_aisle', activity: 'idle' }, at, { life: true, preference });
  assert.equal(inside.setAction(tread, at).status, 'accepted');
  const entrance = makeTownJourney({ scene: 'gym', point: 'gym_entrance', activity: 'idle' }, at, { life: true, preference });
  assert.equal(entrance.setAction(tread, at).status, 'closed');

  const forecourt = makeTownJourney({ scene: 'cinema', point: 'cinema_forecourt', activity: 'idle' }, at, { life: true, preference });
  assert.equal(forecourt.setAction({ scene: 'cinema', point: 'cinema_watch', activity: 'watching_film' }, at).status, 'closed');
});

test('a meal in progress finishes after closing and a resumed resident leaves a closed venue', () => {
  const at = local(14, 28);
  const seated = { scene: order.scene, point: order.point, activity: 'idle' };
  const journey = makeTownJourney(seated, at, { life: true, preference });
  assert.equal(journey.setAction(order, at).status, 'started');
  assert.equal(journey.read(at).nextAt, local(14, 30));
  assert.equal(journey.read(local(14, 30)).activity, order.activity);
  const end = journey.checkpoint().stay.endsAt;
  assert.equal(end, local(14, 32));
  assert.equal(journey.read(end).destination, 'home');

  const paused = makeTownJourney(seated, at, { life: true, preference });
  paused.setAction(order, at);
  paused.setPaused(true, local(14, 29));
  assert.equal(paused.read(local(15, 0)).paused, true);
  assert.equal(paused.setPaused(false, local(15, 0)).destination, 'home');
});

test('a stay does not carry across closed hours, even after a clock change or upgrade restart', () => {
  const at = local(14, 29);
  const seated = { scene: order.scene, point: order.point, activity: 'idle' };
  const started = makeTownJourney(seated, at, { preference, life: true });
  started.setAction(order, at);
  const virtual = createTownClock({ mode: 'virtual', revision: 1, wallAnchor: at, townAnchor: local(17, 5) });
  const changed = makeTownJourney(null, at, {
    preference, life: true, checkpoint: started.checkpoint(), townClock: virtual,
  });
  assert.equal(changed.read(at).destination, 'home');

  const old = makeTownJourney(seated, at, { preference });
  old.setAction(order, at);
  const reopen = local(17, 5);
  const restarted = makeTownJourney(null, reopen, { preference, life: true, checkpoint: old.checkpoint(), restart: true });
  assert.equal(restarted.read(reopen).destination, 'home');

  const clock = createTownClock({ mode: 'virtual', revision: 1, wallAnchor: at, townAnchor: at });
  const fast = makeTownJourney(seated, at, { preference, life: true, townClock: clock });
  const state = fast.setAction(order, at).snapshot;
  assert.equal(state.nextAt, at + 6_000);
  assert.equal(fast.read(at + 18_000).destination, 'home');
});

test('seat claims prefer the confirmed occupant and choose a different activity point', () => {
  const at = local(12, 0);
  const activity = activityCatalog.browsing_produce;
  const target = { scene: activity.scene, point: activity.point, activity: 'browsing_produce' };
  const occupant = { snapshot: target, checkpoint: {} };
  const reserver = { snapshot: home, checkpoint: { goal: target } };
  const roles = new Map([['a', reserver], ['z', occupant]]);
  assert.equal(seatAvailability(roles, 'z')(target.scene, target.point), true);
  assert.equal(seatAvailability(roles, 'a')(target.scene, target.point), false);

  const journey = makeTownJourney(home, at, {
    life: true, preference, seatAvailable: seatAvailability(roles, 'a'),
  });
  assert.equal(journey.setAction(target, at).status, 'accepted');
  const chosen = journey.checkpoint().goal.point;
  assert.notEqual(chosen, target.point);
  assert.ok(activity.points.includes(chosen));
});

test('a second convenience store customer uses the second documented queue position', () => {
  const at = local(23, 0);
  const id = 'service_convenience_store_queue_checkout';
  const activity = activityCatalog[id];
  const [first, second] = activity.points;
  assert.equal(second, 'convenience_checkout_wait_b');
  const target = { scene: activity.scene, point: first, activity: id };
  const occupants = new Map([['first', { snapshot: target }]]);
  const journey = makeTownJourney(home, at, {
    life: true, preference, seatAvailable: seatAvailability(occupants, 'second'),
  });
  assert.equal(journey.setAction(target, at).status, 'accepted');
  assert.equal(journey.checkpoint().goal.point, second);
});

test('a restored duplicate seat is released and separate homes keep independent seats', () => {
  const at = local(12, 0);
  const target = { scene: 'supermarket', point: 'browse_produce', activity: 'browsing_produce' };
  const journey = makeTownJourney({ ...target, activity: 'idle' }, at, { life: true, preference });
  journey.setAction(target, at);
  const checkpoint = journey.checkpoint();
  const role = { snapshot: journey.read(at), checkpoint };
  const roles = new Map([['a', role], ['b', role]]);
  const loaded = makeTownJourney(null, at + 1000, {
    checkpoint, restart: true, life: true, preference, seatAvailable: seatAvailability(roles, 'b'),
  });
  assert.notEqual(loaded.read(at + 1000).activity, target.activity);
  assert.notEqual(loaded.checkpoint().goal.point, target.point);

  const beds = new Map([['a', { generation: 1, snapshot: { ...home, point: 'home_bed' } }]]);
  const available = seatAvailability(beds, 'b');
  assert.equal(available('home', 'home_bed'), true);
  assert.equal(available('home', 'home_bed', { characterId: 'a', generation: 1 }), false);
  assert.equal(available('home', 'home_bed', { characterId: 'a', generation: 2 }), true);

  const checkouts = new Map([['a', { snapshot: { scene: 'shop', point: 'shop_checkout_counter' } }]]);
  const checkCheckout = seatAvailability(checkouts, 'b');
  assert.equal(checkCheckout('shop', 'shop_checkout_counter'), false);
  assert.equal(checkCheckout('convenience_store', 'checkout'), true);
});
