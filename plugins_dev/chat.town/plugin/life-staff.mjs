import { pointFor } from './life-geometry.mjs';
import { closeTownAt, isTownOpen, townHours } from './life-hours.mjs';
import { staffData } from './life-staff-data.mjs';
import { findWalk } from './routes.mjs';

const minuteMs = 60_000;
const walkingSpeed = 3.5;
const labels = (zh, en) => ({ zh, en });
const moving = labels('正在场内走动', 'Walking to another work area');
const directingExit = labels('正在指引离场', 'Giving exit directions');

const everyDay = [0, 1, 2, 3, 4, 5, 6];
const weekdays = [1, 2, 3, 4, 5];
const weekend = [0, 6];
const exceptMonday = [0, 2, 3, 4, 5, 6];

function minutes(time) {
  const [hour, minute] = time.split(':').map(Number);
  return 60 * hour + minute;
}

function hours(days, start, end) {
  const first = minutes(start);
  const last = minutes(end);
  return { days, first, last: last <= first ? last + 24 * 60 : last };
}

const daily = (start, end) => hours(everyDay, start, end);
const worker = (id, name, ...shifts) => ({ id, name, shifts });
const shift = (id, name, start, end) => worker(id, name, daily(start, end));
const job = (zh, en, point, workers, extra = {}) => ({
  jobName: labels(zh, en), point, workers, ...extra,
});

