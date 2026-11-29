const daily = [0, 1, 2, 3, 4, 5, 6];
const weekday = [1, 2, 3, 4, 5];
const weekend = [0, 6];
const exceptMonday = [0, 2, 3, 4, 5, 6];
const earlyWeek = [1, 2, 3, 4];

function minute(time) {
  const [hour, minutes] = time.split(':').map(Number);
  return hour * 60 + minutes;
}

function hours(days, start, end, lastEntry = end) {
  return { days, start: minute(start), end: minute(end), lastEntry: minute(lastEntry) };
}

export const townHours = {
  amusement_park: [
    hours(weekday, '10:00', '19:00', '18:30'),
    hours(weekend, '09:30', '20:30', '20:00'),
  ],
  arcade: [
    hours(earlyWeek, '11:30', '22:00'),
    hours([5], '11:30', '23:00'),
    hours(weekend, '10:00', '23:00'),
  ],
  bakery: [hours(daily, '07:00', '19:30')],
  bus_stop: [hours(daily, '06:30', '22:30')],
  cafe: [hours(weekday, '08:00', '20:30'), hours(weekend, '08:30', '21:30')],
  cinema: [
    hours(weekday, '12:00', '23:00', '21:30'),
    hours(weekend, '10:30', '23:30', '22:00'),
  ],
  clinic: [hours(weekday, '08:30', '18:30'), hours(weekend, '09:00', '16:00')],
  collectibles_shop: [hours(weekday, '11:00', '20:30'), hours(weekend, '10:00', '21:30')],
  community_hall: [hours(daily, '09:00', '21:00')],
  community_reading_house: [hours(exceptMonday, '09:00', '20:00')],
  electronics_store: [hours(weekday, '10:30', '20:30'), hours(weekend, '10:00', '21:00')],
  flower_shop: [hours(daily, '08:30', '19:30')],
  gym: [hours(daily, '06:00', '23:00', '22:30')],
  park: [hours(daily, '06:00', '22:00')],
  pet_store: [hours(daily, '10:00', '19:30')],
  adoption_yard: [hours(daily, '10:30', '12:00'), hours(daily, '14:00', '17:30')],
  restaurant: [hours(daily, '11:00', '14:30'), hours(daily, '17:00', '22:00')],
  river_dock: [hours(daily, '07:00', '20:00')],
  riverside_plaza: [hours(daily, '06:00', '23:00')],
  shop: [hours(weekday, '10:00', '19:00'), hours(weekend, '10:00', '20:00')],
  supermarket: [hours(daily, '08:30', '22:00')],
};

function timeOnDay(day, atMinute) {
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, atMinute).getTime();
}

function windowFor(id, townAt) {
  if (!Object.hasOwn(townHours, id)) return undefined;
  const day = new Date(townAt);
  return townHours[id].find((window) =>
    window.days.includes(day.getDay()) &&
    townAt >= timeOnDay(day, window.start) &&
    townAt < timeOnDay(day, window.end),
  );
}

export function isTownOpen(id, townAt, { admission = true } = {}) {
  if (!Object.hasOwn(townHours, id)) return true;
  const window = windowFor(id, townAt);
  return Boolean(window && (!admission || townAt < timeOnDay(new Date(townAt), window.lastEntry)));
}

export function closeTownAt(id, townAt) {
  const window = windowFor(id, townAt);
  return window ? timeOnDay(new Date(townAt), window.end) : null;
}

function nextOpening(id, townAt) {
  const now = new Date(townAt);
  for (let offset = 0; offset <= 7; offset++) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    for (const { days, start } of townHours[id]) {
      const opens = timeOnDay(day, start);
      if (days.includes(day.getDay()) && opens > townAt) return opens;
    }
  }
  return null;
}

export function townOpeningStatus(id, townAt) {
  if (isTownOpen(id, townAt)) return { phase: 'open' };
  return {
    phase: isTownOpen(id, townAt, { admission: false }) ? 'admission_closed' : 'closed',
    nextOpensAt: nextOpening(id, townAt),
  };
}
