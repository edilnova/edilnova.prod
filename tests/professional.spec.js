import {test,expect} from "@playwright/test";
import {readFile} from "node:fs/promises";

const origin = "http://localhost:5178";

test("professional journeys remain inside test and the public navigation stays unchanged",async({page})=>{
  await page.goto(origin+"/");
  await expect(page.getByRole("navigation",{name:"Navegación principal"}).getByRole("link",{name:"Área profesional"})).toHaveCount(0);
  await page.goto(origin+"/test");
  const nav = page.getByRole("navigation",{name:"Navegación principal"});
  await nav.getByRole("link",{name:"Área profesional"}).click();
  await expect(page).toHaveURL(origin+"/test/area-profesional");
  await page.getByRole("link",{name:/01 \/ EMPRESAS/}).click();
  await expect(page.getByRole("heading",{level:1})).toHaveText("Un mismo contacto para sus necesidades edilicias.");
  await expect(page.getByRole("link",{name:"Ver presentación empresarial",exact:false}).first()).toHaveAttribute("target","_blank");
  const pdf = "/test/documentos/presentacion-empresarial-edilnova.pdf";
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

test("collaborator form validates specialties and prepares an explicit WhatsApp handoff",async({page})=>{
  const errors=[];page.on("pageerror",error=>errors.push(error.message));
  await page.goto(origin+"/test/colaboradores");
  await page.getByLabel("Nombre y apellido",{exact:true}).fill("Perfil de prueba");
  await page.getByLabel("Teléfono",{exact:true}).fill("099 123 456");
  await page.getByLabel("Correo electrónico",{exact:true}).fill("prueba@example.com");
  await page.getByLabel("Zona de trabajo",{exact:true}).fill("Montevideo");
  await page.getByLabel("Experiencia",{exact:true}).fill("Cinco años en mantenimiento");
  await page.getByLabel("Descripción de los servicios que ofrece",{exact:true}).fill("Reparaciones e instalaciones eléctricas.");
  await page.getByRole("button",{name:"Solicitar incorporación a la red",exact:true}).click();
  await expect(page.getByRole("alert")).toHaveText("Seleccione al menos una profesión o especialidad.");
  await page.getByRole("checkbox",{name:"Electricidad",exact:true}).check();
  await page.getByRole("checkbox",{name:"Mantenimiento edilicio",exact:true}).check();
  await page.getByRole("button",{name:"Solicitar incorporación a la red",exact:true}).click();
  await expect(page.getByRole("status")).toContainText("Todavía no se ha enviado");
  await page.getByText("Revisar el mensaje preparado",{exact:true}).click();
  await expect(page.getByText(/Especialidades: Electricidad, Mantenimiento edilicio/)).toBeVisible();
  // Prevent external contact during QA; inspect the actual URL produced by the button.
  await page.evaluate(()=>{window.openedContact=null;window.open=(url)=>{window.openedContact=url;return null;};});
  await page.getByRole("button",{name:"Continuar en WhatsApp",exact:false}).click();
  const url = new URL(await page.evaluate(()=>window.openedContact));
  expect(url.hostname).toBe("wa.me");
  expect(url.searchParams.get("text")).toContain("prueba@example.com");
  expect(url.searchParams.get("text")).toContain("Electricidad, Mantenimiento edilicio");
  expect(url.searchParams.get("text")).toContain("no implica una relación laboral");
  await page.getByLabel("Zona de trabajo",{exact:true}).fill("Ciudad de la Costa");
  await expect(page.getByRole("button",{name:/Continuar en WhatsApp/})).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("test pages fit mobile and desktop without horizontal overflow",async({page})=>{
  for(const width of [360,768,1440]) {
    await page.setViewportSize({width,height:900});
    for(const path of ["/test","/test/area-profesional","/test/empresas","/test/colaboradores"]) {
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