export const staffRoster = {
  cafe: [job('咖啡师', 'Barista', 'cafe_staff_bar', [
    worker('lin-xi', '林汐', hours(weekdays, '08:00', '14:00'), hours(weekend, '08:30', '15:00')),
    worker('zhou-yu', '周榆', hours(weekdays, '14:00', '20:30'), hours(weekend, '15:00', '21:30')),
  ], { idle: labels('在擦拭吧台和整理杯具', 'Wiping the counter and organising cups') })],
  bakery: [job('面包店员', 'Bakery clerk', 'bakery_staff_register', [
    shift('xu-mai', '许麦', '07:00', '13:00'), shift('tao-he', '陶禾', '13:00', '19:30'),
  ], { idle: labels('在给柜台补面包', 'Restocking the bread counter') })],
  shop: [job('家具顾问', 'Furniture adviser', 'shop_staff_register', [
    worker('su-kai', '苏楷', hours(weekdays, '10:00', '14:30'), hours(weekend, '10:00', '15:00')),
    worker('fang-ning', '方宁', hours(weekdays, '14:30', '19:00'), hours(weekend, '15:00', '20:00')),
  ], { idle: labels('在整理订单和样品册', 'Organising orders and sample books') })],
  supermarket: [job('超市店员', 'Market clerk', 'market_staff_register_02', [
    shift('ye-qing', '叶青', '08:30', '15:30'), shift('chen-man', '陈满', '15:30', '22:00'),
  ], { idle: labels('在收银台整理购物袋', 'Organising shopping bags at the register') })],
  flower_shop: [job('花艺店员', 'Florist', 'florist_staff_side', [
    shift('bai-zhi', '白芷', '08:30', '14:00'), shift('wen-zhi', '温栀', '14:00', '19:30'),
  ], { alternate: 'florist_staff_wrap' })],
  pet_store: [job('宠物店员与领养向导', 'Pet shop clerk and adoption guide', 'pet_staff_counter', [
    shift('tang-guo', '唐果', '10:00', '14:00'), shift('qiao-an', '乔安', '14:00', '19:30'),
  ], { idle: labels('在柜台整理宠物用品单', 'Organising pet supplies at the counter'), yard: true })],
  arcade: [job('电玩服务员', 'Arcade attendant', 'arcade_staff_counter', [
    worker('shi-fan', '石帆', hours(weekdays, '11:30', '17:00'), hours(weekend, '10:00', '17:00')),
    worker('wen-le', '闻乐', hours([1, 2, 3, 4], '17:00', '22:00'), hours([0, 5, 6], '17:00', '23:00')),
  ], { idle: labels('在服务台整理兑奖单', 'Organising prize records at the service desk') })],
  cinema: [job('影院售票与引导', 'Cinema attendant', 'cinema_staff_box_office', [
    worker('shen-ying', '沈映', hours(weekdays, '12:00', '18:00'), hours(weekend, '10:30', '17:00')),
    worker('gu-chuan', '顾川', hours(weekdays, '18:00', '23:00'), hours(weekend, '17:00', '23:30')),
  ], { alternate: 'cinema_staff_ticket_check', showExitDirections: true })],
  collectibles_shop: [job('周边店员', 'Merchandise clerk', 'collectibles_staff_counter', [
    worker('lu-yao', '鹿遥', hours(weekdays, '11:00', '16:00'), hours(weekend, '10:00', '16:00')),
    worker('sang-ning', '桑宁', hours(weekdays, '16:00', '20:30'), hours(weekend, '16:00', '21:30')),
  ], { idle: labels('在收银台整理包装材料', 'Organising packaging at the register') })],
  convenience_store: [job('便利店店员', 'Convenience store clerk', 'cashier_station', [
    shift('xu-chen', '许晨', '06:00', '14:00'),
    shift('meng-he', '孟和', '14:00', '22:00'),
    shift('jiang-ye', '江夜', '22:00', '06:00'),
  ], { alternate: 'convenience_staff_hot_food' })],
  electronics_store: [job('数码店员', 'Electronics clerk', 'electronics_staff_counter', [
    worker('lu-yan', '陆言', hours(weekdays, '10:30', '15:30'), hours(weekend, '10:00', '15:30')),
    worker('xia-yu', '夏屿', hours(weekdays, '15:30', '20:30'), hours(weekend, '15:30', '21:00')),
  ], { idle: labels('在柜台整理样机说明', 'Organising product guides at the counter') })],
  restaurant: [
    job('餐馆服务员', 'Restaurant waiter', 'restaurant_staff_host', [
      shift('he-mi', '何米', '11:00', '14:30'), shift('liang-yuan', '梁沅', '17:00', '22:00'),
    ], { restaurant: 'waiter' }),
    job('餐馆厨师', 'Restaurant cook', 'restaurant_kitchen_prep', [
      shift('cheng-zhou', '程舟', '10:30', '14:30'), shift('luo-rong', '罗蓉', '16:30', '22:00'),
    ], { restaurant: 'chef' }),
  ],
  amusement_park: [job('游乐园入口接待', 'Park entrance attendant', 'amusement_staff_ticket', [
    worker('liu-qing', '柳晴', hours(weekdays, '10:00', '14:30'), hours(weekend, '09:30', '14:30')),
    worker('yu-cheng', '于澄', hours(weekdays, '14:30', '19:00'), hours(weekend, '14:30', '20:30')),
  ], { alternate: 'amusement_staff_patrol', showExitDirections: true })],
  clinic: [job('诊所前台', 'Clinic receptionist', 'clinic_staff_reception', [
    worker('song-he', '宋禾', hours(weekdays, '08:30', '13:30'), hours([6], '09:00', '16:00')),
    worker('yu-an', '俞安', hours(weekdays, '13:30', '18:30'), hours([0], '09:00', '16:00')),
  ], { alternate: 'clinic_staff_papers' })],
  community_hall: [job('活动馆接待', 'Community hall receptionist', 'hall_staff_reception', [
    shift('zhong-ning', '钟宁', '09:00', '15:00'), shift('luo-tian', '罗恬', '15:00', '21:00'),
  ], { alternate: 'hall_staff_materials' })],
  community_reading_house: [job('书屋借阅员', 'Library assistant', 'reading_staff_lending', [
    worker('jian-shu', '简书', hours(exceptMonday, '09:00', '14:30')),
    worker('wen-xia', '文夏', hours(exceptMonday, '14:30', '20:00')),
  ], { alternate: 'reading_staff_cart' })],
  gym: [job('健身房前台', 'Gym receptionist', 'gym_staff_reception', [
    shift('he-song', '贺松', '06:00', '14:30'), shift('xiang-qing', '向晴', '14:30', '23:00'),
  ], { alternate: 'gym_staff_patrol', showExitDirections: true })],
};

function localTime(day, minute, offset = 0) {
  return new Date(day.getFullYear(), day.getMonth(), day.getDate() + offset, 0, minute).getTime();
}

function findShift(workers, townAt) {
  const day = new Date(townAt);
  const yesterday = new Date(day.getFullYear(), day.getMonth(), day.getDate() - 1).getDay();
  for (const person of workers) {
    for (const { days, first, last } of person.shifts) {
      const candidates = days.includes(day.getDay()) ? [0] : [];
      if (last > 24 * 60 && days.includes(yesterday)) candidates.push(-1);
      for (const offset of candidates) {
        const starts = localTime(day, first, offset);
        const ends = localTime(day, last, offset);
        if (townAt >= starts && townAt < ends) return { person, starts };
      }
    }
  }
  return undefined;
}

const routesByScene = Object.fromEntries(Object.entries(staffData).map(([scene, value]) => [
  scene, value.staffRoutes.flatMap((route) => route.slice(1).map((id, index) => [route[index], id])),
]));

