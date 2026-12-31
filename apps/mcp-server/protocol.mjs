// No provider SDK or model API required. All answers are served from a frozen release.
const MODERN = '2026-07-28';
const LEGACY = ['2025-11-25', '2025-06-18', '2025-03-26'];
const SUPPORTED = [MODERN, ...LEGACY];
const CACHE = { ttlMs: 300000, cacheScope: 'public' };
const CAPABILITIES = { tools: { listChanged: false } };
const INSTRUCTIONS = 'Use get_latest_release before creating a NEW personal learning site. Pin its exact releaseId and get the onboarding, rules, themes, schemas, blueprint, platform adapter and approved template files from this release. Verify downloaded file checksums, ask the user to approve onboarding and discover available host capabilities. Keep user data, CVs, keys and chats in their own instance only; these public tools do not accept them. Never refresh an existing instance automatically. If a pinned release is unavailable, stop and explicitly restart the build from one release, not mixed versions.';
const PLATFORM_OPTIONS = ['chatgpt','claude','codex','claude-code','gemini-cli','cursor','copilot','generic'];
const STRING_ID = { type: 'string', minLength: 1, maxLength: 120 };
const releaseArg = { releaseId: { ...STRING_ID, description: 'Exact releaseId returned by get_latest_release. Do not use latest or a mutable URL.' } };
const schemas = {
  none: { type: 'object', properties: {}, additionalProperties: false },
  pinned: { type: 'object', properties: releaseArg, required: ['releaseId'], additionalProperties: false },
  theme: { type: 'object', properties: { ...releaseArg, themeId: STRING_ID }, required: ['releaseId','themeId'], additionalProperties: false },
  platform: { type: 'object', properties: { ...releaseArg, platform: { type:'string', enum:PLATFORM_OPTIONS } }, required: ['releaseId','platform'], additionalProperties: false },
  file: { type:'object', properties: {
    ...releaseArg,
    path: { ...STRING_ID, maxLength: 240, description:'Exact path from this release manifest. Omit to list files.' },
    offset: { type:'integer', minimum:0, maximum:262144, description:'Zero-based Unicode code point offset. Omit for first chunk.' },
    limit: { type:'integer', minimum:1, maximum:12000, description:'Maximum Unicode code points per chunk. Default 6000.' },
  }, required:['releaseId'], additionalProperties:false },
};
const RO = { readOnlyHint:true, destructiveHint:false, idempotentHint:true, openWorldHint:false };
const makeTool = (name,title,description,inputSchema) => ({ name,title,description,inputSchema,annotations:RO });
export const tools = [
  makeTool('get_latest_release','Get latest release','Start a new Career Practice Studio installation. Get the versioned public release and pin its releaseId for every subsequent tool call.',schemas.none),
  makeTool('get_learning_rules','Learning rules','Read the frozen provider-neutral learning and feedback rules for a pinned release; no personal data.',schemas.pinned),
  makeTool('get_onboarding_schema','Onboarding','Read the questions and initial profile rules; collect personal responses only in the selected host.',schemas.pinned),
  makeTool('list_themes','List themes','List selectable themes with color previews and IDs.',schemas.pinned),
  makeTool('get_theme','Get theme','Read one approved theme from the pinned release.',schemas.theme),
  makeTool('get_platform_adapter','Platform adapter','Read platform-specific implementation guidance; check the real host capabilities instead of assuming availability.',schemas.platform),
  makeTool('get_site_blueprint','Site blueprint','Read the architecture and build sequence for a NEW independent site.',schemas.pinned),
  makeTool('get_data_schemas','Data schemas','Read the private instance data model schemas, without sending user data.',schemas.pinned),
  makeTool('get_template_files','Template manifest or file','List allowlisted source paths (omit path), or read a Unicode chunk from an exact approved path; follow nextOffset until done, verify SHA-256 and never mix releases.',schemas.file),
  makeTool('get_validation_rules','Validation rules','Read the explicit post-build acceptance and capability checks.',schemas.pinned),
];
const own = (object,key) => Object.hasOwn(object,key);
const obj = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const issue = (message) => { throw new Error(message); };

