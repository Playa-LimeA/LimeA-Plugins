import { readFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';

export const DEFAULT_MAGPIE_PORT = 3425;
export const MAGPIE_APP_API_KEY = 'magpie-limea';

/**
 * 只读解析 Magpie 配置文件中的端口（绝不写入）。
 * 优先 `$XDG_CONFIG_HOME/magpie/settings.json`，其次 `~/.config/magpie/settings.json`。
 */
export async function readMagpiePort(options = {}) {
  const env = options.env ?? process.env;
  const home = options.homeDir ?? homedir();
  const read = options.readFile ?? readFile;
  const candidates = [];
  if (env.XDG_CONFIG_HOME && env.XDG_CONFIG_HOME.trim()) {
    candidates.push(join(env.XDG_CONFIG_HOME.trim(), 'magpie', 'settings.json'));
  }
  candidates.push(join(home, '.config', 'magpie', 'settings.json'));

  for (const filePath of candidates) {
    try {
      const raw = await read(filePath, 'utf8');
      const parsed = JSON.parse(raw);
      const rawPort = parsed?.port;
      const port =
        typeof rawPort === 'number'
          ? rawPort
          : typeof rawPort === 'string' && /^\d+$/.test(rawPort.trim())
            ? Number(rawPort.trim())
            : Number.NaN;
      if (Number.isInteger(port) && port >= 1 && port <= 65535) {
        return port;
      }
    } catch {
      // 文件不存在或不可读时静默回退默认端口。
    }
  }
  return DEFAULT_MAGPIE_PORT;
}

/** 探测本机 Magpie 网关并通过 GET /api/hello 核实身份。 */
export async function discoverMagpieGateway(signal, options = {}) {
  const fetchImpl = options.fetch ?? globalThis.fetch;
  const port = await readMagpiePort(options);
  const origin = `http://127.0.0.1:${port}`;
  let response;
  try {
    response = await fetchImpl(`${origin}/api/hello`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal,
      credentials: 'omit',
      redirect: 'error',
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    return { status: 'offline', reason: '未检测到本机 Magpie 运行，请先打开 Magpie' };
  }
  if (!response.ok) {
    return { status: 'offline', reason: '未检测到本机 Magpie 运行，请先打开 Magpie' };
  }
  let payload;
  try {
    payload = await response.json();
  } catch (error) {
    if (signal?.aborted) throw error;
    return { status: 'error', reason: '本机端口响应格式不是 Magpie 网关' };
  }
  if (!payload || payload.name !== 'magpie') {
    return { status: 'error', reason: `端口 ${port} 上的服务不是 Magpie` };
  }
  return {
    status: 'ready',
    baseURL: `${origin}/v1`,
    apiKey: MAGPIE_APP_API_KEY,
    protocol: 'chat-completions',
    supportedProtocols: ['chat-completions', 'responses', 'anthropic'],
    ...(typeof payload.version === 'string' && payload.version.trim()
      ? { version: payload.version.trim() }
      : {}),
  };
}
