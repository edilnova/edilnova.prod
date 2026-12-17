import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { createServer } from "vite";
import React from "react";
import { renderToString } from "react-dom/server";

const origin = "https://edilnova.uy";
const staging = process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production";
const escape = value => value.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const server = await createServer({server:{middlewareMode:true},appType:"custom"});
try {
  const {default:App} = await server.ssrLoadModule("/src/App.jsx");
  const {pages,resultPhoto} = await server.ssrLoadModule("/src/pages.js");
  const {professionalPages} = await server.ssrLoadModule("/src/professional.js");
  const template = await readFile("dist/index.html","utf8");
  const paths = new Set();
  for (const page of [...pages,...professionalPages]) {
    const testOnly = professionalPages.some(item=>item.path===page.path);
    if ((!testOnly && paths.has(page.path)) || !/^\/[a-z0-9/-]*$/.test(page.path)) throw Error("Ruta inválida o duplicada: "+page.path);
    if (!testOnly) paths.add(page.path);
    for (const base of (testOnly ? ["/test"] : ["", "/test"])) {
      const path = base && page.path === "/" ? base : base + page.path;
      const url = origin + path;
      let html = template.replace('rel="canonical" href="https://edilnova.uy/"','rel="canonical" href="'+url+'"')
        .replace('property="og:url" content="https://edilnova.uy/"','property="og:url" content="'+url+'"');
      if (page.path !== "/") {
        const title = escape(page.title+" | EDILNOVA");
        html = html.replace(/<title>.*?<\/title>/s,()=>"<title>"+title+"</title>")
          .replace(/(<meta\s+(?:name|property)="(?:description|og:description|twitter:description)"\s+content=")[^"]*"/g,(_,prefix)=>prefix+escape(page.description)+'"')
          .replace(/(<meta\s+(?:name|property)="(?:og:title|twitter:title)"\s+content=")[^"]*"/g,(_,prefix)=>prefix+title+'"')
          .replace(/<link\s+rel="preload"[^>]*>/g,"");
      }
      if (base || staging) html = html.replace("index,follow,max-image-preview:large","noindex,nofollow");
      if (page.name || page.post) {
        const image = page.post && resultPhoto(page.post)?.src;
        const entity = {
          "@context":"https://schema.org", "@type":page.post?"Article":"Service",
          url, name:page.title, description:page.description,
          ...(page.post ? {headline:page.title,author:{"@id":origin+"/#empresa"},image:image?origin+image:undefined}
            : {serviceType:page.name, areaServed:"Montevideo",provider:{"@id":origin+"/#empresa"}})
        };
        if (image) html = html.replace(/(<meta\s+(?:name|property)="(?:og:image|og:image:secure_url|twitter:image)"\s+content=")[^"]*"/g,(_,prefix)=>prefix+escape(origin+image)+'"')
          .replace(/<meta\s+property="og:image:(width|height|type)"[^>]*>/g,"")
          .replace(/(<meta\s+property="og:image:alt"\s+content=")[^"]*"/,(_,prefix)=>prefix+escape(page.title)+'"');
        html = html.replace("</head>",()=>'<script type="application/ld+json">'+JSON.stringify(entity).replaceAll("<","\\u003c")+"</script></head>");
      }
      const content = renderToString(React.createElement(App,{path}));
      html = html.replace('<div id="root"></div>',()=>'<div id="root">'+content+'</div>');
      const file = "dist"+(path==="/"?"/index":path)+".html";
      await mkdir(dirname(file),{recursive:true});
      await writeFile(file,html);
    }
  }
  const urls = [...paths].map(path=>"  <url><loc>"+origin+path+"</loc></url>");
  await writeFile("dist/sitemap.xml",['<?xml version="1.0" encoding="UTF-8"?>','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',...urls,"</urlset>",""].join("\n"));
  if (staging) await writeFile("dist/robots.txt","User-agent: *\nDisallow: /\n");
  console.log(paths.size+" páginas públicas y sus versiones de prueba generadas.");
} finally {
  await server.close();
}
