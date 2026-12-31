import { createServer } from "node:http";
import { readFile, stat, realpath } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const out = resolve(root, "dist/personal");
const result = spawnSync(process.execPath, [resolve(root, "templates/personal/build.mjs"), out], { cwd: root, stdio: "inherit" });
if (result.status !== 0) process.exit(result.status || 1);
const base = await realpath(out);
const mime = {".html":"text/html; charset=utf-8",".mjs":"text/javascript; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json; charset=utf-8",".svg":"image/svg+xml",".png":"image/png",".webp":"image/webp"};
const port = Number(process.env.PORT || 8080);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error("PORT must be a valid port number");
const server = createServer(async (req,res) => {
  if (!["GET","HEAD"].includes(req.method)) {
    res.writeHead(405, {"Allow":"GET, HEAD"}).end(); return;
  }
  try {
    const pathname = decodeURIComponent(new URL(req.url,"http://localhost").pathname);
    const candidate = resolve(base, "." + (pathname === "/" ? "/index.html" : pathname));
    if (!candidate.startsWith(base + sep)) {res.writeHead(403).end(); return;}
    const file = await realpath(candidate);
    if (!file.startsWith(base + sep) || !(await stat(file)).isFile()) {res.writeHead(403).end(); return;}
    const bytes = await readFile(file);
    res.writeHead(200, {"Content-Type":mime[extname(file)] || "application/octet-stream","X-Content-Type-Options":"nosniff","Cache-Control":"no-store"});
    res.end(req.method === "HEAD" ? undefined : bytes);
  } catch {
    res.writeHead(404,{"Content-Type":"text/plain; charset=utf-8"}).end("Not found");
  }
});
server.on("error", e=> {console.error("Preview error:",e.message); process.exitCode=1;});
server.listen(port,"127.0.0.1",()=>console.log("Local private-by-machine preview: http://127.0.0.1:"+port+" (keep this terminal running; Ctrl+C to stop)"));
