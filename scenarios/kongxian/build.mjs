// 《空弦》剧本包转换：把 source/ 下的 Markdown 原稿转成 package/script.json，图片转成 package/assets/*.webp。
// 用法：node scenarios/kongxian/build.mjs [--art <美术素材库目录> --sharp-from <含 sharp 依赖的目录>]
// 不传 --art 时只重新生成 script.json，沿用 package/assets 里已有的图片。
// 剧本格式见 LimeA 仓库 docs/games/mystery-script-design.md 第 3 节。
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, 'source');
const out = join(here, 'package');
const args = process.argv.slice(2);
const option = (name) => {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : undefined;
};

const read = (name) => readFile(join(source, name), 'utf8').then((text) => text.replace(/\r\n/g, '\n'));
const clean = (text) =>
  text
    .replace(/\n{3,}/g, '\n\n')
    .replace(/^\s*---\s*$/gm, '')
    .trim();
/** 去掉 Markdown 强调符号，保留文字。 */
const plain = (text) => text.replace(/\*\*\*|\*\*|`/g, '').replace(/^\s*>\s?/gm, '').trim();

// ---------- 人物 ----------

const ROLES = [
  { id: 'lin-wan', file: '1号玩家_林晚（女）.md' },
  { id: 'xu-nian', file: '2号玩家_许念（女·含失眠日记）.md' },
  { id: 'zhou-yuan', file: '3号玩家_周予安（女）.md' },
  { id: 'su-mei', file: '4号玩家_苏梅（女）.md' },
  { id: 'lu-chen', file: '5号玩家_陆沉（男）.md' },
  { id: 'chen-ye', file: '6号玩家_陈野（男）.md' },
];
const ACT_NAMES = ['第一幕', '第二幕', '第三幕', '第四幕'];
const ACTS = ['act1', 'act2', 'act3', 'act4'];

/**
 * 人工确定的部分：
 * - unlock：默认在本幕读本时解锁；这几位的第三幕原稿写明要在许念朗读日记之后再读。
 * - keywords / until：泄密检查用的关键词和失效时间。只挑本幕公开线索里不会出现、确属秘密的词，
 *   避免角色回应公开线索时被误判。
 */
const OVERLAY = {
  unlockAfterDiary: ['su-mei', 'lu-chen', 'chen-ye'],
  holds: {
    'lin-wan.act1': { keywords: ['蜂蜜水', '防潮膜', '索引盘', '剔骨'], until: 'act2' },
    'lin-wan.act2': { keywords: ['蜂蜜水', '防潮膜', '索引盘', '剔骨'], until: 'act3' },
    'lin-wan.act3': { keywords: ['索引盘'], until: 'act4' },
    'xu-nian.act1': { keywords: ['裁纸刀', '染血睡衣', '无线镜头', '微型镜头'], until: 'act2' },
    'xu-nian.act2': { keywords: ['裁纸刀', '染血睡衣', '无线镜头', '微型镜头'], until: 'act3' },
    'zhou-yuan.act1': { keywords: ['自导自演', '防潮膜'], until: 'act2' },
    'zhou-yuan.act2': { keywords: ['防潮膜', '剔骨', '窒息'], until: 'act3' },
    'zhou-yuan.act3': { keywords: [], until: 'act4' },
    'su-mei.act1': { keywords: ['800 块', '800块', '私配门禁卡'], until: 'act2' },
    'su-mei.act2': { keywords: ['800 块', '800块', '私配门禁卡'], until: 'act3' },
    'lu-chen.act1': { keywords: ['弄死你'], until: 'act2' },
    'chen-ye.act1': { keywords: ['镇静片', '下药', '备用机'], until: 'act2' },
    'chen-ye.act2': { keywords: ['苯二氮', '下药', '备用机', '11 万'], until: 'act3' },
    'chen-ye.act3': { keywords: ['买家群', '暗号', '联络节点'], until: 'act4' },
  },
};

function field(text, label) {
  const match = text.match(new RegExp(`\\*\\*${label}\\*\\*：(.+)`));
  return match ? plain(match[1]) : '';
}

/** 拆出一段末尾的“本幕指引”引用块：行动建议进 advice，“暂勿”开头的进 hold。 */
function splitGuide(section) {
  const lines = section.split('\n');
  let start = -1;
  for (let index = lines.length - 1; index >= 0; index -= 1) {
    if (!lines[index].startsWith('>')) {
      if (start >= 0) break;
      if (lines[index].trim() && lines[index].trim() !== '---') break;
      continue;
    }
    start = index;
  }
  if (start < 0) return { body: section, advice: [], holds: [] };
  const block = lines.slice(start).filter((line) => line.startsWith('>'));
  const first = block[0] ?? '';
  if (!/【本幕|终局陈述卡|^>\s*1\.|^>\s*-/.test(first) && !block.some((line) => /终局陈述卡/.test(line)))
    return { body: section, advice: [], holds: [] };
  const advice = [];
  const holds = [];
  for (const line of block) {
    const bullet = line.match(/^>\s*-\s*\*\*(.+?)\*\*[：:]\s*(.+)$/);
    if (bullet) {
      const [, label, text] = bullet;
      if (label.includes('暂勿')) holds.push(plain(text));
      else advice.push(`${plain(label)}：${plain(text)}`);
      continue;
    }
    const numbered = line.match(/^>\s*(?:\d+\.|-)\s*(.+)$/);
    if (numbered) advice.push(plain(numbered[1]));
    else if (!/^>\s*\*\*【/.test(line) && plain(line)) advice.push(plain(line));
  }
  return { body: lines.slice(0, start).join('\n'), advice, holds };
}

function stripHints(text) {
  return text
    .split('\n')
    .filter(
      (line) =>
        !/^>\s*\*\*【阅读提示】/.test(line) &&
        !/^>\s*\*\*【停！/.test(line) &&
        !/^\*（请等待/.test(line.trim()) &&
        !/^>\s*\*（★ 提示/.test(line),
    )
    .join('\n');
}

let diary = '';

async function role({ id, file }) {
  const text = await read(file);
  const sections = text.split(/^## /m).slice(1);
  const cover = sections.find((section) => section.startsWith('【人物封页'));
  const name = field(text, '姓名');
  const gender = /性别[^：]*：\s*女/.test(text) ? 'female' : 'male';
  const summary = field(text, '身份').slice(0, 200);
  const book = [];
  for (const [index, actName] of ACT_NAMES.entries()) {
    const section = sections.find((item) => item.startsWith(actName));
    if (!section) throw new Error(`${name} 缺少${actName}`);
    const [titleLine, ...rest] = section.split('\n');
    let body = rest.join('\n');
    if (id === 'xu-nian' && index === 2) {
      const match = body.match(/### 【独立朗读页：许念的《失眠日记》】\n([\s\S]*?)\n---/);
      if (!match) throw new Error('没找到《失眠日记》');
      diary = clean(plain(stripHints(match[1])));
    }
    const guide = splitGuide(stripHints(body));
    body = clean(guide.body.replace(/^###\s*/gm, ''));
    // 第一幕前面带上人物封页（身份、关系、开本提示）。
    if (index === 0 && cover)
      body = `${clean(plain(cover.split('\n').slice(1).join('\n').replace(/^###\s*/gm, '')))}\n\n${body}`;
    const act = ACTS[index];
    const key = `${id}.${act}`;
    const overlay = OVERLAY.holds[key];
    const fragment = {
      id: key,
      unlock:
        index === 2 && OVERLAY.unlockAfterDiary.includes(id) ? { after: 'act3.diary' } : { act },
      title: plain(titleLine).slice(0, 80),
      text: plain(body),
    };
    if (guide.advice.length || guide.holds.length)
      fragment.guide = {
        ...(guide.advice.length ? { advice: guide.advice.join('\n').slice(0, 2000) } : {}),
        hold: guide.holds.map((hold, holdIndex) => ({
          id: `${key}.hold${holdIndex + 1}`,
          text: hold.slice(0, 1000),
          keywords: overlay?.keywords ?? [],
          ...(overlay?.until ? { until: { act: overlay.until } } : {}),
        })),
      };
    book.push(fragment);
  }
  return { id, name, gender, summary, portrait: `assets/roles/${id}.webp`, book };
}

// ---------- 主持手册：线索、主持台词、抉择、结局 ----------

const manual = await read('《空弦》v2.0_DM实操手册与36张线索卡.md');

function quoteAfter(marker) {
  const at = manual.indexOf(marker);
  if (at < 0) throw new Error(`手册里没找到：${marker}`);
  const lines = manual.slice(at).split('\n').slice(1);
  const block = [];
  for (const raw of lines) {
    const line = raw.trimStart();
    if (line.startsWith('>')) block.push(line);
    else if (block.length && line.trim() === '') {
      if (block.at(-1) !== '>') block.push('>');
    } else if (block.length) break;
  }
  const text = clean(plain(block.join('\n')));
  if (!text) throw new Error(`手册里这段为空：${marker}`);
  return text;
}

const CLUE_IMAGES = { 'A-01': 'a-01', 'B-03': 'b-03', 'B-05': 'b-05', 'C-02': 'c-02', 'C-05': 'c-05', 'D-02': 'd-02' };
const clues = [];
for (const match of manual.matchAll(/^- \*\*`([A-D]-\d{2})`｜(.+?)（第.幕[^）]*）\*\*\n((?:\s+>.*\n?)+)/gm)) {
  const [, id, title, body] = match;
  clues.push({
    id,
    title: title.trim().slice(0, 80),
    text: clean(plain(body.replace(/^\s+/gm, ''))).slice(0, 4000),
    ...(CLUE_IMAGES[id] ? { image: `assets/clues/${CLUE_IMAGES[id]}.webp` } : {}),
  });
}
if (clues.length !== 36) throw new Error(`线索卡应为 36 张，实际 ${clues.length}`);
const cluesOf = (letter) => clues.filter((clue) => clue.id.startsWith(letter)).map((clue) => clue.id);

const NAME_TO_ROLE = {
  林晚: 'lin-wan',
  许念: 'xu-nian',
  周予安: 'zhou-yuan',
  苏梅: 'su-mei',
  陆沉: 'lu-chen',
  陈野: 'chen-ye',
};
const choiceHeader = plain(manual.match(/卡面统一抬头\*\*：`(.+?)`/)[1]);
const choices = [];
for (const match of manual.matchAll(
  /^- \*\*【(.+?)】\*\*\n\s+- `\[ \] A` (.+)\n\s+- `\[ \] B` (.+)/gm,
)) {
  const [, name, a, b] = match;
  choices.push({
    role: NAME_TO_ROLE[name],
    prompt: choiceHeader,
    options: [
      { id: 'A', text: plain(a).slice(0, 300) },
      { id: 'B', text: plain(b).slice(0, 300) },
    ],
    noteMaxChars: 30,
  });
}
if (choices.length !== 6) throw new Error(`抉择卡应为 6 张，实际 ${choices.length}`);

// 人物要先解析：《失眠日记》从许念第三幕里取出。
const roles = [];
for (const item of ROLES) roles.push(await role(item));

const ending1a = quoteAfter('**A 版【拂晓的卷宗】**');
const ending1aSilent = ending1a.replace(
  /而许念合上那本写满失眠与颤栗的日记，第一次没有低头，把排插里拆出的那枚冰冷镜头放进了证物袋。/,
  '许念沉默地合上了日记本。',
);
if (ending1aSilent === ending1a) throw new Error('模块一 A 版没有找到需要替换的句子');

const texts = {
  opening: quoteAfter('### 3. 老刑警陈国华开场白'),
  'act1-close': quoteAfter('**DM 权威排雷台词（第一幕收尾必念）**'),
  'act2-press': quoteAfter('**DM 施压节点台词**'),
  'act3-close': quoteAfter('**DM 收口台词**'),
  // 原稿第四幕只写了流程（按下录音笔暂停键、发放陈述卡），这句是按流程补的过渡台词。
  'act4-ask':
    '（陈国华按下录音笔的暂停键）录音笔停了。接下来这几分钟，你们说的话不会进卷宗。每个人拿一张陈述卡，按自己心里的意思选 A 或 B，再写一句不超过三十个字的话。',
  diary,
  'ending-1a': ending1a,
  'ending-1a-silent': ending1aSilent,
  'ending-1b': quoteAfter('**B 版【孤弦独扛】**'),
  'ending-2a': quoteAfter('**A 版【迟到的坦诚】**'),
  'ending-2b': quoteAfter('**B 版【未愈的裂隙】**'),
  'ending-3a': quoteAfter('**A 版【撬开暗网的缝隙】**'),
  'ending-3b': quoteAfter('**B 版【未曾闭上的眼睛】**'),
  epilogue: quoteAfter('### 3. 老刑警陈国华最终法律口径台词'),
};
if (!diary) throw new Error('《失眠日记》为空');


const script = {
  format: 1,
  id: 'org.limea.scripts.kongxian',
  version: '2.1.0',
  title: '空弦',
  author: 'Playa',
  credits: '剧本由 Playa 编写、Gemini 润色；美术素材由 Seedream 5.5 生成',
  summary:
    '暴雨夜，音乐学院 306 宿舍死了一个姑娘，她的男友在监控里走进宿舍后再没出来。六个人被请进临时问询室，老刑警陈国华要把 D0 夜里到 D2 凌晨的每一分钟摊在桌上。纯合作还原本，没有凶手阵营，终局每个人都要做一次自己的抉择。',
  rating: 'adult',
  contentWarning: quoteAfter('### 2. 18+ 内容预警话术（DM 朗读）'),
  durationMinutes: [210, 270],
  cover: 'assets/cover.webp',
  host: { name: '陈国华', portrait: 'assets/roles/chen-guohua.webp' },
  roles,
  clues,
  texts,
  flow: [
    {
      id: 'act1',
      title: '雨夜密室与天台惊魂',
      steps: [
        { type: 'read', id: 'act1.read' },
        { type: 'narrate', id: 'act1.open', text: 'opening' },
        {
          type: 'round',
          id: 'act1.intro',
          title: '自我介绍',
          topic: '向大家介绍自己：你是谁、和沈薇是什么关系、案发那几天你大致在做什么（只说你愿意公开的）',
        },
        { type: 'clues', id: 'act1.clues', clues: cluesOf('A') },
        { type: 'discuss', id: 'act1.talk', maxLines: 30, nudges: ['act1.badge', 'act1.rooftop'] },
        { type: 'groups', id: 'act1.groups', groups: 2, maxLines: 10, report: true },
        { type: 'narrate', id: 'act1.close', text: 'act1-close' },
      ],
    },
    {
      id: 'act2',
      title: '消失的黑袋与失踪的 55 分钟',
      steps: [
        { type: 'read', id: 'act2.read' },
        { type: 'clues', id: 'act2.clues', clues: cluesOf('B') },
        { type: 'discuss', id: 'act2.talk', maxLines: 30, nudges: ['act2.ledger', 'act2.print', 'act2.suv'] },
        { type: 'groups', id: 'act2.groups', groups: 2, maxLines: 10, report: true },
        { type: 'narrate', id: 'act2.press', text: 'act2-press' },
        { type: 'discuss', id: 'act2.answer', maxLines: 16 },
      ],
    },
    {
      id: 'act3',
      title: '温热的奶茶与深渊的镜头',
      steps: [
        { type: 'read', id: 'act3.read' },
        { type: 'clues', id: 'act3.clues', clues: cluesOf('C').filter((id) => id !== 'C-01') },
        { type: 'discuss', id: 'act3.talk', maxLines: 20 },
        {
          type: 'perform',
          id: 'act3.diary',
          title: '《失眠日记》',
          actions: [
            { recite: { role: 'xu-nian', text: 'diary' } },
            { show: ['C-01'] },
            { pause: 10 },
          ],
        },
        { type: 'read', id: 'act3.read2', title: '读本（续）' },
        { type: 'narrate', id: 'act3.close', text: 'act3-close' },
        { type: 'discuss', id: 'act3.answer', maxLines: 24 },
      ],
    },
    {
      id: 'act4',
      title: '作坊地下室与空弦余音',
      steps: [
        { type: 'read', id: 'act4.read' },
        { type: 'clues', id: 'act4.clues', clues: cluesOf('D') },
        { type: 'discuss', id: 'act4.talk', maxLines: 24 },
        { type: 'narrate', id: 'act4.ask', text: 'act4-ask' },
        { type: 'choice', id: 'act4.choice', title: '终局陈述卡' },
        { type: 'ending', id: 'act4.ending' },
      ],
    },
  ],
  // 扶车台词取自主持手册的“防早破 / 扶车提示”。
  nudges: [
    {
      id: 'act1.badge',
      when: { silentLines: 3 },
      text: '陆沉，A-10 那枚掉在 306 栋东侧的社团徽章，你不打算解释一下？',
      address: 'lu-chen',
    },
    {
      id: 'act1.rooftop',
      when: { silentLines: 4 },
      text: '许念，你把天台报警的经过，从头再跟大家说一遍。',
      address: 'xu-nian',
    },
    {
      id: 'act2.ledger',
      when: { silentLines: 3 },
      text: '苏梅，报废库台账上那两只银扣旧箱是你签的字，它们去哪儿了？',
      address: 'su-mei',
    },
    {
      id: 'act2.print',
      when: { silentLines: 4 },
      text: '陈野，锤柄底层那枚旧指纹比对出来了，是你的。你说说看？',
      address: 'chen-ye',
    },
    {
      id: 'act2.suv',
      when: { silentLines: 5 },
      text: '陆沉，D1 早上 07:15 西门外那辆深灰色 SUV，有人看见了。',
      address: 'lu-chen',
    },
  ],
  choices,
  endings: [
    {
      id: 'module-1',
      title: '主案落点',
      variants: [
        { when: { choice: { 'lin-wan': 'A', 'xu-nian': 'B' } }, text: 'ending-1a-silent' },
        { when: { choice: { 'lin-wan': 'A' } }, text: 'ending-1a' },
        { text: 'ending-1b' },
      ],
    },
    {
      id: 'module-2',
      title: '代价与证链',
      variants: [
        { when: { choice: { 'su-mei': 'A', 'lu-chen': 'A' } }, text: 'ending-2a' },
        { text: 'ending-2b' },
      ],
    },
    {
      id: 'module-3',
      title: '暗处余波',
      variants: [{ when: { choice: { 'chen-ye': 'A' } }, text: 'ending-3a' }, { text: 'ending-3b' }],
    },
  ],
  epilogue: 'epilogue',
};

// ---------- 图片 ----------

const art = option('--art');
if (art) {
  const sharpFrom = option('--sharp-from');
  if (!sharpFrom) throw new Error('转换图片需要 --sharp-from <含 sharp 依赖的目录>');
  const sharp = createRequire(join(sharpFrom, 'package.json'))('sharp');
  const find = async (directory, prefix) => {
    const names = await readdir(join(art, directory));
    const name = names.find((item) => item.startsWith(prefix));
    if (!name) throw new Error(`没找到图片：${directory}/${prefix}`);
    return join(art, directory, name);
  };
  const jobs = [
    [await find('01_主视觉封面', '《空弦》'), 'cover.webp', 900],
    ...ROLES.map((item, index) => [
      null,
      `roles/${item.id}.webp`,
      720,
      ['02_角色立绘（米哈游精绘二次元风）', `0${index + 1}_`],
    ]),
    [null, 'roles/chen-guohua.webp', 720, ['02_角色立绘（米哈游精绘二次元风）', '07_']],
    ...Object.entries(CLUE_IMAGES).map(([id, file]) => [
      null,
      `clues/${file}.webp`,
      1200,
      ['03_核心视觉线索卡图', `线索${id.replace('-', '')}`],
    ]),
  ];
  for (const [path, target, width, lookup] of jobs) {
    const input = path ?? (await find(lookup[0], lookup[1]));
    const file = join(out, 'assets', target);
    await mkdir(dirname(file), { recursive: true });
    await sharp(input).resize({ width, withoutEnlargement: true }).webp({ quality: 80 }).toFile(file);
  }
}

await mkdir(out, { recursive: true });
await writeFile(join(out, 'script.json'), `${JSON.stringify(script, null, 2)}\n`);
console.log(
  `script.json：${roles.length} 个人物，${clues.length} 张线索，${choices.length} 组抉择；《失眠日记》${diary.length} 字`,
);
