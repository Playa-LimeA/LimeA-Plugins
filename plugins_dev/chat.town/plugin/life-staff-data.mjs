// Coordinates follow the exported scene models: east, height, south.
// Each service route connects to a public waypoint. Only staff use staffRoutes.
const label = (zh, en) => ({ zh, en });

const stop = (position, facing, use, zh, en) => ({
  position, facing, use, activityName: label(zh, en),
});
const employee = (position, facing, zh, en) => stop(position, facing, 'staff', zh, en);
const service = (position, facing, zh, en) => stop(position, facing, 'service', zh, en);
const queue = (position, facing, zh = '排队等候', en = 'Waiting in line') =>
  stop(position, facing, 'queue', zh, en);
const seat = (position, facing, zh, en) => stop(position, facing, 'seat', zh, en);

function site(points, staffRoutes, guestRoutes, aliases = {}) {
  const markers = { ...points };
  for (const [id, modelPoint] of Object.entries(aliases)) {
    markers[id] = { ...markers[id], modelPoint, seatId: modelPoint };
  }
  function routes(chains, access) {
    const turns = new Map();
    return chains.map((chain) => chain.map((step, i) => {
      if (typeof step === 'string') return step;
      const signature = step.join(',');
      const existing = turns.get(signature);
      if (existing) return existing;
      const id = [chain.at(-1), access, 'turn', i].join('_');
      markers[id] = { position: step, use: 'turn' };
      turns.set(signature, id);
      return id;
    }));
  }
  return {
    points: markers,
    staffRoutes: routes(staffRoutes, 'staff'),
    guestRoutes: routes(guestRoutes, 'guest'),
  };
}

