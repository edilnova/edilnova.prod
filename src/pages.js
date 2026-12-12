import posts from "./content/posts.json";
import { services, matchesService, postCategories } from "./services";

export const slug = value => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const servicePath = name => "/servicios/" + slug(name);
export const locationOf = post => post.location === "La blanqueada" ? "La Blanqueada" : post.location;
export function projectTitle(post) {
  const location = locationOf(post);
  const title = post.title.replace(/^Remodelación de baño 2$/, "Remodelación de baño")
    .replace("De garage a vivienda", "De garaje a vivienda")
    .replace("Actualización de Ventanas en Cooperativa de vivienda. La Blanqueada", "Cambio de ventana en una cooperativa de La Blanqueada");
  return !location || title.toLowerCase().includes(location.toLowerCase()) ? title : title + " en " + location;
}
export const projectPath = post => "/trabajos/" + (post.slug || slug(projectTitle(post)));
export const resultPhoto = post => post.images.find(i => ["Después","Resultado"].includes(i.stage)) || post.images[0];
const details = {
  Sanitaria: "¿Hay una pérdida bajo la pileta o un desagüe que no funciona bien? Indíquenos dónde aparece el agua y si ocurre al usar una grifería. También cotizamos la renovación de cañerías y el cambio de tanques.",
  Electricidad: "Atendemos fallas en tomacorrientes, interruptores e iluminación. Para una reforma, podemos evaluar los puntos de luz y las tomas que necesita según la distribución de los ambientes.",
  "Mantenimiento edilicio": "Atendemos arreglos puntuales y trabajos de conservación en viviendas, comercios y espacios comunes. Si tiene varios pendientes, envíenos una lista por ambiente para cotizarlos en conjunto.",
  Pintura: "Preparamos y pintamos paredes y cielorrasos. Para evaluar el trabajo, nos sirve conocer las medidas aproximadas, el estado de la pintura y si hay manchas o desprendimientos.",
  Impermeabilización: "Evaluamos filtraciones en azoteas y problemas de humedad. Cuéntenos si las manchas aparecen después de la lluvia y en qué ambiente se ven. Una foto de la zona afectada ayuda a preparar la visita.",
  Yeso: "Construimos tabiques y cielorrasos de yeso para dividir ambientes o renovar terminaciones. Indíquenos el ancho, la altura y si la nueva división llevará puertas o instalaciones eléctricas.",
  Reformas: "Coordinamos los trabajos de sanitaria, electricidad, albañilería y terminaciones según el proyecto. Podemos partir de una idea o de un plano y, cuando corresponde, preparar una visualización digital.",
  Carpintería: "Ajustamos puertas que rozan, reparamos muebles e instalamos elementos de madera. Envíenos una foto general y otra del herraje, marco o sector dañado para evaluar el arreglo.",
  Revestimiento: "Colocamos y renovamos pisos y revestimientos de pared. Para cotizar, indíquenos la superficie aproximada, si hay piezas que retirar y qué material le gustaría colocar.",
  Albañilería: "Realizamos muros, revoques y contrapisos. Podemos evaluar desde una reparación localizada hasta la preparación de una superficie para colocar nuevos pisos o revestimientos.",
  "Reformas de baños": "Renovamos baños combinando sanitaria, electricidad, revestimientos y mobiliario. Cuéntenos si quiere mantener la distribución o cambiar de lugar la ducha, la bacha o el inodoro.",
  "Reformas de cocinas": "Planificamos la renovación de revestimientos, mobiliario e instalaciones según el uso de su cocina. Una foto y las medidas de las paredes nos ayudan a evaluar la distribución.",
};
export const servicePages = Object.entries(details).map(([name, text]) => {
  const room = name === "Reformas de baños" ? /baño/i : name === "Reformas de cocinas" ? /cocina/i : null;
  return {name, text, path:servicePath(name), title:name + " en Montevideo",
    description:(services.find(s=>s.name===name)?.description || text.split(". ")[0]+".") + " Cotización sin cargo en Montevideo. Consulte a EDILNOVA.",
    projects:posts.filter(p=>room ? room.test(p.title) && matchesService(postCategories(p),"Reformas") : matchesService(postCategories(p),name))};
});
export const projects = posts.map(post => {
  const summary = post.caption?.replace(/, realizando revestimientos en porcelanato$/, "") || "Vea las fotografías de este trabajo de EDILNOVA y consulte por un proyecto similar.";
  return {
  summary,
  path:projectPath(post), post, title:projectTitle(post),
  description:projectTitle(post) + ". " + summary,
  };
});
export const pages = [
  {path:"/", title:"Reparaciones y reformas en Montevideo"},
  {path:"/garantias", title:"Política de garantía", description:"Consulte los plazos de garantía por servicio, las condiciones de cobertura y cómo solicitar asistencia en EDILNOVA."},
  ...servicePages, ...projects,
];
export function route(path) {
  const clean = path.replace(/\.html$|\/$/, "") || "/";
  const base = /^\/test(\/|$)/.test(clean) ? "/test" : "";
  const local = clean.slice(base.length) || "/";
  return {base, page:pages.find(p=>p.path===local)};
}
