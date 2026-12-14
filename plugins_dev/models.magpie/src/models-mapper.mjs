import { MAGPIE_APP_API_KEY } from './discovery.mjs';

function positiveIntOrNull(value) {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
    ? Math.floor(value)
    : null;
}

function extractReasoningEfforts(entry) {
  if (Array.isArray(entry.reasoning_levels) && entry.reasoning_levels.length > 0) {
    return entry.reasoning_levels.filter((item) => typeof item === 'string' && item.trim());
  }
  if (
    Array.isArray(entry.supported_reasoning_levels) &&
    entry.supported_reasoning_levels.length > 0
  ) {
    return entry.supported_reasoning_levels
      .map((item) => (typeof item === 'string' ? item : item?.effort))
      .filter((item) => typeof item === 'string' && item.trim());
  }
  return [];
}

function hasImageInput(modalities) {
  if (Array.isArray(modalities)) {
    return modalities.some((item) => typeof item === 'string' && item.toLowerCase() === 'image');
  }
  if (modalities && typeof modalities === 'object' && Array.isArray(modalities.input)) {
    return modalities.input.some(
      (item) => typeof item === 'string' && item.toLowerCase() === 'image',
    );
  }
  return undefined;
}

/** 将 Magpie GET /v1/models 的 JSON 负载映射为 LimeA PluginDynamicModel[]。 */
export function mapMagpieModelsResponse(payload) {
  const list = Array.isArray(payload?.data) ? payload.data : [];
  const models = [];
  for (const entry of list) {
    if (!entry || typeof entry !== 'object') continue;
    const apiModelId = typeof entry.id === 'string' ? entry.id.trim() : '';
    if (!apiModelId) continue;
    if (typeof entry.kind === 'string' && entry.kind !== 'chat') continue;
    const displayName =
      typeof entry.display_name === 'string' && entry.display_name.trim()
        ? entry.display_name.trim()
        : apiModelId;
    const ownedBy =
      typeof entry.owned_by === 'string' && entry.owned_by.trim()
        ? entry.owned_by.trim()
        : undefined;
    const efforts = extractReasoningEfforts(entry);
    const reasoningSupported = entry.reasoning === true || efforts.length > 0;
    const imageInput = hasImageInput(entry.modalities);
    models.push({
      apiModelId,
      displayName,
      ...(ownedBy ? { ownedBy } : {}),
      contextWindow: positiveIntOrNull(entry.context_window),
      maxOutputTokens: positiveIntOrNull(entry.max_output_tokens),
      ...(imageInput !== undefined ? { imageInput } : {}),
      reasoning: {
        supported: reasoningSupported,
        ...(efforts.length > 0 ? { efforts } : {}),
      },
    });
  }
  return models;
}

/** 从 Magpie 本地网关拉取当前已启用的语言模型与路由组。 */
export async function fetchMagpieModels(baseURL, signal, options = {}) {
  const fetchImpl = options.fetch ?? globalThis.fetch;
  const response = await fetchImpl(`${baseURL.replace(/\/+$/, '')}/models`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${MAGPIE_APP_API_KEY}`,
    },
    signal,
    credentials: 'omit',
    redirect: 'error',
  });
  if (!response.ok) {
    throw new Error(`magpie-models-http-${response.status}`);
  }
  const payload = await response.json();
  return mapMagpieModelsResponse(payload);
}
