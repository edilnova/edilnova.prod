import {test,expect} from "@playwright/test";
import {readFile} from "node:fs/promises";

const origin = "http://localhost:5178";

test("professional journeys are available in production and test",async({page})=>{
  await page.goto(origin+"/");
  await expect(page.getByRole("navigation",{name:"Navegación principal"}).getByRole("link",{name:"Área profesional"})).toHaveCount(1);
  await page.goto(origin+"/test");
  const nav = page.getByRole("navigation",{name:"Navegación principal"});
  await nav.getByRole("link",{name:"Área profesional"}).click();
  await expect(page).toHaveURL(origin+"/test/area-profesional");
  await page.getByRole("link",{name:/01 \/ EMPRESAS/}).click();
  await expect(page.getByRole("heading",{level:1})).toHaveText("Un mismo contacto para sus necesidades edilicias.");
  await expect(page.getByRole("link",{name:"Ver presentación empresarial",exact:false}).first()).toHaveAttribute("target","_blank");
  const pdf = "/documentos/presentacion-empresarial-edilnova.pdf";
  const response = await page.request.get(origin+pdf);
  expect(response.headers()["content-type"]).toContain("application/pdf");
  expect((await response.body()).equals(await readFile("public"+pdf))).toBe(true);
  const download = page.waitForEvent("download");
  await page.getByRole("link",{name:/Descargar presentación empresarial/}).first().click();
  expect((await download).suggestedFilename()).toBe("EDILNOVA-presentacion-empresarial.pdf");
  await page.getByRole("contentinfo").getByRole("link",{name:"Red de colaboradores"}).click();
  await expect(page).toHaveURL(origin+"/test/colaboradores");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content","noindex,nofollow");
});

test("email form stays disabled when the server is not configured",async({page})=>{
  await page.route('**/api/colaboradores',route=>route.fulfill({json:{enabled:false}}));
  await page.goto(origin+'/colaboradores');
  await expect(page.getByRole('button',{name:'Enviar presentaci\u00f3n por correo'})).toBeDisabled();
  await expect(page.getByRole('status')).toContainText('todav\u00eda no est\u00e1 habilitado');
  await expect(page.getByRole('button',{name:/Continuar en WhatsApp/})).toHaveCount(0);
});

test("email UI validates, retains fields on failure and confirms only an accepted response (mock providers)",async({page})=>{
  const errors=[],submissions=[];let fail=true;
  page.on('pageerror',error=>errors.push(error.message));
  await page.route('https://challenges.cloudflare.com/turnstile/v0/api.js*',route=>route.fulfill({contentType:'application/javascript',body:`window.turnstile={render:(node,options)=>{queueMicrotask(()=>options.callback('mock-token'));return 'mock-widget';},reset:()=>{},remove:()=>{}};`}));
  await page.route('**/api/colaboradores',async route=>{
    if(route.request().method()==='GET')return route.fulfill({json:{enabled:true,siteKey:'mock-site-key'}});
    submissions.push(route.request().postDataJSON());
    return route.fulfill({status:fail?502:200,json:fail?{error:'Servicio temporalmente no disponible.'}:{ok:true}});
  });
  await page.goto(origin+'/colaboradores');
  await page.getByLabel('Nombre y apellido o nombre de la empresa',{exact:true}).fill('Perfil de prueba');
  await page.getByLabel('Tel\u00e9fono',{exact:true}).fill('099123456');
  await page.getByLabel('Correo electr\u00f3nico',{exact:true}).fill('prueba@example.com');
  await page.getByLabel('Zona de trabajo',{exact:true}).fill('Montevideo');
  await page.getByLabel('Experiencia',{exact:true}).fill('Cinco a\u00f1os en mantenimiento');
  await page.getByLabel('Descripci\u00f3n de los servicios que ofrece',{exact:true}).fill('Reparaciones el\u00e9ctricas.');
  await page.getByRole('button',{name:'Enviar presentaci\u00f3n por correo'}).click();
  await expect(page.getByRole('alert')).toContainText('Seleccione al menos una');
  await page.getByRole('checkbox',{name:'Electricidad',exact:true}).check();
  await page.getByRole('checkbox',{name:'Mantenimiento edilicio',exact:true}).check();
  await page.getByRole('button',{name:'Enviar presentaci\u00f3n por correo'}).click();
  await expect(page.getByRole('alert')).toContainText('Servicio temporalmente no disponible.');
  await expect(page.getByLabel('Zona de trabajo',{exact:true})).toHaveValue('Montevideo');
  await expect(page.getByRole('heading',{name:'Presentaci\u00f3n enviada',exact:true})).toHaveCount(0);
  // After a failure the challenge must be renewed. Reload only in this isolated mock test.
  await page.reload();fail=false;
  await page.getByLabel('Nombre y apellido o nombre de la empresa',{exact:true}).fill('Perfil de prueba');
  await page.getByLabel('Tel\u00e9fono',{exact:true}).fill('099123456');
  await page.getByLabel('Correo electr\u00f3nico',{exact:true}).fill('prueba@example.com');
  await page.getByLabel('Zona de trabajo',{exact:true}).fill('Montevideo');
  await page.getByLabel('Experiencia',{exact:true}).fill('Cinco a\u00f1os en mantenimiento');
  await page.getByLabel('Descripci\u00f3n de los servicios que ofrece',{exact:true}).fill('Reparaciones el\u00e9ctricas.');
  await page.getByRole('checkbox',{name:'Electricidad',exact:true}).check();
  await page.getByRole('checkbox',{name:'Mantenimiento edilicio',exact:true}).check();
  await page.getByRole('button',{name:'Enviar presentaci\u00f3n por correo'}).click();
  await expect(page.getByRole('heading',{name:'Presentaci\u00f3n enviada',exact:true})).toBeVisible();
  expect(submissions).toHaveLength(2);expect(submissions[1].specialties).toEqual(['Electricidad','Mantenimiento edilicio']);
  await expect(page.getByRole('button',{name:'Presentaci\u00f3n enviada',exact:true})).toBeDisabled();
  expect(errors).toEqual([]);
});

test("test pages fit mobile and desktop without horizontal overflow",async({page})=>{
  for(const width of [360,768,1440]) {
    await page.setViewportSize({width,height:900});
    for(const path of ["/","/area-profesional","/empresas","/colaboradores","/test/colaboradores"]) {
      await page.goto(origin+path);
      await expect(page.getByRole("navigation",{name:"Navegación principal"}).getByRole("link",{name:"Área profesional"})).toBeVisible();
      const dimensions = await page.evaluate(()=>({client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
      expect(dimensions.scroll,path+" at "+width).toBeLessThanOrEqual(dimensions.client);
    }
  }
  await page.goto(origin+"/test/empresas");
  await page.screenshot({path:"../work/professional-area/companies-desktop.png",fullPage:true});
  await page.setViewportSize({width:390,height:844});
  await page.goto(origin+"/test/colaboradores");
  await page.screenshot({path:"../work/professional-area/collaborators-mobile.png",fullPage:true});
});
