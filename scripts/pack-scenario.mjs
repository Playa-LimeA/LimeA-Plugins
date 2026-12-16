// 打包剧本：把 scenarios/<目录>/package/ 打成 <目录>.limea-script，复制封面，更新 scenarios/catalog.json。
// 用法：node scripts/pack-scenario.mjs <目录名>，例如 node scripts/pack-scenario.mjs kongxian
// 剧本库格式见 LimeA 仓库 docs/games/mystery-script-design.md 第 5 节。
import { createHash } from 'node:crypto';
import { copyFile, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import yazl from 'yazl';

const name = process.argv[2];
if (!name || !/^[a-z0-9-]+$/.test(name)) throw new Error('用法：node scripts/pack-scenario.mjs <目录名>');
const root = join(import.meta.dirname, '..', 'scenarios');
const base = join(root, name);
const packageDir = join(base, 'package');
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');

const files = [];
async function walk(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) await walk(path);
    else files.push(relative(packageDir, path).replaceAll('\\', '/'));
  }
}
await walk(packageDir);
files.sort();
if (!files.includes('script.json')) throw new Error('package/ 里缺少 script.json');
for (const file of files)
  if (file !== 'script.json' && !/^assets\/[a-z0-9._/-]+\.(webp|png|jpe?g)$/.test(file))
    throw new Error(`剧本包只能包含 script.json 和 assets/ 下的图片：${file}`);

// 固定时间戳，同样的内容打出同样的包和摘要。
const archive = await new Promise(async (resolve, reject) => {
  const zip = new yazl.ZipFile();
  for (const file of files)
    zip.addBuffer(await readFile(join(packageDir, file)), file, {
      mtime: new Date('2026-01-01T00:00:00Z'),
      compress: !file.endsWith('.webp'),
    });
  zip.end();
  const chunks = [];
  zip.outputStream.on('data', (chunk) => chunks.push(chunk));
  zip.outputStream.on('end', () => resolve(Buffer.concat(chunks)));
  zip.outputStream.on('error', reject);
});
const archivePath = `scenarios/${name}/${name}.limea-script`;
await writeFile(join(root, '..', archivePath), archive);

const script = JSON.parse(await readFile(join(packageDir, 'script.json'), 'utf8'));
let cover;
if (script.cover) {
  const coverPath = `scenarios/${name}/cover.webp`;
  await copyFile(join(packageDir, script.cover), join(root, '..', coverPath));
  cover = { path: coverPath, sha256: sha(await readFile(join(root, '..', coverPath))) };
}

const genders = { female: 0, male: 0, any: 0 };
for (const role of script.roles) genders[role.gender ?? 'any'] += 1;
const entry = {
  id: script.id,
  title: script.title,
  author: script.author,
  summary: script.summary,
  version: script.version,
  format: script.format,
  players: script.roles.length,
  genders,
  durationMinutes: script.durationMinutes,
  rating: script.rating,
  archive: archivePath,
  sha256: sha(archive),
  ...(cover ? { cover } : {}),
};

const catalogPath = join(root, 'catalog.json');
const catalog = await readFile(catalogPath, 'utf8')
  .then((text) => JSON.parse(text))
  .catch(() => ({ version: 1, scripts: [] }));
catalog.scripts = [...catalog.scripts.filter((item) => item.id !== entry.id), entry].sort((a, b) =>
  a.id.localeCompare(b.id),
);
await writeFile(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`);
const size = (await stat(join(root, '..', archivePath))).size;
console.log(`${archivePath}：${(size / 1024 / 1024).toFixed(2)} MiB，sha256 ${entry.sha256}`);
