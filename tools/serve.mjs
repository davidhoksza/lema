// The app in a browser, no phone needed: node tools/serve.mjs, then http://localhost:8123
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname,normalize} from 'node:path';
const root=new URL('../app/src/main/assets/www/',import.meta.url).pathname,T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.woff2':'font/woff2'};
createServer(async(q,r)=>{const p=normalize(decodeURIComponent(new URL(q.url,'http://x').pathname)).replace(/^(\.\.\/)+/,'');try{const b=await readFile(root+(p==='/'?'index.html':p));r.writeHead(200,{'content-type':T[extname(p==='/'?'x.html':p)]||'text/plain','cache-control':'no-store'}).end(b)}catch{r.writeHead(404).end()}}).listen(process.env.PORT||8123,'127.0.0.1');
