import { locations } from './locations.mjs';
import { navigation } from './navigation.mjs';
import { findWalk, getPortal, nextStop } from './routes.mjs';
import {
  activityDwell, calendarDay, chooseRoutineActivity, chooseStreetStop, departureDelay,
  homeSchedule, makePreferences,
} from './routine.mjs';
import { activityCatalog, gateForGoal, isTownState, walkingActivity } from './town-state.mjs';
import { realTownClock } from './town-clock.mjs';
import { approachPoint, pointFor } from './life-geometry.mjs';
import { closeTownAt, isTownOpen } from './life-hours.mjs';

const walkingSpeed = 3.5;
const maxCatchUp = 5 * 60 * 1000;
const closingGrace = 2 * 60 * 1000;
const admissionPoints = new Map([
  ['amusement_park', 'amusement_gate'], ['cinema', 'cinema_entry'], ['gym', 'gym_entrance'],
]);
const markers = new Map(
  Object.entries(navigation).map(([scene, points]) => [scene, new Map(Object.entries(points))]),
);
const baseLocations = Object.fromEntries(Object.entries(locations).map(([scene, location]) => [
  scene, { ...location, edges: location.baseEdges ?? location.edges },
]));
const basePoints = Object.fromEntries(Object.entries(baseLocations).map(([scene, location]) => [
  scene, new Set([location.visit, ...location.edges.flat()]),
]));

function timestamp(value) {
  if (!Number.isFinite(value) || value < 0 || value > Number.MAX_SAFE_INTEGER) {
    throw new TypeError('Invalid journey timestamp');
  }
  return Math.floor(value);
}

