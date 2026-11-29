import { expandedActivities } from './expanded-locations.mjs';
import { guestLayout } from './life-guest-data.mjs';
import { staffData } from './life-staff-data.mjs';
import { navigation } from './navigation.mjs';

const originalSlots = {
  home: ['home_breakfast', 'home_sofa', 'home_bed', 'home_balcony', 'home_computer'],
  supermarket: ['browse_produce'],
  park: ['park_lookout'],
  cafe: ['order_at_counter'],
  bakery: ['browse_bread'],
  shop: ['shop_sofa'],
};

const geometry = Object.fromEntries(Object.entries(guestLayout).map(([scene, areas]) => {
  const points = {};
  const edges = [];
  const slots = Object.fromEntries((originalSlots[scene] ?? []).map((id) => [id, id]));
  const approaches = {};
  const staff = staffData[scene];
  for (const { scene: activityScene, point } of Object.values(expandedActivities)) {
    if (activityScene === scene) slots[point] = point;
  }
  for (const rows of Object.values(areas)) {
    for (const [id, position, facing, kind, , anchor, path = [], shared = id] of rows) {
      points[id] = { position, facing };
      slots[id] = shared;
      let previous = anchor;
      for (const [index, xyz] of path.entries()) {
        const turn = `life_${id}_${index + 1}`;
        points[turn] = { position: xyz };
        edges.push([previous, turn]);
        previous = turn;
      }
      if (previous !== id) edges.push([previous, id]);
      if (previous !== id) {
        approaches[id] = previous;
        if (kind === 'seat' && shared !== previous && slots[shared] === shared && !(shared in approaches)) {
          approaches[shared] = previous;
        }
      }
    }
  }
  for (const [id, { position, facing, use, seatId, modelPoint }] of Object.entries(staff?.points ?? {})) {
    const guest = points[id];
    const modelPosition = navigation[scene]?.[modelPoint]?.position;
    points[id] = { position: modelPosition ?? guest?.position ?? position, ...(facing === undefined ? {} : { facing }) };
    if (use === 'turn' || use === 'staff') continue;
    const equivalent = Object.keys(slots).find((key) => {
      const other = points[key]?.position ?? navigation[scene]?.[key]?.position;
      return other && Math.hypot(...points[id].position.map((value, index) => value - other[index])) <= 0.08;
    });
    slots[id] = seatId ?? slots[id] ?? slots[equivalent] ?? id;
  }
  for (const path of staff?.guestRoutes ?? []) {
    for (let index = 1; index < path.length; index += 1) {
      approaches[path[index]] ??= path[index - 1];
    }
  }
  return [scene, { points, edges, slots, approaches }];
}));

// Supplemental points use the same scene coordinates as the model. Shipped model points
// keep their exact positions and portal metadata. The overlay only adds display bearing.
export function supplementalPoints(scene) {
  return geometry[scene]?.points ?? {};
}

export function pointFor(scene, id) {
  const point = supplementalPoints(scene)[id];
  const modelPoint = navigation[scene]?.[id];
  return modelPoint ? { ...point, ...modelPoint } : point;
}

export function guestEdges(scene, baseEdges = []) {
  const edges = [...(geometry[scene]?.edges ?? [])];
  const linked = new Set([...baseEdges.flat(), ...edges.flat()]);
  for (const path of staffData[scene]?.guestRoutes ?? []) {
    for (const [index, point] of path.entries()) {
      if (index === 0 || linked.has(point)) continue;
      edges.push([path[index - 1], point]);
      linked.add(point);
    }
  }
  return edges;
}

export function seatKey(scene, id) {
  const slots = geometry[scene]?.slots;
  const seen = new Set();
  let key = slots?.[id];
  while (key && slots[key] && slots[key] !== key && !seen.has(key)) {
    seen.add(key);
    key = slots[key];
  }
  return key;
}

export function approachPoint(scene, id) {
  return geometry[scene]?.approaches[id];
}
