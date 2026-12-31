// Optional developer helper: download ONE exact public release into a new directory.
// It verifies integrity, not the identity/trustworthiness of the publisher. Only use a trusted HTTPS endpoint.
import { createHash } from "node:crypto";
import { mkdir, writeFile, rename, rm, stat } from "node:fs/promises";
import { dirname, resolve, sep, basename } from "node:path";
import { randomUUID } from "node:crypto";

const [endpoint, destination] = process.argv.slice(2);
if(!endpoint || !destination){console.error("Usage: node scripts/fetch-release.mjs https://your-verified-server/mcp ./fresh-release");process.exit(2);}
const url=new URL(endpoint);
if(url.username || url.password || url.search || url.hash) throw Error("Endpoint must not include credentials, query or fragment");
if(url.protocol!=="https:" && !(url.protocol==="http:" && ["127.0.0.1","localhost","[::1]"].includes(url.hostname))) throw Error("HTTPS is required except for loopback dev");
const output=resolve(destination);
try {await stat(output); throw Error("Destination already exists; choose a fresh directory");} catch(e){if(e.code!=="ENOENT") throw e;}
const sha=s=>createHash("sha256").update(s).digest("hex");
let counter=0;
const version="2025-11-25";
async function rpc(method,params,init=false){
 const id=++counter;
 const result=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json, text/event-stream",...(init?{}:{"MCP-Protocol-Version":version})},body:JSON.stringify({jsonrpc:"2.0",id,method,params}),signal:AbortSignal.timeout(30_000),redirect:"error"});
 if(!result.ok) throw Error("MCP HTTP error "+result.status);
 const body=await result.json();
 if(body.id!==id || body.error) throw Error(body.error?.message || "Unexpected MCP result");
 return body.result;
}
const init=await rpc("initialize",{protocolVersion:version,capabilities:{},clientInfo:{name:"career-practice-release-fetcher",version:"0.1.0"}},true);
if(init?.protocolVersion!==version) throw Error("Server did not negotiate supported legacy protocol");
await fetch(url,{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json, text/event-stream","MCP-Protocol-Version":version},body:JSON.stringify({jsonrpc:"2.0",method:"notifications/initialized"}),signal:AbortSignal.timeout(30_000),redirect:"error"}).then(r=>{if(!r.ok)throw Error("MCP initialization notification failed")});
async function call(name,args){
 const res=await rpc("tools/call",{name,arguments:args});
 if(res.isError)throw Error(res.content?.[0]?.text || "MCP call failed");
 return res.structuredContent ?? JSON.parse(res.content[0].text);
}
const latest=await call("get_latest_release",{});
const {releaseId}=latest;
const manifest=await call("get_template_files",{releaseId});
if(manifest.releaseId!==releaseId||!Array.isArray(manifest.files)||manifest.files.length>100)throw Error("Invalid release manifest");
const stage=resolve(dirname(output),"."+basename(output)+".partial-"+randomUUID());
const paths=new Set();
try{
 await mkdir(stage,{recursive:true});
 for(const meta of manifest.files){
  const path=meta.path;
  if(typeof path!=="string"||! /^(?:packages\/core\/|agents\/|skills\/|adapters\/|docs\/|templates\/personal\/|prompts\/|package\.json$|README\.md$|RELEASE-NOTES\.md$)/.test(path)||path.split("/").some(x=>!x||x==="."||x===".."||x.startsWith("."))||!/^[a-zA-Z0-9_.\/-]+$/.test(path)||paths.has(path))throw Error("Unapproved or duplicate release path");
  if(!Number.isSafeInteger(meta.characters)||meta.characters<0||meta.characters>262144||!Number.isSafeInteger(meta.bytes)||meta.bytes<0||meta.bytes>262144||! /^[a-f0-9]{64}$/.test(meta.sha256))throw Error("Bad file metadata");
  paths.add(path);
  let text="",offset=0,rounds=0;
  do {
   if(++rounds>100)throw Error("Too many chunks");
   const result=await call("get_template_files",{releaseId,path,offset,limit:12000});
   if(result.releaseId!==releaseId||result.path!==path||result.offset!==offset||result.sha256!==meta.sha256||typeof result.content!=="string")throw Error("Mismatching file chunk");
   text+=result.content;
   const next=result.nextOffset;
   if(next!==null&&(next!==offset+Array.from(result.content).length||next<=offset||next>meta.characters))throw Error("Invalid chunk continuation");
   offset=next;
  }while(offset!==null);
  const buf=Buffer.from(text,"utf8");
  if(buf.length!==meta.bytes||Array.from(text).length!==meta.characters||sha(buf)!==meta.sha256)throw Error("File integrity mismatch: "+path);
  const file=resolve(stage,path);
  if(!file.startsWith(stage+sep))throw Error("Path outside output");
  await mkdir(dirname(file),{recursive:true}); await writeFile(file,buf,{flag:"wx"});
 }
 await writeFile(resolve(stage,"RELEASE.json"),JSON.stringify({version:latest.version,releaseId,files:manifest.files},null,2)+"\n",{flag:"wx"});
 await rename(stage,output);
 console.log("Verified public release "+releaseId+" into "+output);
}catch(e){await rm(stage,{recursive:true,force:true});throw e;}
