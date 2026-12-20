# EDILNOVA — portfolio en React

Sitio público estático con React y Vite. Los estilos están separados en estilos globales y CSS Modules para el portfolio y las secciones institucionales. Conserva servicios, contacto e identidad visual de la web original.

## Desarrollo

Desde esta carpeta:

```sh
npm install
npm run dev
```

Abrir la dirección que indique Vite. Para compilar: `npm run build`. Para revisar la compilación: `npm run preview`.

## Publicaciones

El editor de `../edilnova_localEditor` agrega publicaciones a `src/content/posts.json` y fotos a `public/uploads/`. El portfolio muestra filtros por categoría, trabajos ordenados por fecha y un detalle con galería. No incluye ejemplos ficticios.

El sitio público no tiene servidor de administración, login ni base de datos. El JSON se incorpora al compilar. Guardar una publicación en el editor no modifica el sitio ya desplegado.

## Vercel

1. Subir esta carpeta y su contenido a un repositorio. Si el repositorio contiene ambas carpetas, seleccionar **Root Directory: edilnova_prod**.
2. Seleccionar Vite y Node.js **24.x**. `vercel.json` declara instalación `npm ci`, Build Command `npm run build` y Output Directory `dist`. No se necesitan variables de entorno.
3. Después de cargar trabajos en el editor, incluir **el JSON y todas las fotos nuevas** en el commit y hacer push. El siguiente deploy incorporará los cambios.

El editor local no debe incluirse como aplicación en Vercel. No se realizó ningún deploy desde este cambio.

## Organización

- `src/components/Institutional.jsx`: cabecera, presentación, servicios, nosotros, contacto y pie.
- `src/components/Portfolio.jsx`: filtros, tarjetas y galería de trabajos.
- `src/components/Portfolio.module.css`: estilos del portfolio.
- `src/styles/Institutional.module.css`: estilos de las secciones originales.
- `src/styles/global.css`: tipografía, variables y elementos compartidos.
- `src/content/posts.json`: publicaciones.
- `public/uploads/`: fotografías locales para el deploy.

Contacto conservado: 099 292 463 / edilnova.uy@gmail.com.

## Deploy desde la terminal (alternativa)

Desde `edilnova_prod`, ejecutar `npx vercel` para vincular el proyecto y generar una vista previa. Una vez revisada, ejecutar `npx vercel --prod` para publicar en producción. Si Vercel pregunta la carpeta del código durante la vinculación desde esta carpeta, usar `./`.

Esta carpeta aún no está vinculada a un proyecto de Vercel. Para despliegues automáticos, conectar el repositorio desde el panel de Vercel. Si se sube únicamente el contenido de `edilnova_prod`, usar Root Directory `./`; si se suben ambas carpetas, usar `edilnova_prod`.

## Diseño y especialidades

Cabecera compacta, paleta naranja y azul oscuro, siete servicios enlazados al filtro del portfolio. El detalle organiza las fotografías por Antes, Durante, Después y Fotos según lo cargado en el editor. Las categorías anteriores combinadas siguen siendo visibles mediante sus especialidades correspondientes.

## Contactos y consulta de reparación

La sección principal presenta el diagnóstico, el detalle de trabajos y una cotización clara para reparaciones, reformas y mantenimiento. Como propuesta complementaria, la consulta de $600 UYU se ofrece cuando el operario considera que el cliente puede resolver la reparación siguiendo sus indicaciones. Si el cliente aplica lo indicado y no logra solucionarlo, el operario resuelve sin cargo adicional por el servicio; los materiales se cobran aparte.

Los contactos se mantienen ofuscados en el JavaScript público, sin números, nombres personales ni direcciones de correo en limpio en los archivos compilados. Se decodifican al renderizar, por lo que el visitante los ve normalmente sin tener que revelarlos. Los botones de WhatsApp, teléfono y correo construyen su destino al pulsarlos. Esto dificulta recolectores de código fuente; un bot que ejecute JavaScript puede leer los datos del DOM renderizado o decodificar el paquete. No se usa cifrado ni se requiere CAPTCHA o login.

## Antes y después

