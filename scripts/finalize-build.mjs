import { readFile, writeFile } from "node:fs/promises";
import { createServer } from "vite";
import React from "react";
import { renderToString } from "react-dom/server";
const server = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
});
try {
  const { default: App } = await server.ssrLoadModule("/src/App.jsx");
  const template = await readFile("dist/index.html", "utf8");
  for (const path of ["/", "/garantias"]) {
    const content = renderToString(React.createElement(App, { path }));
    let html = template;
    if (path === "/garantias") {
      const title = "Política de garantía | EDILNOVA";
      const description =
        "Consulte los plazos de garantía por servicio, coberturas, condiciones y cómo solicitar asistencia. Garantías escritas de hasta 10 años según el servicio contratado.";
      html = html
        .replace(/<title>.*?<\/title>/s, `<title>${title}</title>`)
        .replace(
          /(<meta\s+(?:name|property)="(?:description|og:description|twitter:description)"\s+content=")[^"]*(")/g,
          `$1${description}$2`,
        )
        .replace(
          /(<meta\s+(?:name|property)="(?:og:title|twitter:title)"\s+content=")[^"]*(")/g,
          `$1${title}$2`,
        )
        .replace(
          'rel="canonical" href="https://edilnova.uy/"',
          'rel="canonical" href="https://edilnova.uy/garantias"',
        )
        .replace(
          'property="og:url" content="https://edilnova.uy/"',
          'property="og:url" content="https://edilnova.uy/garantias"',
        );
    }
    html = html.replace(
      '<div id="root"></div>',
      '<div id="root">' + content + "</div>",
    );
    if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") {
      html = html.replace(
        'content="index,follow,max-image-preview:large"',
        'content="noindex,nofollow"',
      );
      await writeFile("dist/robots.txt", "User-agent: *\nDisallow: /\n");
    }
    await writeFile(
      path === "/" ? "dist/index.html" : "dist/garantias.html",
      html,
    );
  }
  console.log("HTML inicial generado; metadatos y contactos protegidos.");
} finally {
  await server.close();
}
