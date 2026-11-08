import {readFile,writeFile,copyFile,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';import path from 'node:path';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),editor=path.resolve(root,'../edilnova_localEditor');
const backup=path.join(editor,'.data/backups','tours-'+Date.now());await mkdir(backup,{recursive:true});
for(const file of ['server.mjs','public/index.html','package.json'])await copyFile(path.join(editor,file),path.join(backup,path.basename(file)));
let server=await readFile(path.join(editor,'server.mjs'),'utf8');
if(!server.includes("import {installTours}")){
 if(!server.includes("app.post('/api/posts',receiveMedia,savePublication);")||!server.includes("app.use('/uploads',express.static(uploads));"))throw new Error('El editor cambió: revise los puntos de integración antes de instalar.');
 server="import {installTours} from './tours.mjs';\n"+server;
 server=server.replace("app.use('/uploads',express.static(uploads));","app.use('/uploads',express.static(uploads));\napp.use('/tours',express.static(path.join(prod,'public/tours')));\napp.use('/assets',express.static(path.join(prod,'dist/assets')));\napp.get('/viewer.html',(req,res)=>res.sendFile(path.join(prod,'dist/viewer.html')));");
 server=server.replace("app.post('/api/posts',receiveMedia,savePublication);","installTours(app,{prod,content,incoming,enqueue:task=>{const result=pending.then(task);pending=result.catch(()=>{});return result;}});\napp.post('/api/posts',receiveMedia,savePublication);");
 await writeFile(path.join(editor,'server.mjs'),server);
}
if(!server.includes("app.use('/icons'")){server+="\napp.use('/icons',express.static(path.join(prod,'public/icons')));\n";await writeFile(path.join(editor,'server.mjs'),server);}
let html=await readFile(path.join(editor,'public/index.html'),'utf8');if(!html.includes('src="/tours.js"'))await writeFile(path.join(editor,'public/index.html'),html.replace('</body>','<script type="module" src="/tours.js"></script></body>'));
for(const file of ['tours.mjs','tour-validation.mjs','tour-validation.test.mjs','tours.test.mjs','tours.js'])await copyFile(path.join(root,'tools/local-editor-tours',file),path.join(editor,file==='tours.js'?'public/tours.js':file));
const pkg=JSON.parse(await readFile(path.join(editor,'package.json'),'utf8'));pkg.dependencies['gltf-validator']='^2.0.0-dev.3.10';await writeFile(path.join(editor,'package.json'),JSON.stringify(pkg,null,2)+'\n');
console.log('Integración instalada. Ejecute npm install y reinicie el editor. Respaldo:',backup);