function distanceBetween(scene, from, to) {
  const a = (pointFor(scene, from) ?? markers.get(scene).get(from)).position;
  const b = (pointFor(scene, to) ?? markers.get(scene).get(to)).position;
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

function walkingTime(scene, from, to) {
  const distance = distanceBetween(scene, from, to);
  return distance < 0.001 ? 0 : Math.max(100, Math.round((distance * 1000) / walkingSpeed));
}

function walk(scene, from, to) {
  const base = basePoints[scene].has(from) && basePoints[scene].has(to);
  return findWalk((base ? baseLocations : locations)[scene].edges, from, to);
}

function nextDoor(scene, destination, from) {
  return nextStop(basePoints[scene].has(from) ? baseLocations : locations, scene, destination, from);
}

function exitOfCrossing(scene, from, to) {
  while (true) {
    const neighbor = locations[scene].edges.find(([a, b]) =>
      ((a === to && b !== from) || (b === to && a !== from)) &&
      walkingActivity(scene, a, b) === 'crossing',
    );
    if (!neighbor) return to;
    const next = neighbor[0] === to ? neighbor[1] : neighbor[0];
    from = to;
    to = next;
  }
}

function sameResidence(first, second) {
  return first?.characterId === second?.characterId && first?.generation === second?.generation;
}

function sameGoal(first, second) {
  return first?.scene === second.scene && first.point === second.point &&
    first.activity === second.activity && sameResidence(first.residence, second.residence);
}

function returnHome() {
  return { scene: 'home', point: locations.home.visit, manual: true };
}

export function makeTownJourney(
  initial,
  now,
  {
    preference = makePreferences('town'),
    checkpoint,
    restart = false,
    residenceStatus = () => 'not_resident',
    townClock = realTownClock,
    life = false,
    seatAvailable = () => true,
  } = {},
) {
  const saved = isTownState(initial) ? initial : null;
  const time = timestamp(now);
  let clock = checkpoint?.clock ?? time;
  let scene = checkpoint?.scene ?? saved?.scene ?? 'home';
  let point = checkpoint?.point ?? saved?.point ?? locations.home.visit;
  let residence = scene === 'home' ? checkpoint?.residence : undefined;
  let paused = checkpoint?.paused ?? (initial?.paused === true);
  let remaining = checkpoint?.remaining ?? departureDelay;
  let nextAt = checkpoint ? checkpoint.nextAt : paused ? null : clock + remaining;
  let motion = checkpoint?.motion && { ...checkpoint.motion };
  let crosswalkExit = checkpoint?.crosswalkExit;
  let goal = checkpoint?.goal;
  let requested = checkpoint?.requested;
  let stay = checkpoint?.stay;
  let sequence = checkpoint?.sequence ?? 0;
  let recent = checkpoint?.recent ?? [];
  let breakfastDay = checkpoint?.breakfastDay;

  if (checkpoint && (checkpoint.scheduleRevision ?? 0) !== townClock.revision) {
    rebaseSchedule();
  }

  if (checkpoint && restart) {
    if (life && stay && stay.closesAt === undefined) {
      stay = boundStay(stay.activity, checkpoint.clock ?? time, stay.endsAt);
      if (!paused) nextAt = stayDeadline(stay, checkpoint.clock ?? time);
    }
    clock = time;
    // A model update can move furniture and change which pairs share a clear aisle.
    if (motion && !locations[scene].edges.some(([a, b]) =>
      (a === point && b === motion.to) || (b === point && a === motion.to))) {
      motion = undefined;
      if (!paused) nextAt = time;
    }
    if (!paused && motion && (crosswalkExit || goal?.manual || goal?.until > time)) {
      nextAt = time + (motion.endsAt - motion.startsAt);
      motion = { ...motion, startsAt: time, endsAt: nextAt };
    } else if (!paused) {
      nextAt = motion ? time : Math.max(nextAt, time);
      motion = undefined;
    }
  }

  function scheduleAt(at) {
    const townAt = townClock.at(at);
    const period = homeSchedule(townAt, preference);
    return {
      townAt,
      sleeping: period.sleeping,
      until: at + townClock.wallDuration(period.endsAt - townAt),
    };
  }

  // The wall timeline still owns motion. Only routine deadlines and remaining stays
  // change when the durable town clock changes.
  function rebaseSchedule() {
    const at = Math.max(clock, townClock.wallAnchor);
    const schedule = scheduleAt(at);
    clock = at;
    if (goal && !goal.manual) {
      const wakingUp = goal.activity === 'sleeping' && !schedule.sleeping;
      goal = { ...goal, until: wakingUp ? at : schedule.until };
    }
    if (!stay) {
      if (nextAt !== null) nextAt = Math.max(nextAt, at);
      return;
    }

    const previousRate = checkpoint.scheduleRate === 10 ? 10 : 1;
    const previousRemaining = Math.max(0, paused ? remaining : stay.endsAt - at);
    const until = goal && !goal.manual ? goal.until : Infinity;
    const endsAt = stay.activity === 'sleeping' && goal && !goal.manual
      ? until
      : Math.min(at + townClock.wallDuration(previousRemaining * previousRate), until);
    stay = boundStay(stay.activity, at, endsAt, stay.townClosesAt);
    if (paused) remaining = stay.endsAt - at;
    else nextAt = stayDeadline(stay, at);
  }

  function routeDuration(target, fromScene, fromPoint) {
    let duration = 0;
    while (true) {
      const step = fromScene === target.scene
        ? { point: target.point }
        : nextDoor(fromScene, target.scene, fromPoint);
      for (const via of walk(fromScene, fromPoint, step.point)) {
        duration += walkingTime(fromScene, fromPoint, via);
        fromPoint = via;
      }
      if (!step.next) return duration;
      fromPoint = getPortal(markers.get(fromScene), step.point, step.next);
      fromScene = step.next;
    }
  }

  function admits(target, at, estimate = false) {
    if (!life || target.scene === 'home') return true;
    const gatePoint = admissionPoints.get(scene);
    const admitted = target.scene === scene && gatePoint && point !== gatePoint &&
      !walk(scene, point, locations[scene].visit).includes(gatePoint);
    const open = isOpen(target, at, !admitted);
    if (!open || !estimate) return open;
    const departAt = motion ? Math.max(at, motion.endsAt) : at;
    const from = motion?.to ?? point;
    const clearingCrosswalk = crosswalkExit ? routeDuration({ scene, point: crosswalkExit }, scene, from) : 0;
    const walking = routeDuration(target, scene, crosswalkExit ?? from);
    return isOpen(target, departAt + clearingCrosswalk + walking, !admitted);
  }

  function gates(target) {
    const gate = gateForGoal(target.scene, target.point, target.activity);
    if (gate === 'always') return [];
    return gate === target.scene ? [gate] : [target.scene, gate];
  }

  function isOpen(target, at, admission = true) {
    const townAt = townClock.at(at);
    return gates(target).every((gate) => isTownOpen(gate, townAt, { admission }));
  }

  function boundStay(activity, at, endsAt, previousClose) {
    if (!life) return { activity, endsAt };
    const target = { scene, point, activity };
    const townAt = townClock.at(at);
    if ((previousClose !== undefined && townAt >= previousClose) || !isOpen(target, at, false)) {
      return { activity, endsAt: at, closesAt: at, townClosesAt: townAt };
    }
    const closing = gates(target).map((gate) => closeTownAt(gate, townAt)).filter((time) => time !== null);
    if (!closing.length) return { activity, endsAt };
    const townClosesAt = Math.min(...closing);
    const closesAt = at + townClock.wallDuration(townClosesAt - townAt);
    const finishAt = at + townClock.wallDuration(townClosesAt + closingGrace - townAt);
    return { activity, endsAt: Math.min(endsAt, finishAt), closesAt, townClosesAt };
  }

  function stayDeadline(current, at) {
    return current.closesAt > at ? Math.min(current.closesAt, current.endsAt) : current.endsAt;
  }

  function selectSeat(target) {
    if (!life) return target;
    const activity = activityCatalog[target.activity];
    const extra = activity ? activity.points : [approachPoint(target.scene, target.point)];
    const points = [...new Set([target.point, ...(extra ?? []), activity?.point].filter(Boolean))];
    const selected = points.find((candidate) => seatAvailable(target.scene, candidate, target.residence));
    return selected ? { ...target, point: selected } : null;
  }

  function targetActivity(activity) {
    const { scene: destination, point: arrival } = activityCatalog[activity];
    return { scene: destination, point: arrival, activity };
  }

  function selectGoal(at) {
    const { townAt, until } = scheduleAt(at);
    const activity = chooseRoutineActivity({
      preference, at: townAt, scene, recent, sequence, breakfastDay,
      ...(life ? { eligible: (id) => {
        const candidate = selectSeat(targetActivity(id));
        return candidate && admits(candidate, at, true);
      } } : {}),
    });
    const target = activity && selectSeat(targetActivity(activity));
    if (!target) return returnHome();
    const streetStop = target.scene !== 'home' &&
      chooseStreetStop({ preference, at: townAt, recent, sequence });
    if (streetStop) return { scene: 'street_corner', point: streetStop, until };
    return { ...target, until };
  }

  function startNext(at) {
    if (crosswalkExit === point) crosswalkExit = undefined;
    if (!crosswalkExit) {
      if (!requested && stay?.closesAt <= at && stay.endsAt > at) {
        nextAt = stay.endsAt;
        return;
      }
      const afterClose = life && stay && (stay.closesAt <= at || !isOpen({ scene, point, activity: stay.activity }, at, false));
      if (requested) {
        goal = requested;
        requested = undefined;
        stay = undefined;
      } else if (stay || (goal && !goal.manual && at >= goal.until)) {
        goal = afterClose ? returnHome() : undefined;
        stay = undefined;
      }
      goal ??= selectGoal(at);
      goal = selectSeat(goal) ?? returnHome();
      if (!admits(goal, at)) goal = returnHome();
    }

    while (true) {
      let step;
      if (crosswalkExit) {
        step = { point: crosswalkExit };
      } else if (scene === 'home' && goal.scene === 'home' && !sameResidence(residence, goal.residence)) {
        step = nextDoor(scene, 'street_corner', point);
      } else {
        step = scene === goal.scene ? { point: goal.point } : nextDoor(scene, goal.scene, point);
      }
      const [via] = walk(scene, point, step.point);
      if (via) {
        if (!crosswalkExit && walkingActivity(scene, point, via) === 'crossing') {
          crosswalkExit = exitOfCrossing(scene, point, via);
        }
        const duration = walkingTime(scene, point, via);
        if (!duration) {
          point = via;
          if (crosswalkExit === point) crosswalkExit = undefined;
          continue;
        }
        nextAt = at + duration;
        motion = { from: point, to: via, startsAt: at, endsAt: nextAt };
        return;
      }
      if (!step.next) {
        const activity = goal.activity ?? 'idle';
        const townAt = townClock.at(at);
        const endsAt = at + townClock.wallDuration(activityDwell(preference, townAt, sequence, activity));
        stay = boundStay(activity, at, goal.manual ? endsAt : Math.min(endsAt, goal.until));
        nextAt = stayDeadline(stay, at);
        if (activity === 'having_breakfast') breakfastDay = calendarDay(townAt);
        recent = [{ scene, activity }, ...recent].slice(0, 4);
        sequence++;
        return;
      }
      if (life && step.next === goal.scene && !admits(goal, at)) {
        goal = returnHome();
        continue;
      }
      if (step.next === 'home' && goal.residence && residenceStatus(goal.residence) !== 'at_home') {
        goal = returnHome();
        continue;
      }
      point = getPortal(markers.get(scene), step.point, step.next);
      scene = step.next;
      residence = scene === 'home' ? goal.residence : undefined;
    }
  }

  function reconcileResidences(at) {
    const retired = (home) => home && residenceStatus(home) === 'not_resident';
    const currentRetired = retired(residence);
    const goalRetired = retired(goal?.residence);
    const requestRetired = retired(requested?.residence);
    if (!currentRetired && !goalRetired && !requestRetired) return;

    if (requestRetired) requested = undefined;
    if (goalRetired) {
      goal = returnHome();
      stay = undefined;
    }
    if (currentRetired) {
      point = getPortal(markers.get('home'), 'exit_to_street', 'street_corner');
      scene = 'street_corner';
      residence = undefined;
      motion = undefined;
      stay = undefined;
      goal ??= returnHome();
    }
    if (!motion && (currentRetired || goalRetired)) {
      remaining = 0;
      if (!paused) nextAt = at;
    }
  }

  function advanceThrough(through) {
    while (nextAt !== null && nextAt <= through) {
      const at = nextAt;
      if (motion) {
        point = motion.to;
        motion = undefined;
      }
      startNext(at);
    }
  }

  function reconcileSeat(at) {
    if (!life || motion || seatAvailable(scene, point, residence)) return;
    stay = undefined;
    if (!paused) {
      nextAt = at;
      return;
    }
    const adjacent = locations[scene].edges.flatMap(([from, to]) =>
      from === point ? [to] : to === point ? [from] : [],
    );
    point = [approachPoint(scene, point), ...adjacent, locations[scene].visit]
      .find((candidate) => candidate && seatAvailable(scene, candidate, residence)) ?? point;
  }

  function advance(value) {
    const now = Math.max(timestamp(value), clock);
    reconcileResidences(now);
    reconcileSeat(now);
    const through = Math.min(now, clock + maxCatchUp);
    advanceThrough(through);
    const skipped = now - through;
    if (skipped && nextAt !== null) {
      // Carry an unfinished safe route forward from the confirmed point. An expired stay
      // or routine is reconsidered at the current local time without simulating missed hours.
      if (motion && (crosswalkExit || goal?.manual || goal?.until > now)) {
        nextAt += skipped;
        motion.startsAt += skipped;
        motion.endsAt += skipped;
      } else if (nextAt <= now || (goal && !goal.manual && goal.until <= now)) {
        motion = undefined;
        nextAt = now;
        advanceThrough(now);
      }
    }
    clock = now;
    return now;
  }

  function snapshot() {
    return {
      scene,
      point,
      activity: motion ? walkingActivity(scene, point, motion.to) : stay?.activity ?? 'idle',
      ...(motion ? { destination: goal.scene, motion: { ...motion } } : {}),
      ...(residence ? { residence } : {}),
      ...(motion && goal.residence ? { destinationResidence: goal.residence } : {}),
      paused,
      nextAt,
    };
  }

  return {
    read(at) {
      advance(at);
      return snapshot();
    },
    setPaused(value, at) {
      if (typeof value !== 'boolean') throw new TypeError('Invalid journey pause flag');
      const now = advance(at);
      if (paused === value) return snapshot();
      paused = value;
      if (paused) {
        remaining = motion ? 0 : (stay?.endsAt ?? nextAt) - now;
        motion = undefined;
        nextAt = null;
        reconcileSeat(now);
      } else {
        const closed = life && (stay?.closesAt <= now || !isOpen({ scene, point, activity: stay?.activity }, now, false));
        const deadline = stay?.activity === 'sleeping' ? stay.endsAt : goal?.until ?? Infinity;
        if (stay && life) {
          stay = closed ? { ...stay, endsAt: now, closesAt: now }
            : boundStay(stay.activity, now, Math.max(now, Math.min(now + remaining, deadline)));
        }
        nextAt = closed ? now : stay && life ? stayDeadline(stay, now) : Math.max(now, Math.min(now + remaining, deadline));
        advance(now);
      }
      return snapshot();
    },
    setAction(action, at) {
      const now = advance(at);
      if (paused) return { status: 'paused', snapshot: snapshot() };
      const active = requested ?? (goal?.manual ? goal : null);
      const proposed = active?.activity && active.activity === action.activity
        ? { ...action, point: active.point }
        : action;
      if (sameGoal(active, proposed)) {
        return { status: stay && !requested ? 'started' : 'accepted', snapshot: snapshot() };
      }
      if (!admits(proposed, now)) return { status: 'closed', snapshot: snapshot() };
      const next = selectSeat(proposed);
      if (!next) return { status: 'occupied', snapshot: snapshot() };
      if (!admits(next, now, true)) return { status: 'closed', snapshot: snapshot() };
      requested = { ...next, manual: true };
      if (!motion && !crosswalkExit) {
        nextAt = now;
        advance(now);
      }
      return { status: stay && !requested ? 'started' : 'accepted', snapshot: snapshot() };
    },
    checkpoint() {
      return {
        version: 1, clock, scene, point, residence, paused, remaining, nextAt, motion,
        crosswalkExit, goal, requested, stay, sequence, recent, breakfastDay,
        ...(townClock.revision ? { scheduleRevision: townClock.revision, scheduleRate: townClock.rate } : {}),
      };
    },
  };
}
