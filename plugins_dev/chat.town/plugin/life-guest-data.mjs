// Guest positions and approach waypoints verified against the scene models.
// Coordinates use exported model axes: east, height, south. A bearing of zero faces south.
// Point rows contain id, position, facing, kind, action, walking anchor, optional turns and physical slot.
export const guestLayout = {
  home: {
    "玄关": [
      ["home_foyer_shoes", [-6.48, 0.487, -2.67], 90, "seat", "坐着换鞋", "foyer_walk", [[-6.1, 0.025, -2.7]]],
      ["home_foyer_welcome", [-5.9, 0.025, -3.5], 90, "stand", "迎接来客、整理随身物品", "foyer_walk"],
    ],
    "客厅沙发与电视": [
      ["home_sofa_tv", [-4.904, 0.577, 0.553], 90, "seat", "看电视、休息", "home_sofa_approach", [], "home_sofa"],
      ["home_sofa_center", [-5.71, 0.567, 1.135], 90, "seat", "看电视、同桌聊天、休息", "home_sofa_approach", [[-4.6, 0.051, 1.0], [-5.2, 0.051, 1.1]]],
      ["home_sofa_far", [-5.7, 0.566, 1.96], 90, "seat", "看电视、同客聊天", "home_balcony_stool_bypass", [[-5.2, 0.051, 2.0]]],
    ],
    "客厅茶几": [
      ["home_coffee_table_east", [-3.4, 0.051, 1.5], 270, "stand", "放饮品、整理茶几", "home_balcony_living_aisle"],
      ["home_coffee_table_south", [-4.3, 0.051, 2.3], 180, "stand", "收拾杯子、翻书", "home_balcony_stool_bypass"],
    ],
    "餐桌": [
      ["home_dining_sw", [-2.977, 0.512, -2.57], 90, "seat", "吃早餐或简餐", "home_breakfast_approach", [], "home_breakfast"],
      ["home_dining_nw", [-2.97, 0.512, -3.43], 90, "seat", "吃饭、和同桌聊天", "home_breakfast_approach", [[-3.4, 0, -2.4], [-3.4, 0, -3.6], [-3.2, 0, -3.8], [-2.9, 0, -3.8]]],
      ["home_dining_se", [-1.41, 0.512, -2.57], 270, "seat", "吃饭、饭后收餐具", "home_breakfast_approach", [[-1.8, 0, -2.0], [-1.4, 0, -2.2]]],
      ["home_dining_ne", [-1.41, 0.512, -3.43], 270, "seat", "吃饭、给同桌递餐具", "home_breakfast_approach", [[-1.8, 0, -2.0], [-1.2, 0, -2.2], [-1.0, 0, -2.4], [-1.0, 0, -3.6], [-1.2, 0, -3.8], [-1.4, 0, -3.8]]],
    ],
    "厨房水槽和灶台": [
      ["home_sink_front", [1.4, 0.011, -3.7], 90, "stand", "洗菜或清洗餐具", "home_hall"],
      ["home_cooktop_front", [1.4, 0.011, -2.6], 90, "stand", "在灶台做简餐", "home_hall"],
    ],
    "厨房中岛": [
      ["home_island_prep", [1.0, 0.012, -3.1], 270, "stand", "准备食材、泡饮料", "home_hall"],
      ["home_island_seat_n", [-0.277, 0.701, -3.62], 90, "seat", "吃点心、和同伴说话", "home_breakfast_approach", [[-0.3, 0, -2.0], [0.7, 0, -2.1], [0.9, 0.012, -2.3], [0.9, 0.011, -4.0], [0.8, 0.011, -4.1], [0.7, 0.012, -4.2], [0, 0.011, -4.2], [-0.1, 0.012, -4.1], [-0.1, 0.012, -4.0], [-0.2, 0.011, -3.9]]],
      ["home_island_seat_s", [-0.277, 0.701, -2.72], 90, "seat", "在岛台吃点心", "home_breakfast_approach", [[-0.3, 0, -2.0], [-0.2, 0, -2.1], [-0.1, 0.012, -2.2], [-0.1, 0.012, -2.3], [-0.1, 0.012, -2.4], [-0.1, 0.012, -2.5], [-0.1, 0.011, -2.6]]],
    ],
    "阳台桌椅与栏边": [
      ["home_balcony_rail_a", [-4.214, -0.02, 4.562], 0, "stand", "看街景、发呆", "home_balcony", [], "home_balcony"],
      ["home_balcony_rail_b", [-3.5, -0.03, 4.7], 0, "stand", "看街景、短暂站会儿", "home_balcony_threshold"],
      ["home_balcony_lounge", [-2.28, 0.423, 4.05], 285, "seat", "坐着喝茶或小憩", "home_balcony_threshold", [[-2.4, -0.03, 3.7]]],
    ],
    "卧室床与床侧": [
      ["home_sleep_spot", [5.304, 0.653, 1.245], 90, "seat", "睡觉或午睡", "home_bed_approach", [], "home_bed"],
      ["home_bedside_tidying", [4.3, 0.032, 1.6], 90, "stand", "起床、叠被、整理床边", "home_bed_approach", [[4.7, 0.032, 0.8], [4.6, 0.031, 0.9], [4.4, 0.032, 1.3]]],
    ],
    "卧室衣柜": [
      ["home_wardrobe_front", [5.2, 0, 0.3], 180, "stand", "选衣服、整理衣物", "home_bedroom_door"],
    ],
    "电竞桌与侧边书架": [
      ["home_pc_chair", [4.71, 0.578, -3.108], 180, "seat", "用电脑、玩游戏", "home_computer_approach", [], "home_computer"],
      ["home_game_shelf", [6.1, 0.042, -2.6], 90, "stand", "整理书架、查看耳机", "home_computer_door"],
    ],
    "卫生间洗手台": [
      ["home_bath_sink", [1.1, 0.012, 2.7], 90, "stand", "洗脸、刷牙、洗手", "home_hall", [[1.1, 0, 0.2], [1.0, 0, 0.3], [0.9, 0.03, 0.5]]],
    ],
    "卫生间厕位": [
      ["home_bath_toilet", [0.5, 0.506, 2.62], 90, "seat", "使用卫生间", "home_hall", [[1.1, 0, 0.2], [1.0, 0, 0.3], [0.9, 0.03, 0.5], [0.7, 0.011, 2.4]]],
    ],
    "客厅、餐区与阳台的绿植": [
      ["home_living_plant", [-5.6, 0, 2.9], 270, "stand", "看看或擦拭大叶植物", "home_balcony_stool_bypass"],
      ["home_dining_plant", [-0.8, 0, -3.8], 180, "stand", "检查盆土、给餐区盆栽浇水", "home_breakfast_approach", [[-1.8, 0, -2.0], [-1.2, 0, -2.2], [-1.0, 0, -2.4]]],
      ["home_balcony_herbs", [-4.5, -0.03, 4.2], 270, "stand", "给小盆栽浇水、看看叶子", "home_balcony_threshold"],
    ],
  },
  street_corner: {
    "南侧住宅门前": [
      ["street_home_wait", [-6.26, -0.134, -5.64], 90, "stand", "等同行住客、送别", "from_home", [[-5.72, -0.029, -5.46], [-5.9, -0.029, -5.46], [-6.08, -0.032, -5.46]]],
    ],
    "咖啡厅门外与外摆": [
      ["street_cafe_meet", [-5.9, -0.146, -12.66], 180, "stand", "咖啡厅门外碰面", "north_landing_turn"],
      ["street_cafe_terrace_stand", [-2.232, -0.132, -12.29], 180, "stand", "看外摆、等候同行", "cafe_promenade_east", [], "cafe_terrace"],
    ],
    "家具店前与自行车旁": [
      ["street_furniture_window", [2.02, -0.133, -13.02], 180, "stand", "看家具橱窗、等同行", "furniture_walk_turn"],
      ["street_bike_pause", [0.4, -0.133, -12.84], 270, "stand", "在自行车旁看街景", "street_bike_bypass"],
    ],
    "公园岔路与长椅": [
      ["street_park_bench_a", [7.85, 0.255, -13.69], 0, "seat", "在公园岔路长椅坐一会儿", "park_walk_turn", [[7.42, -0.133, -13.56], [7.6, -0.133, -13.38]]],
      ["street_park_bench_b", [8.48, 0.255, -13.69], 0, "seat", "和坐在同一张长椅的住客聊天", "east_curb_turn", [[8.68, -0.133, -13.2], [8.5, -0.133, -13.38]]],
    ],
    "东面面包店与超市门前": [
      ["street_bakery_pause", [15.88, -0.133, -14.28], 90, "stand", "看面包店招、等同伴", "from_bakery"],
      ["street_market_pause", [16.06, -0.133, -18.6], 90, "stand", "看超市门面、等同行者", "from_supermarket"],
    ],
    "小镇主街连接道": [
      ["street_main_link_wait", [16.06, -0.133, -19.5], 0, "stand", "和来人碰面", "main_street_arrival"],
    ],
  },
  cafe: {
    "入口与桌间通道": [
      ["cafe_aisle_meet", [-0.3, 0, -1.5], 180, "stand", "在桌间会合", "entry_aisle"],
    ],
    "点单吧台和甜点玻璃柜": [
      ["cafe_counter_order", [1.873, 0, -2.479], 180, "stand", "看菜单、点咖啡", "order_at_counter", [], "order_at_counter"],
      ["cafe_counter_desert", [0.4, 0, -2.6], 180, "stand", "看玻璃柜和挑甜点", "wait_for_drink"],
    ],
    "吧台前等候与取饮处": [
      ["cafe_pickup_wait", [0.132, 0, -2.258], 180, "stand", "等待咖啡", "wait_for_drink", [], "wait_for_drink"],
      ["cafe_pickup_ready", [1.096, 0, -2.474], 180, "stand", "取饮品、拿外带杯", "collect_coffee", [], "collect_coffee"],
    ],
    "窗边圆桌": [
      ["cafe_window_table_1l", [-3.302, 0.487, -1.03], 90, "seat", "坐着喝咖啡或吃甜点", "entry_aisle", [[-1.7, 0, -0.9], [-1.9, 0, -0.7], [-2.9, 0, -0.6], [-3.3, 0, -0.7]], "seat_window_left_a"],
      ["cafe_window_table_1r", [-2.098, 0.487, -1.03], 270, "seat", "和同桌聊天或喝咖啡", "entry_aisle", [[-1.7, 0, -0.9], [-1.9, 0, -0.7], [-2.1, 0, -0.7]], "seat_window_left_b"],
      ["cafe_window_table_2l", [0.538, 0.487, -1.03], 90, "seat", "临窗小坐、喝咖啡", "entry_aisle", [[0.4, 0, -0.7], [0.6, 0, -0.7]], "seat_window_right_a"],
      ["cafe_window_table_2r", [1.742, 0.487, -1.03], 270, "seat", "坐着吃甜点", "collect_coffee", [[1.5, 0, -1.3], [1.5, 0, -1.2], [1.5, 0, -1.1], [1.5, 0, -1.0], [1.5, 0, -0.9], [1.5, 0, -0.8], [1.7, 0, -0.7]], "seat_window_right_b"],
    ],
    "软包卡座": [
      ["cafe_booth_l", [-3.331, 0.51, -3.46], 90, "seat", "卡座喝咖啡或聊天", "entry_aisle", [[-2.9, 0, -2.7], [-3.0, 0, -2.8], [-3.0, 0, -2.9], [-3.0, 0, -3.0], [-3.0, 0, -3.1], [-3.0, 0, -3.2], [-3.0, 0, -3.3], [-3.0, 0, -3.4], [-3.0, 0, -3.5]], "seat_booth"],
      ["cafe_booth_r", [-3.331, 0.51, -3.99], 90, "seat", "和同桌分享甜点", "entry_aisle", [[-1.6, 0, -3.9], [-1.7, 0, -4.0], [-1.9, 0, -4.1], [-2.4, -0.016, -4.2], [-2.5, -0.016, -4.2], [-2.6, -0.016, -4.2], [-2.7, -0.016, -4.2], [-2.9, -0.016, -4.2]]],
    ],
    "自助水具台": [
      ["cafe_water_corner", [2.9, 0, -2.0], 90, "stand", "拿水、取纸巾", "order_at_counter"],
    ],
  },
  park: {
    "公园入口": [
      ["park_gate_wait_w", [-0.7, 0.027, -1.0], 90, "stand", "等朋友进园", "from_street"],
      ["park_gate_wait_e", [0.7, 0.027, -1.0], 270, "stand", "看入园牌、等朋友", "from_street"],
    ],
    "北侧与西侧长椅": [
      ["park_bench_nw", [-0.49, 0.482, -7.46], 0, "seat", "坐在北侧长椅", "park_ring_10", [[2.60732, 0.027, -1.6929], [4.33286, 0.027, -3.60149], [4.47393, 0.027, -5.90676], [2.83557, 0.027, -7.72817], [0, 0.027, -8.37], [-0.9, 0.027, -7.8], [-1.0, 0.027, -7.7], [-1.0, 0, -7.3], [-0.9, 0, -7.2], [-0.7, 0, -7.1], [-0.5, 0, -7.1]]],
      ["park_bench_ne", [0.29, 0.482, -7.46], 0, "seat", "与同椅住客聊天", "park_ring_10", [[2.60732, 0.027, -1.6929], [4.33286, 0.027, -3.60149], [4.47393, 0.027, -5.90676], [2.83557, 0.027, -7.72817], [0, 0.027, -8.37], [0.7, 0.027, -7.8], [0.8, 0, -7.7], [0.8, 0, -7.3], [0.7, 0, -7.2], [0.5, 0, -7.1], [0.3, 0, -7.1]]],
      ["park_bench_wn", [-3.79, 0.482, -5.27], 90, "seat", "坐在西侧长椅", "park_ring_10", [[-2.60732, 0.027, -1.55183], [-4.33286, 0.027, -3.37324], [-3.5, 0, -4.1], [-3.4, 0, -4.2], [-3.4, 0, -5.3]]],
      ["park_bench_ws", [-3.79, 0.482, -4.49], 90, "seat", "西侧长椅歇脚", "park_ring_10", [[-2.60732, 0.027, -1.55183], [-4.33286, 0.027, -3.37324], [-3.5, 0, -4.1], [-3.4, 0, -4.2], [-3.4, 0, -4.5]]],
    ],
    "池边木平台": [
      ["park_deck_r", [0.77, 0.047, -3.32], 180, "stand", "看水、看睡莲", "park_lookout", [], "park_lookout"],
      ["park_deck_l", [0.3, 0.047, -3.2], 180, "stand", "停一会儿看水面涟漪", "park_lookout_approach"],
    ],
    "靠步道的树荫与小花丛": [
      ["park_shade_w", [-4.6, 0.027, -5.2], 270, "stand", "树荫下歇脚", "park_ring_10", [[-2.60732, 0.027, -1.55183], [-4.33286, 0.027, -3.37324]]],
      ["park_flower_e", [3.3, 0.027, -2.5], 0, "stand", "看看路旁小花", "park_ring_10", [[2.60732, 0.027, -1.6929]]],
    ],
  },
  bakery: {
    "入口前场": [
      ["bakery_entry_wait", [-2.1, 0.002, -0.7], 180, "stand", "等同伴挑完面包", "from_street"],
    ],
    "玻璃面包展示柜": [
      ["bakery_display_a", [-0.861, 0.023, -1.748], 180, "stand", "挑当日面包", "browse_bread", [], "browse_bread"],
      ["bakery_display_b", [0.1, 0.002, -1.8], 180, "stand", "比较可颂和长棍", "browse_bread"],
    ],
    "收银台前": [
      ["bakery_pay_counter", [1.43, 0.023, -1.695], 180, "stand", "结账或问口味", "browse_bread", [], "order"],
      ["bakery_pay_wait", [1.6, 0.002, -1.0], 180, "stand", "排队等候", "browse_bread"],
    ],
    "打包取货处": [
      ["bakery_collect", [2.461, 0.023, -1.757], 180, "stand", "领打包面包", "browse_bread", [], "pickup"],
    ],
    "窗边长凳": [
      ["bakery_window_n", [-3.378, 0.458, -3.12], 90, "seat", "坐窗边等装袋", "from_street", [[-3.0, 0.002, -3.1]]],
      ["bakery_window_s", [-3.378, 0.458, -2.38], 90, "seat", "看街景、歇脚", "from_street", [[-3.0, 0.002, -2.4]]],
    ],
    "能看见烤炉与右侧货架的柜前": [
      ["bakery_oven_view", [-1.0, 0.002, -2.0], 180, "stand", "隔柜看烤盘", "browse_bread"],
      ["bakery_rack_view", [0.7, 0.002, -2.0], 180, "stand", "看柜后长棍陈列", "browse_bread"],
    ],
  },
  shop: {
    "中央展览通道": [
      ["shop_aisle_browse", [0.7, 0, -2.5], 0, "stand", "看下一处展台", "main_aisle"],
    ],
    "沙发与茶几样板": [
      ["shop_sofa_observe", [-1.054, 0, -3.036], 270, "stand", "看沙发和茶几的搭配", "shop_sofa", [], "shop_sofa"],
      ["shop_sofa_demo_a", [-2.83, 0.56, -4.27], 0, "seat", "试坐沙发", "main_aisle", [[-2.0, 0.036, -3.7], [-2.1, 0.037, -3.8], [-2.8, 0.036, -3.8]]],
      ["shop_sofa_demo_b", [-1.97, 0.56, -4.27], 0, "seat", "试另一侧沙发坐垫", "main_aisle", [[-1.3, 0.036, -3.2], [-2.0, 0.036, -3.8]]],
    ],
    "灯饰展台": [
      ["shop_lamp_w", [1.267, 0, -3.146], 90, "stand", "比较灯罩和灯饰", "main_aisle", [], "shop_lamp"],
      ["shop_lamp_s", [2.2, 0, -2.0], 180, "stand", "看看桌灯", "main_aisle"],
    ],
    "家居置物架": [
      ["shop_homeware_a", [2.385, 0, -4.393], 180, "stand", "逛花瓶和收纳篮", "main_aisle", [[2.2, 0, -4.3]], "shop_homeware"],
      ["shop_homeware_b", [3.0, 0, -4.2], 180, "stand", "看看织物和陈列小物", "main_aisle", [[1.7, 0, -3.8]]],
    ],
    "盆栽展台": [
      ["shop_plant_show", [-1.373, 0, -1.181], 270, "stand", "挑盆栽、看花盆", "main_aisle", [], "shop_plant"],
      ["shop_plant_front", [-2.4, 0, -0.6], 180, "stand", "从另一侧看花盆", "from_street"],
    ],
    "收银咨询处": [
      ["shop_checkout_counter", [2.247, 0, -0.855], 180, "stand", "咨询尺寸与结账", "from_street", [], "checkout"],
      ["shop_checkout_wait", [1.5, 0, -0.5], 90, "stand", "等同行者咨询完", "from_street"],
    ],
  },
  supermarket: {
    "门前购物车与入店前场": [
      ["market_cart_get", [-9.52, 0.01, 8.6], 0, "stand", "取购物车、在入口等同行", "entry_front_aisle"],
      ["market_cart_return", [-10.24, 0.011, 8.6], 0, "stand", "归还推车", "entry_front_aisle", [[-10.06, 0.01, 8.42]]],
    ],
    "生鲜岛": [
      ["market_produce_2", [-5.62, 0.055, 2.81], 180, "stand", "在南东岛挑水果", "browse_produce", [], "browse_produce"],
      ["market_produce_1", [-8.98, 0.007, 3.02], 180, "stand", "在南西岛挑蔬菜", "produce_approach"],
      ["market_produce_3", [-9.16, 0.007, 0.32], 180, "stand", "在北西岛比较菜色", "produce_approach", [[-7.18, 0.007, 2.66], [-7.36, 0.007, 2.48], [-7.54, 0.007, 2.3], [-7.54, 0.007, 2.12], [-7.54, 0.007, 1.94], [-7.54, 0.007, 1.76], [-7.54, 0.007, 1.58], [-7.54, 0.007, 1.4], [-7.54, 0.007, 1.22], [-7.54, 0.007, 1.04], [-7.54, 0.007, 0.86], [-7.72, 0, 0.68]]],
      ["market_produce_4", [-5.56, 0.007, 0.32], 180, "stand", "在北东岛挑当季食材", "produce_approach", [[-7.18, 0.007, 2.66], [-7.36, 0.007, 2.48], [-7.36, 0.007, 2.3], [-7.36, 0.007, 2.12], [-7.36, 0.007, 1.94], [-7.36, 0.007, 1.76], [-7.36, 0.007, 1.58], [-7.36, 0.007, 1.4], [-7.36, 0.007, 1.22], [-7.36, 0.007, 1.04], [-7.36, 0.007, 0.86], [-7.18, 0.007, 0.68]]],
    ],
    "烘焙与熟食柜": [
      ["market_bakery_pause", [-8.55, 0.055, -6.56], 180, "stand", "挑烘焙柜里的点心", "produce_approach", [[-7.18, 0.007, 2.66], [-7.36, 0.007, 2.48], [-7.36, 0.007, 2.3], [-7.36, 0.007, 2.12], [-7.36, 0.007, 1.94], [-7.36, 0.007, 1.76], [-7.36, 0.007, 1.58], [-7.36, 0.007, 1.4], [-7.36, 0.007, 1.22], [-7.36, 0.007, 1.04], [-7.36, 0.007, 0.86], [-7.36, 0.007, -0.04], [-7.36, 0.007, -0.22], [-7.36, 0.007, -0.4], [-7.36, 0.007, -0.58], [-7.36, 0.007, -0.76], [-7.36, 0.007, -0.94], [-7.36, 0.007, -1.12], [-7.36, 0.007, -1.3], [-7.36, 0.007, -1.48], [-7.36, 0.007, -1.66], [-7.36, 0.007, -1.84], [-6.64, 0.007, -5.44], [-6.64, 0.007, -5.98], [-6.82, 0.007, -6.16], [-7.18, 0.007, -6.34]]],
      ["market_deli_pause", [-8.98, 0.007, -4.72], 180, "stand", "选熟食便当或即食餐", "produce_approach", [[-7.18, 0.007, 2.66], [-7.36, 0.007, 2.48], [-7.36, 0.007, 2.3], [-7.36, 0.007, 2.12], [-7.36, 0.007, 1.94], [-7.36, 0.007, 1.76], [-7.36, 0.007, 1.58], [-7.36, 0.007, 1.4], [-7.36, 0.007, 1.22], [-7.36, 0.007, 1.04], [-7.36, 0.007, 0.86], [-7.36, 0.007, -0.04], [-7.36, 0.007, -0.22], [-7.36, 0.007, -0.4], [-7.36, 0.007, -0.58], [-7.36, 0.007, -0.76], [-7.36, 0.007, -0.94], [-7.36, 0.007, -1.12], [-7.36, 0.007, -1.3], [-7.54, 0.007, -1.48], [-7.54, 0.007, -1.66], [-7.54, 0.007, -1.84]]],
    ],
    "双面食杂货架": [
      ["market_grocery_middle", [1.98, 0.055, -2.7], 270, "stand", "找做饭用的食材", "market_aisle", [[1.46, 0.007, 0.32]]],
      ["market_grocery_w", [2.36, 0.007, -2.74], 90, "stand", "看第三排饮品货架", "market_aisle", [[1.46, 0.007, 0.32]]],
      ["market_grocery_e", [5.24, 0.007, -2.92], 90, "stand", "看第四排日用品", "market_aisle", [[4.16, 0.007, 0.68], [4.52, 0.007, 0.32]]],
    ],
    "冷藏柜": [
      ["market_chilled_a", [3.98, 0.055, -6.75], 180, "stand", "选饮料、看冷藏点心", "market_aisle", [[1.46, 0.007, 0.32], [2.72, 0.007, -5.08]]],
      ["market_chilled_b", [6.32, 0.007, -7.06], 180, "stand", "从另一个冷柜找食材", "market_aisle", [[1.46, 0.007, 0.32], [2.72, 0.007, -5.08], [3.44, 0.007, -5.8]]],
    ],
    "冷冻柜": [
      ["market_frozen_a", [8.42, 0.055, -2.94], 90, "stand", "看看冷冻食品", "market_aisle", [[7.22, 0.007, 0.68], [7.4, 0.007, 0.5], [7.58, 0.007, 0.14]]],
      ["market_frozen_b", [8.3, 0.007, -4.72], 90, "stand", "找今晚要用的冻品", "market_aisle", [[7.22, 0.007, 0.68], [7.4, 0.007, 0.5], [7.58, 0.007, 0.14]]],
    ],
    "人工收银区": [
      ["market_staff_queue", [5.01, 0.055, 3.33], 0, "stand", "排队等人工收银", "market_aisle"],
      ["market_staff_counter_b", [4.61, 0.055, 5.64], 270, "stand", "在第二排收银口结账", "market_aisle", [[3.98, 0.007, 4.1], [4.34, 0.007, 4.46]]],
      ["market_staff_counter_a", [1.82, 0.007, 5.36], 270, "stand", "在第一排收银口结账或装袋", "market_aisle", [[1.46, 0.007, 4.46]]],
    ],
    "自助结账与前场出口": [
      ["market_self_checkout_a", [8.84, 0.007, 4.64], 0, "stand", "到第一台自助机结账", "market_aisle"],
      ["market_self_checkout_b", [10.82, 0.007, 4.64], 0, "stand", "到第二台自助机结账", "market_aisle"],
    ],
  },
  main_street: {
    "西端沿街人行道": [
      ["main_west_meet", [-22.5, 0.183, -5.52], 90, "stand", "等同伴从西端过来", "main_street_west_north", [[-23.76, 0.183, -4.98]]],
    ],
    "公园支路与入口前": [
      ["main_park_wait", [-19.6, 0.24, -7.18], 180, "stand", "在公园门前等同伴", "main_street_park_gate", [], "main_street_park_gate"],
    ],
    "超市门头与街边前坪": [
      ["main_market_front", [-1.61, 0.18, -7.73], 180, "stand", "在超市门前看招牌", "main_street_supermarket_entrance", [], "main_street_supermarket_entrance"],
      ["main_market_side", [-0.54, 0.181, -6.42], 180, "stand", "等同行住客、看街头", "main_street_market_walk"],
    ],
    "面包店外摆": [
      ["main_terrace_wait", [16.42, 0.18, -6.68], 180, "stand", "在面包店外等同行", "main_street_bakery_terrace", [], "main_street_bakery_terrace"],
      ["main_terrace_seat_a", [15.74, 0.686, -7.0], 90, "seat", "外摆喝饮料、吃点心", "main_street_bakery_terrace", [[16.74, 0.181, -6.42], [16.56, 0.181, -6.24], [16.2, 0.181, -6.24], [15.84, 0.181, -6.6], [15.84, 0.181, -6.78]]],
      ["main_terrace_seat_b", [17.1, 0.686, -7.0], 270, "seat", "和同桌聊天、外摆休息", "main_street_bakery_terrace", [[16.74, 0.181, -6.42], [16.92, 0.181, -6.6]]],
    ],
    "树荫入口与南侧长椅": [
      ["main_shade_gate_wait_w", [5.4, 0.242, 6.9], 0, "stand", "在步道口西侧等人", "main_street_shade_walk_gate"],
      ["main_shade_gate_wait_e", [7.2, 0.242, 6.9], 0, "stand", "在步道口东侧歇脚", "main_street_shade_walk_gate"],
    ],
    "东端通往东街口": [
      ["main_east_wait", [22.5, 0.183, 5.46], 90, "stand", "在东端等同行", "main_street_east_south", [[23.76, 0.183, 4.92]]],
    ],
  },
  east_junction: {
    "东南公交候车亭": [
      ["junction_bus_board", [15.9, 0.18, 5.35], 180, "stand", "在站牌边等公交", "bus_wait", [], "bus_wait"],
      ["junction_bus_other", [14.6, 0.181, 5.64], 180, "stand", "候车、等朋友", "bus_stop_walk"],
      ["junction_bus_shelter", [10.1, 0.175, 5.28], 180, "stand", "靠候车亭另一侧等车", "convenience_walk"],
    ],
    "便利店门前": [
      ["junction_convenience_wait", [13.7, 0.181, 7.44], 0, "stand", "等同伴买完东西", "convenience_entry"],
    ],
    "晚风影院门头与海报灯箱": [
      ["junction_cinema_meet_a", [12.44, 0.181, -5.16], 180, "stand", "看门头、等朋友", "cinema_walk"],
      ["junction_cinema_meet_b", [14.6, 0.181, -5.16], 180, "stand", "约在影院门外会合", "cinema_walk"],
    ],
    "小镇餐馆门前": [
      ["junction_restaurant_wait_w", [-15.1, 0.181, -5.88], 180, "stand", "等同伴、等开门", "restaurant_walk"],
      ["junction_restaurant_wait_e", [-13.3, 0.181, -5.88], 180, "stand", "等同行住客", "restaurant_walk"],
    ],
    "社区书屋门前的小路": [
      ["junction_reading_wait", [-13.48, 0.181, -12.18], 180, "stand", "在书屋门前见同伴", "reading_house_entry", [[-14.02, 0.181, -12.18], [-13.84, 0.181, -12.18], [-13.66, 0.181, -12.18]]],
    ],
    "宠物店与小院门头": [
      ["junction_pet_adoption_wait", [-7.44, 0.18, 8.9], 0, "stand", "在领养小院门外等开放", "adoption_gate", [], "adoption_gate"],
      ["junction_pet_meet", [-13.84, 0.181, 6.18], 0, "stand", "看宠物店门面、等同伴", "pet_shop_walk"],
    ],
    "东大道南端人行道": [
      ["junction_bridge_wait", [5.42, 0.181, 16.44], 0, "stand", "在桥北端等同行者", "south_east"],
    ],
  },
  entertainment_street: {
    "东街口接入处与西端人行道": [
      ["entertainment_west_meet", [-21.28, 0.18, -5.52], 90, "stand", "在背街边等同伴", "entertainment_to_east_junction_north", [[-21.735, 0.18, -4.86]]],
    ],
    "电玩城门外": [
      ["entertainment_arcade_main", [-14.14, 0.18, -4.85], 180, "stand", "在电玩城前逛一逛", "arcade_walk", [], "arcade_walk"],
      ["entertainment_arcade_wait", [-15.45, 0.18, -5.36], 180, "stand", "在门头边等同伴", "arcade_walk"],
    ],
    "谷子店与数码店门前": [
      ["entertainment_goods_window", [-5.55, 0.18, -5.3], 180, "stand", "看谷子店橱窗", "collectibles_walk"],
      ["entertainment_elec_window", [1.15, 0.18, -5.43], 180, "stand", "看数码样机橱窗", "electronics_walk"],
    ],
    "健身房门前与东端步道": [
      ["entertainment_gym_wait_w", [12.66, 0.18, -5.41], 180, "stand", "在健身房外等待", "gym_walk"],
      ["entertainment_gym_wait_e", [15.04, 0.18, -5.42], 180, "stand", "等同伴从健身房出来", "gym_walk"],
    ],
    "斑马线与两端路缘": [
      ["entertainment_wait_n", [7.15, 0.18, -4.84], 0, "stand", "在北侧路缘外候过街", "entertainment_crossing_north"],
      ["entertainment_wait_s", [7.15, 0.18, 4.84], 180, "stand", "在南侧路缘外候过街", "entertainment_crossing_south"],
    ],
    "诊所前与南侧人行道": [
      ["entertainment_clinic_wait_a", [-10.05, 0.18, 5.12], 0, "stand", "在诊所门口一侧接朋友", "clinic_walk"],
      ["entertainment_clinic_wait_b", [-7.0, 0.18, 5.12], 0, "stand", "在诊所东侧侧边等候", "clinic_walk"],
    ],
    "花店外摆与南侧东端": [
      ["entertainment_florist_front", [7.25, 0.18, 5.1], 0, "stand", "在花店门外等人", "florist_walk"],
      ["entertainment_florist_display", [8.24, 0.18, 11.96], 180, "stand", "在背街展示窗外看外摆花束", "florist_walk", [[5.265, 0.18, 5.4], [4.32, 0.18, 6.345], [4.32, 0.18, 10.935], [5.4, 0.18, 11.88], [7.695, 0.16, 12.015]]],
    ],
    "街边树池、长椅与车架": [
      ["entertainment_bench_w", [-10.58, 0.18, -5.02], 180, "stand", "在北侧长椅旁歇一会", "arcade_walk"],
      ["entertainment_bench_e", [17.09, 0.18, -5.0], 180, "stand", "在东边北侧长椅旁等朋友", "gym_walk"],
      ["entertainment_bench_s", [1.55, 0.18, 5.58], 0, "stand", "在南侧长椅边看人来往", "entertainment_crossing_south"],
      ["entertainment_cycle_rack", [-19.14, 0.18, -5.0], 180, "stand", "在街边车架旁会合", "entertainment_to_east_junction_north", [[-21.735, 0.18, -4.86]]],
    ],
  },
  river_crossing: {
    "大桥东侧人行道": [
      ["river_bridge_east_view_n", [5.5, 1.705, -1.42], 90, "stand", "靠栏看河", "bridge_view_east", [[4.85, 1.705, -1.42]]],
      ["river_bridge_east_view_s", [5.5, 1.705, 1.42], 90, "stand", "停下等同伴、观景", "bridge_view_east", [[4.85, 1.705, 1.42]]],
    ],
    "大桥西侧人行道": [
      ["river_bridge_west_view_n", [-5.5, 1.705, -1.42], 270, "stand", "看码头和河面", "bridge_view_west", [[-4.85, 1.705, -1.42]]],
      ["river_bridge_west_view_s", [-5.5, 1.705, 1.42], 270, "stand", "看晚霞", "bridge_view_west", [[-4.85, 1.705, 1.42]]],
    ],
    "北岸东西两段步道与楼梯": [
      ["river_north_west_prom_view", [-12.6, 0.18, -5.72], 0, "stand", "沿河散步后靠南看水", "north_west_promenade", [[-12.6, 0.18, -6.25]]],
      ["river_north_east_prom_view", [12.6, 0.18, -5.72], 0, "stand", "在东段步道看水", "north_east_promenade", [[12.6, 0.18, -6.25]]],
    ],
    "南岸斑马线": [
      ["river_cross_west_wait", [-5.45, 0.18, 22.65], 90, "stand", "在西侧路缘等过街", "south_bank_crosswalk_west"],
      ["river_cross_east_wait", [5.45, 0.18, 22.65], 270, "stand", "在东侧路缘等过街", "south_bank_crosswalk_east"],
    ],
    "广场石门与游乐园拱门外": [
      ["river_plaza_gate_wait_1", [-14.72, 0.18, 20.52], 90, "stand", "在石门旁等同伴", "to_riverside_plaza", [[-14.72, 0.18, 21.45]]],
      ["river_plaza_gate_wait_2", [-15.6, 0.18, 22.37], 90, "stand", "看广场入口牌", "to_riverside_plaza", [[-15.6, 0.18, 21.45]]],
      ["river_park_gate_wait_1", [14.72, 0.18, 20.52], 270, "stand", "在游乐园门旁会合", "to_amusement_park", [[14.72, 0.18, 21.45]]],
      ["river_park_gate_wait_2", [15.6, 0.18, 22.37], 270, "stand", "在拱门边看导览", "to_amusement_park", [[15.6, 0.18, 21.45]]],
    ],
    "南岸小码头与外侧步道": [
      ["river_pier_shore_west", [-13.55, 0.18, 6.33], 180, "stand", "开放时站在岸边看艇", "to_small_pier"],
      ["river_pier_shore_east", [-11.2, 0.18, 6.33], 180, "stand", "开放时岸边等同伴", "to_small_pier"],
    ],
  },
  amusement_park: {
    "门外拱门与售票亭": [
      ["amusement_gate_wait_n", [-23.68, 0.115, -1.42], 90, "stand", "门外集合、看入园时间", "from_street"],
      ["amusement_gate_wait_s", [-23.68, 0.115, 0.5], 90, "stand", "在入口等朋友", "from_street"],
      ["amusement_ticket_query", [-20.35, 0.115, 1.83], 0, "stand", "到售票亭问票", "amusement_gate", [[-20.7, 0.115, -0.5], [-21.25, 0.115, 0.5], [-21.5, 0.115, 0.75], [-21.5, 0.115, 1.25], [-21.25, 0.115, 1.5]]],
    ],
    "摩天轮前观景步道": [
      ["amusement_ferris_west_view", [-13.28, 0.115, -6.54], 8, "stand", "看摩天轮吊舱或拍照", "ferris_overlook"],
      ["amusement_ferris_east_view", [-10.83, 0.115, -6.54], 348, "stand", "看摩天轮吊舱或拍照", "ferris_overlook"],
    ],
    "旋转木马与飞椅外侧": [
      ["amusement_carousel_wait_a", [-3.75, 0.115, -0.12], 156, "stand", "看旋转木马顶棚", "ferris_overlook", [[-7.8, 0.115, -6.92], [-7.84, 0.115, -0.12], [-6.2, 0.115, -0.12]]],
      ["amusement_carousel_wait_b", [-2.35, 0.115, -0.12], 174, "stand", "在木马外侧候场", "ferris_overlook", [[-7.8, 0.115, -6.92], [-7.84, 0.115, -0.12], [-6.2, 0.115, -0.12]]],
      ["amusement_swing_wait_a", [6.25, 0.115, 0.32], 164, "stand", "看飞椅、等同行", "ferris_overlook", [[-6.2, 0.115, -0.12], [2.86, 0.115, 0.32]]],
      ["amusement_swing_wait_b", [8.2, 0.115, 0.32], 188, "stand", "在飞椅外侧候场", "ferris_overlook", [[-6.2, 0.115, -0.12], [2.86, 0.115, 0.32]]],
    ],
    "过山车与跳楼机外侧": [
      ["amusement_coaster_front_a", [5.26, 0.115, 4.32], 119, "stand", "远看过山车轨道", "entrance_turn", [[-18.95, 0.115, 3.26], [-17.85, 0.115, 5.28], [-14.75, 0.115, 4.5], [-5.75, 0.115, 4.75], [-5.25, 0.115, 5.0], [-1.0, 0.115, 5.0], [-0.75, 0.115, 4.75], [1.12, 0.115, 4.38]]],
      ["amusement_coaster_front_b", [7.05, 0.115, 4.36], 143, "stand", "在轨道外等同伴", "entrance_turn", [[-18.95, 0.115, 3.26], [-17.85, 0.115, 5.28], [-14.75, 0.115, 4.5], [-5.75, 0.115, 4.75], [-5.25, 0.115, 5.0], [-1.0, 0.115, 5.0], [-0.75, 0.115, 4.75], [1.12, 0.115, 4.38]]],
      ["amusement_drop_view_a", [15.82, 0.115, 0.69], 166, "stand", "从塔外看跳楼机", "ferris_overlook", [[-6.2, 0.115, -0.12], [2.86, 0.115, 0.32], [12.55, 0.115, 0.47]]],
      ["amusement_drop_view_b", [17.32, 0.115, 0.8], 192, "stand", "在塔外等朋友", "ferris_overlook", [[-6.2, 0.115, -0.12], [2.86, 0.115, 0.32], [12.55, 0.115, 0.47]]],
    ],
    "游戏摊位": [
      ["amusement_carnival_queue", [-11.9, 0.115, 5.7], 0, "stand", "看投球摊奖品、排队", "entrance_turn", [[-18.9, 0.115, 3.35], [-17.88, 0.115, 5.7]]],
      ["amusement_ring_toss_queue", [-8.4, 0.115, 5.8], 0, "stand", "看套圈、排队", "entrance_turn", [[-18.9, 0.115, 3.35], [-17.88, 0.115, 5.7]]],
      ["amusement_striker_queue", [-6.8, 0.115, 5.92], 28, "stand", "看朋友玩力量机、在旁等候", "entrance_turn", [[-18.9, 0.115, 3.35], [-17.88, 0.115, 5.7]]],
    ],
    "棉花糖与爆米花车": [
      ["amusement_popcorn_queue", [-17.9, 0.115, 5.62], 0, "stand", "在爆米花车前等出炉", "entrance_turn", [[-18.9, 0.115, 3.35], [-17.9, 0.115, 5.12]]],
      ["amusement_cotton_queue", [-15.7, 0.115, 5.27], 0, "stand", "挑棉花糖颜色、取零食", "entrance_turn", [[-18.9, 0.115, 3.35], [-17.9, 0.115, 5.12]]],
    ],
    "园内花带与长椅": [
      ["amusement_inner_bench_a", [-20.83, 0.59, 0.8], 13, "seat", "在入口内侧长椅左座休息", "entrance_turn", [[-21.5, 0.115, 0.75], [-21.5, 0.115, 1.25], [-21.25, 0.115, 1.5], [-20.83, 0.115, 1.52]]],
      ["amusement_inner_bench_b", [-19.98, 0.59, 0.94], 13, "seat", "在入口内侧长椅右座休息", "entrance_turn", [[-18.75, 0.115, 1.5], [-19, 0.115, 2], [-19.5, 0.115, 2.25], [-19.98, 0.115, 1.71]]],
    ],
    "园内靠河护栏": [
      ["amusement_river_rail_west", [-15.03, 0.115, -7.15], 180, "stand", "靠河一侧看小艇", "ferris_overlook", [[-15.03, 0.115, -6.88]]],
      ["amusement_river_rail_east", [-8.72, 0.115, -7.12], 180, "stand", "停下看河面", "ferris_overlook", [[-8.72, 0.115, -6.88]]],
    ],
  },
  arcade: {
    "入口与弧形服务台": [
      ["arcade_tokens", [4.48, 0.07, 9.03], 180, "stand", "在代币机前准备开局", "from_street", [[4.32, 0.05, 8.775]]],
      ["arcade_service", [11.63, 0.07, 8.47], 270, "stand", "向服务台咨询", "from_street", [[5.4, 0.05, 8.775], [8.235, 0.05, 8.37]]],
    ],
    "经典街机与弹珠机": [
      ["arcade_classic_1", [-12.285, 0.05, -6.345], 180, "stand", "在独立街机位游玩", "play_multiplayer", [[-5.805, 0.021, -2.7]]],
      ["arcade_classic_2", [-10.665, 0.05, -6.48], 180, "stand", "在独立街机位游玩", "play_multiplayer", [[-5.805, 0.021, -2.7], [-10.665, 0.05, -6.345]]],
      ["arcade_classic_3", [-8.64, 0.05, -6.345], 180, "stand", "在独立街机位游玩", "play_multiplayer"],
      ["arcade_classic_4", [-7.02, 0.05, -6.48], 180, "stand", "在独立街机位游玩", "play_multiplayer"],
      ["arcade_classic_5", [-4.725, 0.05, -6.48], 180, "stand", "在独立街机位游玩", "play_multiplayer", [[-2.7, 0.071, -1.35]]],
      ["arcade_classic_6", [-11.205, 0.05, -2.025], 270, "stand", "在侧墙街机位游玩", "play_multiplayer", [[-4.59, 0.05, -1.35]]],
      ["arcade_classic_7", [-11.205, 0.05, -3.51], 270, "stand", "在侧墙街机位游玩", "play_multiplayer", [[-4.59, 0.05, -1.35]]],
      ["arcade_classic_8", [-11.205, 0.05, -4.995], 270, "stand", "在侧墙街机位游玩", "play_multiplayer", [[-5.805, 0.021, -2.7]]],
      ["arcade_pinball", [-1.94, 0.07, -6.82], 180, "stand", "玩弹珠机", "play_multiplayer", [[-2.7, 0.071, -1.35]]],
    ],
    "双人节奏舞台": [
      ["arcade_dance_wait", [-8.52, 0.07, 3.18], 180, "stand", "在两台舞台之间候场", "from_street"],
    ],
    "竞速机": [
      ["arcade_race_1", [6.16, 0.615, -5.993], 180, "seat", "坐进竞速机选赛道，跑一圈", "play_multiplayer", [[5.535, 0.068, -4.185], [6.21, 0.05, -4.995]]],
      ["arcade_race_2", [8.91, 0.615, -5.993], 180, "seat", "坐进竞速机选赛道，跑一圈", "play_multiplayer", [[4.455, 0.05, -2.7], [8.91, 0.05, -4.995]]],
      ["arcade_race_3", [11.62, 0.615, -5.993], 180, "seat", "坐进竞速机选赛道，跑一圈", "play_multiplayer", [[4.185, 0.021, -2.43], [11.61, 0.05, -4.995]]],
    ],
    "气垫球桌": [
      ["arcade_hockey_west", [0.22, 0.07, -5.29], 90, "stand", "在气垫球桌西端对打", "play_multiplayer", [[2.7, 0.071, -1.35], [0.405, 0.021, -4.995]]],
      ["arcade_hockey_east", [3.91, 0.07, -5.29], 270, "stand", "在气垫球桌东端对打", "play_multiplayer", [[2.7, 0.071, -1.35]]],
      ["arcade_hockey_watch", [2.14, 0.07, -3.92], 180, "stand", "在桌侧看朋友对打", "play_multiplayer", [[2.7, 0.071, -1.35]]],
    ],
    "抓娃娃机": [
      ["arcade_claw_1", [5.02, 0.07, -0.4], 180, "stand", "在独立娃娃机位试抓玩偶", "play_multiplayer"],
      ["arcade_claw_2", [6.58, 0.07, -0.4], 180, "stand", "在独立娃娃机位试抓玩偶", "play_multiplayer"],
      ["arcade_claw_3", [8.14, 0.07, -0.4], 180, "stand", "在独立娃娃机位试抓玩偶", "play_multiplayer"],
      ["arcade_claw_4", [9.7, 0.07, -0.4], 180, "stand", "在独立娃娃机位试抓玩偶", "play_multiplayer"],
      ["arcade_claw_5", [11.26, 0.07, -0.4], 180, "stand", "在独立娃娃机位试抓玩偶", "play_multiplayer"],
      ["arcade_claw_6", [12.82, 0.07, -0.4], 180, "stand", "在独立娃娃机位试抓玩偶", "play_multiplayer"],
    ],
    "中央联机岛": [
      ["arcade_hub_seat_1", [0, 0.632, 2.325], 180.0, "seat", "在联机席上玩游戏", "play_multiplayer", [[0, 0.081, 3.105]]],
      ["arcade_hub_seat_2", [2.135, 0.632, -1.373], 300.0, "seat", "在联机席上玩游戏", "play_multiplayer", [[2.7, 0.071, -1.35], [2.835, 0.08, -1.755]]],
      ["arcade_hub_seat_3", [-2.135, 0.632, -1.373], 60.0, "seat", "在联机席上玩游戏", "play_multiplayer", [[-2.7, 0.071, -1.35], [-2.835, 0.081, -1.755]]],
      ["arcade_hub_wait", [-0.08, 0.07, 3.57], 180, "stand", "在联机岛南侧等空位", "play_multiplayer", [], "play_multiplayer"],
    ],
    "礼品墙与兑换柜台": [
      ["arcade_prize_cash", [-8.4, 0.07, 5.14], 0, "stand", "在兑换柜台前等候", "from_street", [[-6.48, 0.05, 5.535]]],
      ["arcade_prize_wall_a", [-10.18, 0.07, 7.55], 0, "stand", "看礼品墙上的玩偶", "play_multiplayer", [[-6.48, 0.05, 7.155]]],
      ["arcade_prize_wall_b", [-5.33, 0.07, 7.55], 0, "stand", "比较礼品款式", "play_multiplayer"],
    ],
  },
  cinema: {
    "门外小广场与门头": [
      ["cinema_forecourt_meet", [6.43, 0.128, 5.75], 180, "stand", "在门头外等朋友", "cinema_forecourt", [], "cinema_forecourt"],
      ["cinema_exterior_seat_a", [-7.19, 0.594, 5.23], 0, "seat", "在街边长椅歇脚", "cinema_forecourt", [[-7.155, 0.121, 5.805]]],
      ["cinema_exterior_seat_b", [-6.17, 0.594, 5.23], 0, "seat", "在街边长椅等同伴", "cinema_forecourt", [[-6.21, 0.121, 5.805]]],
    ],
    "放映海报墙": [
      ["cinema_poster_inner", [8.63, 0.17, 2.87], 90, "stand", "读《山海之间》海报", "cinema_posters", [], "cinema_posters"],
      ["cinema_poster_outer", [-8.42, 0.129, 5.65], 180, "stand", "看街侧壁挂海报和放映牌", "cinema_forecourt"],
    ],
    "售票窗口与自助机": [
      ["cinema_ticket_w", [5.35, 0.17, -6.92], 180, "stand", "在西侧窗口买票", "cinema_ticket", [], "cinema_ticket"],
      ["cinema_ticket_e", [7.05, 0.17, -7.01], 180, "stand", "在另一个售票窗口选座", "foyer_main_aisle", [[6.885, 0.164, -6.885]]],
      ["cinema_kiosk_lower", [9.38, 0.17, -6.16], 0, "stand", "在右侧自助机取票", "foyer_main_aisle"],
      ["cinema_kiosk_upper", [9.39, 0.17, -7.41], 180, "stand", "在另一台自助机取票", "foyer_main_aisle", [[9.045, 0.164, -5.67], [9.045, 0.164, -6.885]]],
    ],
    "爆米花与冰饮柜台": [
      ["cinema_snack_pop", [5.18, 0.17, -2.11], 270, "stand", "挑爆米花并等取餐", "foyer_main_aisle"],
      ["cinema_snack_drink", [5.18, 0.17, -3.21], 270, "stand", "选一杯冷饮并等取餐", "foyer_main_aisle"],
    ],
    "候场座位": [
      ["cinema_foyer_wait", [9.63, 0.201, -2.63], 270, "stand", "站着等检票", "foyer_main_aisle", [[10.26, 0.193, -1.215], [10.26, 0.193, -1.755]]],
      ["cinema_wait_bench_a", [9.16, 0.658, -1.93], 90, "seat", "在长椅上等同伴", "foyer_main_aisle", [[8.505, 0.192, -1.89]]],
      ["cinema_wait_bench_b", [9.16, 0.658, -2.89], 90, "seat", "在长椅上看票或歇脚", "foyer_main_aisle", [[8.505, 0.193, -2.835]]],
    ],
    "检票门与右侧阶梯": [
      ["cinema_ticket_queue_a", [4.18, 0.17, 2.76], 235, "stand", "在前厅排队等检票", "auditorium_door_approach"],
    ],
    "一号厅前排与后排靠椅": [
      ["cinema_b_w_1", [-8.25, 0.93, -3.42], 180, "seat", "入 B 排西区座位看电影", "auditorium_row_aisle", [[-8.25, 0.595, -3.95]]],
      ["cinema_b_w_2", [-7.46, 0.93, -3.42], 180, "seat", "入 B 排西区座位看电影", "auditorium_row_aisle", [[-7.46, 0.595, -3.95]]],
      ["cinema_b_w_3", [-6.66, 0.93, -3.42], 180, "seat", "入 B 排西区座位看电影", "auditorium_row_aisle", [[-6.66, 0.595, -3.95]], "cinema_watch"],
      ["cinema_b_w_4", [-5.89, 0.93, -3.42], 180, "seat", "入 B 排西区座位看电影", "auditorium_row_aisle", [[-5.89, 0.595, -3.95]]],
      ["cinema_a_e_1", [-2.65, 0.695, -4.72], 180, "seat", "入 A 排东区座位看电影", "auditorium_front_right", [[-2.65, 0.36, -5.28]]],
      ["cinema_a_e_2", [-1.86, 0.695, -4.72], 180, "seat", "入 A 排东区座位看电影", "auditorium_front_right", [[-1.86, 0.36, -5.28]]],
      ["cinema_a_e_3", [-1.08, 0.695, -4.72], 180, "seat", "入 A 排东区座位看电影", "auditorium_front_right", [[-1.08, 0.36, -5.28]]],
      ["cinema_a_e_4", [-0.29, 0.695, -4.72], 180, "seat", "入 A 排东区座位看电影", "auditorium_front_right", [[-0.29, 0.36, -5.28]]],
    ],
  },
  clinic: {
    "临街入口": [
      ["clinic_outer_meet_west", [-3.0, 0.012, 7.07], 180, "stand", "在入口西外侧等陪同者", "exit_to_street", [[-0.18, 0.012, 7.07]]],
      ["clinic_outer_meet_east", [2.62, 0.012, 7.06], 180, "stand", "在入口东外侧会合", "exit_to_street", [[-0.18, 0.012, 7.06]]],
    ],
    "挂号台与取号机": [
      ["clinic_checkin_low", [2.1, 0.012, 4.7], 180, "stand", "向挂号台询问候诊位置", "check_in"],
      ["clinic_checkin_main", [4.6, 0.012, 4.83], 180, "stand", "到台前登记", "check_in"],
      ["clinic_number_kiosk", [1.52, 0.012, 5.64], 180, "stand", "到取号机领取或查看号码", "from_street", [[0.63, 0.012, 5.48]]],
    ],
    "候诊座位与饮水角": [
      ["clinic_wait_front_a", [-7.4, 0.514, 3.82], 180, "seat", "坐着等叫号、翻手册", "waiting_aisle", [[-7.4, 0.032, 3.15]]],
      ["clinic_wait_front_b", [-5.3, 0.514, 3.82], 180, "seat", "坐下等候", "waiting_aisle", [[-5.3, 0.032, 3.15]]],
      ["clinic_wait_back_a", [-7.4, 0.514, 1.0], 0, "seat", "坐下等候", "wait_seat", [[-7.4, 0.032, 1.67]]],
      ["clinic_wait_back_b", [-5.3, 0.514, 1.0], 0, "seat", "坐下等候", "wait_seat", [[-5.3, 0.032, 1.67]]],
      ["clinic_water_drink", [-7.91, 0.012, -0.83], 270, "stand", "在饮水站补水", "waiting_aisle", [[-2.17, 0.012, 0.55], [-2.17, 0.012, -0.69], [-7.12, 0.012, -1.04], [-7.91, 0.012, -1.09]]],
    ],
    "全科与复诊诊室": [
      ["clinic_primary_guest", [-4.61, 0.011, -3.58], 180, "stand", "到全科问诊桌前就座", "waiting_aisle", [[-2.2, 0.012, -0.78], [-4.6, 0.012, -0.78], [-4.6, 0.012, -2.18]]],
      ["clinic_followup_guest", [0.44, 0.011, -3.44], 210, "stand", "到复诊室等候问诊", "from_street", [[-0.47, 0.012, -0.78], [-0.47, 0.012, -2.26], [0.45, 0.012, -2.22]]],
      ["clinic_exam_external_wait", [-1.48, 0.012, -0.92], 22, "stand", "在室外留出过路空隙候叫号", "from_street", [[-0.46, 0.012, -0.55]]],
    ],
    "测量站与配药柜台": [
      ["clinic_vitals_front", [5.24, 0.011, -3.3], 270, "stand", "在测量站等工作人员", "from_street", [[-0.18, 0.012, -0.78], [6.51, 0.012, -0.78], [6.51, 0.012, -2.63]]],
      ["clinic_pharmacy_window", [6.18, 0.011, -4.94], 180, "stand", "到配药窗口取已备物品", "from_street", [[-0.18, 0.012, -0.78], [6.51, 0.012, -0.78], [6.51, 0.012, -2.63], [5.54, 0.012, -3.87]]],
      ["clinic_pharmacy_wait", [6.87, 0.012, -4.37], 180, "stand", "在柜台旁有序排队", "from_street", [[-0.18, 0.012, -0.78], [6.51, 0.012, -0.78], [6.51, 0.012, -2.63], [5.54, 0.012, -3.87]]],
    ],
  },
  collectibles_shop: {
    "入口插画立牌": [
      ["collectibles_stand_a", [-5.45, 0.046, 4.91], 180, "stand", "看入口插画立牌", "enter_collectibles", [[-4.32, 0.017, 5.4]]],
      ["collectibles_stand_b", [-6.28, 0.046, 4.91], 180, "stand", "等同伴并选浏览方向", "enter_collectibles", [[-5.265, 0.017, 5.4]]],
    ],
    "后墙社区插画海报": [
      ["collectibles_poster_a", [-0.33, 0.046, -4.83], 180, "stand", "看社区群像海报", "poster_gallery", [], "poster_gallery"],
      ["collectibles_poster_b", [0.9, 0.046, -4.83], 180, "stand", "观察海报上的人物细节", "poster_gallery"],
    ],
    "色纸陈列柜": [
      ["collectibles_shikishi_new", [-2.8, 0.046, 2.43], 180, "stand", "看新品台上的色纸", "merch_main_aisle", [[-1.62, 0.017, 2.16]]],
      ["collectibles_shikishi_wall", [-6.7, 0.046, 0.44], 270, "stand", "在左墙柜前挑色纸", "merch_main_aisle", [[-1.35, 0.017, 0.405], [-4.995, 0.017, 0.135]]],
    ],
    "圆徽章展示台": [
      ["collectibles_badges_a", [2.7, 0.046, 1.6], 180, "stand", "看圆徽章款式", "browse_badges", [], "browse_badges"],
      ["collectibles_badges_b", [3.92, 0.046, 1.52], 180, "stand", "和朋友各挑一枚徽章", "browse_badges"],
    ],
    "收藏卡架": [
      ["collectibles_cards_a", [-6.48, 0.046, -3.36], 270, "stand", "翻看收藏卡", "poster_gallery"],
      ["collectibles_cards_b", [-6.48, 0.046, -4.4], 270, "stand", "和同伴对比卡片款式", "poster_gallery"],
    ],
    "盲盒陈列区": [
      ["collectibles_box_new", [-2.94, 0.046, -1.19], 180, "stand", "看新到的盲盒", "merch_main_aisle"],
      ["collectibles_box_wall_a", [3.5, 0.046, -1.87], 180, "stand", "看盲盒陈列", "merch_main_aisle", [[0.945, 0.017, -0.81]]],
      ["collectibles_box_wall_b", [5.12, 0.046, -1.87], 180, "stand", "为朋友选新系列", "merch_main_aisle", [[0.945, 0.017, -0.81], [1.35, 0.017, -0.945]]],
    ],
    "收银台": [
      ["collectibles_checkout", [5.67, 0.046, 4.94], 180, "stand", "在柜前结账", "enter_collectibles"],
      ["collectibles_checkout_queue", [4.55, 0.046, 5.16], 30, "stand", "在收银地毯边等装袋", "enter_collectibles"],
    ],
  },
  community_hall: {
    "馆前广场与长椅": [
      ["hall_forecourt_wait_w", [-13.05, 0.045, 8.89], 180, "stand", "在入口广场等同伴", "forecourt_aisle"],
      ["hall_forecourt_wait_e", [-10.65, 0.045, 8.89], 180, "stand", "面向主门等开场", "forecourt_aisle"],
      ["hall_forecourt_bench_1", [-12.19, 0.538, 12.02], 0, "seat", "坐下短休", "forecourt_bench", [[-10.22, 0.045, 11.16], [-10.22, 0.045, 12.74], [-12.19, 0.045, 12.74], [-12.19, 0.045, 12.45]]],
      ["hall_forecourt_bench_2", [-11.03, 0.538, 12.02], 0, "seat", "坐在同一长椅另一端", "forecourt_bench", [[-10.22, 0.045, 11.16], [-10.22, 0.045, 12.74], [-11.03, 0.045, 12.74], [-11.03, 0.045, 12.45]]],
    ],
    "门厅与签到台": [
      ["hall_foyer_wait", [-11.12, 0.066, 4.65], 180, "stand", "候场或等朋友", "foyer_wait"],
      ["hall_foyer_sign_in", [-0.14, 0.06, 5.58], 180, "stand", "到接待台签到", "foyer_wait", [[-9.0, 0.05, 5.62]]],
      ["hall_foyer_notice", [-16.82, 0.05, 3.94], 180, "stand", "看本周活动公告", "foyer_wait", [[-13.4, 0.05, 4.83], [-16.82, 0.05, 4.83]]],
    ],
    "主厅中央走道与观众席": [
      ["hall_audience_west_1_1", [-9.35, 0.588, 0.15], 180, "seat", "入座看演出或听分享", "audience_approach", [[-7.04, 0.055, -0.38], [-9.35, 0.055, -0.38]]],
      ["hall_audience_west_1_2", [-10.29, 0.588, 0.15], 180, "seat", "入座看演出或听分享", "audience_approach", [[-7.04, 0.055, -0.38], [-10.29, 0.055, -0.38]]],
      ["hall_audience_west_2_1", [-9.35, 0.588, 1.19], 180, "seat", "入座看演出或听分享", "audience_approach", [[-7.04, 0.055, 0.66], [-9.35, 0.055, 0.66]]],
      ["hall_audience_west_2_2", [-10.29, 0.588, 1.19], 180, "seat", "入座看演出或听分享", "audience_approach", [[-7.04, 0.055, 0.66], [-10.29, 0.055, 0.66]]],
      ["hall_audience_east_1_1", [-4.91, 0.588, 0.15], 180, "seat", "入座看演出或听分享", "audience_approach", [[-7.04, 0.055, -0.38], [-4.91, 0.055, -0.38]]],
      ["hall_audience_east_1_2", [-3.97, 0.588, 0.15], 180, "seat", "入座看演出或听分享", "audience_approach", [[-7.04, 0.055, -0.38], [-3.97, 0.055, -0.38]]],
      ["hall_audience_east_2_1", [-4.91, 0.588, 1.19], 180, "seat", "入座看演出或听分享", "audience_approach", [[-7.04, 0.055, 0.66], [-4.91, 0.055, 0.66]]],
      ["hall_audience_east_2_2", [-3.97, 0.588, 1.19], 180, "seat", "入座看演出或听分享", "audience_approach", [[-7.04, 0.055, 0.66], [-3.97, 0.055, 0.66]]],
    ],
    "舞台与台前": [
      ["hall_stage_front_wait", [-8.2, 0.06, -4.83], 180, "stand", "在台前等候上台", "hall_aisle", [[-7.04, 0.055, -4.79]]],
      ["hall_stage_show_w", [-8.41, 0.725, -7.43], 0, "stand", "参加演出或作分享", "hall_aisle", [[-7.04, 0.055, -4.79], [-7.04, 0.2, -5.14], [-7.04, 0.4, -5.36], [-7.04, 0.6, -5.58], [-7.04, 0.725, -5.93]]],
      ["hall_stage_show_e", [-5.59, 0.725, -7.43], 0, "stand", "在另一处表演或主持", "hall_aisle", [[-7.04, 0.055, -4.79], [-7.04, 0.2, -5.14], [-7.04, 0.4, -5.36], [-7.04, 0.6, -5.58], [-7.04, 0.725, -5.93]]],
    ],
    "陶艺工位": [
      ["hall_pottery_1", [9.2, 0.569, -5.95], 180, "seat", "在对应陶轮体验陶艺", "east_walk_to_plaza", [[20.55, 0.05, 4.12], [18.58, 0.05, 4.12], [14.75, 0.05, 1.5], [13.0, 0.05, -1.0], [10.58, 0.05, -2.52], [10.39, 0.05, -4.79], [9.2, 0.05, -4.94]]],
      ["hall_pottery_2", [12.2, 0.569, -5.95], 180, "seat", "在对应陶轮体验陶艺", "east_walk_to_plaza", [[20.55, 0.05, 4.12], [18.58, 0.05, 4.12], [14.75, 0.05, 1.5], [13.0, 0.05, -1.0], [10.58, 0.05, -2.52], [10.39, 0.05, -4.79], [12.2, 0.05, -4.94]]],
      ["hall_pottery_3", [15.2, 0.569, -5.95], 180, "seat", "在对应陶轮体验陶艺", "east_walk_to_plaza", [[20.55, 0.05, 4.12], [18.58, 0.05, 4.12], [14.75, 0.05, 1.5], [13.0, 0.05, -1.0], [10.58, 0.05, -2.52], [10.39, 0.05, -4.79], [15.2, 0.05, -4.94]]],
      ["hall_pottery_4", [18.22, 0.569, -5.95], 180, "seat", "在对应陶轮体验陶艺", "east_walk_to_plaza", [[20.55, 0.05, 4.12], [18.58, 0.05, 4.12], [14.75, 0.05, 1.5], [13.0, 0.05, -1.0], [10.58, 0.05, -2.52], [10.39, 0.05, -4.79], [18.22, 0.05, -4.94]]],
    ],
    "手作长桌": [
      ["hall_craft_table_w", [13.3, 0.052, -3.02], 180, "stand", "在长桌左段做手工", "east_walk_to_plaza", [[20.55, 0.05, 4.12], [18.58, 0.05, 4.12], [14.75, 0.05, 1.5], [13.0, 0.05, -1.0], [10.58, 0.05, -2.52], [10.58, 0.05, -3.02]]],
      ["hall_craft_table_e", [16.41, 0.052, -3.02], 180, "stand", "在长桌右段交流或做手工", "east_walk_to_plaza", [[20.55, 0.05, 4.12], [18.58, 0.05, 4.12], [14.75, 0.05, 1.5], [13.0, 0.05, -1.0], [10.58, 0.05, -2.52], [10.58, 0.05, -3.02]]],
    ],
    "社团活动室": [
      ["hall_club_chair_1", [7.4, 0.5835, 1.31], 180, "seat", "坐在对应活动桌参加社团", "east_walk_to_plaza", [[20.55, 0.05, 4.12], [18.58, 0.05, 4.12], [7.4, 0.05, 3.3], [7.4, 0.05, 2.06]]],
      ["hall_club_chair_2", [11.45, 0.5835, 1.31], 180, "seat", "坐在对应活动桌参加社团", "east_walk_to_plaza", [[20.55, 0.05, 4.12], [18.58, 0.05, 4.12], [11.45, 0.05, 3.3], [11.45, 0.05, 2.06]]],
      ["hall_club_chair_3", [12.75, 0.5835, 1.31], 180, "seat", "坐在对应活动桌参加社团", "east_walk_to_plaza", [[20.55, 0.05, 4.12], [18.58, 0.05, 4.12], [12.75, 0.05, 3.3], [12.75, 0.05, 2.06]]],
      ["hall_club_chair_4", [16.82, 0.5835, 1.31], 180, "seat", "坐在对应活动桌参加社团", "east_walk_to_plaza", [[20.55, 0.05, 4.12], [18.58, 0.05, 4.12], [16.82, 0.05, 3.3], [16.82, 0.05, 2.06]]],
    ],
  },
  community_reading_house: {
    "门前长椅与社区活动牌": [
      ["reading_outside_bench_1", [-7.05, 0.555, 7.83], 0, "seat", "坐下等开门或歇脚", "exit_to_street", [[-3.54, 0.04, 8.62], [-7.05, 0.04, 8.62]]],
      ["reading_outside_bench_2", [-5.77, 0.555, 7.83], 0, "seat", "坐在长椅另一侧等同伴", "exit_to_street", [[-3.54, 0.04, 8.62], [-5.77, 0.04, 8.62]]],
      ["reading_outside_board", [-3.9, 0.04, 8.03], 180, "stand", "看门外社区活动牌", "exit_to_street"],
    ],
    "借还台与还书箱": [
      ["reading_lending_counter", [-6.23, 0.04, 5.6], 180, "stand", "咨询、借书或还书", "lending_desk", [], "lending_desk"],
      ["reading_drop_box", [-8.64, 0.04, 5.89], 180, "stand", "在投箱前还书", "lending_desk", [[-6.23, 0.04, 5.92], [-8.64, 0.04, 5.92]]],
      ["reading_lending_wait", [-5.12, 0.04, 6.12], 270, "stand", "排队等待借阅", "from_street", [[-3.07, 0.04, 6.12]]],
    ],
    "馆藏书架": [
      ["reading_stack_w_n", [-6.3, 0.04, -2.53], 270, "stand", "挑西列北段图书", "reading_aisle", [[-2.36, 0.04, 3.63], [-5.98, 0.04, 3.63], [-5.98, 0.04, -2.53]]],
      ["reading_stack_e_n", [-5.69, 0.04, -1.58], 90, "stand", "看东列北段馆藏", "reading_aisle", [[-2.36, 0.04, 3.63], [-5.98, 0.04, 3.63], [-5.98, 0.04, -1.58]]],
      ["reading_stack_e_s", [-5.67, 0.04, 1.48], 90, "stand", "浏览东列南段书架", "reading_aisle", [[-2.36, 0.04, 3.63], [-5.98, 0.04, 3.63], [-5.98, 0.04, 1.48]]],
      ["reading_stack_w_s", [-6.3, 0.04, 0.45], 270, "stand", "在西列南段翻看目录", "reading_aisle", [[-2.36, 0.04, 3.63], [-5.98, 0.04, 3.63], [-5.98, 0.04, 0.45]]],
    ],
    "中央共读桌": [
      ["reading_communal_w_1", [-0.89, 0.609, 1.73], 90, "seat", "在共读桌阅读或分享", "communal_reading", [[-1.57, 0.04, 2.97], [-1.57, 0.04, 1.73]]],
      ["reading_communal_w_2", [-0.89, 0.609, 0.63], 90, "seat", "在共读桌阅读或分享", "communal_reading", [[-1.57, 0.04, 2.97], [-1.57, 0.04, 0.63]]],
      ["reading_communal_w_3", [-0.89, 0.609, -0.47], 90, "seat", "在共读桌阅读或分享", "communal_reading", [[-1.57, 0.04, 2.97], [-1.57, 0.04, -0.47]]],
      ["reading_communal_w_4", [-0.89, 0.609, -1.57], 90, "seat", "在共读桌阅读或分享", "communal_reading", [[-1.57, 0.04, 2.97], [-1.57, 0.04, -1.57]]],
      ["reading_communal_e_1", [1.49, 0.609, 1.73], 270, "seat", "在共读桌阅读或分享", "communal_reading", [[2.21, 0.04, 2.97], [2.21, 0.04, 1.73]]],
      ["reading_communal_e_2", [1.49, 0.609, 0.63], 270, "seat", "在共读桌阅读或分享", "communal_reading", [[2.21, 0.04, 2.97], [2.21, 0.04, 0.63]]],
      ["reading_communal_e_3", [1.49, 0.609, -0.47], 270, "seat", "在共读桌阅读或分享", "communal_reading", [[2.21, 0.04, 2.97], [2.21, 0.04, -0.47]]],
      ["reading_communal_e_4", [1.49, 0.609, -1.57], 270, "seat", "在共读桌阅读或分享", "communal_reading", [[2.21, 0.04, 2.97], [2.21, 0.04, -1.57]]],
    ],
    "凸窗静读区": [
      ["reading_window_1", [1.7, 0.609, -3.78], 180, "seat", "坐各自的窗边桌安静阅读", "communal_reading", [[2.25, 0.04, 2.97], [2.25, 0.04, -2.88], [1.7, 0.04, -2.88]]],
      ["reading_window_2", [4.18, 0.609, -3.78], 180, "seat", "坐各自的窗边桌安静阅读", "communal_reading", [[2.25, 0.04, 2.97], [2.25, 0.04, -2.88], [4.18, 0.04, -2.88]]],
      ["reading_window_3", [6.64, 0.609, -3.78], 180, "seat", "坐各自的窗边桌安静阅读", "communal_reading", [[2.25, 0.04, 2.97], [2.25, 0.04, -2.88], [6.64, 0.04, -2.88]]],
    ],
    "故事角": [
      ["reading_story_bench_w", [4.76, 0.579, 0.26], 0, "seat", "在长凳左座读绘本", "communal_reading", [[3.19, 0.04, 2.95], [3.25, 0.04, 1.11], [4.76, 0.04, 1.11]]],
      ["reading_story_bench_e", [6.57, 0.579, 0.26], 0, "seat", "在长凳右座一起听故事", "communal_reading", [[3.19, 0.04, 2.95], [3.25, 0.04, 1.11], [6.57, 0.04, 1.11]]],
    ],
    "街坊换书架": [
      ["reading_exchange_n", [1.6, 0.04, 5.04], 270, "stand", "看看街坊留下的书", "from_street", [[-2.36, 0.04, 4.13], [1.6, 0.04, 4.13]]],
      ["reading_exchange_s", [1.6, 0.04, 6.06], 270, "stand", "摆入自己想交换的书", "reading_aisle", [[-2.36, 0.04, 4.13], [2.01, 0.04, 4.13], [2.01, 0.04, 6.06]]],
    ],
  },
  convenience_store: {
    "门口与购物篮": [
      ["convenience_basket", [2.27, 0, -1.08], 0, "stand", "取篮或归还购物篮", "from_street"],
    ],
    "左侧便当柜": [
      ["convenience_bento_1", [-4.24, 0, -2.3], 270, "stand", "选便当", "entrance_left", [[-0.405, 0, -0.54], [-1.62, 0, -0.675]]],
      ["convenience_bento_2", [-4.24, 0, -4.85], 270, "stand", "挑饭团", "entrance_left", [[-0.405, 0, -0.54], [-1.62, 0, -0.675], [-3.915, 0, -3.915]]],
    ],
    "背墙饮料与冷冻柜": [
      ["convenience_drink_0", [-1.5, 0, -6.6], 180, "stand", "在中央饮料柜前看饮料", "store_aisle", [[2.43, 0, -4.995], [1.08, 0, -5.67]], "browse_drinks"],
      ["convenience_drink_1", [-4.1, 0, -6.58], 180, "stand", "找乳制品", "entrance_left", [[-0.405, 0, -0.54], [-1.62, 0, -0.675], [-3.915, 0, -3.915]]],
      ["convenience_drink_2", [1.1, 0, -6.58], 180, "stand", "挑果汁或茶饮", "store_aisle", [[2.43, 0, -4.995]]],
      ["convenience_freeze_1", [2.9, 0, -6.6], 180, "stand", "选冷冻食品", "store_aisle"],
      ["convenience_freeze_2", [4.1, 0, -6.6], 180, "stand", "帮同伴挑冻品", "store_aisle", [[3.24, 0, -5.535]]],
    ],
    "前区冰淇淋卧柜": [
      ["convenience_ice_s", [-1, 0, -0.65], 180, "stand", "在卧柜南面挑冰淇淋", "browse_ice_cream", [], "browse_ice_cream"],
      ["convenience_ice_w", [-2.03, 0, -1.29], 90, "stand", "从卧柜西边看口味", "browse_ice_cream", [[-1.62, 0, -0.675]]],
    ],
    "中央零食货架": [
      ["convenience_snacks_a", [-0.74, 0, -3], 180, "stand", "在前侧货架看饼干", "store_aisle", [], "browse_snacks"],
      ["convenience_snacks_b", [-2.05, 0, -3.05], 180, "stand", "在前侧挑零食", "entrance_left", [[-0.405, 0, -0.54], [-1.62, 0, -0.675], [-1.755, 0, -1.08]]],
      ["convenience_snacks_back", [-0.74, 0, -5.8], 0, "stand", "从后侧看货架其他商品", "store_aisle", [[2.43, 0, -4.995], [1.08, 0, -5.67]]],
    ],
    "自助咖啡台": [
      ["convenience_coffee", [4.5, 0, -6.7], 90, "stand", "等自助咖啡出杯", "store_aisle", [[3.24, 0, -5.535]], "make_coffee"],
      ["convenience_coffee_wait", [4.3, 0, -5.91], 60, "stand", "等同伴取咖啡", "store_aisle", [[3.24, 0, -5.535]]],
    ],
    "热食柜与收银队列": [
      ["convenience_hot_food", [2.95, 0, -1.57], 90, "stand", "看关东煮和炸鸡", "from_street"],
      ["convenience_checkout_wait", [2.85, 0, -3.1], 90, "stand", "排队等柜台空出来", "queue_checkout", [], "queue_checkout"],
      ["convenience_checkout_one", [3.2, 0, -3.9], 90, "stand", "在柜前结账或等装袋", "checkout", [], "checkout"],
    ],
    "前窗用餐台": [
      ["convenience_window_seat_a", [-4.75, 0.72, -0.78], 0, "seat", "在窗边吃便当", "browse_ice_cream", [[-1.755, 0, -0.675], [-3.24, 0, -1.35], [-4.455, 0, -1.35]]],
      ["convenience_window_seat_b", [-3.8, 0.72, -0.78], 0, "seat", "在窗边喝咖啡", "browse_ice_cream", [[-1.755, 0, -0.675], [-3.24, 0, -1.35], [-3.78, 0, -1.35]]],
      ["convenience_window_seat_c", [-2.85, 0.72, -0.78], 0, "seat", "在窗边坐下吃点心", "browse_ice_cream", [[-1.62, 0, -0.675], [-2.835, 0, -1.35]]],
    ],
  },
  electronics_store: {
    "门口坡道与橱窗": [
      ["electronics_window_w", [-2.71, 0.057, 3.78], 180, "stand", "看看左侧门窗展示", "exit_to_street", [[-2.16, 0.058, 3.78]]],
      ["electronics_window_e", [2.55, 0.057, 3.78], 180, "stand", "在右侧橱窗前等人", "exit_to_street", [[2.16, 0.058, 3.78]]],
    ],
    "中央电脑体验台": [
      ["electronics_demo_1", [-0.81, 0.049, 1.1], 180, "stand", "体验显示器与键盘", "demo_counter", [], "demo_counter"],
      ["electronics_demo_2", [0.45, 0.055, 1.19], 180, "stand", "比较鼠标或观察主机", "entry_aisle"],
    ],
    "左墙耳机与音响区": [
      ["electronics_audio_1", [-2.58, 0.055, 2.02], 270, "stand", "试听头戴耳机", "headphone_display"],
      ["electronics_audio_2", [-2.58, 0.055, 0.66], 270, "stand", "对比另一款头戴耳机", "headphone_display"],
      ["electronics_audio_3", [-2.58, 0.055, -0.72], 270, "stand", "看入耳式耳机", "headphone_display"],
      ["electronics_audio_4", [-2.58, 0.055, -2.03], 270, "stand", "试听便携音响", "headphone_display"],
    ],
    "右侧手机样机台": [
      ["electronics_phone_left", [1.72, 0.049, -1.09], 90, "stand", "拿近左侧手机样机看看", "entry_aisle", [[1.35, 0.041, 0.81]], "mobile_display"],
      ["electronics_phone_other", [1.73, 0.055, -1.88], 105, "stand", "比较另一台样机外观", "entry_aisle", [[1.35, 0.041, 0.81]]],
    ],
    "后墙配件与新品柜": [
      ["electronics_accessories", [-1.72, 0.055, -1.88], 180, "stand", "看手柄和掌机配件", "headphone_display"],
      ["electronics_back_center", [-0.8, 0.049, -1.76], 180, "stand", "看中间的新品和平板", "headphone_display", [[-1.62, 0.041, -0.945]], "back_aisle"],
      ["electronics_new_display", [2.41, 0.055, -2.1], 180, "stand", "看收音机和体验新品", "entry_aisle", [[1.35, 0.041, 0.81], [1.89, 0.041, -1.89], [2.295, 0.041, -2.16]]],
    ],
    "前右侧收银台": [
      ["electronics_cash", [1.56, 0.049, 2.09], 90, "stand", "咨询或结账", "entry_aisle", [], "checkout"],
      ["electronics_cash_wait", [1.19, 0.055, 2.79], 90, "stand", "等结账或取小票", "from_street"],
    ],
  },
  flower_shop: {
    "门外黑板与橱窗": [
      ["florist_window_w", [-2.43, 0.036, 4.35], 180, "stand", "看前窗鲜花", "exit_to_street"],
      ["florist_window_e", [2.38, 0.036, 4.35], 180, "stand", "在橱窗前等同伴", "exit_to_street"],
    ],
    "鲜切花墙架": [
      ["florist_fresh_center", [-2.6745, 0.048, -0.25], 270, "stand", "挑鲜切花", "browse_flowers", [], "browse_flowers"],
      ["florist_fresh_north", [-2.67, 0.048, -1.24], 270, "stand", "看北段不同花材", "browse_flowers"],
      ["florist_fresh_south", [-2.67, 0.048, 0.64], 270, "stand", "比较南段花材颜色", "flower_front_aisle", [[-2.7, 0.044, 1.89]]],
    ],
    "中央花束岛台": [
      ["florist_island_south", [-0.84, 0.048, 1.74], 180, "stand", "看岛台南侧花束", "entry_aisle"],
      ["florist_island_east", [0.46, 0.048, -0.29], 270, "stand", "在东侧比较包装和花束", "flower_aisle"],
    ],
    "右侧盆栽桌": [
      ["florist_plant_a", [2.3645, 0.048, -0.21], 90, "stand", "挑适合摆在家的绿植", "browse_houseplants", [], "browse_houseplants"],
      ["florist_plant_b", [2.36, 0.048, 0.74], 90, "stand", "比较桌上两盆植物", "browse_houseplants"],
    ],
    "后方包花台与后墙陈列柜": [
      ["florist_bouquet", [1.41, 0.048, -1.63], 180, "stand", "选丝带并等打包", "flower_aisle", [], "bouquet_counter"],
      ["florist_back_shelf", [-0.54, 0.044, -2.025], 180, "stand", "在后墙前看盆和花器", "flower_aisle", [[0.135, 0.044, -1.08]]],
    ],
    "收银台": [
      ["florist_cashier", [2.47, 0.048, -1.77], 180, "stand", "付账并拿花", "browse_houseplants", [], "checkout"],
      ["florist_cashier_wait", [2.64, 0.048, -1.0], 180, "stand", "在柜台外等候", "browse_houseplants"],
    ],
  },
  gym: {
    "入口和前台": [
      ["gym_reception_counter", [-8.46, 0.105, 4.76], 180, "stand", "到前台签到或问课程", "gym_check_in", [], "gym_check_in"],
      ["gym_reception_wait", [-6.78, 0.105, 4.98], 315, "stand", "在前台侧边等同伴", "lobby_west_turn"],
    ],
    "候场软椅": [
      ["gym_lobby_seat_w", [-0.17, 0.687, 4.99], 180, "seat", "候场休息或等教练", "gym_main_aisle", [[-0.17, 0.105, 4.15]]],
      ["gym_lobby_seat_e", [0.72, 0.687, 4.99], 180, "seat", "另一侧入座歇脚", "gym_main_aisle", [[0.72, 0.105, 4.15]]],
    ],
    "储物柜": [
      ["gym_locker_1", [5.32, 0.105, 4.01], 180, "stand", "使用对应储物柜", "gym_main_aisle", [[2.52, 0.105, 2.18], [2.52, 0.105, 4.06], [5.32, 0.105, 4.06]]],
      ["gym_locker_2", [6.86, 0.105, 4.01], 180, "stand", "使用对应储物柜", "gym_main_aisle", [[2.52, 0.105, 2.18], [2.52, 0.105, 4.06], [6.86, 0.105, 4.06]]],
      ["gym_locker_3", [8.4, 0.105, 4.01], 180, "stand", "使用对应储物柜", "gym_main_aisle", [[2.52, 0.105, 2.18], [2.52, 0.105, 4.06], [8.4, 0.105, 4.06]]],
    ],
    "饮水区": [
      ["gym_water_fill", [9.62, 0.105, 4.14], 42, "stand", "接水或喝水补水", "gym_main_aisle", [[2.52, 0.105, 2.18], [2.52, 0.105, 4.04], [9.15, 0.105, 4.04]]],
      ["gym_water_wait", [9.34, 0.105, 4.84], 0, "stand", "在饮水侧稍等", "gym_main_aisle", [[2.52, 0.105, 2.18], [2.52, 0.105, 4.04], [9.28, 0.105, 4.04]]],
    ],
    "窗边跑步机": [
      ["gym_treadmill_1", [-9.69, 0.133, -3.07], 180, "stand", "在对应跑步机跑步或热身", "cardio_treadmill_approach", [[-9.69, 0.13, -2.55]]],
      ["gym_treadmill_2", [-8.04, 0.133, -3.07], 180, "stand", "在对应跑步机跑步或热身", "cardio_treadmill_approach"],
      ["gym_treadmill_3", [-6.39, 0.133, -3.07], 180, "stand", "在对应跑步机跑步或热身", "cardio_treadmill_approach", [[-6.39, 0.13, -2.55]]],
      ["gym_treadmill_4", [-4.74, 0.133, -3.07], 180, "stand", "在对应跑步机跑步或热身", "cardio_treadmill_approach", [[-4.74, 0.13, -2.55]]],
    ],
    "动感单车和划船机": [
      ["gym_spin_bike_1", [-9.43, 0.132, -0.58], 172, "stand", "使用对应动感单车", "cardio_main_aisle", [[-3.1, 0.13, 0.13], [-9.43, 0.13, 0.13]]],
      ["gym_spin_bike_2", [-8.13, 0.132, -0.58], 172, "stand", "使用对应动感单车", "cardio_main_aisle", [[-3.1, 0.13, 0.13], [-8.13, 0.13, 0.13]]],
      ["gym_spin_bike_3", [-6.97, 0.132, -0.58], 172, "stand", "使用对应动感单车", "cardio_main_aisle", [[-3.1, 0.13, 0.13], [-6.97, 0.13, 0.13]]],
      ["gym_rower", [-4.66, 0.132, -0.41], 180, "stand", "使用划船机", "cardio_main_aisle", [[-3.1, 0.13, 0.13], [-4.66, 0.13, 0.13]]],
    ],
    "力量训练区": [
      ["gym_free_weights", [0.6, 0.135, -0.79], 220, "stand", "选取哑铃或自由力量训练", "gym_main_aisle", [[0.56, 0.13, 1.67], [0.56, 0.13, 0.25]]],
      ["gym_cable_station", [0.27, 0.135, -4.0], 180, "stand", "使用拉索器械", "cardio_west_turn", [[-2.56, 0.13, -3.37], [0.27, 0.13, -3.37]]],
      ["gym_power_rack", [4.11, 0.13, -0.98], 180, "stand", "在深蹲架前准备用器械", "gym_main_aisle", [[2.68, 0.13, 1.69], [4.11, 0.13, 1.69]]],
    ],
    "瑜伽垫与镜面把杆区": [
      ["gym_yoga_1", [6.38, 0.179, 0.19], 180, "stand", "在各自垫上拉伸或做瑜伽", "gym_main_aisle", [[3.04, 0.13, 1.86], [6.38, 0.13, 1.31]]],
      ["gym_yoga_2", [8.06, 0.179, 0.19], 180, "stand", "在各自垫上拉伸或做瑜伽", "gym_main_aisle", [[3.04, 0.13, 1.86], [8.06, 0.13, 1.31]]],
      ["gym_yoga_3", [9.75, 0.179, 0.19], 180, "stand", "在各自垫上拉伸或做瑜伽", "gym_main_aisle", [[3.04, 0.13, 1.86], [9.75, 0.13, 1.31]]],
      ["gym_yoga_4", [6.38, 0.179, -2.33], 180, "stand", "在各自垫上拉伸或做瑜伽", "gym_main_aisle", [[3.04, 0.13, 1.86], [6.38, 0.13, -1.09]]],
      ["gym_yoga_5", [8.06, 0.179, -2.33], 180, "stand", "在各自垫上拉伸或做瑜伽", "gym_main_aisle", [[3.04, 0.13, 1.86], [8.06, 0.13, -1.09]]],
      ["gym_yoga_6", [9.75, 0.179, -2.33], 180, "stand", "在各自垫上拉伸或做瑜伽", "gym_main_aisle", [[3.04, 0.13, 1.86], [9.75, 0.13, -1.09]]],
      ["gym_barre", [7.73, 0.128, -4.82], 180, "stand", "面对镜面练习把杆拉伸", "gym_main_aisle", [[3.04, 0.13, 1.86], [5.2, 0.13, 1.6], [5.2, 0.13, -3.99], [7.73, 0.13, -4.35]]],
    ],
  },
  pet_store: {
    "街侧脚印步道与店门": [
      ["pet_store_facade_wait", [-8.02, 0.02, 6.13], 180, "stand", "在店外等朋友", "store_front_walk"],
      ["pet_store_yard_sign", [1.87, 0.02, 5.28], 55, "stand", "看小院门牌，决定要不要进", "yard_front_sidewalk"],
    ],
    "猫狗粮与零食货架": [
      ["pet_food_center", [-8.18, 0.028, -4.43], 180, "stand", "挑猫狗粮或罐头", "pet_store_entry", [[-7.425, 0.024, 0], [-8.235, 0.024, -0.27]]],
      ["pet_food_side", [-9.89, 0.028, -4.4], 180, "stand", "选几款宠物零食", "pet_store_entry", [[-9.315, 0.024, 1.08]]],
    ],
    "玩具与牵引绳货架": [
      ["pet_toys_w", [-10.27, 0.028, -1.64], 270, "stand", "看左墙的玩具和牵引绳", "wait_pet_store", [[-9.315, 0.024, 1.08]]],
      ["pet_toys_island", [-6.06, 0.028, -1.88], 270, "stand", "在中央用品岛选礼物", "pet_store_entry"],
    ],
    "清洁护理与安静角": [
      ["pet_grooming_observe", [-4.69, 0.027, -3.65], 55, "stand", "在外侧观察宠物护理", "pet_store_entry"],
      ["pet_quiet_corner", [-4.98, 0.028, -1.95], 90, "stand", "看猫爬架和休息角", "pet_store_entry"],
    ],
    "室内咨询柜台与等候长椅": [
      ["pet_shop_checkout", [-3.35, 0.028, 3.31], 180, "stand", "询问用品或结账", "pet_store_entry"],
      ["pet_inside_wait", [-8.19, 0.028, 2.48], 270, "stand", "在等候区站着等同伴", "wait_pet_store", [], "wait_pet_store"],
      ["pet_inside_bench_a", [-11.1, 0.56, 2.74], 90, "seat", "在长椅上等候", "wait_pet_store", [[-9.585, 0.024, 3.24], [-10.26, 0.024, 3.24], [-10.395, 0.024, 2.97], [-10.395, 0.024, 2.835]]],
      ["pet_inside_bench_b", [-11.1, 0.56, 1.88], 90, "seat", "在另一枚软垫上休息", "wait_pet_store", [[-10.395, 0.024, 1.89]]],
    ],
    "领养小院门与院内步道": [
      ["pet_adoption_wait_side", [4.32, 0.025, 3.76], 315, "stand", "进院后靠边等同伴", "adoption_gate", [[3.645, 0.026, 3.915]]],
    ],
    "小狗、小猫和小兔展示点": [
      ["pet_meet_dog", [3.99, 0.02, 0.27], 9, "stand", "观察小狗豆包", "meet_dog", [], "meet_dog"],
      ["pet_meet_cat", [2.43, 0.02, -1.03], 292, "stand", "观察小猫阿栗", "yard_visit"],
      ["pet_meet_rabbit", [5.7, 0.02, -2.56], 350, "stand", "远一点观察小兔棉花", "yard_visit", [[3.78, 0.03, 0.81], [5.535, 0.001, -2.16]]],
    ],
    "小院长椅与休息棚周边": [
      ["pet_yard_bench_stand", [5.89, 0.02, -1.62], 90, "stand", "站在院内长椅旁等人", "yard_visit", [[3.78, 0.03, 0.81]]],
      ["pet_yard_bench_a", [6.54, 0.46, -1.21], 270, "seat", "坐在小院长椅上", "yard_visit", [[3.78, 0.03, 0.81], [5.94, 0.001, -1.215]]],
      ["pet_yard_bench_b", [6.54, 0.46, -2.1], 270, "seat", "坐着看看院里的动物", "yard_visit", [[3.78, 0.03, 0.81], [5.94, 0.001, -2.16]]],
    ],
  },
  restaurant: {
    "街边候位区与门廊": [
      ["restaurant_forecourt_wait", [-6.77, 0.014, 9.2], 180, "stand", "在门外侧等空桌", "restaurant_exit", [[-4.32, 0.009, 10.8]]],
      ["restaurant_out_seat_a", [-8.98, 0.47, 8.98], 0, "seat", "坐在左凳等同伴", "restaurant_exit", [[-4.32, 0.009, 10.8], [-9.045, -0.001, 9.585]]],
      ["restaurant_out_seat_b", [8.88, 0.47, 8.98], 0, "seat", "坐在右凳等候位", "restaurant_exit", [[8.91, -0.001, 9.585]]],
    ],
    "迎宾与收银柜台": [
      ["restaurant_host", [5.21, 0.041, 6.83], 90, "stand", "向迎宾问空桌或结账", "restaurant_host", [], "restaurant_host"],
      ["restaurant_host_wait", [4.61, 0.041, 7.47], 57, "stand", "报用餐人数后等引导", "restaurant_entry"],
    ],
    "左墙软包卡座": [
      ["restaurant_booth_1_1", [-8.74, 0.6, 6.277], 180, "seat", "在卡座和朋友用餐", "restaurant_center_aisle", [[-4.86, 0.037, 4.59], [-7.695, 0.037, 6.21]]],
      ["restaurant_booth_1_2", [-8.74, 0.6, 4.243], 0, "seat", "在卡座和朋友用餐", "restaurant_center_aisle", [[-4.185, 0.037, 4.32], [-7.695, 0.037, 4.185]]],
      ["restaurant_booth_2_1", [-8.74, 0.6, 2.797], 180, "seat", "在卡座和朋友用餐", "restaurant_center_aisle", [[-4.185, 0.037, 4.32], [-5.13, 0.037, 4.32], [-7.695, 0.037, 2.835]]],
      ["restaurant_booth_2_2", [-8.74, 0.6, 0.763], 0, "seat", "在卡座和朋友用餐", "restaurant_center_aisle", [[-3.915, 0.037, 1.62], [-7.695, 0.037, 0.81]]],
      ["restaurant_booth_3_1", [-8.74, 0.6, -0.683], 180, "seat", "在卡座和朋友用餐", "restaurant_center_aisle", [[-5.265, 0.037, 0.81], [-7.695, 0.037, -0.675]]],
      ["restaurant_booth_3_2", [-8.74, 0.6, -2.717], 0, "seat", "在卡座和朋友用餐", "restaurant_center_aisle", [[-5.265, 0.037, 0.81], [-7.695, 0.037, -2.7]]],
    ],
    "中厅散座": [
      ["restaurant_middle_a_1", [-4.825, 0.618, 3.855], 157.3, "seat", "在自己的餐位用餐", "restaurant_middle_table", [[-3.24, 0.009, 3.645], [-3.915, 0.037, 4.32], [-4.995, 0.037, 4.455]]],
      ["restaurant_middle_a_2", [-4.075, 0.618, 3.855], 202.7, "seat", "在自己的餐位用餐", "restaurant_middle_table", [[-3.24, 0.009, 3.645], [-3.915, 0.037, 4.455]]],
      ["restaurant_middle_a_3", [-4.825, 0.618, 2.065], 22.7, "seat", "在自己的餐位用餐", "restaurant_middle_table", [[-3.375, 0.037, 2.16], [-3.915, 0.037, 1.62], [-4.995, 0.037, 1.485]]],
      ["restaurant_middle_a_4", [-4.075, 0.618, 2.065], 337.3, "seat", "在自己的餐位用餐", "restaurant_middle_table", [[-3.375, 0.037, 2.16], [-3.915, 0.037, 1.485]]],
      ["restaurant_middle_b_1", [-4.825, 0.618, 0.535], 157.3, "seat", "在自己的餐位用餐", "restaurant_center_aisle", [[-4.995, 0.037, 1.08]]],
      ["restaurant_middle_b_2", [-4.075, 0.618, 0.535], 202.7, "seat", "在自己的餐位用餐", "restaurant_center_aisle", [[-3.915, 0.037, 1.08]]],
      ["restaurant_middle_b_3", [-4.825, 0.618, -1.255], 22.7, "seat", "在自己的餐位用餐", "restaurant_center_aisle", [[-3.78, 0.037, -1.755], [-4.995, 0.037, -1.755]]],
      ["restaurant_middle_b_4", [-4.075, 0.618, -1.255], 337.3, "seat", "在自己的餐位用餐", "restaurant_center_aisle", [[-3.78, 0.037, -1.755], [-3.915, 0.037, -1.755]]],
    ],
    "八人长桌与六人圆桌": [
      ["restaurant_long_seat_1", [7.06, 0.618, 3.73], 136.3, "seat", "在自己的餐位用餐", "restaurant_center_aisle", [[6.615, 0.037, 4.185]]],
      ["restaurant_long_seat_2", [7.92, 0.618, 3.73], 180.0, "seat", "在自己的餐位用餐", "restaurant_center_aisle", [[7.965, 0.037, 4.32]]],
      ["restaurant_long_seat_3", [8.78, 0.618, 3.73], 223.7, "seat", "在自己的餐位用餐", "restaurant_center_aisle", [[7.695, 0.037, 4.185], [9.18, 0.037, 4.185]]],
      ["restaurant_long_seat_4", [7.06, 0.618, 1.93], 43.7, "seat", "在自己的餐位用餐", "restaurant_center_aisle", [[6.615, 0.037, 1.485]]],
      ["restaurant_long_seat_5", [7.92, 0.618, 1.93], 0.0, "seat", "在自己的餐位用餐", "restaurant_center_aisle", [[7.02, 0.037, 1.485], [7.965, 0.037, 1.35]]],
      ["restaurant_long_seat_6", [8.78, 0.618, 1.93], 316.3, "seat", "在自己的餐位用餐", "restaurant_center_aisle", [[7.02, 0.037, 1.485], [9.18, 0.037, 1.485]]],
      ["restaurant_long_seat_7", [5.89, 0.618, 2.83], 90.0, "seat", "在自己的餐位用餐", "restaurant_center_aisle", [[5.265, 0.037, 2.835]]],
      ["restaurant_long_seat_8", [9.95, 0.618, 2.83], 270.0, "seat", "在自己的餐位用餐", "restaurant_center_aisle", [[7.695, 0.037, 4.185], [9.18, 0.037, 4.185], [10.395, 0.037, 3.105], [10.53, 0.037, 2.835]]],
      ["restaurant_round_seat_1", [9.47, 0.618, -1.25], 270.0, "seat", "在自己的餐位用餐", "restaurant_center_aisle", [[9.045, 0.037, 0.54], [9.99, 0.037, -1.08], [9.99, 0.037, -1.215]]],
      ["restaurant_round_seat_2", [8.695, 0.618, -2.592], 330.0, "seat", "在自己的餐位用餐", "restaurant_center_aisle", [[2.025, 0.037, 2.295], [6.885, 0.037, -3.105], [9.045, 0.037, -3.105]]],
      ["restaurant_round_seat_3", [7.145, 0.618, -2.592], 30.0, "seat", "在自己的餐位用餐", "restaurant_center_aisle", [[2.025, 0.037, 2.295], [6.885, 0.037, -3.105]]],
      ["restaurant_round_seat_4", [6.37, 0.618, -1.25], 90.0, "seat", "在自己的餐位用餐", "restaurant_center_aisle", [[2.025, 0.037, 2.295], [5.805, 0.037, -1.215]]],
      ["restaurant_round_seat_5", [7.145, 0.618, 0.092], 150.0, "seat", "在自己的餐位用餐", "restaurant_center_aisle", [[6.885, 0.037, 0.54]]],
      ["restaurant_round_seat_6", [8.695, 0.618, 0.092], 210.0, "seat", "在自己的餐位用餐", "restaurant_center_aisle", [[9.045, 0.037, 0.54]]],
    ],
    "出餐窗口": [
      ["restaurant_pickup_right", [3.18, 0.041, -3.24], 180, "stand", "外带顾客领取餐点", "restaurant_center_aisle", [[0.81, 0.037, -0.405]]],
    ],
  },
  riverside_plaza: {
    "东西入口与南侧街巷口": [
      ["plaza_south_gate_wait", [1.05, 0.051, 9.04], 270, "stand", "在人行入口旁会合", "plaza_entry", [[0.39, 0.051, 9.1]]],
    ],
    "圆形喷泉": [
      ["plaza_fountain_s", [-1.75, 0.054, 6.25], 180, "stand", "看喷泉或在南侧合影", "fountain", [], "fountain"],
      ["plaza_fountain_n", [-1.75, 0.052, 0.46], 0, "stand", "在北侧欣赏水景", "pier_promenade", [[5.25, 0.052, 0.46]]],
      ["plaza_fountain_e", [1.2, 0.052, 3.46], 270, "stand", "在东侧看喷泉", "plaza_east_aisle", [[3.4, 0.052, 3.46]]],
      ["plaza_fountain_w", [-4.8, 0.052, 3.46], 90, "stand", "在西侧看水或等同伴", "plaza_west_aisle", [[-5.5, 0.052, 3.46]]],
    ],
    "广场两侧长椅": [
      ["plaza_bench_w_1_1", [-8.2, 0.5395, 1.62], 90, "seat", "坐下休息或与同伴聊天", "plaza_west_aisle", [[-7.24, 0.053, 3.93], [-7.24, 0.053, 1.62]]],
      ["plaza_bench_w_1_2", [-8.2, 0.5395, 2.58], 90, "seat", "坐下休息或与同伴聊天", "plaza_west_aisle", [[-7.24, 0.053, 3.93], [-7.24, 0.053, 2.58]]],
      ["plaza_bench_w_2_1", [-8.2, 0.5395, 5.42], 90, "seat", "坐下休息或与同伴聊天", "plaza_west_aisle", [[-7.24, 0.053, 3.93], [-7.24, 0.053, 5.42]]],
      ["plaza_bench_w_2_2", [-8.2, 0.5395, 6.38], 90, "seat", "坐下休息或与同伴聊天", "plaza_west_aisle", [[-7.24, 0.053, 3.93], [-7.24, 0.053, 6.38]]],
      ["plaza_bench_e_1_1", [7.8, 0.5395, 1.62], 270, "seat", "坐下休息或与同伴聊天", "plaza_east_aisle", [[6.86, 0.053, 3.93], [6.86, 0.053, 1.62]]],
      ["plaza_bench_e_1_2", [7.8, 0.5395, 2.58], 270, "seat", "坐下休息或与同伴聊天", "plaza_east_aisle", [[6.86, 0.053, 3.93], [6.86, 0.053, 2.58]]],
      ["plaza_bench_e_2_1", [7.8, 0.5395, 5.42], 270, "seat", "坐下休息或与同伴聊天", "plaza_east_aisle", [[6.86, 0.053, 3.93], [6.86, 0.053, 5.42]]],
      ["plaza_bench_e_2_2", [7.8, 0.5395, 6.38], 270, "seat", "坐下休息或与同伴聊天", "plaza_east_aisle", [[6.86, 0.053, 3.93], [6.86, 0.053, 6.38]]],
    ],
    "南侧布篷小摊": [
      ["plaza_stalls_w", [-8.04, 0.055, 8.27], 0, "stand", "看西端小摊", "plaza_entry", [[0, 0.053, 8.11], [-8.04, 0.053, 8.11]]],
      ["plaza_stalls_e", [-4.87, 0.055, 8.27], 0, "stand", "看东端小摊或买小物品", "plaza_entry", [[0, 0.053, 8.11], [-4.87, 0.053, 8.11]]],
    ],
    "沿河南岸长廊": [
      ["plaza_prom_w", [-5.08, 0.05, -3.45], 180, "stand", "南岸西段看河", "pier_promenade", [[5.25, 0.05, -2.18], [-5.08, 0.05, -2.18], [-5.08, 0.05, -2.9]]],
      ["plaza_prom_e", [8.33, 0.05, -3.37], 180, "stand", "南岸东段停下看河", "pier_promenade", [[8.33, 0.05, -2.9]]],
    ],
    "木栈桥观水端": [
      ["plaza_dock_view_w", [3.15, 0.092, -8.92], 180, "stand", "在桩内看开阔河面", "pier_end"],
      ["plaza_dock_view_e", [7.2, 0.092, -8.92], 180, "stand", "在栈桥另一端看河", "pier_end"],
    ],
  },
  shade_walk: {
    "东西两处入口": [
      ["shade_entry_w_wait", [-15.0, 0.32, -6.88], 90, "stand", "在西侧入口等候", "trail_entry_west"],
      ["shade_entry_e_wait", [15.05, 0.32, -9.74], 270, "stand", "在东侧入口等候", "trail_entry_east"],
    ],
    "树下主步道": [
      ["shade_main_pause", [-1.24, 0.33, -7.66], 325, "stand", "在主路边缘停下看树影", "trail_main_fork", [[-1.16, 0.33, -7.05]]],
    ],
    "树下长椅": [
      ["shade_bench_w_1", [-11.36, 0.785, -10.7], 0, "seat", "坐西侧长椅休息", "under_trees", [[-8.9, 0.33, -9.22], [-11.36, 0.33, -9.93]]],
      ["shade_bench_w_2", [-10.27, 0.785, -10.7], 0, "seat", "坐西侧长椅另一端", "under_trees", [[-8.9, 0.33, -9.22], [-10.27, 0.33, -9.93]]],
      ["shade_bench_e_1", [8.13, 0.785, -8.4], 0, "seat", "东侧树下坐一会", "trail_bench", [[8.13, 0.33, -7.69]]],
      ["shade_bench_e_2", [9.24, 0.785, -8.4], 0, "seat", "东侧长椅坐下看树", "trail_bench", [[9.24, 0.33, -7.69]]],
    ],
    "北岸滨河线": [
      ["shade_northbank_w", [-4.52, 0.055, 0.48], 0, "stand", "停下看河面", "north_promenade"],
      ["shade_northbank_e", [3.76, 0.055, 0.29], 0, "stand", "在近岸步道看水", "footbridge_north", [[2.1, 0.055, 0.21]]],
    ],
    "亲水观景台": [
      ["shade_overlook_w", [6.14, 0.085, -0.21], 0, "stand", "观景台左侧看河", "river_overlook"],
      ["shade_overlook_e", [8.34, 0.085, -0.21], 0, "stand", "在观景台右侧拍河景", "river_overlook"],
    ],
    "单跨木桥": [
      ["shade_footbridge_view_w", [-0.91, 1.15, 5.05], 270, "stand", "桥面短停看上游", "footbridge_center", [[-0.26, 1.16, 5.05]]],
      ["shade_footbridge_view_e", [0.38, 1.15, 6.05], 90, "stand", "桥面另一侧短停看下游", "footbridge_center", [[-0.26, 1.16, 5.93]]],
    ],
  },
};

export const guestAreas = Object.fromEntries(
  Object.entries(guestLayout).map(([scene, areas]) => [
    scene,
    Object.entries(areas).flatMap(([area, points]) => points.map(([id, , , kind, action]) => ({
      id, area, action, kind,
    }))),
  ]),
);
