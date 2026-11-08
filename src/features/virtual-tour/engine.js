import '@babylonjs/core/Loading/loadingScreen';
import '@babylonjs/core/Collisions/collisionCoordinator';
import '@babylonjs/core/Rendering/depthRendererSceneComponent';
import {Engine} from "@babylonjs/core/Engines/engine";
import {Scene} from "@babylonjs/core/scene";
import {UniversalCamera} from "@babylonjs/core/Cameras/universalCamera";
import {Vector3} from "@babylonjs/core/Maths/math.vector";
import {HemisphericLight} from "@babylonjs/core/Lights/hemisphericLight";
import {SceneLoader} from "@babylonjs/core/Loading/sceneLoader";
import {Color3, Color4} from "@babylonjs/core/Maths/math.color";
import {MeshBuilder} from "@babylonjs/core/Meshes/meshBuilder";
import {StandardMaterial} from "@babylonjs/core/Materials/standardMaterial";
import {MirrorTexture} from "@babylonjs/core/Materials/Textures/mirrorTexture";
import {Plane} from "@babylonjs/core/Maths/math.plane";
import {SpotLight} from "@babylonjs/core/Lights/spotLight";
import '@babylonjs/loaders/glTF/2.0/glTFLoader';
import '@babylonjs/loaders/glTF/glTFFileLoader';
import '@babylonjs/core/Materials/Textures/Loaders/envTextureLoader';

