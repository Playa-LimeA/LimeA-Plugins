import { guestAreas } from './life-guest-data.mjs';
import { staffData } from './life-staff-data.mjs';

const everyPeriod = ['morning', 'afternoon', 'evening'];

const legacyAlternates = {
  having_breakfast: /^home_dining_/,
  watching_tv: /^home_sofa_/,
  resting_sofa: /^home_sofa_/,
  watching_street: /^home_balcony_rail_/,
  sleeping: /^home_sleep_spot$/,
  using_computer: /^home_pc_chair$/,
  browsing_produce: /^market_produce_/,
  watching_water: /^park_deck_/,
  browsing_cafe: /^cafe_counter_order$/,
  browsing_bread: /^bakery_bread_/,
  browsing_furniture: /^shop_sofa_/,
  bus_waiting: /^junction_bus_/,
  watching_river: /^river_bridge_east_view_/,
  visiting_river_dock: /^river_pier_shore_/,
  watching_ferris_wheel: /^amusement_ferris_/,
  watching_film: /^cinema_[abf]_[ew]_\d+$/,
  clinic_waiting: /^clinic_wait_(front|back)_/,
  reading_at_library: /^reading_communal_/,
  trying_electronics: /^electronics_(demo|pc)_/,
  gym_running: /^gym_treadmill_\d+$/,
  visiting_adoption_yard: /^pet_meet_dog$/,
  eating_at_restaurant: /^restaurant_middle_[ab]_\d+$/,
  visiting_riverside_plaza: /^plaza_fountain_/,
  resting_in_shade: /^shade_bench_/,
};

const legacyAreas = {
  having_breakfast: ['餐桌', 'Dining table'],
  watching_tv: ['客厅', 'Living room'],
  resting_sofa: ['客厅', 'Living room'],
  sleeping: ['卧室', 'Bedroom'],
  watching_street: ['阳台', 'Balcony'],
  using_computer: ['电竞房', 'Gaming room'],
  browsing_produce: ['生鲜区', 'Produce section'],
  watching_water: ['木平台', 'Pond lookout'],
  browsing_cafe: ['吧台', 'Counter'],
  browsing_bread: ['展示柜', 'Display counter'],
  browsing_furniture: ['沙发展区', 'Sofa display'],
};

