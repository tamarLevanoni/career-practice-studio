import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root=fileURLToPath(new URL("../",import.meta.url));
const required=["README.md","docs/blueprint.md","docs/onboarding.md","docs/validation.md","prompts/bootstrap.md","adapters/chatgpt.md","adapters/claude.md","adapters/generic.md","packages/core/index.mjs","packages/core/rules.json","packages/core/themes.json","packages/core/schemas.json","templates/personal/index.html","templates/personal/app.mjs","templates/personal/styles.css","templates/personal/messages.json","templates/personal/build.mjs","apps/mcp-server/protocol.mjs","apps/mcp-server/build-release.mjs","apps/mcp-server/worker.mjs","apps/mcp-server/wrangler.toml"];
required.push("docs/install.md","agents/career-practice-agent.md",...["studio","onboarding","build","planning","coach","progress","games","glossary","validation"].map(name=>"skills/career-practice-"+name+"/SKILL.md"));
for(const name of required) if(!existsSync(resolve(root,name))) throw Error("Missing required file: "+name);
for(const name of ["packages/core/rules.json","packages/core/themes.json","packages/core/schemas.json"]) JSON.parse(readFileSync(resolve(root,name),"utf8"));
for(const args of [["apps/mcp-server/build-release.mjs"],["templates/personal/build.mjs","dist/personal"],["scripts/build-skill.mjs"]]){
  const r=spawnSync(process.execPath,args,{cwd:root,stdio:"inherit"});
  if(r.status!==0) throw Error("Failed: "+args.join(" "));
}
if(!existsSync(resolve(root,"dist/personal/index.html"))) throw Error("Template build lacks index.html");
console.log("Project structure, JSON files, release bundling and template build verified.");