export const staffData = {
  cafe: site({
    cafe_staff_bar: employee([1.90, 0.01, -3.90], 0, '在吧台接单和备咖啡', 'Taking orders and preparing coffee'),
    cafe_counter_order: service([1.873, 0, -2.479], 180, '在吧台点咖啡', 'Ordering coffee at the counter'),
    cafe_staff_queue_a: queue([1.90, 0, -1.80], 180),
    cafe_staff_queue_b: queue([2.60, 0, -1.80], 270),
    cafe_pickup_wait: queue([0.132, 0, -2.258], 180, '在等咖啡做好', 'Waiting for coffee'),
    cafe_pickup_ready: service([1.096, 0, -2.474], 180, '在吧台取咖啡', 'Picking up coffee'),
  }, [
    ['counter_turn', [-1.20, 0, -2.70], [-1.20, 0, -3.70], [-0.90, 0.01, -3.80], 'cafe_staff_bar'],
  ], [
    ['counter_turn', [0, 0, -1.80], 'cafe_staff_queue_a'],
    ['counter_turn', [0.125, 0, -0.75], [0.20, 0, -0.70], [0.25, 0, -0.625],
      [0.50, 0, -0.60], [1.40, 0, -0.50], [2, 0, -0.60], [2.125, 0, -0.625], [2.20, 0, -0.90], 'cafe_staff_queue_b'],
  ], { cafe_counter_order: 'order_at_counter', cafe_pickup_wait: 'wait_for_drink', cafe_pickup_ready: 'collect_coffee' }),

  bakery: site({
    bakery_staff_register: employee([1.50, 0.002, -3.70], 0, '在柜台打包面包', 'Packing bread at the counter'),
    bakery_pay_counter: service([1.43, 0.023, -1.695], 180, '在柜台选面包并付款', 'Choosing and paying for bread'),
    bakery_pay_wait: queue([1.60, 0.002, -1], 180),
    bakery_staff_queue_b: queue([2.30, 0.002, -1], 270),
    bakery_staff_pickup: service([2.461, 0.023, -1.757], 180, '在取打包好的面包', 'Collecting packed bread'),
  }, [
    ['browse_bread', [-1.80, 0.002, -2.10], [-1.80, 0.002, -3.30], [-1.50, 0.002, -3.40], 'bakery_staff_register'],
  ], [
    ['browse_bread', 'bakery_pay_counter'],
    ['browse_bread', 'bakery_pay_wait'],
    ['browse_bread', [0.60, 0.002, -0.60], [2.30, 0.002, -0.60], 'bakery_staff_queue_b'],
    ['browse_bread', [0.60, 0.002, -0.60], [2.30, 0.002, -0.60], 'bakery_staff_pickup'],
  ], { bakery_pay_counter: 'order', bakery_staff_pickup: 'pickup' }),

  shop: site({
    shop_staff_register: employee([2.20, 0, -2.10], 0, '在柜台介绍家具和登记订单', 'Advising on furniture and taking orders'),
    shop_checkout_counter: service([2.247, 0, -0.855], 180, '在确认家具尺寸和配送', 'Confirming furniture sizes and delivery'),
    shop_checkout_wait: queue([1.50, 0, -0.50], 115),
    shop_staff_queue_b: queue([0.80, 0, -1.20], 45),
  }, [
    ['main_aisle', [1.20, 0, -2.10], 'shop_staff_register'],
  ], [
    ['from_street', 'shop_checkout_counter'],
    ['from_street', 'shop_checkout_wait'],
    ['from_street', 'shop_staff_queue_b'],
  ], { shop_checkout_counter: 'checkout' }),

  supermarket: site({
    market_staff_register_02: employee([2.60, 0.007, 6.40], 90, '在二号收银台扫码和装袋', 'Scanning and bagging at register two'),
    market_staff_counter_b: service([4.61, 0.055, 5.64], 270, '在二号收银台付款', 'Paying at register two'),
    market_staff_queue: queue([5.01, 0.055, 3.33], 0),
    market_staff_queue_b: queue([5, 0.007, 2.60], 0),
    market_staff_counter_fallback: { ...employee([3.20, 0.007, 3.80], 10, '在引导自助结账', 'Helping with self-checkout'), alternativeFor: 'market_staff_register_02' },
  }, [
    ['market_aisle', [1.50, 0.007, 4.40], 'market_staff_register_02'],
    ['market_aisle', 'market_staff_counter_fallback'],
  ], [
    ['market_aisle', [4.20, 0.007, 4.20], [4.40, 0.007, 4.60], 'market_staff_counter_b'],
    ['market_aisle', 'market_staff_queue'],
    ['market_aisle', 'market_staff_queue_b'],
  ]),

  flower_shop: site({
    florist_staff_wrap: employee([-0.30, 0.044, -3.20], 0, '在包扎花束', 'Wrapping flower bouquets'),
    florist_staff_side: employee([-1, 0.038, -2.50], 45, '在介绍花材和收款', 'Recommending flowers and taking payments'),
    florist_staff_service: service([-0.30, 0.044, -1.80], 180, '在选包装和取花', 'Choosing wrapping and collecting flowers'),
    florist_staff_queue_a: queue([0.90, 0.044, -1], 235),
    florist_staff_queue_b: queue([1.65, 0.044, -1], 270),
  }, [
    ['flower_aisle', [0.20, 0.044, 0.50], [0.20, 0.044, -1.20], [-0.80, 0.044, -2.00],
      [-0.80, 0.044, -3.10], [-0.625, 0.044, -3.125], [-0.625, 0.044, -3.25], [-0.50, 0.044, -3.20], 'florist_staff_wrap'],
    ['flower_aisle', [0.20, 0.044, 0.50], [0.20, 0.044, -1.20], [-0.80, 0.044, -2.00], 'florist_staff_side'],
  ], [
    ['flower_aisle', [0.125, 0.044, 0.25], [0.20, 0.044, -1.20], 'florist_staff_service'],
    ['flower_aisle', [0.20, 0.044, 0.50], 'florist_staff_queue_a'],
    ['flower_aisle', [0.20, 0.044, 0.50], 'florist_staff_queue_b'],
  ]),

  pet_store: site({
    pet_staff_counter: employee([-3.30, 0.024, 1.20], 0, '在柜台接待和登记领养咨询', 'Helping customers and logging adoption inquiries'),
    pet_shop_checkout: service([-3.35, 0.028, 3.31], 180, '在柜外咨询和付款', 'Asking about pet supplies and paying'),
    pet_inside_wait: queue([-8.19, 0.028, 2.48], 270, '在等待柜台叫号', 'Waiting to be called to the counter'),
    pet_inside_bench_a: seat([-11.10, 0.56, 2.74], 90, '坐在长椅上等候', 'Waiting on the shop bench'),
    pet_inside_bench_b: seat([-11.10, 0.56, 1.88], 90, '坐在长椅上等候', 'Waiting on the shop bench'),
    pet_staff_yard: employee([2.40, 0, 2.90], 90, '在领养小院介绍动物', 'Introducing animals in the adoption yard'),
    pet_staff_yard_guest: service([3.60, 0.030, 2.90], 270, '在小院向店员咨询领养', 'Talking to staff about adoption in the yard'),
    pet_adoption_wait_side: queue([4.30, 0, 3.80], 220, '在小院等候带看', 'Waiting for a visit in the adoption yard'),
    pet_staff_yard_wait_b: queue([5.20, 0.023, 2.80], 270, '在小院等候带看', 'Waiting for a visit in the adoption yard'),
  }, [
    ['pet_staff_counter', [-4.70, 0.024, 1.50], [-5.20, 0.024, 1.80], 'pet_store_entry',
      'store_front_walk', 'yard_front_sidewalk', 'adoption_gate', [3.10, 0.030, 4.30], 'pet_staff_yard'],
  ], [
    ['pet_store_entry', 'pet_shop_checkout'],
    ['wait_pet_store', [-9.70, 0.024, 3.30], [-10.20, 0.024, 3.30], [-10.40, 0.024, 3], 'pet_inside_bench_a'],
    ['wait_pet_store', [-9.90, 0.024, 2], [-10.40, 0.024, 1.90], 'pet_inside_bench_b'],
    ['adoption_gate', [3.10, 0.030, 4.30], 'pet_staff_yard_guest'],
    ['adoption_gate', [3.40, 0.030, 3.80], 'pet_adoption_wait_side'],
    ['adoption_gate', [3.60, 0.030, 3.60], 'pet_staff_yard_wait_b'],
  ], { pet_inside_wait: 'wait_pet_store' }),

  arcade: site({
    arcade_staff_counter: employee([8.75, 0.050, 6.08], 180, '在服务台协助结算和兑奖', 'Helping with payments and prize redemption'),
    arcade_counter_guest: service([8.75, 0.021, 3.82], 0, '在服务台咨询兑奖', 'Asking about prizes at the service desk'),
    arcade_counter_wait_a: queue([11.45, 0.021, 3.90], 270),
    arcade_counter_wait_b: queue([11.90, 0.050, 4.30], 270),
  }, [
    ['from_street', [7.10, 0.050, 6.90], 'arcade_staff_counter'],
  ], [
    ['from_street', [7.75, 0.050, 4.375], [7.90, 0.050, 4.40], 'arcade_counter_guest'],
    ['from_street', [7.75, 0.050, 4.375], [7.90, 0.050, 4.40], 'arcade_counter_wait_a'],
    ['from_street', [7.75, 0.050, 4.375], [7.90, 0.050, 4.40], [11.125, 0.050, 4.375], [11.20, 0.050, 4.50], 'arcade_counter_wait_b'],
  ]),

  cinema: site({
    cinema_staff_box_office: employee([6.14, 0.164, -8.43], 330, '在售票柜出票', 'Issuing tickets at the box office'),
    cinema_ticket: service([5.35, 0.170, -6.92], 150, '在售票柜买票', 'Buying a cinema ticket'),
    cinema_box_office_wait_a: queue([5.35, 0.164, -6.11], 180, '在排队买电影票', 'Queuing for cinema tickets'),
    cinema_box_office_wait_b: queue([5.35, 0.164, -5.38], 180, '在排队买电影票', 'Queuing for cinema tickets'),
    cinema_staff_ticket_check: employee([2.40, 0.216, 3.36], 90, '在影厅门外检票', 'Checking tickets at the auditorium door'),
    cinema_check_guest: service([3.02, 0.164, 3.44], 270, '在影厅门外出示票据', 'Showing a ticket at the auditorium door'),
    cinema_ticket_queue_a: queue([4.18, 0.170, 2.76], 235, '在影厅门外等检票', 'Waiting at the auditorium door'),
  }, [
    ['cinema_staff_box_office', [6.14, 0.164, -7.39], [6.14, 0.164, -4.95], 'foyer_main_aisle',
      'auditorium_door_approach', 'cinema_staff_ticket_check'],
  ], [
    ['foyer_main_aisle', [5.35, 0.164, -4.90], 'cinema_box_office_wait_b',
      'cinema_box_office_wait_a', 'cinema_ticket'],
    ['auditorium_door_approach', 'cinema_check_guest'],
    ['auditorium_door_approach', 'cinema_ticket_queue_a'],
  ]),

  collectibles_shop: site({
    collectibles_staff_counter: employee([5.79, 0.017, 2.66], 0, '在收银台打包周边', 'Packing merchandise at the register'),
    collectibles_checkout: service([5.67, 0.046, 4.94], 180, '在收银台买周边', 'Paying for merchandise'),
    collectibles_checkout_queue: queue([4.55, 0.046, 5.16], 100, '在等周边打包', 'Waiting for merchandise to be wrapped'),
    collectibles_checkout_wait_b: queue([3.85, 0.017, 5.19], 100, '在等周边打包', 'Waiting for merchandise to be wrapped'),
  }, [
    ['enter_collectibles', [4.50, -0.002, 3], 'collectibles_staff_counter'],
  ], [
    ['enter_collectibles', 'collectibles_checkout'],
    ['enter_collectibles', 'collectibles_checkout_queue'],
    ['enter_collectibles', 'collectibles_checkout_wait_b'],
  ]),

  convenience_store: site({
    cashier_station: employee([4.61, 0.015, -3.90], 270, '在收银台扫码和装袋', 'Scanning and bagging at the register'),
    checkout: service([3.20, 0, -3.90], 90, '在便利店结账', 'Paying at the convenience store'),
    queue_checkout: queue([2.85, 0, -3.10], 155),
    convenience_checkout_wait_b: queue([2.30, -0.020, -3.10], 132),
    convenience_staff_hot_food: employee([4.60, 0, -1.75], 270, '在补充热食和整理器具', 'Restocking hot food and tidying tools'),
  }, [
    ['from_street', [4.125, 0, -1], [4.25, 0, -1], [4.30, 0, -1.10], [4.375, 0, -1.125],
      'convenience_staff_hot_food', 'cashier_station'],
  ], [
    ['store_aisle', 'queue_checkout', 'checkout'],
    ['store_aisle', [2.50, -0.020, -2.875], [2.375, -0.020, -3], [2.375, -0.020, -3.125],
      'convenience_checkout_wait_b'],
  ]),

  electronics_store: site({
    electronics_staff_counter: employee([2.85, 0.041, 1.10], 0, '在柜台核对商品和收款', 'Checking products and taking payments'),
    electronics_counter_guest: service([2.40, 0.041, 2.94], 180, '在柜台结账或取货', 'Paying for or collecting a product'),
    electronics_cash_wait: queue([1.19, 0.055, 2.79], 90, '在等取小票或商品', 'Waiting for a receipt or a product'),
  }, [
    ['entry_aisle', 'electronics_staff_counter'],
  ], [
    ['entry_aisle', [2.125, 0.041, 2.875], 'electronics_counter_guest'],
    ['entry_aisle', 'electronics_cash_wait'],
  ]),

  restaurant: site({
    restaurant_staff_host: employee([6.72, 0.037, 5.68], 323, '在迎宾台接待和核对候位', 'Greeting guests and checking the waiting list'),
    restaurant_host: service([5.21, 0.041, 6.83], 90, '在迎宾台报人数或结账', 'Checking in or paying at the host desk'),
    restaurant_host_wait: queue([4.61, 0.041, 7.47], 57, '在门厅等服务员带位', 'Waiting to be seated'),
    restaurant_pickup_left: employee([2.06, 0.037, -3.26], 180, '在出餐台等上菜', 'Collecting dishes from the kitchen pass'),
    restaurant_pickup_right: service([3.18, 0.037, -3.24], 180, '在等取外带餐', 'Waiting to pick up a takeaway'),
    restaurant_waiter_table_a: employee([-3.10, 0.037, 3.08], 270, '在中厅给桌边上菜', 'Serving a table in the dining room'),
    restaurant_kitchen_prep: employee([-7.94, 0.056, -5.94], 180, '在后厨切配备料', 'Preparing ingredients in the kitchen'),
    restaurant_kitchen_stove: employee([-3.81, 0.056, -5.70], 180, '在灶前做菜', 'Cooking at the stove'),
    restaurant_kitchen_plate: employee([1.07, 0.056, -5.94], 180, '在后厨把菜装盘', 'Plating dishes in the kitchen'),
    restaurant_chef_pass: employee([2.06, 0.056, -5.10], 0, '在把成品交给服务员', 'Handing prepared dishes to the waiter'),
  }, [
    ['restaurant_staff_host', [5, 0.037, 5.68], [4.90, 0.037, 4.55], 'restaurant_center_aisle',
      [1.90, 0.037, 2.60], [2.50, 0.037, 1.80], [2.20, 0.037, -3.20], 'restaurant_pickup_left'],
    ['restaurant_center_aisle', 'restaurant_waiter_table_a'],
    ['restaurant_center_aisle', [-3.90, 0.037, -2], [-8, 0.037, -3.60], [-8.10, 0.037, -3.90],
      [-8.10, 0.056, -5.80], 'restaurant_kitchen_prep'],
    ['restaurant_kitchen_prep', [-8.05, 0.056, -5.85], [-8.10, 0.056, -5.60], [-8.10, 0.037, -3.74],
      [-8.02, 0.037, -3.54], [-7.68, 0.037, -3.47], [-4.75, 0.037, -3.47], [-4.62, 0.037, -3.64],
      'restaurant_kitchen_stove', 'restaurant_kitchen_plate', 'restaurant_chef_pass'],
  ], [
    ['restaurant_entry', 'restaurant_host'],
    ['restaurant_entry', 'restaurant_host_wait'],
    ['restaurant_center_aisle', [1.90, 0.037, 2.60], [2.50, 0.037, 1.80], 'restaurant_pickup_right'],
  ]),

  amusement_park: site({
    amusement_staff_ticket: employee([-18.89, 0.035, 2.43], 141, '在售票亭东侧售票和验票', 'Selling and checking tickets beside the booth'),
    amusement_staff_guest: service([-18.13, 0.035, 1.48], 321, '在入口购票或问路', 'Buying a park ticket or asking for directions'),
    amusement_gate_wait_n: queue([-23.68, 0.115, -1.42], 90, '在门外等放行', 'Waiting outside the park gate'),
    amusement_gate_wait_s: queue([-23.75, 0.115, 0.95], 90, '在门外等放行', 'Waiting outside the park gate'),
    amusement_staff_patrol: employee([-18.80, 0.115, -1.70], 288, '在查看入口和告示', 'Checking the entrance and notices'),
  }, [
    ['entrance_turn', [-18.90, 0.035, 1.22], 'amusement_staff_ticket'],
    ['entrance_turn', [-18.80, 0.115, -1.25], 'amusement_staff_patrol'],
  ], [
    ['entrance_turn', [-18.86, 0.035, 0.42], 'amusement_staff_guest'],
    ['from_street', 'amusement_gate_wait_n'],
    ['from_street', [-24.10, 0.115, 0.75], 'amusement_gate_wait_s'],
  ]),

  clinic: site({
    clinic_staff_reception: employee([4.20, 0.012, 3.02], 0, '在前台登记和叫号', 'Registering guests and calling numbers'),
    clinic_checkin_main: service([4.60, 0.012, 4.83], 180, '在前台登记或询问候诊', 'Checking in or asking where to wait'),
    clinic_wait_front_a: seat([-7.40, 0.514, 3.82], 180, '坐着等叫号', 'Waiting for a number to be called'),
    clinic_wait_front_b: seat([-5.30, 0.514, 3.82], 180, '坐着等叫号', 'Waiting for a number to be called'),
    clinic_staff_papers: employee([4.20, 0.012, 1.40], 0, '在台后整理登记单', 'Organising forms behind reception'),
  }, [
    ['from_street', [0.92, 0.012, 4.85], [0.92, 0.012, 1.40], 'clinic_staff_papers', 'clinic_staff_reception'],
  ], [
    ['from_street', [0.92, 0.012, 4.85], [0.92, 0.012, 4.55], [2.40, 0.012, 4.63], 'clinic_checkin_main'],
    ['waiting_aisle', [-3.70, 0.032, 3.06], [-7.40, 0.032, 3.15], 'clinic_wait_front_a'],
    ['waiting_aisle', [-3.70, 0.032, 3.06], [-5.30, 0.032, 3.15], 'clinic_wait_front_b'],
  ]),

  community_hall: site({
    hall_staff_reception: employee([-0.14, 0.055, 3.52], 0, '在签到台接待并介绍活动', 'Checking in guests and giving activity directions'),
    hall_foyer_sign_in: service([-0.14, 0.060, 5.58], 180, '在门厅签到', 'Signing in at the community hall'),
    hall_staff_queue_a: queue([-4.14, 0.022, 6.16], 90, '在门厅等候签到', 'Waiting to sign in'),
    hall_staff_queue_b: queue([-5.64, 0.022, 6.16], 90, '在门厅等候签到', 'Waiting to sign in'),
    hall_staff_materials: employee([-2.94, 0.055, 3.52], 90, '在整理活动材料和签到册', 'Organising programme materials and the sign-in book'),
  }, [
    ['foyer_wait', [-9, 0.050, 5.62], [-3.58, 0.055, 5.62], [-3.58, 0.055, 3.52],
      'hall_staff_materials', 'hall_staff_reception'],
  ], [
    ['foyer_wait', [-9, 0.050, 5.62], 'hall_foyer_sign_in'],
    ['foyer_wait', [-9, 0.050, 6.16], 'hall_staff_queue_b', 'hall_staff_queue_a'],
  ]),

  community_reading_house: site({
    reading_staff_lending: employee([-6.07, 0.040, 3.78], 0, '在借还台登记和推荐书架', 'Checking books in and out and recommending shelves'),
    lending_desk: service([-6.23, 0.040, 5.60], 180, '在借还台办借阅', 'Checking a book in or out'),
    reading_staff_queue_a: queue([-5.12, 0.040, 6.42], 270, '在等候借阅登记', 'Waiting at the lending desk'),
    reading_staff_queue_b: queue([-4.02, 0.040, 6.42], 270, '在等候借阅登记', 'Waiting at the lending desk'),
    reading_staff_cart: employee([-4.77, 0.040, 3.46], 214, '在整理待上架的图书', 'Sorting returns on the book cart'),
  }, [
    ['reading_aisle', [-4.18, 0.040, 4.92], [-4.18, 0.040, 3.78], 'reading_staff_lending'],
    ['reading_staff_lending', [-4.18, 0.040, 3.78], 'reading_staff_cart'],
  ], [
    ['reading_aisle', [-3.50, 0.040, 5.53], 'lending_desk'],
    ['from_street', [-3.07, 0.040, 6.42], 'reading_staff_queue_b', 'reading_staff_queue_a'],
  ]),

  gym: site({
    gym_staff_reception: employee([-6.63, 0.105, 3.47], 305, '在前台核对签到和指引器械区', 'Checking guests in and giving directions'),
    gym_check_in: service([-8.46, 0.105, 4.76], 125, '在健身房前台签到', 'Checking in at the gym'),
    gym_staff_queue: queue([-6.78, 0.105, 5.35], 250, '在前台等同伴签到', 'Waiting while a friend checks in'),
    gym_lobby_seat_w: seat([-0.17, 0.687, 4.99], 180, '在沙发上等开课', 'Waiting for class on the lobby sofa'),
    gym_staff_patrol: employee([-6.60, 0.105, 2.25], 0, '在查看训练通道和大厅', 'Checking the training aisle and lobby'),
  }, [
    ['gym_main_aisle', [-6.61, 0.105, 2.18], 'gym_staff_patrol', 'gym_staff_reception'],
  ], [
    ['lobby_west_turn', [-6.16, 0.105, 5.35], 'gym_staff_queue'],
    ['gym_main_aisle', [-0.17, 0.105, 4.15], 'gym_lobby_seat_w'],
  ]),
};
