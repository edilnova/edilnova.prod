import {test,expect} from '@playwright/test';
test('collision prevents crossing a wall and capture returns the camera pose',async({page})=>{
 await page.goto('http://localhost:5178/viewer.html');
 await page.evaluate(()=>{window.poses=[];window.addEventListener('message',e=>{if(e.data?.type==='tour-pose')window.poses.push(e.data.pose);});window.postMessage({type:'tour-config',config:{model:'/tours/bano-amezaga-v1.glb',quality:'low',spawn:{position:[0,1.6,.65],yaw:0},bounds:{min:[-2,-2],max:[2,2]},colliders:[{position:[0,1,.2],size:[4,2,.1]}]}},location.origin);});
 await expect(page.getByRole('button',{name:'Usar esta vista'})).toBeVisible();
 await expect(page.locator('.tour-message')).toHaveCount(0,{timeout:60000});
 await page.locator('canvas').focus();await page.keyboard.down('w');await page.waitForTimeout(1800);await page.keyboard.up('w');
 await page.getByRole('button',{name:'Usar esta vista'}).click();
 await expect.poll(()=>page.evaluate(()=>window.poses.length)).toBe(1);
 const pose=await page.evaluate(()=>window.poses[0]);expect(pose.position[2]).toBeLessThan(.6);expect(pose.position[2]).toBeGreaterThan(.4);expect(pose.position[1]).toBeCloseTo(1.6,1);
});
test('tour loads on demand, renders and returns to the gallery',async({page})=>{
 const errors=[],models=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.url().endsWith('.glb'))models.push(r.url());});
 await page.goto('http://localhost:5178');
 expect(models).toHaveLength(0);
 await page.getByRole('button',{name:'Ver trabajo: Remodelación de baño en La Comercial',exact:true}).click();
 await expect(page.locator('section').filter({has:page.getByRole('heading',{name:'Durante',exact:true})}).getByRole('button',{name:'Recorrer en 3D',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Recorrer en 3D',exact:true}).click();
 await expect(page.locator('canvas')).toBeVisible();
 await expect(page.locator('.tour-message')).toHaveCount(0,{timeout:90000});
 await expect.poll(()=>models.length,{timeout:60000}).toBe(1);expect(errors).toEqual([]);
 await page.locator('canvas').focus();await page.keyboard.down('w');await page.waitForTimeout(600);await page.keyboard.up('w');
 await page.getByRole('button',{name:'Volver a la entrada'}).click();
 await page.getByLabel('Calidad',{exact:true}).selectOption('high',{timeout:10000});
 await expect(page.locator('.tour-message')).toHaveCount(0,{timeout:60000});
 await page.waitForTimeout(1200);
 await page.locator('canvas').screenshot({path:'test-results/tour-preview.png'});
 await page.screenshot({path:'test-results/tour-desktop.png',timeout:15000});
 await page.getByRole('button',{name:'Salir del recorrido'}).click();
 await expect(page.locator('canvas')).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Recorrer en 3D',exact:true})).toBeFocused();
 await page.keyboard.press('Escape');await expect(page.locator('dialog')).toHaveCount(0);
});
test('mobile controls and loading failure preserve the exit',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.route('**/*.glb',route=>route.abort());
 await page.goto('http://localhost:5178');
 await page.getByRole('button',{name:'Ver trabajo: Remodelación de baño en La Comercial',exact:true}).click();
 await page.getByRole('button',{name:'Recorrer en 3D',exact:true}).click();
 await expect(page.locator('.tour-message[role=alert]')).toBeVisible({timeout:60000});
 await expect(page.getByRole('button',{name:'Avanzar',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Salir del recorrido'}).click();
 await expect(page.getByRole('button',{name:'Recorrer en 3D',exact:true})).toBeVisible();
});

test('mobile real scene fits viewport',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('http://localhost:5178');await page.getByRole('button',{name:'Ver trabajo: Remodelación de baño en La Comercial',exact:true}).click();await page.getByRole('button',{name:'Recorrer en 3D',exact:true}).click();await expect(page.locator('.tour-message')).toHaveCount(0,{timeout:60000});await page.waitForTimeout(1500);await expect(page.getByRole('button',{name:'Salir del recorrido'})).toBeInViewport();await expect(page.getByRole('button',{name:'Avanzar',exact:true})).toBeInViewport();await page.screenshot({path:'test-results/tour-mobile.png'});
});
for (const [title,model] of [['Remodelación de baño','bano-1-v1'],['Remodelación de baño 2','bano-2-v1']]) {
 test(`integrated bathroom: ${title}`,async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto('http://localhost:5178');
  await page.getByRole('button',{name:`Ver trabajo: ${title}`,exact:true}).click();
  const card=page.getByRole('button',{name:'Recorrer en 3D',exact:true});
  await expect(card.locator('img').first()).toHaveAttribute('src',`/tours/${model}-preview.png`);
  await card.click();await expect(page.locator('.tour-message')).toHaveCount(0,{timeout:90000});
  await expect(page.locator('canvas')).toBeVisible();await page.waitForTimeout(5000);
  await page.locator('canvas').screenshot({path:`test-results/${model}-preview.png`});
  await page.getByRole('button',{name:'Ducha',exact:true}).click();
  await expect(page.getByRole('status')).toContainText('aproximada');
  await page.getByRole('button',{name:'Salir del recorrido'}).click();await expect(card).toBeFocused();
  expect(errors).toEqual([]);
 });
}

