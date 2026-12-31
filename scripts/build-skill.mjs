// Deterministic, dependency-free ZIP (stored entries) for an installable skill.
// Only the maintained skill folder is eligible; never gather the working tree or instance data.
import { createHash } from "node:crypto";
import { existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, resolve, join, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { requiredFiles,optionalFiles } from "../apps/mcp-server/build-release.mjs";
const ROOT=fileURLToPath(new URL("../",import.meta.url));
const TOP="career-practice-studio";
export const SPECIALISTS=["onboarding","build","planning","coach","progress","games","glossary","validation"].map(n=>"career-practice-"+n);
export const SNAPSHOT_REQUIRED=["AGENTS.md",...requiredFiles];
export const SNAPSHOT_OPTIONAL=optionalFiles;
const DEFAULT_SOURCE=resolve(ROOT,"skills",TOP);
const DEFAULT_OUTPUT=resolve(ROOT,"dist","skill",TOP+".zip");
const ALLOWED_DIRS=new Set(["references","scripts","assets","agents"]);
const ALLOWED_EXTENSIONS=new Set([".md",".txt",".json",".yaml",".yml",".mjs",".js",".ts",".py",".sh",".html",".css",".svg",".png",".jpg",".jpeg",".webp"]);
const SENSITIVE_NAMES=/(^|[_.-])(secrets?|credentials?|tokens?|resumes?|cvs?|profiles?|feedback|attempts?|exports?|database|instances?|user[-_]?data|private[-_]?data)([_.-]|$)/i;
const SENSITIVE_CONTENT=/(-----BEGIN (?:RSA |OPENSSH |EC )?PRIVATE KEY-----|\bsk-(?:proj-)?[a-zA-Z0-9_-]{25,}\b|\bgh[pousr]_[a-zA-Z0-9]{30,}\b|\bgithub_pat_[a-zA-Z0-9_]{30,}\b)/;
const MAX_FILE=2*1024*1024, MAX_TOTAL=8*1024*1024;
function assertSourceSegment(s){
  if(!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(s) || SENSITIVE_NAMES.test(s)) throw Error("Unexpected or sensitive path in skill folder: "+s);
}
function verifySkillMd(data,name=TOP){
 const s=new TextDecoder("utf-8",{fatal:true}).decode(data);
 if(!/^---\r?\n[\s\S]*?\r?\n---\r?\n/.test(s)||!new RegExp("^name:\\s*"+name+"\\s*$","m").test(s)||!/^description:\s*\S/m.test(s)) throw Error("SKILL.md requires correct name and non-empty description frontmatter");
}
function directoryEntries(source){
 const base=lstatSync(source);
 if(!base.isDirectory()||base.isSymbolicLink())throw Error("Skill source must be a real directory");
 const entries=[{name:TOP+"/",bytes:Buffer.alloc(0),directory:true}];
 let skillFound=false,total=0;
 function walk(dir,parts){
  const found=readdirSync(dir).sort();
  for(const segment of found){
   assertSourceSegment(segment);
   const absolute=join(dir,segment),relative=[...parts,segment],st=lstatSync(absolute);
   if(st.isSymbolicLink())throw Error("Symlink forbidden in distribution: "+relative.join("/"));
   if(st.isDirectory()){
    if(!parts.length&&!ALLOWED_DIRS.has(segment))throw Error("Only approved skill resource directories allowed: "+segment);
    entries.push({name:TOP+"/"+relative.join("/")+"/",bytes:Buffer.alloc(0),directory:true});
    walk(absolute,relative);continue;
   }
   if(!st.isFile())throw Error("Nonregular file forbidden: "+relative.join("/"));
   if(!parts.length&&segment!=="SKILL.md")throw Error("Only SKILL.md at source root; put resources in approved directories");
   const ext=segment.slice(Math.max(segment.lastIndexOf("."),0)).toLowerCase();
   if(!ALLOWED_EXTENSIONS.has(ext))throw Error("Unsupported skill resource extension: "+relative.join("/"));
   if(st.size>MAX_FILE||(total+=st.size)>MAX_TOTAL)throw Error("Skill archive exceeds safe size limits");
   const bytes=readFileSync(absolute);
   if(![".png",".jpg",".jpeg",".webp"].includes(ext)){
    const value=new TextDecoder("utf-8",{fatal:true}).decode(bytes);
    if(SENSITIVE_CONTENT.test(value))throw Error("Credential/key-like content in skill resource");
   }
   if(!parts.length&&segment==="SKILL.md"){verifySkillMd(bytes);skillFound=true;}
   entries.push({name:TOP+"/"+relative.join("/"),bytes,directory:false});
  }
 }
 walk(source,[]);
 if(!skillFound)throw Error("Missing SKILL.md");
 return entries.sort((a,b)=>Buffer.compare(Buffer.from(a.name),Buffer.from(b.name)));
}

function reviewedFile(repo,relative){
 const absolute=resolve(repo,relative),base=realpathSync(repo),actual=realpathSync(absolute),st=lstatSync(absolute);
 if(!actual.startsWith(base+sep)||actual!==absolute||!st.isFile()||st.isSymbolicLink())throw Error("Snapshot path must be a real regular public source file: "+relative);
 if(st.size>MAX_FILE)throw Error("Snapshot file too large: "+relative);
 const bytes=readFileSync(absolute),content=new TextDecoder("utf-8",{fatal:true}).decode(bytes);
 if(SENSITIVE_CONTENT.test(content))throw Error("Credential/key-like content in snapshot: "+relative);
 return bytes;
}
function verifiedSourceCommit(repo,paths){
 try{
  const git=(...args)=>execFileSync("git",["-C",repo,...args],{shell:false,encoding:"utf8",stdio:["ignore","pipe","ignore"],timeout:10_000}).trim();
  const sha=git("rev-parse","--verify","HEAD^{commit}");
  if(!/^[a-f0-9]{40}$/.test(sha))return null;
  git("ls-files","--error-unmatch","--",...paths);
  git("diff","--quiet",sha,"--",...paths);
  return sha;
 }catch{return null;}
}
function includeRepositoryResources(entries,repo){
 const byName=new Map(entries.map(e=>[e.name,e]));
 function addDir(name){
  if(byName.has(name))return;
  const parent=name.slice(0,-1).split("/").slice(0,-1).join("/")+"/";
  if(parent&&parent!=="/")addDir(parent);
  byName.set(name,{name,bytes:Buffer.alloc(0),directory:true});
 }
 function addFile(relative,bytes){
  const name=TOP+"/"+relative;
  if(byName.has(name))throw Error("Duplicate archive destination: "+name);
  addDir(name.split("/").slice(0,-1).join("/")+"/");
  byName.set(name,{name,bytes,directory:false});
 }
 const agent=reviewedFile(repo,"agents/career-practice-agent.md");addFile("references/agent.md",agent);
 for(const name of SPECIALISTS){
  const bytes=reviewedFile(repo,"skills/"+name+"/SKILL.md");verifySkillMd(bytes,name);
  addFile("references/skills/"+name+"/SKILL.md",bytes);
 }
 // The offline snapshot is a fallback, not the automatic update track. It has an exact
 // content identity and records a commit only if every included path matches clean HEAD.
 const paths=[...SNAPSHOT_REQUIRED,...SNAPSHOT_OPTIONAL.filter(path=>existsSync(resolve(repo,path)))].sort();
 const files=paths.map(path=>{
  const data=reviewedFile(repo,path);
  addFile("references/snapshot/"+path,data);
  return {path,bytes:data.length,sha256:createHash("sha256").update(data).digest("hex")};
 });
 const {version}=JSON.parse(reviewedFile(repo,"package.json").toString("utf8"));
 const digest=createHash("sha256").update(JSON.stringify({version,files})).digest("hex");
 const manifest={purpose:"Frozen bundled offline source snapshot; do not mistake it for the newest GitHub release.",version,gitCommit:verifiedSourceCommit(repo,paths),releaseId:version+"+sha256."+digest,files};
 addFile("references/snapshot/RELEASE.json",Buffer.from(JSON.stringify(manifest,null,2)+"\n"));
 const out=[...byName.values()].sort((a,b)=>Buffer.compare(Buffer.from(a.name),Buffer.from(b.name)));
 if(out.reduce((n,e)=>n+e.bytes.length,0)>MAX_TOTAL)throw Error("Combined skill exceeds safe package size");
 return out;
}

// CRC-32 (IEEE), used by the ZIP STORE file format.
const CRC_TABLE=Uint32Array.from({length:256},(_,x)=>{
 for(let i=0;i<8;i++)x=x&1?0xEDB88320^(x>>>1):x>>>1;return x>>>0;
});
export function crc32(bytes){let crc=0xFFFFFFFF;for(const byte of bytes)crc=CRC_TABLE[(crc^byte)&255]^(crc>>>8);return (crc^0xFFFFFFFF)>>>0;}
export function buildSkillZip({sourceDir=DEFAULT_SOURCE,outputPath=DEFAULT_OUTPUT,repoDir=ROOT,includeCombined=resolve(sourceDir)===DEFAULT_SOURCE}={}){
 let entries=directoryEntries(resolve(sourceDir));
 if(includeCombined)entries=includeRepositoryResources(entries,resolve(repoDir));
 const locals=[],central=[];let offset=0;
 for(const entry of entries){
  const name=Buffer.from(entry.name,"utf8"),size=entry.bytes.length,crc=crc32(entry.bytes);
  if(name.length>65535||size>0xFFFFFFFF)throw Error("ZIP entry too large");
  const local=Buffer.alloc(30);local.writeUInt32LE(0x04034b50,0);local.writeUInt16LE(20,4);local.writeUInt16LE(0x800,6);local.writeUInt16LE(0,8); // STORE plus UTF-8
  local.writeUInt16LE(0,10);local.writeUInt16LE(0x0021,12); // 1980-01-01, zero clock; deterministic
  local.writeUInt32LE(crc,14);local.writeUInt32LE(size,18);local.writeUInt32LE(size,22);local.writeUInt16LE(name.length,26);
  const c=Buffer.alloc(46);c.writeUInt32LE(0x02014b50,0);c.writeUInt16LE((3<<8)|20,4);c.writeUInt16LE(20,6);c.writeUInt16LE(0x800,8);c.writeUInt16LE(0,10);c.writeUInt16LE(0,12);c.writeUInt16LE(0x0021,14);
  c.writeUInt32LE(crc,16);c.writeUInt32LE(size,20);c.writeUInt32LE(size,24);c.writeUInt16LE(name.length,28);
  // Upper 16 bits: portable Unix file/dir type and mode. Lower bits: MS-DOS directory flag.
  c.writeUInt32LE((((entry.directory?0o40755:0o100644)<<16) | (entry.directory?0x10:0))>>>0,38);
  c.writeUInt32LE(offset,42);central.push(c,name);locals.push(local,name,entry.bytes);offset+=local.length+name.length+size;
 }
 const centralBytes=Buffer.concat(central);
 if(entries.length>65535||offset>0xFFFFFFFF||centralBytes.length>0xFFFFFFFF)throw Error("ZIP exceeds ZIP32 limits");
 const end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50,0);end.writeUInt16LE(entries.length,8);end.writeUInt16LE(entries.length,10);end.writeUInt32LE(centralBytes.length,12);end.writeUInt32LE(offset,16);
 const bytes=Buffer.concat([...locals,centralBytes,end]);const out=resolve(outputPath);
 mkdirSync(dirname(out),{recursive:true});writeFileSync(out,bytes);
 return {outputPath:out,sha256:createHash("sha256").update(bytes).digest("hex"),entries:entries.map(e=>e.name),bytes:bytes.length};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 if(process.argv.length!==2)throw Error("Usage: node scripts/build-skill.mjs");
 const result=buildSkillZip();console.log(result.outputPath+" — "+result.entries.length+" entries; SHA-256 "+result.sha256);
}