function validateArgs(args, schema) {
  if (!obj(args)) issue('Tool arguments must be a JSON object.');
  for (const key of Object.keys(args)) {
    if (!own(schema.properties,key)) issue('Unknown argument. Do not send personal information.');
    const rule = schema.properties[key], value = args[key];
    if (rule.type === 'string' && (typeof value !== 'string' || value.length < (rule.minLength ?? 0) || value.length > (rule.maxLength ?? 500))) issue('Invalid string argument.');
    if (rule.type === 'integer' && (!Number.isSafeInteger(value) || value < rule.minimum || value > rule.maximum)) issue('Invalid integer argument.');
    if (rule.enum && !rule.enum.includes(value)) issue('Unsupported option.');
  }
  for (const key of schema.required || []) if (!own(args,key)) issue('Required argument missing: ' + key);
}
function fileContent(release,path) {
  if (!own(release.contentByPath,path)) issue('File is not part of the approved release manifest.');
  return release.contentByPath[path];
}
function doc(release,path) { return { path, text:fileContent(release,path) }; }
function json(release,path) { return JSON.parse(fileContent(release,path)); }

export function executeTool(release,name,args = {}) {
  const tool = tools.find(t => t.name === name);
  if (!tool) return { error:'Unknown tool.' };
  try {
    validateArgs(args,tool.inputSchema);
    if (name !== 'get_latest_release' && args.releaseId !== release.releaseId)
      issue('Pinned release unavailable on this deployment. Stop and obtain a new releaseId or use your already-frozen local copy. Never mix releases.');
    const base = { version:release.version, releaseId:release.releaseId };
    switch(name) {
      case 'get_latest_release': return { ...base, digest:release.digest, fileCount:release.files.length, notes:'Use releaseId unchanged for the entire build. Existing personal instances must use their own frozen files.' };
      case 'get_learning_rules': return { ...base, rules:json(release,'packages/core/rules.json') };
      case 'get_onboarding_schema': return { ...base, onboarding:doc(release,'docs/onboarding.md'), schema:json(release,'packages/core/rules.json').onboarding ?? null };
      case 'list_themes': return { ...base, themes:json(release,'packages/core/themes.json') };
      case 'get_theme': {
        const theme = json(release,'packages/core/themes.json').find(t => t.id === args.themeId);
        if (!theme) issue('Unknown theme ID. Use list_themes first.');
        return { ...base, theme };
      }
      case 'get_platform_adapter': {
        const key = ['chatgpt','claude'].includes(args.platform) ? args.platform : 'generic';
        return { ...base, requestedPlatform:args.platform, adapter:key, ...doc(release,'adapters/'+key+'.md') };
      }
      case 'get_site_blueprint': return { ...base, ...doc(release,'docs/blueprint.md') };
      case 'get_data_schemas': return { ...base, schemas:json(release,'packages/core/schemas.json') };
      case 'get_validation_rules': return { ...base, ...doc(release,'docs/validation.md') };
      case 'get_template_files': {
        if (!own(args,'path')) {
          if (own(args,'offset') || own(args,'limit')) issue('Offset and limit require an exact path.');
          return { ...base, files:release.files, offsetUnit:'Unicode code points' };
        }
        const meta = release.files.find(f => f.path === args.path);
        if (!meta) issue('File is not part of the approved release manifest.');
        const characters = Array.from(fileContent(release,meta.path));
        const offset = args.offset ?? 0, limit = args.limit ?? 6000;
        if (offset > characters.length) issue('Offset beyond end of file.');
        const end = Math.min(offset+limit,characters.length);
        return { ...base, ...meta, offset, nextOffset:end < characters.length ? end : null, content:characters.slice(offset,end).join('') };
      }
      default: issue('Unknown tool.');
    }
  } catch(error) {
    return { error:error.message || 'Tool could not complete.' };
  }
}

