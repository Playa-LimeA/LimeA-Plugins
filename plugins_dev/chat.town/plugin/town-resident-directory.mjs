import { locations } from './locations.mjs';
import { townArea } from './town-status-card.mjs';
import { activityCatalog } from './town-state.mjs';

const refreshInterval = 2500;
const copy = {
  zh: {
    residents: '住客', other: '其他住客', nearby: '同场住客', town: '全镇住客',
    viewNearby: '查看同场', close: '关闭住客名单', search: '搜索住客姓名', places: '所有地点',
    results: '搜索结果', homes: '住宅', travel: '在路上', walking: '正在走路', crossing: '正在过街',
    waiting: '停留中', paused: '已暂停', locate: '定位', locateName: (name) => `定位${name}`,
    loading: '正在读取住客…', failed: '暂时无法读取住客。', retry: '重试',
    empty: '还没有其他住客。', emptyNearby: '这里还没有其他住客。',
    emptyGroup: '这里暂时没有住客。', emptySearch: '没有找到匹配的住客。',
    previous: '上一页', next: '下一页', page: (page, total) => `第 ${page} 页 / 共 ${total} 页`,
    count: (_count, formatted) => `${formatted} 人`, home: (name) => `${name}的家`, destination: (name) => `去${name}`,
  },
  en: {
    residents: 'Residents', other: 'Other residents', nearby: 'Here now', town: 'Town residents',
    viewNearby: 'See who’s here', close: 'Close resident list', search: 'Search by resident name', places: 'All locations',
    results: 'Search results', homes: 'Homes', travel: 'On the way', walking: 'Walking', crossing: 'Crossing the street',
    waiting: 'Staying here', paused: 'Paused', locate: 'Locate', locateName: (name) => `Locate ${name}`,
    loading: 'Loading residents…', failed: 'Could not load residents.', retry: 'Retry',
    empty: 'There are no other residents yet.', emptyNearby: 'No other residents are here.',
    emptyGroup: 'No residents are here right now.', emptySearch: 'No matching residents.',
    previous: 'Previous', next: 'Next', page: (page, total) => `Page ${page} of ${total}`,
    count: (count, formatted) => `${formatted} ${count === 1 ? 'resident' : 'residents'}`,
    home: (name) => `${name}’s home`, destination: (name) => `To ${name}`,
  },
};

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function button(text, className = 'town-residents-button') {
  const node = element('button', className, text);
  node.type = 'button';
  return node;
}

function setText(node, value) {
  if (node.textContent !== value) node.textContent = value;
}

