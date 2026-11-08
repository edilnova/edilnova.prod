import multer from 'multer';
import {readFile,writeFile,mkdir,rename,unlink} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import path from 'node:path';
import {validateGlb,validateConfig} from './tour-validation.mjs';
export function installTours(app,{prod,content,incoming,enqueue}) {
 const upload=multer({dest:incoming,limits:{fileSize:40*1024*1024,files:1,fields:4,fieldSize:100000}}).single('model');
 app.put('/api/posts/:id/tour',(req,res,next)=>upload(req,res,async err=>{
  try{
   if(err)throw err;
   const post=await enqueue(async()=>{
    const posts=JSON.parse(await readFile(content,'utf8')),index=posts.findIndex(p=>p.id===req.params.id);if(index<0)throw new Error('Trabajo no encontrado.');
    const current=posts[index];if(req.body.revision!==(current.updatedAt||current.id)){const e=new Error('El trabajo cambió. Actualice la lista antes de guardar.');e.status=409;throw e;}
    let virtualTour;
    if(req.body.remove!=='true'){
     let config;try{config=JSON.parse(req.body.config)}catch{throw new Error('Configuración inválida.')}
     config=validateConfig(config);let model=current.virtualTour?.model;
     if(req.file){const bytes=await readFile(req.file.path);await validateGlb(bytes);const dir=path.join(prod,'public/tours');await mkdir(dir,{recursive:true});const name=randomUUID()+'.glb';await writeFile(path.join(dir,name),bytes);model='/tours/'+name;}
     if(!model)throw new Error('Seleccione un modelo GLB.');
     virtualTour={...config,version:1,model};
    }
    const updated={...current,updatedAt:new Date().toISOString()};if(virtualTour)updated.virtualTour=virtualTour;else delete updated.virtualTour;
    posts[index]=updated;await writeFile(content+'.tmp',JSON.stringify(posts,null,2)+'\n');await rename(content+'.tmp',content);return updated;
   });res.json(post);
  }catch(error){next(error)}finally{if(req.file)await unlink(req.file.path).catch(()=>{});}
 }));
}
