function link(graph, from, to) {
  const neighbors = graph.get(from);
  if (neighbors) neighbors.push(to);
  else graph.set(from, [to]);
}

export function findWalk(edges, start, finish) {
  if (start === finish) return [];
  const graph = new Map();
  for (const [from, to] of edges) {
    link(graph, from, to);
    link(graph, to, from);
  }
  const previous = new Map([[start, null]]);
  const queue = [start];
  for (let index = 0; index < queue.length && !previous.has(finish); index++) {
    const point = queue[index];
    for (const neighbor of graph.get(point) ?? []) {
      if (previous.has(neighbor)) continue;
      previous.set(neighbor, point);
      queue.push(neighbor);
    }
  }
  if (!previous.has(finish)) throw new Error(`No walking route from ${start} to ${finish}`);
  const points = [];
  for (let point = finish; point !== start; point = previous.get(point)) points.push(point);
  return points.reverse();
}

export function nextStop(locations, current, destination, from = locations[current].visit) {
  if (current === destination) return { point: locations[current].visit };

  const seen = new Set([current]);
  const queue = [{ scene: current }];
  for (let index = 0; index < queue.length; index++) {
    const { scene, first } = queue[index];
    for (const neighbor of Object.keys(locations[scene].doors)) {
      if (seen.has(neighbor)) continue;
      const next = first ?? neighbor;
      if (neighbor === destination) {
        const [door] = locations[current].doors[next]
          .map(({ point }) => ({ point, distance: findWalk(locations[current].edges, from, point).length }))
          .sort((a, b) => a.distance - b.distance);
        return { point: door.point, next };
      }
      seen.add(neighbor);
      queue.push({ scene: neighbor, first: next });
    }
  }
  throw new Error(`No scene route from ${current} to ${destination}`);
}

export function getPortal(markers, point, expectedScene) {
  const marker = markers.get(point);
  if (
    marker?.connection_ready === false ||
    marker?.target_scene !== expectedScene ||
    typeof marker.arrival_point !== 'string'
  ) {
    throw new Error(`The doorway ${point} is disconnected`);
  }
  return marker.arrival_point;
}
