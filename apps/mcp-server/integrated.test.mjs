import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createHash} from 'node:crypto';
import {mkdtempSync,rmSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve} from 'node:path';
import {buildRelease,root,requiredFiles} from './build-release.mjs';
import {createHandler} from './protocol.mjs';

test('integrated approved release reconstructs every file through public MCP and keeps no personal state',async()=>{
 const directory=mkdtempSync(resolve(tmpdir(),'career-real-release-'));
 try{
  const release=buildRelease(root,resolve(directory,'release.mjs'));
  const handler=createHandler(release);
  let id=0;
  async function call(name,args={}){
   const request=new Request('https://mcp.test/mcp',{
    method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json, text/event-stream','MCP-Protocol-Version':'2025-11-25'},
    body:JSON.stringify({jsonrpc:'2.0',id:++id,method:'tools/call',params:{name,arguments:args}})
   });
   const response=await handler(request);
   assert.equal(response.status,200);
   const {result}=await response.json();
   assert.equal(result.isError,false,name);
   return result.structuredContent;
  }
  const latest=await call('get_latest_release');assert.equal(latest.releaseId,release.releaseId);
  const pinned={releaseId:latest.releaseId};
  const rules=await call('get_learning_rules',pinned);assert(rules.rules.coach&&rules.rules.planning);
  const themes=await call('list_themes',pinned);assert(themes.themes.length>=6);
  for (const theme of themes.themes) assert.equal((await call('get_theme',{...pinned,themeId:theme.id})).theme.id,theme.id);
  for (const platform of ['chatgpt','claude','codex','claude-code','gemini-cli','cursor','copilot','generic']){
   const adapter=await call('get_platform_adapter',{...pinned,platform});
   assert.equal(adapter.requestedPlatform,platform);assert(adapter.text.length>10);
  }
  for (const name of ['get_onboarding_schema','get_site_blueprint','get_data_schemas','get_validation_rules'])
    assert.equal((await call(name,pinned)).releaseId,pinned.releaseId);
  const manifest=await call('get_template_files',pinned);
  for (const path of requiredFiles) assert(manifest.files.some(f=>f.path===path),path);
  assert(manifest.files.every(f=>/^(packages\/core\/|agents\/|skills\/|adapters\/|docs\/|templates\/personal\/|prompts\/|package\.json$|README\.md$|RELEASE-NOTES\.md$)/.test(f.path)));
  for (const meta of manifest.files){
   let offset=0,value='';
   do{
    const chunk=await call('get_template_files',{...pinned,path:meta.path,offset,limit:4000});
    assert.equal(chunk.releaseId,pinned.releaseId);
    assert.equal(chunk.offset,offset);
    value+=chunk.content;
    offset=chunk.nextOffset;
   }while(offset!==null);
   const bytes=Buffer.from(value,'utf8');
   assert.deepEqual(bytes,readFileSync(resolve(root,meta.path)));
   assert.equal(createHash('sha256').update(bytes).digest('hex'),meta.sha256);
  }
  assert(!manifest.files.some(f=>f.path.includes('project_sources')||f.path.includes('.env')||f.path.includes('user-data')));
 }finally{rmSync(directory,{recursive:true,force:true});}
});
