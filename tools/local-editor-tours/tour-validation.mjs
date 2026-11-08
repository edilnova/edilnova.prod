import {validateBytes} from 'gltf-validator';
export async function validateGlb(bytes) {
  if(bytes.length<20||bytes.length>40*1024*1024||bytes.toString('ascii',0,4)!=='glTF'||bytes.readUInt32LE(4)!==2||bytes.readUInt32LE(8)!==bytes.length)throw new Error('Use un GLB 2.0 válido de hasta 40 MB.');
  const length=bytes.readUInt32LE(12);if(bytes.readUInt32LE(16)!==0x4e4f534a||length>bytes.length-20)throw new Error('Cabecera GLB inválida.');
  let doc;try{doc=JSON.parse(bytes.toString('utf8',20,20+length))}catch{throw new Error('Contenido GLB inválido.')}
  if([...doc.buffers||[],...doc.images||[]].some(v=>v.uri))throw new Error('El GLB debe contener todas sus texturas y datos, sin referencias externas.');
  const report=await validateBytes(new Uint8Array(bytes),{maxIssues:20});if(report.issues.numErrors)throw new Error('El modelo tiene errores de estructura glTF. Revise la exportación en Blender.');
  if(!doc.meshes?.length)throw new Error('El modelo no contiene geometría.');
  return {warnings:report.issues.numWarnings};
}
const vec=(v,n=3)=>Array.isArray(v)&&v.length===n&&v.every(x=>typeof x==='number'&&Number.isFinite(x)&&Math.abs(x)<=10000);
const number=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
const pose=v=>v&&vec(v.position)&&number(v.yaw??0,-100,100)&&number(v.pitch??0,-1.2,1.2);
export function validateConfig(c) {
  if(!c||!pose(c.spawn))throw new Error('Defina una posición inicial válida en metros.');
  if(!['auto','low','high'].includes(c.quality||'auto'))throw new Error('Calidad inválida.');
  if(c.speed!==undefined&&!number(c.speed,.2,3))throw new Error('Velocidad inválida.');
  if(c.ambient!==undefined&&!number(c.ambient,0,3))throw new Error('Luz ambiental inválida.');
  for(const key of ['views','colliders','lights','mirrors'])if(c[key]!==undefined&&(!Array.isArray(c[key])||c[key].length>200))throw new Error('Configuración demasiado grande.');
  if(c.views?.some(v=>!pose(v)||typeof v.label!=='string'||v.label.length>60||(v.description!==undefined&&(typeof v.description!=='string'||v.description.length>500))))throw new Error('Vista inválida.');
  if(c.colliders?.some(v=>!vec(v.position)||!vec(v.size)||v.size.some(n=>n<=0)||!number(v.yaw??0,-100,100)))throw new Error('Colisión inválida.');
  if(c.lights?.some(v=>!vec(v.position)||!number(v.intensity??3,0,100)))throw new Error('Luz inválida.');
  if(c.mirrors?.some(v=>typeof v.mesh!=='string'||v.mesh.length>150||!vec(v.position)||!vec(v.normal)||Math.hypot(...v.normal)<.01))throw new Error('Espejo inválido.');
  if(c.bounds&&(!vec(c.bounds.min,2)||!vec(c.bounds.max,2)||c.bounds.min.some((v,i)=>v>=c.bounds.max[i])))throw new Error('Límites inválidos.');
  if(!c.bounds&&!c.colliders?.length)throw new Error('Defina límites o colisiones para evitar salir del ambiente.');
  return Object.fromEntries(['spawn','quality','speed','ambient','views','colliders','lights','mirrors','bounds'].filter(k=>c[k]!==undefined).map(k=>[k,c[k]]));
}
