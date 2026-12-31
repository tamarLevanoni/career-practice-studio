import { createServer } from 'node:http';
import { Readable } from 'node:stream';
import { buildRelease } from './build-release.mjs';
import { createHandler } from './protocol.mjs';
const port=Number(process.env.PORT||8787);
const handler = createHandler(buildRelease(),{allowedOrigins:['http://localhost:'+port]});
createServer(async (req,res)=>{
  try {
    // Use a fixed loopback authority, not the attacker-controlled Host header.
    const host='http://127.0.0.1:'+port;
    if (!['127.0.0.1:'+port,'localhost:'+port].includes(req.headers.host)) {
      res.writeHead(403);res.end('Host not allowed');return;
    }
    const request=new Request(host+req.url,{method:req.method,headers:req.headers,
      ...(!['GET','HEAD'].includes(req.method)?{body:Readable.toWeb(req),duplex:'half'}:{})});
    const response=await handler(request);
    res.writeHead(response.status,Object.fromEntries(response.headers));
    if (response.body) Readable.fromWeb(response.body).pipe(res); else res.end();
  } catch {res.writeHead(400);res.end('Invalid request');}
}).listen(port,'127.0.0.1',()=>console.error('MCP server running at http://127.0.0.1:'+port+'/mcp'));
