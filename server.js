'use strict';
// Optional private web hosting for Render or another HTTPS Node.js host.
// Set APP_USERNAME and APP_PASSWORD in the host's secret environment settings.
const http=require('node:http'),fs=require('node:fs/promises'),path=require('node:path'),crypto=require('node:crypto');
const username=process.env.APP_USERNAME,password=process.env.APP_PASSWORD;
if(!username||!password||password.length<16){console.error('Set APP_USERNAME and a strong APP_PASSWORD (at least 16 characters) before starting.');process.exit(1);}
const digest=s=>crypto.createHash('sha256').update(s).digest();
function valid(header){if(!header?.startsWith('Basic '))return false;try{return crypto.timingSafeEqual(digest(Buffer.from(header.slice(6),'base64').toString('utf8')),digest(username+':'+password))}catch{return false}}
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.webmanifest':'application/manifest+json','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp'};
const allowed=new Set(['index.html','style.css','app.js','wines.js','manifest.webmanifest','icon-192.png','icon-512.png','sw.js']);
http.createServer(async(req,res)=>{
 res.setHeader('Cache-Control','private, no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Frame-Options','DENY');res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
 if(!valid(req.headers.authorization)){res.writeHead(401,{'WWW-Authenticate':'Basic realm="My Wine Collection", charset="UTF-8"'});return res.end('Sign in to your wine collection.');}
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{'Allow':'GET, HEAD'});return res.end();}
 let name;try{name=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/, '')||'index.html';}catch{res.writeHead(400);return res.end();}
 if(!allowed.has(name)&&!/^photos\/wine-\d+\.(jpg|jpeg|png|webp)$/.test(name)){res.writeHead(404);return res.end('Not found');}
 try{const file=await fs.readFile(path.join(__dirname,name));res.writeHead(200,{'Content-Type':types[path.extname(name)]||'application/octet-stream','Content-Length':file.length});res.end(req.method==='HEAD'?undefined:file)}catch{res.writeHead(404);res.end('Not found')}
}).listen(Number(process.env.PORT||10000),'0.0.0.0',()=>console.log('Private wine app server started.'));