Las nuevas publicaciones tienen tipo repair (Reparación) o remodel (Remodelación), título y caption opcional de hasta 160 caracteres. Las tarjetas priorizan una comparación Antes/Después y el detalle muestra las fotos restantes y, si existen, fotos del proceso. Se puede filtrar por tipo y especialidad. Las publicaciones anteriores sin tipo o sin ambas etapas siguen disponibles bajo Todos los trabajos, sin inventar fotografías ni clasificaciones. El contenido anterior se conserva en el JSON.

## SEO, iconos y vistas previas

Dominio principal: https://edilnova.uy/. El HTML incluye canonical, Open Graph, tarjeta social de imagen grande y datos estructurados de servicios en Montevideo, sin datos de contacto personales. La imagen social local es de 1200 × 630. Incluye favicon SVG e ICO, iconos PNG, apple-touch-icon y manifest.

El build genera HTML inicial con React y luego lo hidrata en el navegador. Los contactos permanecen ofuscados en los archivos; se muestran normalmente tras la carga. Los buscadores reciben el contenido institucional sin depender de ejecutar JavaScript.

robots.txt permite indexar producción y anuncia sitemap.xml. En Vercel, las compilaciones con VERCEL_ENV distinto de production emiten noindex y bloquean el rastreo. No se agregan al sitemap anclas ni páginas de proyectos inexistentes. Hay una página 404 propia.

Verificación: npm run build y npm run check:site. Antes de publicar, configurar edilnova.uy como dominio de producción en Vercel, sus registros DNS y la redirección del dominio alternativo www hacia el principal desde el panel. Tras publicar, enviar https://edilnova.uy/sitemap.xml en Google Search Console. Los cambios en vistas previas pueden tardar en aparecer por la caché de cada plataforma. Estas acciones de dominio e indexación requieren acceso a esas cuentas y no se ejecutan desde el build.

La galería de cada proyecto permite ampliar las fotografías y navegar entre ellas con los botones Anterior/Siguiente o las flechas del teclado. Escape vuelve al trabajo; desde el trabajo, cierra el detalle. Las fotos se muestran completas en la vista ampliada. Los ajustes del editor local se incorporan al próximo deploy, sin procesamiento adicional en producción.

El visor mantiene el encabezado, el cierre y las flechas siempre dentro de la pantalla. Incluye miniaturas, contador, accesos por teclado y deslizamiento horizontal en la imagen. Las tarjetas se pueden abrir desde la comparación, el título o la flecha.

## Área profesional

Disponible en `/area-profesional`, `/empresas` y `/colaboradores`, con accesos en encabezado, pie y después del portfolio. Las mismas páginas bajo `/test` siguen disponibles y sin indexar. La presentación empresarial está en `public/documentos/` y su miniatura en `public/images/`.

El formulario de correo público utiliza `/api/colaboradores`; las pruebas usan `/test/api/colaboradores`. Gmail API y OAuth conceden solo `gmail.send`. Turnstile valida `collaborator_prod` o `collaborator_test` según el endpoint, y Redis separa límites y duplicados por entorno. No se incluyen credenciales en los archivos publicados.

**El envío permanece deshabilitado por defecto.** Por compatibilidad con la configuración existente, las variables siguen llamándose `TEST_COLLABORATORS_ENABLED` y `TEST_FORM_ORIGIN`. Mantenga la primera en `false` hasta configurar y probar los servicios. La guía completa está en [Gmail OAuth](docs/GMAIL-OAUTH-TEST.md).

Verificación: `npm run test:mail`, `npm run build`, `npm run check:site`. Los tests de correo simulan los proveedores y no envían mensajes reales.

## Solicitudes de garantía

`/garantias` incorpora un formulario de asistencia por correo, con número de cotización o certificado, dirección del trabajo y descripción del inconveniente. No confirma cobertura automáticamente ni admite adjuntos. Se conserva el contacto por WhatsApp como alternativa.

Usa `/api/garantias` y `/test/api/garantias`, las mismas credenciales Gmail/Turnstile/Redis y el mismo interruptor `TEST_COLLABORATORS_ENABLED`. No requiere variables nuevas. Las acciones Turnstile son `warranty_prod` y `warranty_test`; cada endpoint comprueba su propia página y acción. Los identificadores de solicitudes se separan por formulario y entorno, mientras que los límites de 5 intentos por IP/hora y 50 diarios se comparten entre ambos formularios. Una vez desplegado con el interruptor activo, el formulario de garantía también queda habilitado.
