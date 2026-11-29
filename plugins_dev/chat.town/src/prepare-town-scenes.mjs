import { mkdtemp, readFile, rename, rm, rmdir, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { Vector3 } from 'three';
import { destinationOrder, locations } from '../plugin/locations.mjs';
import { markerNavigation, modelNodes, parseGlb } from './generate-navigation.mjs';
import { prepareSceneModel } from './prepare-scene-models.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const drafts = join(root, 'local-assets', 'scene-drafts');
const output = join(root, 'plugin', 'assets');
const originals = {
  home: 'home/home-runtime.glb',
  street_corner: 'street-corner/limea-town-street-corner-apartment.glb',
  cafe: 'cafe/limea-town-cafe-interior-linked.glb',
  park: 'park/limea-town-park-linked.glb',
  bakery: 'bakery/limea-town-bakery-linked.glb',
  shop: 'furniture-store/limea-town-furniture-store-linked.glb',
};

function bakeMarkers(original, scene) {
  const { asset, baseEdges, markers, doors, visit } = locations[scene];
  const required = new Set([visit, ...baseEdges.flat()]);
  const points = markerNavigation(original, scene);
  const overridden = new Map(Object.entries(markers ?? {}));
  modelNodes(original, (node, transform) => {
    const point = node.extras?.point_id ?? node.name;
    if (!required.has(point) || overridden.has(point) || points.has(point)) return;
    points.set(point, { position: new Vector3().setFromMatrixPosition(transform).toArray() });
  });
  for (const [point, position] of overridden) points.set(point, { ...points.get(point), position });
  for (const point of required) {
    if (!points.has(point)) throw new Error(`Source is missing ${scene}/${point}`);
  }
  for (const [next, portals] of Object.entries(doors)) {
    for (const { point, arrival } of portals) {
      const marker = points.get(point);
      if (!marker) throw new Error(`Missing door ${scene}/${point}`);
      // Drafts may still point at the pre-expansion street. Existing shipped markers are checked.
      if (!asset && ((marker.target_scene && marker.target_scene !== next) ||
          (marker.arrival_point && marker.arrival_point !== arrival))) {
        throw new Error(`Door metadata conflicts with the route for ${scene}/${point}`);
      }
      Object.assign(marker, { target_scene: next, arrival_point: arrival, connection_ready: true });
    }
  }
  return points;
}

function writeMarkers(payload, document, scene, markers) {
  for (const node of document.nodes) {
    if (node.extras?.scene_id === scene && node.extras.point_id) {
      delete node.extras.scene_id;
      delete node.extras.point_id;
    }
  }
  const roots = document.scenes[document.scene ?? 0].nodes;
  for (const [point, { position, ...connection }] of markers) {
    roots.push(document.nodes.length);
    document.nodes.push({
      name: point,
      translation: position.map((value) => Number(value.toFixed(6))),
      extras: { scene_id: scene, point_id: point, ...connection },
    });
  }

  const body = Buffer.from(JSON.stringify(document));
  const size = Math.ceil(body.length / 4) * 4;
  const oldJsonEnd = 20 + payload.readUInt32LE(12);
  const result = Buffer.alloc(20 + size + payload.length - oldJsonEnd, 0x20);
  payload.copy(result, 0, 0, 20);
  result.writeUInt32LE(result.length, 8);
  result.writeUInt32LE(size, 12);
  body.copy(result, 20);
  payload.copy(result, 20 + size, oldJsonEnd);
  return result;
}

export async function prepareTownScenes({ optimizedFrom, scenes = destinationOrder } = {}) {
  for (const scene of scenes) {
    if (!destinationOrder.includes(scene)) throw new Error(`Unknown town scene: ${scene}`);
  }
  const working = await mkdtemp(join(dirname(output), '.scene-build-'));
  try {
    for (const scene of scenes) {
      const asset = locations[scene].asset;
      const source = asset
        ? join(drafts, asset)
        : join(drafts, 'first-batch', originals[scene]);
      const markers = bakeMarkers(parseGlb(await readFile(source)), scene);
      const staging = join(working, `${scene}.glb`);
      const optimized = optimizedFrom
        ? join(optimizedFrom, asset ? asset.split('/').at(-1) : `${scene}.glb`)
        : staging;
      if (!optimizedFrom) {
        await prepareSceneModel(source, staging, {
          textureSize: scene === 'amusement_park' || scene === 'convenience_store' ? 512 : 768,
        });
      }
      const bytes = await readFile(optimized);
      await writeFile(staging, writeMarkers(bytes, parseGlb(bytes), scene, markers));
      const { size } = await stat(staging);
      console.log(`${scene}: ${(size / 1_000_000).toFixed(2)} MB, ${markers.size} route markers`);
    }
    for (const scene of scenes) {
      const name = `${scene}.glb`;
      await rename(join(working, name), join(output, name));
    }
  } finally {
    await Promise.all(scenes.map((scene) => rm(join(working, `${scene}.glb`), { force: true })));
    await rmdir(working);
  }
}

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { scene: { type: 'string' } },
});
if (positionals.length > 1) throw new Error('Expected a single optimized scene directory');
await prepareTownScenes({
  optimizedFrom: positionals[0],
  ...(values.scene ? { scenes: [values.scene] } : {}),
});
