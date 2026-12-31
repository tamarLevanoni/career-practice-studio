import release from './.generated/release.mjs';
import {createHandler} from './protocol.mjs';
export default {
  fetch(request, env) {
    // Public MCP clients are server-to-server. Explicit cross-origin web hosts allowed by owner config.
    const allowedOrigins = (env?.ALLOWED_ORIGINS || '').split(',').map(value=>value.trim()).filter(Boolean);
    return createHandler(release,{allowedOrigins})(request);
  },
};