function isCount(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function isScene(value) {
  return typeof value === 'string' && Object.hasOwn(locations, value);
}

function validResponse(value) {
  return isCount(value?.total) && isCount(value.nearbyCount) && isCount(value.matchCount) &&
    isCount(value.page) && value.pageSize > 0 && isCount(value.pageSize) &&
    Array.isArray(value.groups) && Array.isArray(value.rows);
}

function validRow(row) {
  return typeof row?.characterId === 'string' && typeof row.name === 'string' &&
    isScene(row.state?.scene) && typeof row.state.point === 'string';
}

function safeAvatar(avatar) {
  return typeof avatar === 'string' && (avatar.startsWith('data:image/') || avatar.startsWith('blob:'));
}

function updateList(list, entries, items, keyOf, create, update) {
  const seen = new Set();
  let next = list.firstElementChild;
  for (const item of items) {
    const key = keyOf(item);
    if (seen.has(key)) continue;
    seen.add(key);
    const entry = entries.get(key) ?? create(key);
    update(entry, item);
    entries.set(key, entry);
    if (entry.node !== next) list.insertBefore(entry.node, next);
    next = entry.node.nextElementSibling;
  }
  for (const [key, entry] of entries) {
    if (seen.has(key)) continue;
    entry.node.remove();
    entries.delete(key);
  }
}

export function makeTownResidentDirectory(context, language, { onLocate, onOpen }) {
  const words = copy[language];
  const root = element('div', 'town-residents');
  const toggle = button('', 'town-residents-button town-residents-toggle');
  toggle.innerHTML = '<svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="7.25" cy="6.3" r="2.6"/><path d="M2.5 15.7v-1.1a4.75 4.75 0 0 1 9.5 0v1.1m1.3-11.8a2.6 2.6 0 0 1 0 4.9m2.1 2a4.8 4.8 0 0 1 2.1 3.8v1.1"/></svg>';
  const count = element('span', 'town-residents-count');
  count.hidden = true;
  toggle.append(element('span', '', words.residents), count);
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', 'companion-town-nearby companion-town-resident-directory');

  const preview = element('section', 'town-residents-sheet town-residents-preview');
  preview.id = 'companion-town-nearby';
  preview.hidden = true;
  const previewTitle = element('h2', 'town-residents-title', words.other);
  previewTitle.id = 'companion-town-nearby-title';
  previewTitle.tabIndex = -1;
  preview.setAttribute('aria-labelledby', previewTitle.id);
  const previewCount = element('span', 'town-residents-count');
  const previewHead = element('div', 'town-residents-header');
  previewHead.append(previewTitle, previewCount);
  const previewNotice = element('p', 'town-residents-notice');
  previewNotice.setAttribute('role', 'status');
  const previewList = element('ul', 'town-residents-list');
  const previewActions = element('div', 'town-residents-actions');
  const nearbyButton = button(words.viewNearby);
  const townButton = button(words.town, 'town-residents-button town-residents-primary');
  nearbyButton.hidden = true;
  previewActions.append(nearbyButton, townButton);
  preview.append(previewHead, previewNotice, previewList, previewActions);

  const full = element('section', 'town-residents-sheet town-residents-directory');
  full.id = 'companion-town-resident-directory';
  full.hidden = true;
  const fullHead = element('div', 'town-residents-header');
  const fullTitle = element('h2', 'town-residents-title', words.town);
  fullTitle.id = 'companion-town-resident-directory-title';
  full.setAttribute('aria-labelledby', fullTitle.id);
  const closeButton = button('×', 'town-residents-button town-residents-close');
  closeButton.setAttribute('aria-label', words.close);
  fullHead.append(fullTitle, closeButton);
  const search = element('input', 'town-residents-search');
  search.type = 'search';
  search.maxLength = 80;
  search.placeholder = words.search;
  search.setAttribute('aria-label', words.search);
  const detailHead = element('div', 'town-residents-header town-residents-detail');
  detailHead.hidden = true;
  const back = button(words.places);
  const detailTitle = element('h3', 'town-residents-title');
  detailTitle.tabIndex = -1;
  detailHead.append(back, detailTitle);
  const fullNotice = element('p', 'town-residents-notice');
  fullNotice.setAttribute('role', 'status');
  const retry = button(words.retry);
  retry.hidden = true;
  const groups = element('ul', 'town-residents-list town-residents-groups');
  const list = element('ul', 'town-residents-list');
  list.hidden = true;
  const pagination = element('div', 'town-residents-actions town-residents-pages');
  pagination.hidden = true;
  const previous = button(words.previous);
  const next = button(words.next);
  const pageLabel = element('span');
  pagination.append(previous, pageLabel, next);
  full.append(fullHead, search, detailHead, fullNotice, retry, groups, list, pagination);
  root.append(toggle, preview, full);

  const previewEntries = new Map();
  const fullEntries = new Map();
  const groupEntries = new Map();
  let mode = null;
  let visible = false;
  let view = { characterId: null };
  let group;
  let query = '';
  let page = 0;
  let pendingPage;
  let watch;

  const formatCount = new Intl.NumberFormat(language);
  const groupName = (id) => id === 'home' ? words.homes : id === 'travel' ? words.travel :
    id === 'nearby' ? words.nearby : locations[id]?.name[language];

  function displayActivity(state) {
    const traveling = state.activity === 'walking' || state.activity === 'crossing';
    const activity = traveling ? (state.activity === 'crossing' ? words.crossing : words.walking)
      : state.activityName?.[language] ?? activityCatalog[state.activity]?.name?.[language] ?? words.waiting;
    if (!traveling) return activity;
    const target = state.next ?? { scene: state.destination, residence: state.destinationResidence };
    if (!isScene(target.scene) || (target.scene === state.scene && !target.residence)) return activity;
    const destination = target.residence?.name ? words.home(target.residence.name) : locations[target.scene].name[language];
    return `${activity} · ${words.destination(destination)}`;
  }

  function makeRow() {
    const node = element('li', 'town-residents-row');
    const portrait = element('span', 'town-residents-portrait');
    portrait.setAttribute('aria-hidden', 'true');
    const initial = element('span');
    const image = element('img');
    image.alt = '';
    image.loading = 'lazy';
    image.hidden = true;
    image.addEventListener('error', () => { image.hidden = true; });
    portrait.append(initial, image);
    const info = element('div', 'town-residents-info');
    const identity = element('div', 'town-residents-name');
    const name = element('strong');
    const paused = element('span', 'town-residents-count', words.paused);
    identity.append(name, paused);
    const location = element('span', 'town-residents-location');
    const activity = element('span', 'town-residents-activity');
    info.append(identity, location, activity);
    const locate = button(words.locate);
    node.append(portrait, info, locate);
    const entry = { node, initial, image, name, paused, location, activity, locate };
    locate.addEventListener('click', () => {
      if (mode && visible && !context.signal.aborted && pendingPage === undefined && entry.row && !locate.hidden) onLocate(entry.row);
    });
    return entry;
  }

  function updateLocate(entry, row) {
    const { state } = row;
    entry.locate.hidden = state.scene === 'home' && (!row.nearby || view.displayedScene !== 'home' ||
      !view.residenceId || state.residence?.characterId !== view.residenceId);
  }

  function updateRow(entry, row) {
    const { state } = row;
    setText(entry.initial, [...row.name.trim()][0] ?? '');
    setText(entry.name, row.name);
    const avatar = safeAvatar(row.avatar) ? row.avatar : null;
    if (entry.avatar !== avatar) {
      entry.avatar = avatar;
      entry.image.hidden = !avatar;
      if (avatar) entry.image.src = avatar;
      else entry.image.removeAttribute('src');
    }
    entry.paused.hidden = !state.paused && state.phase !== 'paused';
    const location = state.residence?.name ? words.home(state.residence.name) :
      state.location?.[language] ?? locations[state.scene].name[language];
    const area = state.area?.[language] ?? townArea(state, language);
    setText(entry.location, area ? `${location} · ${area}` : location);
    setText(entry.activity, displayActivity(state));
    updateLocate(entry, row);
    entry.locate.setAttribute('aria-label', words.locateName(row.name));
    entry.row = row;
  }

  function makeGroup(id) {
    const node = element('li');
    const action = button('', 'town-residents-button town-residents-group');
    const count = element('span', 'town-residents-count');
    action.append(element('span', '', groupName(id)), count);
    action.addEventListener('click', () => showFull(id));
    node.append(action);
    return { node, count };
  }

  function showGroups(result) {
    const groupsById = new Map(result.groups.filter((group) =>
      (isScene(group?.id) || group?.id === 'travel') && isCount(group.count) && group.count > 0,
    ).map((group) => [group.id, group.count]));
    if (result.nearbyCount) groupsById.set('nearby', result.nearbyCount);
    const ids = [...groupsById.keys()].sort((a, b) => a === 'nearby' ? -1 : b === 'nearby' ? 1 :
      groupsById.get(b) - groupsById.get(a) || groupName(a).localeCompare(groupName(b), language));
    const order = groupEntries.size ? [...new Set([...groupEntries.keys(), ...ids])] : ids;
    updateList(groups, groupEntries, order.filter((id) => groupsById.has(id)), (id) => id, makeGroup,
      (entry, id) => setText(entry.count, countText(groupsById.get(id))));
  }

  function countText(count) {
    return words.count(count, formatCount.format(count));
  }

  function render(result) {
    setText(count, formatCount.format(result.total));
    count.hidden = false;
    toggle.setAttribute('aria-label', `${words.residents} · ${countText(result.total)}`);
    const rows = result.rows.filter(validRow);
    if (mode === 'preview') {
      setText(previewCount, `${words.nearby} · ${countText(result.nearbyCount)}`);
      nearbyButton.hidden = result.nearbyCount <= rows.length;
      setText(previewNotice, rows.length ? '' : result.total ? words.emptyNearby : words.empty);
      updateList(previewList, previewEntries, rows, (row) => row.characterId, makeRow, updateRow);
      return;
    }

    retry.hidden = true;
    if (!group && !query) {
      showGroups(result);
      setText(fullNotice, result.total ? '' : words.empty);
      return;
    }
    page = result.page;
    const pageCount = Math.max(1, Math.ceil(result.matchCount / result.pageSize));
    pagination.hidden = pageCount === 1;
    previous.setAttribute('aria-disabled', String(page <= 0));
    next.setAttribute('aria-disabled', String(page + 1 >= pageCount));
    setText(pageLabel, words.page(page + 1, pageCount));
    setText(fullNotice, rows.length ? '' : query ? words.emptySearch : words.emptyGroup);
    updateList(list, fullEntries, rows, (row) => row.characterId, makeRow, updateRow);
  }

  function resetLists() {
    for (const [container, entries] of [[previewList, previewEntries], [groups, groupEntries], [list, fullEntries]]) {
      container.replaceChildren();
      entries.clear();
    }
    previewCount.textContent = '';
    nearbyButton.hidden = true;
    pagination.hidden = true;
  }

  function stop() {
    clearTimeout(watch?.timer);
    watch = undefined;
  }

  function resetPageRequest() {
    pendingPage = undefined;
    list.inert = false;
    pagination.removeAttribute('aria-busy');
  }

  async function refresh(current) {
    if (watch !== current || context.signal.aborted) return;
    try {
      const { characterId, scene } = view;
      const requestedPage = pendingPage ?? page;
      const result = await context.command('read-town-resident-directory', {
        characterId, ...(scene ? { scene } : {}), language,
        ...(mode === 'full' && query ? { query, page: requestedPage } :
          mode === 'full' && group ? { group, page: requestedPage } : {}),
      });
      if (watch !== current || context.signal.aborted) return;
      if (!validResponse(result)) throw new Error('Invalid town resident list');
      if (pendingPage !== undefined) list.scrollTop = 0;
      resetPageRequest();
      render(result);
    } catch {
      if (watch !== current || context.signal.aborted) return;
      resetPageRequest();
      setText(mode === 'preview' ? previewNotice : fullNotice, words.failed);
      if (mode === 'full') retry.hidden = false;
    }
    current.timer = setTimeout(() => void refresh(current), refreshInterval);
  }

  function restart(delay = 0, preserve = false) {
    stop();
    if (!preserve) {
      resetPageRequest();
      resetLists();
      retry.hidden = true;
    }
    if (!mode || !visible || context.signal.aborted) return;
    if (!preserve) setText(mode === 'preview' ? previewNotice : fullNotice, words.loading);
    watch = { timer: undefined };
    const current = watch;
    if (delay) current.timer = setTimeout(() => void refresh(current), delay);
    else void refresh(current);
  }

  function updateScreen() {
    preview.hidden = mode !== 'preview';
    full.hidden = mode !== 'full';
    toggle.hidden = mode === 'full';
    toggle.setAttribute('aria-expanded', String(Boolean(mode)));
    const detail = Boolean(query || group);
    detailHead.hidden = !detail;
    groups.hidden = detail;
    list.hidden = !detail;
    setText(detailTitle, query ? words.results : groupName(group) ?? '');
  }

  function showFull(id) {
    mode = 'full';
    group = id;
    query = '';
    search.value = '';
    page = 0;
    updateScreen();
    (id ? detailTitle : search).focus({ preventScroll: true });
    restart();
  }

  function close(restoreFocus = false) {
    if (!mode) return;
    mode = null;
    updateScreen();
    restart();
    if (visible && restoreFocus) toggle.focus({ preventScroll: true });
  }

  toggle.addEventListener('click', () => {
    if (mode) { close(true); return; }
    if (!visible || context.signal.aborted) return;
    onOpen();
    mode = 'preview';
    group = undefined;
    query = '';
    page = 0;
    updateScreen();
    restart();
    previewTitle.focus({ preventScroll: true });
  });
  nearbyButton.addEventListener('click', () => showFull('nearby'));
  townButton.addEventListener('click', () => showFull());
  closeButton.addEventListener('click', () => close(true));
  back.addEventListener('click', () => showFull());
  retry.addEventListener('click', () => restart());
  function updateSearch(event) {
    if (event.isComposing) return;
    const value = search.value.trim();
    if (query === value) return;
    query = value;
    page = 0;
    updateScreen();
    restart(180);
  }
  search.addEventListener('input', updateSearch);
  search.addEventListener('compositionend', updateSearch);

  function turnPage(button, delta) {
    if (pendingPage !== undefined || button.getAttribute('aria-disabled') === 'true') return;
    pendingPage = page + delta;
    list.inert = true;
    pagination.setAttribute('aria-busy', 'true');
    setText(fullNotice, words.loading);
    restart(0, true);
  }

  previous.addEventListener('click', () => turnPage(previous, -1));
  next.addEventListener('click', () => turnPage(next, 1));

  return {
    element: root,
    isOpen: () => Boolean(mode),
    close,
    setVisible(value) {
      if (visible === value) return;
      visible = value;
      restart();
    },
    setView(next) {
      if (view.characterId === next.characterId && view.scene === next.scene &&
          view.displayedScene === next.displayedScene && view.residenceId === next.residenceId) return;
      const changedActor = view.characterId !== next.characterId;
      view = next;
      if (changedActor) {
        count.hidden = true;
        toggle.removeAttribute('aria-label');
      }
      const preserve = !changedActor && mode === 'full' && (Boolean(query) || group !== 'nearby');
      if (preserve) for (const entry of fullEntries.values()) updateLocate(entry, entry.row);
      else page = 0;
      restart(0, preserve);
    },
    dispose() {
      visible = false;
      close();
      stop();
    },
  };
}
