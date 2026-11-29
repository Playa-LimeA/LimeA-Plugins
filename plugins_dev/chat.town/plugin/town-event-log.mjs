import { locations } from './locations.mjs';

const refreshInterval = 1500;
const copy = {
  zh: {
    button: '日志', title: '小镇日志', close: '关闭日志',
    loading: '正在读取小镇日志…', empty: '还没有小镇事件。', failed: '暂时无法读取小镇日志。',
    discuss: '聊聊这件事', insertFailed: '暂时无法添加到当前聊天草稿。',
    prompt: (place, summary) => `我看到小镇日志记了你在${place}的一件事：「${summary}」你愿意聊聊吗？`,
  },
  en: {
    button: 'Log', title: 'Town log', close: 'Close log',
    loading: 'Loading the town log…', empty: 'No town events yet.', failed: 'The town log is unavailable.',
    discuss: 'Talk about this', insertFailed: 'Could not add this to the current chat draft.',
    prompt: (place, summary) => `I saw an entry about you at ${place} in the town log: “${summary}” Want to talk about it?`,
  },
};

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function validParticipant(participant) {
  return typeof participant?.characterId === 'string' && participant.characterId.length > 0 &&
    typeof participant.name === 'string' && participant.name.trim().length > 0;
}

function validEvent(event) {
  return typeof event?.eventId === 'string' && event.eventId.length > 0 &&
    typeof event.scene === 'string' && Object.hasOwn(locations, event.scene) &&
    Number.isSafeInteger(event.occurredAt) && event.occurredAt >= 0 && event.occurredAt <= 8.64e15 &&
    typeof event.summaryText === 'string' && event.summaryText.trim().length > 0 &&
    Array.isArray(event.participants) && event.participants.every(validParticipant);
}

function safeAvatar(avatar) {
  return typeof avatar === 'string' && (avatar.startsWith('data:image/') || avatar.startsWith('blob:'));
}

function participantBadge({ name, avatar }) {
  const badge = element('li', 'town-log-participant');
  const portrait = element('span', 'town-log-portrait', [...name.trim()][0]);
  portrait.setAttribute('aria-hidden', 'true');
  if (safeAvatar(avatar)) {
    const image = element('img');
    image.alt = '';
    image.addEventListener('error', () => { image.hidden = true; }, { once: true });
    image.src = avatar;
    portrait.append(image);
  }
  badge.append(portrait, element('span', 'town-log-name', name));
  return badge;
}

function sameParticipants(before, after) {
  return before.length === after.length && after.every((participant, index) => {
    const previous = before[index];
    return previous.characterId === participant.characterId && previous.name === participant.name &&
      previous.residentGeneration === participant.residentGeneration && previous.avatar === participant.avatar;
  });
}

