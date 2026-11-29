import { seatKey } from './life-geometry.mjs';

function keysFor(scene, point, residence, residentId, generation) {
  if (!point) return undefined;
  const key = seatKey(scene, point);
  if (!key) return undefined;
  if (scene !== 'home') return `${scene}:${key}`;
  const owner = residence?.characterId ?? residentId;
  const homeGeneration = residence?.generation ?? generation;
  return `${scene}:${owner}:${homeGeneration}:${key}`;
}

export function seatAvailability(roles, actorId) {
  const claims = new Map();
  const ordered = [...roles.entries()].sort(([first], [second]) => first.localeCompare(second));
  function claim(key, id) {
    if (key && !claims.has(key)) claims.set(key, id);
  }

  for (const [id, role] of ordered) {
    const { scene, point, motion, residence } = role.snapshot;
    if (!motion) claim(keysFor(scene, point, residence, id, role.generation), id);
  }
  for (const [id, role] of ordered) {
    const { requested, goal } = role.checkpoint ?? {};
    if (role.snapshot.paused) continue;
    const target = requested ?? goal;
    if (target) claim(keysFor(target.scene, target.point, target.residence, id, role.generation), id);
  }

  return (scene, point, residence) => {
    const key = keysFor(scene, point, residence, actorId, roles.get(actorId)?.generation);
    return !claims.has(key) || claims.get(key) === actorId;
  };
}
