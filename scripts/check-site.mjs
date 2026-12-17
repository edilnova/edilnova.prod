import assert from "node:assert/strict";
import { readFile, readdir, access } from "node:fs/promises";
import {professionalPages, professionalPdf} from "../src/professional.js";
const html = await readFile("dist/index.html", "utf8");
const warranty = await readFile("dist/garantias.html", "utf8");
assert.equal((warranty.match(/<h1[ >]/g) || []).length, 1);
assert.match(warranty, /<title>Política de garantía \| EDILNOVA<\/title>/);
assert.match(
  warranty,
  /rel="canonical" href="https:\/\/edilnova\.uy\/garantias"/,
);
assert.match(warranty, /href="\/#contacto"/);
assert.ok((html.match(/href="\/garantias"/g) || []).length >= 3);
assert.ok(!html.includes('id="garantia-title"'));
assert.match(
  await readFile("dist/sitemap.xml", "utf8"),
  /<loc>https:\/\/edilnova\.uy\/garantias<\/loc>/,
);
assert.match(html, /<link rel="canonical" href="https:\/\/edilnova\.uy\/"/);
assert.equal((html.match(/<h1[ >]/g) || []).length, 1);
assert.match(html, /Cotizaciones|COTIZACIONES/);
assert.match(html, /og:image:width" content="1200"/);
assert.match(html, /twitter:card" content="summary_large_image"/);
const schema = JSON.parse(
  html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1],
);
assert.equal(schema.url, "https://edilnova.uy/");
const robots = await readFile("dist/robots.txt", "utf8");
const preview =
  process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production";
assert.ok(
  preview
    ? robots.includes("Disallow: /")
    : robots.includes("Sitemap: https://edilnova.uy/sitemap.xml"),
);
assert.ok(
  html.includes(
    preview ? "noindex,nofollow" : "index,follow,max-image-preview:large",
  ),
);
assert.match(
  await readFile("dist/sitemap.xml", "utf8"),
  /<loc>https:\/\/edilnova\.uy\/<\/loc>/,
);
for (const asset of [
  "favicon.svg",
  "favicon.ico",
  "apple-touch-icon.png",
  "icon-192.png",
  "icon-512.png",
  "site.webmanifest",
  "images/edilnova-compartir.jpg",
  "images/portada-buceo.webp",
  "404.html",
])
  await access("dist/" + asset);
const sitemap = await readFile("dist/sitemap.xml", "utf8");
assert.ok(!sitemap.includes("/test"));
const paths = new Set([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname));
const testPaths = new Set(professionalPages.map(page=>page.path));
const posts = JSON.parse(await readFile("src/content/posts.json","utf8"));
assert.equal([...paths].filter(path=>path.startsWith("/trabajos/")).length,posts.length);
assert.ok(paths.has("/servicios/reformas-de-banos"));
let published = "";
for (const path of paths) {
  for (const base of ["","/test"]) {
    const route = path === "/" ? base || "/" : base + path;
    const page = await readFile("dist"+(route==="/" ? "/index" : route)+".html","utf8");
    published += page;
    assert.equal((page.match(/<h1[ >]/g)||[]).length,1,route);
    assert.ok(page.includes('rel="canonical" href="https://edilnova.uy'+route+'"'),route);
    assert.ok(page.includes('name="robots" content="'+(base||preview?"noindex,nofollow":"index,follow,max-image-preview:large")+'"'),route);
    for (const link of page.matchAll(/<a\b[^>]*href="(\/[^"#]*)/g)) {
      const href = link[1];
      assert.equal(/^\/test(\/|$)/.test(href),!!base,route+" -> "+href);
      assert.ok(paths.has(href.slice(base.length)||"/") || (base && testPaths.has(href.slice(base.length))),href);
    }
    for (const data of page.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) JSON.parse(data[1]);
  }
}
for (const path of testPaths) {
  assert.ok(!paths.has(path));
  await assert.rejects(access("dist"+path+".html"));
  const page = await readFile("dist/test"+path+".html","utf8");
  published += page;
  assert.equal((page.match(/<h1[ >]/g)||[]).length,1);
  assert.ok(page.includes('name="robots" content="noindex,nofollow"'));
  assert.ok(page.includes('rel="canonical" href="https://edilnova.uy/test'+path+'"'));
  for (const link of page.matchAll(/<a\b[^>]*href="(\/[^"#]*)/g)) {
    const href = link[1];
    assert.ok(href.startsWith("/test"),href);
    assert.ok(href===professionalPdf || paths.has(href.slice(5)||"/") || testPaths.has(href.slice(5)),href);
  }
}
assert.equal((await readFile("dist"+professionalPdf)).subarray(0,5).toString(),"%PDF-");
await access("dist/test/images/presentacion-empresarial.webp");
for (const file of await readdir("dist/assets"))
  published += await readFile("dist/assets/" + file, "utf8");
for (const contact of [
  "59899292463",
  "+099 292 463",
  "edilnova.uy@gmail.com",
  "José Fernando Escobal Rizzo",
])
  assert.ok(
    !published.includes(contact),
    "Contacto expuesto en archivos publicados",
  );
const manifest = JSON.parse(await readFile("dist/site.webmanifest", "utf8"));
assert.equal(manifest.icons.length, 2);
console.log(
  "Verificados: SEO, HTML inicial, metadatos sociales, indexación, iconos y contactos ofuscados.",
);
