import { locations } from './locations.mjs';

export const directoryPageSize = 24;
const previewSize = 4;
const groupOrder = ['home', 'travel', ...Object.keys(locations).filter((id) => id !== 'home')];
const nameOrder = {
  zh: new Intl.Collator('zh', { numeric: true }),
  en: new Intl.Collator('en', { numeric: true }),
};

export function homeReference(characterId, role) {
  return role.snapshot.residence ?? { characterId, generation: role.generation };
}

export function viewedPlace(characterId, role, selectedScene) {
  const scene = selectedScene ?? role?.snapshot.scene ?? 'home';
  if (scene !== 'home' || !role) return { scene };
  // Browsing Home opens the selected resident's own house. Following them can show a visit.
  const home = selectedScene
    ? { characterId, generation: role.generation }
    : homeReference(characterId, role);
  return { scene, home };
}

export function residentIsHere(characterId, role, { scene, home }) {
  if (role.snapshot.scene !== scene) return false;
  if (scene !== 'home') return true;
  const residence = homeReference(characterId, role);
  return Boolean(home && home.characterId === residence.characterId && home.generation === residence.generation);
}

function searchText(name) {
  return name.normalize('NFKC').trim().toLowerCase();
}

export function projectResidentDirectory(roles, names, payload, revision, projectState) {
  const { characterId, scene, group = 'nearby', language = 'zh', query = '' } = payload;
  const place = viewedPlace(characterId, roles.get(characterId), scene);
  const search = searchText(query);
  const counts = new Map();
  const matches = [];
  let total = 0;
  let nearbyCount = 0;

  for (const [id, role] of roles) {
    if (id === characterId) continue;
    const name = names.get(id)?.name;
    if (typeof name !== 'string' || !name.trim()) continue;

    const { activity, scene: current } = role.snapshot;
    const placeGroup = activity === 'walking' || activity === 'crossing' ? 'travel' : current;
    counts.set(placeGroup, (counts.get(placeGroup) ?? 0) + 1);
    total++;

    const nearby = residentIsHere(id, role, place);
    if (nearby) nearbyCount++;
    if (search ? searchText(name).includes(search) : group === 'nearby' ? nearby : placeGroup === group)
      matches.push({ characterId: id, name, nearby, role });
  }

  const { compare } = nameOrder[language];
  matches.sort((a, b) => compare(a.name, b.name) || a.characterId.localeCompare(b.characterId, 'en'));
  const matchCount = matches.length;
  const pageSize = payload.group !== undefined || search ? directoryPageSize : previewSize;
  const page = pageSize === previewSize ? 0 : Math.min(payload.page ?? 0, Math.max(0, Math.ceil(matchCount / pageSize) - 1));
  const rows = matches.slice(page * pageSize, (page + 1) * pageSize)
    .map(({ characterId: id, name, nearby, role }) => ({
      characterId: id, name, nearby, state: projectState(id, role, names),
    }));

  return {
    revision, total, nearbyCount,
    groups: groupOrder.filter((id) => counts.has(id)).map((id) => ({ id, count: counts.get(id) })),
    rows, matchCount, page, pageSize,
  };
}
