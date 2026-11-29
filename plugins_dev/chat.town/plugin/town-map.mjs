import { locations } from './locations.mjs';

// Points follow the 1400 × 875 master plan. Smaller sites share their containing scene.
const places = [
  ['home', 187, 407],
  ['street_corner', 263, 281],
  ['cafe', 96, 151],
  ['shop', 219, 151],
  ['park', 352, 88],
  ['bakery', 551, 193],
  ['supermarket', 551, 106],
  ['main_street', 573, 281],
  ['east_junction', 830, 233],
  ['entertainment_street', 1147, 281],
  ['river_crossing', 830, 570],
  ['community_reading_house', 715, 99],
  ['restaurant', 715, 184],
  ['cinema', 952, 127],
  ['arcade', 1139, 104],
  ['collectibles_shop', 1093, 189],
  ['electronics_store', 1185, 189],
  ['gym', 1302, 141],
  ['shade_walk', 462, 407],
  ['pet_store', 686, 421],
  ['convenience_store', 952, 436],
  ['clinic', 1123, 436],
  ['flower_shop', 1286, 436],
  ['community_hall', 182, 730],
  ['riverside_plaza', 607, 678],
  ['amusement_park', 1164, 670],
  ['main_street', 463, 127, { zh: '公园路口', en: 'Park junction' }],
  ['east_junction', 963, 356, { zh: '公交站', en: 'Bus stop' }],
  ['shade_walk', 300, 515, { zh: '河岸步道', en: 'Riverside walk' }],
  ['river_crossing', 703, 613, { zh: '小码头', en: 'Dock' }],
  ['river_crossing', 830, 693, { zh: '南岸街角', en: 'South bank corner' }],
];

export function createTownMap(resourceBase, language, title, residentHere, onVisit) {
  const element = document.createElement('section');
  element.id = 'companion-town-map';
  element.className = 'town-map';
  element.setAttribute('aria-label', title);
  element.hidden = true;

  const board = document.createElement('div');
  board.className = 'town-map-board';
  const art = document.createElement('img');
  art.className = 'town-map-art';
  art.src = new URL('assets/town-map.svg', resourceBase).href;
  art.alt = '';
  art.draggable = false;
  board.append(art);

  const buttons = new Map();
  for (const [scene, x, y, alias] of places) {
    const name = (alias ?? locations[scene].name)[language];
    const button = document.createElement('button');
    button.className = 'town-map-place';
    button.type = 'button';
    button.textContent = name;
    button.dataset.townDestination = scene;
    button.style.setProperty('--map-x', `${(x / 1400) * 100}%`);
    button.style.setProperty('--map-y', `${(y / 875) * 100}%`);
    button.addEventListener('click', () => onVisit(scene));
    if (!alias) buttons.set(scene, button);
    board.append(button);
  }
  element.append(board);

  let lastView;
  let lastResident;
  return {
    element,
    update(view, resident) {
      if (view === lastView && resident === lastResident) return;
      lastView = view;
      lastResident = resident;
      for (const [scene, button] of buttons) {
        button.setAttribute('aria-current', scene === view ? 'location' : 'false');
        button.toggleAttribute('data-resident', scene === resident);
        if (scene === resident) {
          button.setAttribute('aria-label', residentHere(locations[scene].name[language]));
        } else {
          button.removeAttribute('aria-label');
        }
      }
    },
    focus(scene) {
      buttons.get(scene)?.focus();
    },
  };
}