const areaLabels = [
  [/收银|结账/, 'Checkout'], [/候诊/, 'Waiting room'], [/挂号|取号/, 'Reception'],
  [/出餐|取饮|取货/, 'Pickup counter'], [/签到|前台|接待/, 'Reception'],
  [/卡座/, 'Booth seating'], [/沙发与电视|客厅茶几/, 'Living room'],
  [/玄关/, 'Entryway'], [/卫生间/, 'Bathroom'], [/卧室/, 'Bedroom'],
  [/厨房中岛/, 'Kitchen island'], [/厨房/, 'Kitchen'], [/餐桌|中厅散座|长桌与六人/, 'Dining tables'],
  [/阳台/, 'Balcony'], [/电竞桌/, 'Gaming room'], [/绿植|盆栽|花带/, 'Plant display'],
  [/生鲜/, 'Produce'], [/熟食|烘焙/, 'Prepared food'], [/冷藏|冷冻|冰淇淋/, 'Chilled aisle'],
  [/零食|猫狗粮|食杂/, 'Grocery shelves'], [/面包展示/, 'Bread counter'],
  [/沙发.*样板/, 'Sofa display'], [/灯饰/, 'Lighting display'],
  [/斑马线|路缘/, 'Crossing approach'], [/公交/, 'Bus stop'], [/小码头/, 'Dock'],
  [/木栈桥|木桥/, 'Footbridge'], [/喷泉/, 'Fountain'], [/摩天轮/, 'Ferris wheel'],
  [/旋转木马|飞椅/, 'Carousel and swings'], [/过山车|跳楼机/, 'Coaster and drop tower'],
  [/售票|检票/, 'Ticketing'], [/靠椅|一号厅/, 'Screen One'],
  [/放映海报|海报墙/, 'Poster wall'], [/候场/, 'Waiting area'],
  [/窗边圆桌|用餐台/, 'Window seating'], [/吧台|甜点/, 'Café counter'],
  [/经典街机|弹珠/, 'Arcade cabinets'], [/抓娃娃/, 'Claw machines'],
  [/竞速/, 'Racing games'], [/气垫球/, 'Air hockey'], [/节奏/, 'Rhythm games'],
  [/联机/, 'Multiplayer area'], [/兑换|礼品/, 'Prize counter'],
  [/徽章/, 'Pins'], [/色纸/, 'Illustration boards'], [/收藏卡/, 'Trading cards'], [/盲盒/, 'Blind boxes'],
  [/耳机|音响/, 'Audio display'], [/样机|体验台/, 'Demo stations'], [/配件/, 'Accessories'],
  [/书架/, 'Bookshelves'], [/静读|共读/, 'Reading area'], [/故事角/, 'Story corner'],
  [/借还/, 'Lending desk'], [/观众席|舞台/, 'Performance space'], [/陶艺/, 'Pottery stations'],
  [/手作|社团/, 'Activity tables'], [/储物/, 'Lockers'], [/饮水/, 'Water station'],
  [/跑步机/, 'Treadmills'], [/单车|划船机/, 'Cardio area'], [/力量/, 'Strength area'],
  [/瑜伽|把杆/, 'Stretching area'], [/花墙|鲜切花|花束/, 'Flower display'],
  [/领养|小狗|小猫|小兔/, 'Adoption yard'], [/玩具|牵引绳/, 'Pet supplies'],
  [/观景|看水|木平台|护栏/, 'Lookout'], [/长椅|长凳|软椅/, 'Benches'],
  [/步道|长廊|小径|人行道|通道/, 'Walkway'], [/门外|门前|广场|前坪/, 'Forecourt'],
  [/入口|门廊|门口/, 'Entrance'], [/饮料|爆米花|棉花糖/, 'Snack counter'],
  [/陈列|展台|置物架/, 'Display area'],
];

const verbs = [
  [/等叫号|候诊/, 'Waiting for their turn'], [/公交|等车/, 'Waiting for the bus'],
  [/结账|付款|收银/, 'Waiting at the checkout'], [/取餐|外带|取饮|取票/, 'Waiting at the pickup counter'],
  [/等|排队/, 'Waiting'], [/睡觉|午睡/, 'Sleeping'], [/换鞋/, 'Changing shoes'], [/换衣|选衣|穿衣/, 'Choosing what to wear'],
  [/洗澡|淋浴|洗头/, 'Taking a shower'], [/卫生间|如厕/, 'Using the bathroom'],
  [/刷牙|洗脸|洗手/, 'Washing up'], [/擦|清洗|整理|收拾|叠被/, 'Tidying up'],
  [/浇水|盆土|叶片|照看.*植物/, 'Tending the plants'], [/泡|冲咖啡/, 'Making a drink'],
  [/做.*饭|备餐|准备食材|做.*简餐|洗菜/, 'Preparing food'],
  [/吃饭|用餐|简餐|吃早餐|吃.*点心/, 'Eating'], [/喝/, 'Having a drink'],
  [/看电视/, 'Watching TV'], [/电影|放映/, 'Watching a movie'],
  [/动画|表演|演出/, 'Watching a performance'], [/看书|读书|翻书|阅读|读绘本/, 'Reading'],
  [/跑步/, 'Running'], [/瑜伽|伸展|热身|拉伸/, 'Stretching'],
  [/单车|划船|力量|练习|训练/, 'Exercising'], [/抓娃娃|竞速|投篮|节奏|游戏|开局|街机|弹珠/, 'Playing a game'],
  [/用电脑|电竞/, 'Using the computer'], [/样机|试听|体验|试用/, 'Trying a demo'],
  [/聊天|说话|碰面|见同伴/, 'Meeting up'], [/休息|歇|发呆|小憩|坐/, 'Taking a break'],
  [/散步|慢走|沿.*走|逛街/, 'Taking a walk'], [/看水|观水|看河|看.*街景|看风景|观景|看.*喷泉/, 'Taking in the view'],
  [/咨询|询问|问路|问.*空桌/, 'Asking for information'],
  [/选|挑|看看|观察|看|逛/, 'Looking around'],
];

