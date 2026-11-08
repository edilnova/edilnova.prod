import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtemp,mkdir,writeFile,readFile,rm} from 'node:fs/promises';
import os from 'node:os';import path from 'node:path';
test('tour upload, revision conflict, retention and removal',async()=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'edilnova-tour-'));await mkdir(path.join(root,'src/content'),{recursive:true});
 await writeFile(path.join(root,'src/content/posts.json'),JSON.stringify([{id:'sample',title:'Sample',images:[]}]));
 const child=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:'3320',EDILNOVA_PROD_DIR:root,EDILNOVA_ORIGINALS_DIR:path.join(root,'originals')},stdio:['ignore','pipe','pipe']});
 try{
 await new Promise((resolve,reject)=>{child.stdout.once('data',resolve);child.once('error',reject);setTimeout(()=>reject(new Error('Timeout')),10000).unref()});
 const url='http://localhost:3320';const config={spawn:{position:[0,1.6,0]},bounds:{min:[-2,-2],max:[2,2]}};
 const bytes=await readFile('../edilnova_prod/public/tours/bano-amezaga-v1.glb');
 function payload(revision,model){const f=new FormData();f.set('revision',revision);f.set('config',JSON.stringify(config));if(model)f.set('model',new Blob([model]),'model.glb');return f;}
 const send=f=>fetch(url+'/api/posts/sample/tour',{method:'PUT',headers:{Origin:url},body:f});
 assert.equal((await fetch(url+'/api/posts/sample/tour',{method:'PUT',headers:{Origin:'http://other.example'},body:payload('sample',bytes)})).status,403);
 assert.equal((await send(payload('sample',Buffer.from('bad')))).status,400);
 const response=await send(payload('sample',bytes));assert.equal(response.status,200);const saved=await response.json();assert.match(saved.virtualTour.model,/^\/tours\/.*\.glb$/);
 assert.equal((await fetch(url+saved.virtualTour.model)).status,200);
 assert.equal((await send(payload('sample'))).status,409);
 const updatedResponse=await send(payload(saved.updatedAt));assert.equal(updatedResponse.status,200);const updated=await updatedResponse.json();assert.equal(updated.virtualTour.model,saved.virtualTour.model);
 const remove=payload(updated.updatedAt);remove.set('remove','true');const deleted=await send(remove);assert.equal(deleted.status,200);assert.equal((await deleted.json()).virtualTour,undefined);assert.equal((await fetch(url+saved.virtualTour.model)).status,200);
 }finally{child.kill();await new Promise(r=>child.once('exit',r));await rm(root,{recursive:true,force:true});}
});