function travel(scene, from, to, start, now) {
  let begins = start;
  let point = from;
  for (const next of findWalk(routesByScene[scene], from, to)) {
    const a = pointFor(scene, point).position;
    const b = pointFor(scene, next).position;
    const distance = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const ends = begins + Math.max(100, Math.round(distance * 1_000 / walkingSpeed));
    if (now < ends) {
      return { point, motion: { from: point, to: next, startsAt: begins, endsAt: ends } };
    }
    point = next;
    begins = ends;
  }
  return { point: to };
}

function cycle(scene, townClock, wallNow, elapsedTown, minutesPerCycle, stops) {
  const townCycleTime = minutesPerCycle * minuteMs;
  const inCycle = elapsedTown % townCycleTime;
  const index = stops.findLastIndex(([after]) => inCycle >= after * minuteMs);
  const [after, point, activityName] = stops[index];
  if (index === 0 && elapsedTown < townCycleTime) return { point, activityName };
  const previousPoint = stops[index === 0 ? stops.length - 1 : index - 1][1];
  if (point === previousPoint) return { point, activityName };
  const startsAt = wallNow - townClock.wallDuration(inCycle - after * minuteMs);
  const sample = travel(scene, previousPoint, point, startsAt, wallNow);
  return { ...sample, activityName: sample.motion ? moving : activityName };
}

function yardCycle(scene, role, townClock, townAt, wallNow) {
  if (!isTownOpen('adoption_yard', townAt)) return { point: role.point };
  const day = new Date(townAt);
  const closes = closeTownAt('adoption_yard', townAt);
  const opening = townHours.adoption_yard.find(({ end }) => localTime(day, end) === closes);
  const elapsed = townAt - localTime(day, opening.start);
  const cycleMinutes = 26;
  const nextReturn = townAt - (elapsed % (cycleMinutes * minuteMs)) + 20 * minuteMs;
  if (nextReturn + 2 * minuteMs >= closes) return { point: role.point };
  return cycle(scene, townClock, wallNow, elapsed, cycleMinutes, [
    [0, role.point], [10, 'pet_staff_yard'], [20, role.point],
  ]);
}

function restaurantCycle(scene, role, townClock, townAt, wallNow, starts) {
  const serving = isTownOpen(scene, townAt, { admission: false });
  if (!serving) return { point: role.point };
  const opening = role.restaurant === 'chef' ? starts + 30 * minuteMs : starts;
  const stops = role.restaurant === 'chef' ? [
    [0, 'restaurant_kitchen_prep'],
    [6, 'restaurant_kitchen_stove'],
    [12, 'restaurant_kitchen_plate'],
    [16, 'restaurant_chef_pass'],
    [20, 'restaurant_kitchen_prep'],
  ] : [
    [0, 'restaurant_staff_host'],
    [15, 'restaurant_pickup_left'],
    [20, 'restaurant_waiter_table_a'],
    [26, 'restaurant_staff_host'],
  ];
  return cycle(scene, townClock, wallNow, Math.max(0, townAt - opening), 32, stops);
}

function assignment(scene, role, townClock, townAt, wallNow, starts) {
  if (role.restaurant) return restaurantCycle(scene, role, townClock, townAt, wallNow, starts);
  if (role.yard) {
    const sample = yardCycle(scene, role, townClock, townAt, wallNow);
    if (sample.point !== role.point || sample.motion) return sample;
  }
  const sample = cycle(scene, townClock, wallNow, townAt - starts, 35, [
    [0, role.point], [24, role.alternate ?? role.point, role.idle], [30, role.point],
  ]);
  if (role.showExitDirections && !sample.motion && !isTownOpen(scene, townAt)) {
    return { ...sample, activityName: directingExit };
  }
  return sample;
}

export function onDutyStaff(scene, townClock, wallNow) {
  if (!Object.hasOwn(staffRoster, scene)) return [];
  const townAt = townClock.at(wallNow);
  const onDuty = [];
  for (const role of staffRoster[scene]) {
    const active = findShift(role.workers, townAt);
    if (!active) continue;
    const { point, motion, activityName } = assignment(scene, role, townClock, townAt, wallNow, active.starts);
    onDuty.push({
      characterId: 'town-staff:' + active.person.id,
      kind: 'staff',
      name: active.person.name,
      point,
      activityName: activityName ?? staffData[scene].points[point].activityName,
      jobName: role.jobName,
      ...(motion ? { motion } : {}),
    });
  }
  return onDuty;
}