function text(value, language = 'zh') {
  return typeof value === 'string' ? (language === 'zh' ? value : undefined) : value?.[language];
}

function labelForAction(row) {
  const first = text(row.action)?.split(/[、，。；｜]/)[0]?.trim();
  if (!first) return null;
  if (/完成|已经|运行时|待核对|真正领养|入库|支付成功|登上公交|取药|就诊|身体检查|量血压|诊疗|给人|清点柜内/.test(first)) {
    return null;
  }
  let zh = first;
  if (/收银|结账|付款|付钱|扫码支付/.test(first)) zh = '在柜台等候结账';
  else if (/领养|报名|购票|售票|买票/.test(first)) zh = '在柜台等候咨询';
  else if (/领饮|取饮|领取|拿到|购买|借还|借书|还书/.test(first)) zh = '在服务台等候办理';
  return {
    zh,
    en: (zh === first && text(row.action, 'en')) || verbs.find(([pattern]) => pattern.test(zh))?.[1] || 'Spending time here',
  };
}

function areaFor(row, location) {
  const zh = text(row.area);
  const en = text(row.area, 'en') || areaLabels.find(([pattern]) => pattern.test(zh))?.[1] || location.name.en;
  return { zh, en };
}

export function activityGate(scene, point) {
  if (scene === 'pet_store') {
    if (/^(pet_adoption_|pet_meet_|pet_yard_bench|pet_staff_yard_|adoption_gate|yard_visit|meet_dog)/.test(point)) return 'adoption_yard';
    if (/^(pet_store_front|pet_store_facade_wait|pet_store_yard_sign|pet_front_sidewalk|yard_front_sidewalk|store_front_walk)/.test(point)) return 'always';
  }
  if (scene === 'east_junction' && /^(bus_wait|junction_bus_)/.test(point)) return 'bus_stop';
  if (scene === 'river_crossing' && /^(to_small_pier|river_pier_shore_)/.test(point)) return 'river_dock';
  if (scene === 'riverside_plaza' && /^plaza_prom_|^plaza_.*gate_wait/.test(point)) return 'always';
  if (scene === 'cinema' && /^cinema_(forecourt|exterior|poster_outer)/.test(point)) return 'always';
  if (scene === 'amusement_park' && /^amusement_gate_wait_/.test(point)) return 'always';
  if (scene === 'clinic' && /^clinic_outer_meet_/.test(point)) return 'always';
  if (scene === 'community_reading_house' && /^reading_outside_/.test(point)) return 'always';
  if (scene === 'restaurant' && /^restaurant_(forecourt_wait|out_seat_)/.test(point)) return 'always';
  return scene;
}

function periodsFor(scene, id, action) {
  if (/等|排队|和.*聊天|同桌|接待|给.*指路|准备开局/.test(action)) return [];
  if (scene === 'home') {
    if (/^home_(foyer_shoes|bedside_tidying|wardrobe)/.test(id)) return ['morning'];
    if (/^home_bath_shower/.test(id)) return ['morning', 'evening'];
    return everyPeriod;
  }
  if (scene === 'bakery' || scene === 'park' || scene === 'shade_walk' || scene === 'gym') return everyPeriod;
  return ['afternoon', 'evening'];
}

