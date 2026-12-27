import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const page=new URL('../dist/index.html',import.meta.url);
const port=Number(process.env.PORT||4173);
const server=createServer(async(req,res)=>{
  const p=(req.url||'').split('?')[0];
  if(!['/','/index.html'].includes(p))return res.writeHead(404).end();
  try{
    const html=await readFile(page);res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Content-Length':html.length});
    res.end(req.method==='HEAD'?undefined:html);
  }catch{res.writeHead(503,{'Content-Type':'text/plain; charset=utf-8'}).end('请先执行 npm run build')}
});
server.listen(port,'127.0.0.1',()=>console.log('本地预览 http://127.0.0.1:'+server.address().port));
