import assert from 'node:assert/strict';
import {test} from 'node:test';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync,symlinkSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve,dirname} from 'node:path';
import {buildRelease,requiredFiles} from './build-release.mjs';
function fixture() {
 const base=mkdtempSync(resolve(tmpdir(),'career-bundle-'));
 for(const path of requiredFiles){
   const file=resolve(base,path);mkdirSync(dirname(file),{recursive:true});
   writeFileSync(file,path.endsWith('.json')?'{}':'public '+path);
 }
 writeFileSync(resolve(base,'package.json'),'{"version":"0.1.0"}');
 writeFileSync(resolve(base,'.env'),'SECRET');
 return base;
}
test('release deterministic, version changes on approved content change, .env never bundled',()=>{
 const base=fixture();
 try{
  const out=resolve(base,'bundle.mjs');
  const first=buildRelease(base,out),again=buildRelease(base,out);
  assert.equal(first.releaseId,again.releaseId);assert(!Object.hasOwn(first.contentByPath,'.env'));
  assert.equal(first.files.length,requiredFiles.length);
  writeFileSync(resolve(base,'docs/blueprint.md'),'changed');
  assert.notEqual(buildRelease(base,out).releaseId,first.releaseId);
 }finally{rmSync(base,{recursive:true,force:true});}
});
test('build rejects missing or symlinked required files',()=>{
 const base=fixture();
 try{
  const file=resolve(base,'docs/blueprint.md');
  rmSync(file);
  assert.throws(()=>buildRelease(base,resolve(base,'bundle.mjs')));
  symlinkSync(resolve(base,'.env'),file);
  assert.throws(()=>buildRelease(base,resolve(base,'bundle.mjs')),/regular file/);
 }finally{rmSync(base,{recursive:true,force:true});}
});
