import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync,mkdtempSync,readFileSync,rmSync,symlinkSync,utimesSync,writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join,dirname } from "node:path";
import { createHash } from "node:crypto";
import { buildSkillZip,crc32,SPECIALISTS,SNAPSHOT_REQUIRED } from "./build-skill.mjs";
const SKILL="---\nname: career-practice-studio\ndescription: Build a private learning site.\n---\nUse the latest trusted public release once.\n";
function fixture(t){const root=mkdtempSync(join(tmpdir(),"skill-build-")),source=join(root,"source"),output=join(root,"dist","skill.zip");mkdirSync(source);writeFileSync(join(source,"SKILL.md"),SKILL);t.after(()=>rmSync(root,{recursive:true,force:true}));return{root,source,output};}
function inspectZip(bytes){
 const out=[];let o=0;
 while(bytes.readUInt32LE(o)===0x04034b50){
  const crc=bytes.readUInt32LE(o+14),size=bytes.readUInt32LE(o+18),nameLen=bytes.readUInt16LE(o+26),extraLen=bytes.readUInt16LE(o+28);
  const name=bytes.subarray(o+30,o+30+nameLen).toString("utf8"),start=o+30+nameLen+extraLen,data=bytes.subarray(start,start+size);
  assert.equal(crc32(data),crc);out.push({name,data});o=start+size;
 }
 assert.equal(bytes.readUInt32LE(o),0x02014b50);const e=bytes.length-22;assert.equal(bytes.readUInt32LE(e),0x06054b50);assert.equal(bytes.readUInt16LE(e+10),out.length);assert.equal(bytes.readUInt32LE(e+16),o);
 return out;
}
test("single conventional top-level folder, only skill resources, stable ZIP despite mtimes",t=>{
 const{root,source,output}=fixture(t);mkdirSync(join(source,"references"));writeFileSync(join(source,"references","usage.md"),"Public setup guidance.");
 // Personal working data outside source must never be included.
 writeFileSync(join(root,"resume.json"),"Sensitive fictional fixture");
 const one=buildSkillZip({sourceDir:source,outputPath:output}),bytes=readFileSync(output);assert.equal(one.entries.length,4);
 const inspected=inspectZip(bytes);assert.deepEqual(inspected.map(e=>e.name),["career-practice-studio/","career-practice-studio/SKILL.md","career-practice-studio/references/","career-practice-studio/references/usage.md"]);
 assert.equal(inspected[1].data.toString(),SKILL);assert.ok(!bytes.includes(Buffer.from("Sensitive fictional fixture")));
 utimesSync(join(source,"SKILL.md"),new Date(),new Date());const two=buildSkillZip({sourceDir:source,outputPath:output});
 assert.equal(one.sha256,two.sha256);assert.deepEqual(bytes,readFileSync(output));
});
test("reject secrets/PII-like files, hidden paths, symlinks and malformed SKILL.md",t=>{
 const{root,source,output}=fixture(t);mkdirSync(join(source,"references"));const options={sourceDir:source,outputPath:output};
 const file=join(source,"references","resume.txt");writeFileSync(file,"private");assert.throws(()=>buildSkillZip(options),/sensitive path/);rmSync(file);
 const hidden=join(source,"references",".env");writeFileSync(hidden,"SECRET=x");assert.throws(()=>buildSkillZip(options),/sensitive path/);rmSync(hidden);
 const real=join(root,"secret.txt");writeFileSync(real,"PRIVATE PERSONAL DATA");const link=join(source,"references","linked.txt");symlinkSync(real,link);assert.throws(()=>buildSkillZip(options),/Symlink/);rmSync(link);
 const key=join(source,"references","example.txt");writeFileSync(key,"-----BEGIN PRIVATE KEY-----");assert.throws(()=>buildSkillZip(options),/Credential/);rmSync(key);
 writeFileSync(join(source,"SKILL.md"),"name: wrong");assert.throws(()=>buildSkillZip(options),/frontmatter/);
});

test("combined launcher archive includes the primary agent, independent specialists and exact public snapshot",t=>{
 const{root,source,output}=fixture(t);
 const repo=join(root,"repository");mkdirSync(repo);
 const create=(rel,body)=>{const path=join(repo,rel);mkdirSync(dirname(path),{recursive:true});writeFileSync(path,body);};
 for(const path of SNAPSHOT_REQUIRED)create(path,path==="package.json"?JSON.stringify({version:"0.2.0"}):"Public source: "+path);
 create("agents/career-practice-agent.md","# Primary agent");
 create("skills/career-practice-studio/SKILL.md",SKILL);
 for(const name of SPECIALISTS)create("skills/"+name+"/SKILL.md",SKILL.replace("career-practice-studio",name));
 create("instances/real-user/profile.json","NEVER EXPORT THIS PERSONAL FIXTURE");
 const built=buildSkillZip({sourceDir:source,repoDir:repo,outputPath:output,includeCombined:true});
 const archive=inspectZip(readFileSync(output)),byName=new Map(archive.map(e=>[e.name,e.data]));
 const refs="career-practice-studio/references/";
 assert.equal(byName.get(refs+"agent.md").toString(),"# Primary agent");
 for(const name of SPECIALISTS)assert.ok(byName.has(refs+"skills/"+name+"/SKILL.md"));
 const manifest=JSON.parse(byName.get(refs+"snapshot/RELEASE.json").toString());
 assert.equal(manifest.gitCommit,null);assert.equal(manifest.files.length,SNAPSHOT_REQUIRED.length);
 for(const f of manifest.files){
  const bytes=byName.get(refs+"snapshot/"+f.path);assert.equal(f.sha256,createHash("sha256").update(bytes).digest("hex"));assert.equal(f.bytes,bytes.length);
 }
 assert.ok(!readFileSync(output).includes(Buffer.from("NEVER EXPORT THIS PERSONAL FIXTURE")));
 assert.equal(built.sha256,buildSkillZip({sourceDir:source,repoDir:repo,outputPath:output,includeCombined:true}).sha256);
});