const counterAreas = {
  cafe: ['吧台', 'Counter'],
  restaurant: ['迎宾台', 'Host desk'],
  convenience_store: ['收银台', 'Checkout'],
  supermarket: ['人工收银区', 'Staffed checkout'],
  clinic: ['前台与候诊区', 'Reception and waiting area'],
  cinema: ['售票区', 'Ticketing'],
  amusement_park: ['门口接待区', 'Entrance reception'],
  community_reading_house: ['借还台', 'Lending desk'],
};

function counterArea(scene, id) {
  if (scene === 'pet_store' && /yard|adoption/.test(id)) return ['领养小院', 'Adoption yard'];
  if (scene === 'cinema' && /ticket_queue|check_guest/.test(id)) return ['检票口', 'Ticket check'];
  if (scene === 'restaurant' && id.includes('pickup')) return ['出餐窗口', 'Pickup counter'];
  return counterAreas[scene] ?? ['接待柜台', 'Service counter'];
}

function counterActivities(scene, location) {
  if (!staffData[scene]) return [];
  const reachable = new Set(location.edges.flat());
  const groups = new Map();
  for (const [id, point] of Object.entries(staffData[scene].points)) {
    const { use, activityName } = point;
    if (!reachable.has(id) || !['service', 'queue', 'seat'].includes(use)) continue;
    const [zh, en] = counterArea(scene, id);
    const gate = activityGate(scene, id);
    const name = use === 'service'
      ? (/pickup/.test(id)
        ? { zh: '在取餐位等候', en: 'Waiting at the pickup counter' }
        : { zh: '在柜台等候接待', en: 'At the counter for service' })
      : activityName;
    const key = JSON.stringify([zh, name.zh, use, gate]);
    const group = groups.get(key);
    if (group) group[1].points.push(id);
    else groups.set(key, [`service_${scene}_${id}`, {
      scene, point: id, points: [id], area: { zh, en }, name, gate, periods: [],
    }]);
  }
  return groups.values();
}

export function withLifeActivities(legacy, locations) {
  const result = {};
  for (const [activity, stop] of Object.entries(legacy)) {
    const rows = guestAreas[stop.scene] ?? [];
    const equivalents = rows
      .filter(({ id }) => legacyAlternates[activity]?.test(id))
      .map(({ id }) => id);
    const labels = legacyAreas[activity];
    result[activity] = {
      ...stop,
      ...(labels && { area: { zh: labels[0], en: labels[1] } }),
      points: [...new Set([stop.point, ...equivalents])],
      gate: activityGate(stop.scene, stop.point),
    };
  }

  for (const [scene, rows] of Object.entries(guestAreas)) {
    const groups = new Map();
    for (const row of rows) {
      if (
        !['stand', 'seat'].includes(row.kind) ||
        (scene === 'restaurant' && /^restaurant_(kitchen_|pickup_left|chef_pass|waiter_)/.test(row.id)) ||
        (scene === 'clinic' && /^clinic_(primary|followup|vitals|pharmacy)/.test(row.id)) ||
        (scene === 'home' && row.id === 'home_sleep_spot')
      ) continue;
      const name = labelForAction(row);
      if (!name) continue;
      const area = areaFor(row, locations[scene]);
      const gate = activityGate(scene, row.id);
      const key = JSON.stringify([area.zh, name.zh, gate]);
      const existing = groups.get(key);
      if (existing) {
        if (!existing.stop.points.includes(row.id)) existing.stop.points.push(row.id);
        continue;
      }
      groups.set(key, {
        id: `daily_${row.id}`,
        stop: {
          scene, point: row.id, points: [row.id], area, name, gate,
          periods: periodsFor(scene, row.id, name.zh),
        },
      });
    }
    for (const { id, stop } of groups.values()) {
      if (Object.hasOwn(result, id)) throw new Error(`Duplicate town activity ${id}`);
      result[id] = stop;
    }
    for (const [id, stop] of counterActivities(scene, locations[scene])) result[id] = stop;
  }
  return result;
}
