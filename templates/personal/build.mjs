import {readFile,writeFile,mkdir,copyFile,realpath} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {createHash} from 'node:crypto';
const source=path.dirname(fileURLToPath(import.meta.url));
const repo=path.resolve(source,'../..');
const out=path.resolve(process.argv[2]||path.join(repo,'dist/personal'));
const relative=path.relative(source,out);
if(!relative||(!relative.startsWith('..')&&!path.isAbsolute(relative)))throw Error('Output must not be in the source template directory.');
await mkdir(out,{recursive:true});
const checked=await realpath(out);
if(checked===source||checked.startsWith(source+path.sep))throw Error('Output directory resolves to source.');
for(const file of ['index.html','app.mjs','styles.css','messages.json'])await copyFile(path.join(source,file),path.join(out,file));
for(const [from,to] of [['index.mjs','core.mjs'],['rules.json','rules.json'],['themes.json','themes.json'],['schemas.json','schemas.json']])await copyFile(path.join(repo,'packages/core',from),path.join(out,to));
let version='0.1.0',releaseId;
try{
 const release=JSON.parse(await readFile(path.join(repo,'RELEASE.json'),'utf8'));
 if(typeof release.version==='string' && typeof release.releaseId==='string'){version=release.version;releaseId=release.releaseId}
}catch{}
if(!releaseId){
 const pkg=JSON.parse(await readFile(path.join(repo,'package.json'),'utf8'));
 version=pkg.version;
 const hash=createHash('sha256');
 for(const file of ['index.html','app.mjs','styles.css','messages.json','core.mjs','rules.json','themes.json','schemas.json']) hash.update(file+'\0').update(await readFile(path.join(out,file)));
 releaseId=version+'-'+hash.digest('hex').slice(0,16);
}
await writeFile(path.join(out,'release.json'),JSON.stringify({version,releaseId,template:'personal',storage:'browser-local',automaticSynchronization:false},null,2)+'\n');
console.log('Standalone template built at '+out);
