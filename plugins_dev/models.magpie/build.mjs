import { copyFile, cp, mkdir, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));

await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });

for (const file of ['backend.mjs', 'discovery.mjs', 'models-mapper.mjs']) {
  await copyFile(`src/${file}`, `dist/${file}`);
}
for (const file of ['limea.plugin.json', 'LICENSE', 'ASSETS.md', 'README.md']) {
  await copyFile(file, `dist/${file}`);
}
await cp('assets', 'dist/assets', { recursive: true });

console.log('构建完成：导入 plugins_dev/models.magpie/dist');
