import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createHash} from 'node:crypto';
import {createHandler,executeTool,tools} from './protocol.mjs';
const release = {
  version:'0.1.0',releaseId:'0.1.0+sha256.test',digest:'test',
  contentByPath:{
   'packages/core/rules.json':JSON.stringify({onboarding:['hello']}),
   'packages/core/themes.json':JSON.stringify([{id:'calm'}]),
   'packages/core/schemas.json':JSON.stringify({type:'object'}),
   'docs/blueprint.md':'Blueprint',
   'docs/onboarding.md':'Onboarding',
   'docs/validation.md':'Validate',
   'adapters/chatgpt.md':'ChatGPT',
   'adapters/claude.md':'Claude',
   'adapters/generic.md':'Generic',
   'templates/personal/index.html':'café👩‍💻<main>test</main>'
  },
};
release.files=Object.entries(release.contentByPath).map(([path,value])=>({path,bytes:Buffer.byteLength(value),characters:Array.from(value).length,sha256:createHash('sha256').update(value).digest('hex')}));
const handler=createHandler(release);
const body=(method,params={},id=1)=>({jsonrpc:'2.0',id,method,params});
const post=(value,headers={})=>handler(new Request('https://mcp.example.test/mcp',{method:'POST',headers:{'content-type':'application/json','accept':'application/json, text/event-stream',...headers},body:JSON.stringify(value)}));
const modern=(method,params={})=>{
 params={...params,_meta:{'io.modelcontextprotocol/protocolVersion':'2026-07-28','io.modelcontextprotocol/clientCapabilities':{}}};
 return post(body(method,params),{'Mcp-Protocol-Version':'2026-07-28','Mcp-Method':method,...(params.name?{'Mcp-Name':params.name}:{})});
};
const call=async (name,args,modernMode=false)=>{
 const params={name,arguments:args};
 const result=modernMode?await modern('tools/call',params):await post(body('tools/call',params));
 assert.equal(result.status,200);
 return (await result.json()).result;
};
test('legacy initialize, stable tool listing, read-only annotations',async()=>{
 const init=await post(body('initialize',{protocolVersion:'2025-11-25',capabilities:{},clientInfo:{name:'test',version:'1'}}));
 assert.equal(init.status,200);
 const negotiated=(await init.json()).result;
 assert.equal(negotiated.protocolVersion,'2025-11-25');
 assert.equal(negotiated.capabilities.tools.listChanged,false);
 const list1=(await (await post(body('tools/list'))).json()).result.tools;
 const list2=(await (await post(body('tools/list'))).json()).result.tools;
 assert.deepEqual(list1,list2);assert.equal(list1.length,10);
 assert(list1.every(t=>t.annotations.readOnlyHint===true&&t.annotations.destructiveHint===false&&t.inputSchema.additionalProperties===false));
});
test('modern discovery, strict headers and cached tool list',async()=>{
 const discovery=(await (await post(body('server/discover'))).json()).result;
 assert(discovery.supportedVersions.includes('2026-07-28'));
 assert.equal(discovery.resultType,'complete');assert.equal(discovery.cacheScope,'public');
 const list=await modern('tools/list');
 assert.equal(list.status,200);
 const res=(await list.json()).result;
 assert.equal(res.resultType,'complete');assert.equal(res.ttlMs,300000);assert.equal(res.tools.length,tools.length);
 const mismatch=await post(body('tools/list',{_meta:{'io.modelcontextprotocol/protocolVersion':'2026-07-28','io.modelcontextprotocol/clientCapabilities':{}}}),{'MCP-Protocol-Version':'2026-07-28','Mcp-Method':'tools/call'});
 assert.equal(mismatch.status,400);assert.equal((await mismatch.json()).error.code,-32020);
 const unsupported=await post(body('tools/list',{_meta:{'io.modelcontextprotocol/protocolVersion':'2099-01-01'}}),{'MCP-Protocol-Version':'2099-01-01','Mcp-Method':'tools/list'});
 assert.equal(unsupported.status,400);assert.equal((await unsupported.json()).error.code,-32022);
});
test('all approved tools read frozen release, structured and textual representations agree',async()=>{
 const latest=await call('get_latest_release',{},true);
 assert.deepEqual(JSON.parse(latest.content[0].text),latest.structuredContent);
 assert.equal(latest.structuredContent.releaseId,release.releaseId);
 for(const name of ['get_learning_rules','get_onboarding_schema','list_themes','get_site_blueprint','get_data_schemas','get_validation_rules']){
   const result=await call(name,{releaseId:release.releaseId});assert.equal(result.isError,false,name);
   assert.equal(result.structuredContent.releaseId,release.releaseId);
 }
 const theme=await call('get_theme',{releaseId:release.releaseId,themeId:'calm'});
 assert.equal(theme.structuredContent.theme.id,'calm');
 const adapter=await call('get_platform_adapter',{releaseId:release.releaseId,platform:'gemini-cli'});
 assert.equal(adapter.structuredContent.requestedPlatform,'gemini-cli');assert.equal(adapter.structuredContent.adapter,'generic');
});
test('version mismatch, PII-shaped extras, unknown theme, invalid tool schema rejected',async()=>{
 for (const [name,args] of [
  ['get_learning_rules',{releaseId:'other'}],
  ['get_latest_release',{cv:'private'}],
  ['get_theme',{releaseId:release.releaseId,themeId:'missing'}],
  ['get_template_files',{releaseId:release.releaseId,offset:1}],
  ['get_template_files',{releaseId:release.releaseId,path:'../../.env'}],
  ['get_template_files',{releaseId:release.releaseId,path:'__proto__'}],
  ['get_template_files',{releaseId:release.releaseId,path:'templates/personal/index.html',limit:99999}],
  ['get_latest_release',null]
 ]){
  const result=await call(name,args);assert.equal(result.isError,true,name);assert(!JSON.stringify(result).includes('private'));
 }
});
test('Unicode codepoint chunking reconstructs file without truncation and matches manifest hash',()=>{
 const args={releaseId:release.releaseId};
 const manifest=executeTool(release,'get_template_files',args);
 const path='templates/personal/index.html';
 const meta=manifest.files.find(f=>f.path===path);
 let offset=0,reassembled='';
 do {
  const chunk=executeTool(release,'get_template_files',{...args,path,offset,limit:3});
  assert.equal(chunk.offset,offset);
  reassembled+=chunk.content;offset=chunk.nextOffset;
 }while(offset!==null);
 assert.equal(reassembled,release.contentByPath[path]);
 assert.equal(createHash('sha256').update(reassembled).digest('hex'),meta.sha256);
});
test('transport rejects cross-origin, unsupported route, malformed and oversized requests; accepts notification',async()=>{
 const foreign=await post(body('tools/list'),{origin:'https://evil.test'});assert.equal(foreign.status,403);
 assert.equal((await handler(new Request('https://mcp.example.test/mcp'))).status,405);
 assert.equal((await handler(new Request('https://mcp.example.test/health'))).status,200);
 const notified=await post({jsonrpc:'2.0',method:'notifications/initialized'});
 assert.equal(notified.status,202);assert.equal(await notified.text(),'');
 const malformed=await handler(new Request('https://mcp.example.test/mcp',{method:'POST',headers:{'content-type':'application/json'},body:'{'}));
 assert.equal(malformed.status,400);assert.equal((await malformed.json()).error.code,-32700);
 const big=await post(body('tools/list',{stuff:'x'.repeat(33*1024)}));assert.equal(big.status,413);
 const method=await modern('unknown');assert.equal(method.status,404);
});