export async function createTour(canvas, config, events) {
  if (!Engine.isSupported()) throw new Error('Este dispositivo no permite mostrar el recorrido 3D.');
  const engine = new Engine(canvas, true, {preserveDrawingBuffer:false, stencil:true});
  const scene = new Scene(engine); scene.useRightHandedSystem=true; scene.clearColor = new Color4(.12,.14,.16,1);
  const software = /swiftshader|llvmpipe|software/i.test(engine.getGlInfo().renderer);
  const low = software || config.quality === 'low' || (config.quality !== 'high' && (matchMedia('(pointer: coarse)').matches || navigator.hardwareConcurrency <= 4));
  engine.setHardwareScalingLevel(low ? Math.max(1.5,devicePixelRatio) : Math.max(1,devicePixelRatio/1.5));
  const camera = new UniversalCamera('visitor', new Vector3(), scene);
  camera.minZ=.04; camera.maxZ=150; camera.fov=1.15; camera.inertia=.2;
  camera.ellipsoid=new Vector3(.18,.7,.18); camera.ellipsoidOffset=new Vector3(0,-.85,0);
  camera.checkCollisions=true; scene.collisionsEnabled=true;
  camera.attachControl(canvas,true); camera.inputs.removeByType('FreeCameraKeyboardMoveInput');
  camera.angularSensibility=matchMedia('(pointer: coarse)').matches ? 3000 : 1200;
  const pressed = new Set(); let disposed=false, frames=0, total=0;
  const go = pose => {pressed.clear(); camera.cameraDirection.setAll(0); camera.cameraRotation.setAll(0); camera.position.copyFromFloats(...pose.position); camera.rotation.set(pose.pitch || 0,pose.yaw || 0,0);};
  go(config.spawn);
  const ambient = new HemisphericLight('ambient',new Vector3(0,1,0),scene); ambient.intensity=config.ambient ?? .8; ambient.groundColor=new Color3(.35,.35,.35);
  const keyMap={w:'forward',arrowup:'forward',s:'back',arrowdown:'back',a:'left',arrowleft:'left',d:'right',arrowright:'right'};
  const keydown=e=>{const dir=keyMap[e.key.toLowerCase()]; if(dir && (document.activeElement===canvas || document.pointerLockElement===canvas)){e.preventDefault();pressed.add(dir);}};
  const keyup=e=>pressed.delete(keyMap[e.key.toLowerCase()]);
  const clear=()=>pressed.clear();
  const lock=()=>{try{const p=canvas.requestPointerLock?.();p?.catch?.(()=>{});}catch{}};
  const resize=()=>engine.resize();
  const lost=e=>{e.preventDefault();events.error('Se interrumpió la vista 3D. Salga y vuelva a abrir el recorrido.');};
  window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);window.addEventListener('blur',clear);document.addEventListener('visibilitychange',clear);window.addEventListener('resize',resize);canvas.addEventListener('dblclick',lock);canvas.addEventListener('webglcontextlost',lost);
  const observer=new ResizeObserver(resize);observer.observe(canvas);
  const dispose=()=>{if(disposed)return;disposed=true;if(document.pointerLockElement===canvas)document.exitPointerLock();observer.disconnect();window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);window.removeEventListener('blur',clear);document.removeEventListener('visibilitychange',clear);window.removeEventListener('resize',resize);canvas.removeEventListener('dblclick',lock);canvas.removeEventListener('webglcontextlost',lost);scene.dispose();engine.dispose();};
  try {
    const response=await fetch(config.model,{signal:events.signal});if(!response.ok)throw new Error('No se pudo descargar el modelo. Vuelva a intentarlo.');
    const data=await response.arrayBuffer(); if(events.signal.aborted)throw new DOMException('Aborted','AbortError');
    const url=URL.createObjectURL(new Blob([data]));
    try{await SceneLoader.AppendAsync('',url,scene,undefined,'.glb');}finally{URL.revokeObjectURL(url);}
    if(events.signal.aborted)throw new DOMException('Aborted','AbortError');
    // Collision proxies are authored in meters in the same coordinate system as the GLB.
    for(const c of config.colliders || []){const mesh=MeshBuilder.CreateBox('collision',{width:c.size[0],height:c.size[1],depth:c.size[2]},scene);mesh.position.copyFromFloats(...c.position);mesh.rotation.y=c.yaw||0;mesh.isVisible=false;mesh.checkCollisions=true;}
    for(const mesh of scene.meshes)if(mesh.name.startsWith('COLLIDER_')){mesh.isVisible=false;mesh.checkCollisions=true;}
    for(const lamp of config.lights || []){const light=new SpotLight('downlight',Vector3.FromArray(lamp.position),new Vector3(0,-1,0),Math.PI/2,2,scene);light.intensity=lamp.intensity ?? 3;light.diffuse=new Color3(1,.95,.86);}
    const mirrorMaterials=[];
    for(const m of config.mirrors || []){const mesh=scene.getMeshByName(m.mesh);if(!mesh)continue;const tex=new MirrorTexture('reflection',256,scene,true);tex.mirrorPlane=Plane.FromPositionAndNormal(Vector3.FromArray(m.position),Vector3.FromArray(m.normal));tex.renderList=scene.meshes.filter(other=>other!==mesh && other.isVisible && !other.name.includes('mirror'));tex.refreshRate=2;const mat=new StandardMaterial('mirror',scene);mat.diffuseColor=new Color3(.05,.05,.05);mat.reflectionTexture=tex;mirrorMaterials.push({mesh,mat,original:mesh.material});if(!low)mesh.material=mat;}
    const tick=()=>{if(document.hidden)return;const dt=Math.min(engine.getDeltaTime()/1000,.05);camera.rotation.x=Math.max(-1.2,Math.min(1.2,camera.rotation.x));let x=(pressed.has('right')?1:0)-(pressed.has('left')?1:0),z=(pressed.has('forward')?1:0)-(pressed.has('back')?1:0);const len=Math.hypot(x,z)||1;x/=len;z/=len;const yaw=camera.rotation.y,speed=(config.speed||1.2)*dt;
      camera.cameraDirection.addInPlace(new Vector3((Math.cos(yaw)*x+-Math.sin(yaw)*z)*speed,0,(-Math.sin(yaw)*x+-Math.cos(yaw)*z)*speed));
      if(config.bounds){camera.position.x=Math.max(config.bounds.min[0],Math.min(config.bounds.max[0],camera.position.x));camera.position.z=Math.max(config.bounds.min[1],Math.min(config.bounds.max[1],camera.position.z));}
      scene.render();if(config.quality==='auto' && ++frames<=180){total+=engine.getDeltaTime();if(frames===180&&total/frames>35)engine.setHardwareScalingLevel(2);}
    };
    engine.runRenderLoop(tick);resize();
    return {dispose,notice:software?'Su navegador usa renderizado por software; el espejo se muestra simplificado.':'',setQuality:mode=>{const lightweight=software||mode==='low'||(mode==='auto'&&low);engine.setHardwareScalingLevel(lightweight?2:1);for(const m of mirrorMaterials)m.mesh.material=lightweight?m.original:m.mat;},reset:()=>go(config.spawn),go,capture:()=>({position:camera.position.asArray(),yaw:camera.rotation.y,pitch:camera.rotation.x}),move:(dir,active)=>active?pressed.add(dir):pressed.delete(dir)};
  }catch(error){dispose();throw error;}
}