export function makeTownEventLog(context, language) {
  const words = copy[language];
  const timeFormat = new Intl.DateTimeFormat(language, {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  });
  const toggle = element('button', 'town-log-toggle', words.button);
  toggle.type = 'button';
  toggle.setAttribute('aria-controls', 'companion-town-log');
  toggle.setAttribute('aria-expanded', 'false');
  const panel = element('section', 'town-log');
  panel.id = 'companion-town-log';
  panel.hidden = true;
  panel.setAttribute('aria-labelledby', 'companion-town-log-title');
  const title = element('h2', 'town-log-title', words.title);
  title.id = 'companion-town-log-title';
  const close = element('button', 'town-log-close', '×');
  close.type = 'button';
  close.setAttribute('aria-label', words.close);
  const header = element('div', 'town-log-header');
  header.append(title, close);
  const notice = element('p', 'town-log-notice');
  notice.setAttribute('role', 'status');
  const feedback = element('p', 'town-log-notice');
  feedback.setAttribute('role', 'status');
  const list = element('ol', 'town-log-list');
  list.tabIndex = 0;
  panel.append(header, notice, feedback, list);

  let visible = false;
  let open = false;
  let watch;
  let characterId = null;
  let residentGeneration;
  const entries = new Map();

  const canDiscuss = (event) => typeof context.insertPrompt === 'function' &&
    characterId !== null && Number.isSafeInteger(residentGeneration) && residentGeneration > 0 &&
    event.participants.some((participant) => participant.characterId === characterId &&
      participant.residentGeneration === residentGeneration);

  function newEntry() {
    const row = element('li', 'town-log-entry');
    const meta = element('div', 'town-log-meta');
    const place = element('span', 'town-log-place');
    const time = element('time');
    meta.append(time, place);
    const summary = element('p', 'town-log-summary');
    const participants = element('ul', 'town-log-participants');
    const discuss = element('button', 'town-log-discuss', words.discuss);
    discuss.type = 'button';
    row.append(meta, summary, participants, discuss);
    const entry = { row, place, time, summary, participants, discuss, event: undefined };
    discuss.addEventListener('click', () => {
      if (!open || !visible || context.signal.aborted || !canDiscuss(entry.event)) return;
      const accepted = context.insertPrompt({
        label: words.discuss,
        content: words.prompt(place.textContent, summary.textContent).slice(0, 6000),
      });
      feedback.textContent = accepted ? '' : words.insertFailed;
    });
    return entry;
  }

  function showEvents(events) {
    const seen = new Set();
    let next = list.firstElementChild;
    for (const event of events) {
      if (!validEvent(event) || seen.has(event.eventId)) continue;
      seen.add(event.eventId);
      const entry = entries.get(event.eventId) ?? newEntry();
      const previous = entry.event;
      if (previous?.scene !== event.scene) entry.place.textContent = locations[event.scene].name[language];
      if (previous?.occurredAt !== event.occurredAt) {
        entry.time.textContent = timeFormat.format(event.occurredAt);
        entry.time.dateTime = new Date(event.occurredAt).toISOString();
      }
      const summary = language === 'en' && typeof event.summaryTextEn === 'string'
        ? event.summaryTextEn.trim() || event.summaryText : event.summaryText;
      if (entry.summary.textContent !== summary) entry.summary.textContent = summary;
      if (!previous || !sameParticipants(previous.participants, event.participants)) {
        entry.participants.replaceChildren(...event.participants.map(participantBadge));
      }
      entry.event = event;
      entry.discuss.hidden = !canDiscuss(event);
      entries.set(event.eventId, entry);
      if (next !== entry.row) list.insertBefore(entry.row, next);
      next = entry.row.nextElementSibling;
    }
    for (const [id, entry] of entries) {
      if (seen.has(id)) continue;
      entry.row.remove();
      entries.delete(id);
    }
    notice.textContent = seen.size ? '' : words.empty;
  }

  async function refresh(active) {
    if (watch !== active || context.signal.aborted) return;
    try {
      const result = await context.command('read-town-events');
      if (watch !== active || context.signal.aborted) return;
      if (!Array.isArray(result?.events)) throw new Error('Invalid town event log');
      showEvents(result.events);
    } catch {
      if (watch !== active || context.signal.aborted) return;
      notice.textContent = words.failed;
    }
    active.timer = setTimeout(() => void refresh(active), refreshInterval);
  }

  function restart() {
    if (watch) clearTimeout(watch.timer);
    watch = undefined;
    entries.clear();
    list.replaceChildren();
    feedback.textContent = '';
    if (!open || !visible || context.signal.aborted) return;
    notice.textContent = words.loading;
    watch = { timer: undefined };
    void refresh(watch);
  }

  function setOpen(value, restoreFocus = true) {
    open = value;
    panel.hidden = !value;
    toggle.setAttribute('aria-expanded', String(value));
    restart();
    if (visible && restoreFocus) (value ? close : toggle).focus({ preventScroll: true });
  }

  toggle.addEventListener('click', () => setOpen(!open));
  close.addEventListener('click', () => setOpen(false));

  return {
    toggle,
    element: panel,
    isOpen: () => open,
    close: (restoreFocus = true) => setOpen(false, restoreFocus),
    setVisible(value) {
      visible = value;
      if (!value) residentGeneration = undefined;
      restart();
    },
    setActor(id, generation) {
      const changedCharacter = id !== characterId;
      if (!changedCharacter && generation === residentGeneration) return;
      characterId = id;
      residentGeneration = generation;
      if (changedCharacter) restart();
      else for (const entry of entries.values()) entry.discuss.hidden = !canDiscuss(entry.event);
    },
  };
}