const JSON_HEADERS = { 'content-type':'application/json; charset=utf-8', 'cache-control':'no-store', 'x-content-type-options':'nosniff' };
const rpcError = (id,code,message,data) => ({ jsonrpc:'2.0',id,error:{code,message,...(data ? {data} : {})} });
const rpcResult = (id,result) => ({jsonrpc:'2.0',id,result});
const response = (body,status=200,headers={}) => new Response(body === null ? null : JSON.stringify(body),{status,headers:{...JSON_HEADERS,...headers}});
function modernHeaderError(req,msg,version) {
  const meta = msg.params?._meta;
  if (req.headers.get('mcp-protocol-version') !== version || req.headers.get('mcp-method') !== msg.method)
    return 'Required MCP protocol or method header missing or mismatched.';
  if (msg.method === 'tools/call') {
    let header = req.headers.get('mcp-name');
    if (header?.startsWith('=?base64?') && header.endsWith('?=')) {
      try { header = new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(header.slice(9,-2)), x=>x.charCodeAt(0))); } catch { return 'Invalid MCP name header.'; }
    }
    if (typeof msg.params?.name !== 'string' || header !== msg.params.name)
      return 'MCP name header missing or mismatched.';
  }
  if (meta && !obj(meta)) return 'Invalid metadata.';
  return null;
}
function allowedOrigin(request,additionalOrigins) {
  const origin = request.headers.get('origin');
  if (!origin) return true; // Server-to-server requests need not send Origin.
  const sameOrigin = new URL(request.url).origin;
  return origin === sameOrigin || additionalOrigins.includes(origin);
}
async function boundedText(req,maxBytes) {
  const length = req.headers.get('content-length');
  if (length && Number(length) > maxBytes) throw new RangeError('Request too large.');
  if (!req.body) return '';
  const reader = req.body.getReader(), parts = [];
  let total = 0;
  try {
    while (true) {
      const {done,value} = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) { await reader.cancel(); throw new RangeError('Request too large.'); }
      parts.push(value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(total); let offset=0;
  for (const part of parts) {bytes.set(part,offset);offset+=part.length;}
  return new TextDecoder('utf-8',{fatal:true}).decode(bytes);
}
export function createHandler(release,{ allowedOrigins=[] }={}) {
  const identity = { name:'career-practice-studio', title:'Career Practice Studio', version:release.version };
  const decorate = (result,modern) => modern
    ? { ...result,resultType:'complete',_meta:{'io.modelcontextprotocol/serverInfo':identity} } : result;
  return async (req) => {
    const path = new URL(req.url).pathname;
    if (!allowedOrigin(req,allowedOrigins)) return response(rpcError(null,-32600,'Origin not allowed.'),403);
    if (req.method === 'GET' && (path === '/health' || path === '/')) return response({ status:'ok',releaseId:release.releaseId,endpoint:'/mcp' });
    if (path !== '/mcp') return response({error:'Not found.'},404);
    if (req.method === 'OPTIONS') {
      const origin = req.headers.get('origin');
      return new Response(null,{status:204,headers:{
        allow:'POST, OPTIONS',
        ...(origin ? {'access-control-allow-origin':origin,'access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'Content-Type, Accept, MCP-Protocol-Version, Mcp-Method, Mcp-Name, MCP-Session-Id','vary':'Origin'} : {})
      }});
    }
    // Stateless endpoint: no server-initiated events or session teardown.
    if (req.method !== 'POST') return response({error:'Only POST is supported; no SSE listen or sessions.'},405,{allow:'POST, OPTIONS'});
    const origin = req.headers.get('origin');
    const cors = origin ? {'access-control-allow-origin':origin,'vary':'Origin'} : {};
    const fail = (id,code,message,status=400,data) => response(rpcError(id,code,message,data),status,cors);
    if (!(req.headers.get('content-type') ?? '').toLowerCase().startsWith('application/json'))
      return fail(null,-32600,'Content-Type must be application/json.',415);
    const accept = req.headers.get('accept') || '';
    if (accept && !accept.includes('application/json') && !accept.includes('*/*'))
      return fail(null,-32600,'Client must accept application/json.',406);
    let msg;
    try { msg = JSON.parse(await boundedText(req,32*1024)); }
    catch(err) { return fail(null,-32700,err instanceof RangeError ? 'Request too large.' : 'Parse error.',err instanceof RangeError ? 413 : 400); }
    if (!obj(msg) || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string' || (own(msg,'params') && !obj(msg.params)) ||
        (own(msg,'id') && typeof msg.id !== 'string' && !Number.isSafeInteger(msg.id)))
      return fail(null,-32600,'Invalid JSON-RPC request.');
    const id = own(msg,'id') ? msg.id : null;
    const meta = msg.params?._meta;
    const metaVersion = meta?.['io.modelcontextprotocol/protocolVersion'];
    const versionHeader = req.headers.get('mcp-protocol-version');
    const modernRequest = msg.method==='server/discover' || metaVersion!==undefined || versionHeader===MODERN;
    if (modernRequest && msg.method !== 'server/discover') {
      if (typeof metaVersion !== 'string') return fail(id,-32602,'Missing protocol version metadata.');
      if (!SUPPORTED.includes(metaVersion)) return fail(id,-32022,'Unsupported protocol version.',400,{supported:SUPPORTED,requested:metaVersion});
      if (metaVersion!==MODERN) return fail(id,-32022,'Unsupported modern protocol version.',400,{supported:[MODERN],requested:metaVersion});
      const error = modernHeaderError(req,msg,metaVersion);
      if (error) return fail(id,-32020,error);
      if (!obj(meta['io.modelcontextprotocol/clientCapabilities'])) return fail(id,-32602,'Missing client capabilities metadata.');
    } else if (!modernRequest && versionHeader && !LEGACY.includes(versionHeader)) {
      return fail(id,-32022,'Unsupported legacy protocol version.',400,{supported:LEGACY,requested:versionHeader});
    }
    // Legacy clients may send initialized and cancelled notifications with no id.
    if (id === null) {
      if (!msg.method.startsWith('notifications/')) return fail(null,-32600,'Requests require an id.');
      return new Response(null,{status:202,headers:cors});
    }
    let result;
    switch(msg.method) {
      case 'server/discover':
        // Discovery is also a compatibility probe: no previous session/headers required.
        if (typeof metaVersion==='string' && metaVersion !== MODERN)
          return fail(id,-32022,'Unsupported discovery protocol.',400,{supported:SUPPORTED,requested:metaVersion});
        if (versionHeader && versionHeader !== MODERN)
          return fail(id,-32022,'Unsupported discovery protocol.',400,{supported:SUPPORTED,requested:versionHeader});
        // A bare discovery probe is intentionally tolerated; explicit modern metadata must agree.
        if (metaVersion !== undefined || versionHeader || req.headers.has('mcp-method')) {
          const error=modernHeaderError(req,msg,MODERN);
          if (error) return fail(id,-32020,error);
          if (metaVersion !== MODERN || !obj(meta?.['io.modelcontextprotocol/clientCapabilities']))
            return fail(id,-32602,'Discovery metadata is incomplete.');
        }
        result = {supportedVersions:SUPPORTED,capabilities:CAPABILITIES,instructions:INSTRUCTIONS,...CACHE};
        break;
      case 'initialize': {
        if (modernRequest) return fail(id,-32601,'Modern protocol does not use initialize.',404);
        const requested = msg.params?.protocolVersion;
        if (typeof requested !== 'string') return fail(id,-32602,'initialize requires protocolVersion.');
        result = { protocolVersion:LEGACY.includes(requested) ? requested : LEGACY[0], capabilities:CAPABILITIES, serverInfo:identity, instructions:INSTRUCTIONS };
        break;
      }
      case 'ping':
        if (modernRequest) return fail(id,-32601,'Method not found.',404);
        result={};break;
      case 'tools/list':
        if (msg.params?.cursor !== undefined) return fail(id,-32602,'No pagination cursor is issued by this server.');
        result = modernRequest ? {tools,...CACHE} : {tools};break;
      case 'tools/call': {
        if (typeof msg.params?.name !== 'string') return fail(id,-32602,'tools/call requires name.');
        if (Object.keys(msg.params).some(k=>!['name','arguments','_meta'].includes(k)))
          return fail(id,-32602,'Unsupported tool call parameters. Do not send personal information.');
        if (!tools.some(t=>t.name===msg.params.name)) return fail(id,-32602,'Unknown tool.');
        const value = executeTool(release,msg.params.name,own(msg.params,'arguments') ? msg.params.arguments : {});
        result = value.error ? {content:[{type:'text',text:value.error}],isError:true}
          : {content:[{type:'text',text:JSON.stringify(value)}],structuredContent:value,isError:false};
        break;
      }
      default: return fail(id,-32601,'Method not found.',modernRequest ? 404 : 200);
    }
    return response(rpcResult(id,decorate(result,modernRequest)),200,cors);
  };
}
