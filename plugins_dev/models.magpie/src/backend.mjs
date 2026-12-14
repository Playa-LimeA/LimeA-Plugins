import { discoverMagpieGateway } from './discovery.mjs';
import { fetchMagpieModels } from './models-mapper.mjs';

const PROVIDER_ID = 'models.magpie.gateway';

export function apply(ctx) {
  if (!ctx.modelProviders) return;
  let lastBaseURL = null;

  // 仅同步注册渠道处理器，不在 apply() 内发起网络请求，避免触发宿主生命周期超时。
  ctx.modelProviders.register({
    id: PROVIDER_ID,
    async resolveConnection(signal) {
      const state = await discoverMagpieGateway(signal);
      lastBaseURL = state.status === 'ready' ? state.baseURL : null;
      return state;
    },
    async listModels(signal) {
      let baseURL = lastBaseURL;
      if (!baseURL) {
        const state = await discoverMagpieGateway(signal);
        if (state.status !== 'ready') return [];
        baseURL = state.baseURL;
        lastBaseURL = baseURL;
      }
      try {
        return await fetchMagpieModels(baseURL, signal);
      } catch (error) {
        lastBaseURL = null;
        throw error;
      }
    },
  });
}
