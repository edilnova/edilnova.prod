import React, {useEffect, useState} from "react";
import {projects, servicePages, projectTitle, projectPath, resultPhoto, locationOf} from "../pages";
import {services} from "../services";
import {ContactAction, ContactValue} from "./ProtectedContact";
import {ProjectDialog, ProjectGrid} from "./Portfolio";
import ServiceIcon from "./ServiceIcon";
import s from "./Pages.module.css";

function Gallery({items, base}) {
  return <div className={s.gallery}>{items.map(p=>
    <a key={p.id} href={base+projectPath(p)}>
      <img loading="lazy" src={resultPhoto(p)?.src} alt={resultPhoto(p)?.alt || projectTitle(p)}/>
      <small>{locationOf(p)}</small><strong>{projectTitle(p)}</strong>
    </a>)}</div>;
}

function Quote({subject, children="Cotizar por WhatsApp", className="btn"}) {
  return <ContactAction className={className} message={"Hola, quisiera solicitar una cotización sin cargo para " + subject + ". Mi barrio es ____. ¿Puedo enviarles fotos?"}>{children}</ContactAction>;
}

function Tour({post}) {
  const [open,setOpen] = useState(false);
  return <div className={s.tour}>
    <img src={post.virtualTour.preview} alt="Vista del baño de La Comercial en 3D" loading="lazy"/>
    <div><p className="eyebrow">LA COMERCIAL</p><h2>Recorra el baño en 3D</h2>
    <p>Explore la distribución de la ducha, el mueble y los artefactos. Cuando el proyecto lo requiere, podemos preparar una vista digital antes de comenzar la obra.</p>
    <button className="btn" onClick={()=>setOpen(true)}>Entrar al recorrido</button></div>
    {open && <ProjectDialog post={post} startTour onClose={()=>setOpen(false)}/>}
  </div>;
}

const tour = projects.find(p=>p.post.virtualTour)?.post;
const kitchen = projects.find(p=>/cocina/i.test(p.title))?.post;
const featured = [tour, kitchen, projects.find(p=>/azotea/i.test(p.title))?.post].filter(Boolean);
export const heroImage = resultPhoto(kitchen || featured[0] || {images:[]})?.src || "/images/portada-edilnova-limpia.webp";

export function HomeIntro({base}) {
  return <>
    <section id="inicio" className={s.hero}>
      <img src={heroImage} alt={kitchen ? projectTitle(kitchen) : "Obra de EDILNOVA"} fetchPriority="high"/>
      <div className="wrap">
        <p className="eyebrow">EDILNOVA · MONTEVIDEO</p>
        <h1>Reparaciones y reformas en Montevideo</h1>
        <p>Desde una pérdida de agua hasta la renovación completa de su hogar. Cuéntenos qué necesita y en qué barrio está.</p>
        <div className={s.actions}><Quote subject="un trabajo en mi hogar">Pedir presupuesto por WhatsApp</Quote><a href="#destacados">Ver trabajos realizados</a></div>
      </div>
    </section>
    {base && <div className={"wrap "+s.perks}><span>Diagnóstico sin cargo</span><span>Presupuesto detallado</span><a href={base+"/garantias"}>Garantía escrita según el servicio</a></div>}
    <section className={"wrap "+s.block} id="destacados">
      <p className="eyebrow">OBRAS DESTACADAS</p><h2>Del antes al <em>después</em></h2>
      <ProjectGrid items={featured} base={base} featured/>
    </section>
  </>;
}

export function Proposal({base}) {
  return <>
    <section id="servicios" className={"wrap "+s.block}>
      <p className="eyebrow">SERVICIOS</p><h2>¿Qué necesita resolver?</h2>
      <div className={s.services}>{services.map(item=>
        <a key={item.name} href={base+servicePages.find(p=>p.name===item.name).path}>
          <ServiceIcon name={item.name}/>{item.name}
        </a>)}</div>
      {tour && <Tour post={tour}/>}
    </section>
    <section className={"wrap "+s.block} id="consulta">
      <p className="eyebrow">CÓMO TRABAJAMOS</p><h2>De la consulta a la entrega</h2>
      <ol className={s.steps}>{[
        ["Consulta","Envíenos fotos, su barrio y una descripción del problema."],
        ["Evaluación","Coordinamos el diagnóstico sin cargo y revisamos las alternativas."],
        ["Presupuesto","Detallamos los trabajos, los materiales y sus costos antes de empezar."],
        ["Entrega","Revisamos el resultado y entregamos la garantía según el servicio contratado."]
      ].map(([name,body])=><li key={name}><strong>{name}</strong><p>{body}</p></li>)}</ol>
      <Quote subject="una reparación o reforma"/>
    </section>
  </>;
}
export function Questions({base}) {
  return <section className={"wrap "+s.block}>
    <p className="eyebrow">SOBRE EDILNOVA</p>
    <h2>Antes de contratar</h2>
    <p><ContactValue field="name"/>, técnico de mantenimiento edilicio en Jacinto Vera, Montevideo. Trabajamos en hogares, edificios y comercios.</p>
    <details><summary>¿Cuánto cuesta pedir un presupuesto?</summary><p>La cotización y el diagnóstico son sin cargo. El presupuesto detalla el trabajo y los materiales.</p></details>
    <details><summary>¿Hacen reparaciones pequeñas?</summary><p>Sí. Puede consultarnos por una pérdida, un tomacorriente o una puerta que no cierra. Envíenos una foto y su barrio.</p></details>
    <details><summary>¿Qué garantía tiene mi trabajo?</summary><p>La cobertura depende del servicio y figura en el certificado individual. <a href={base+"/garantias"}>Consultar plazos y condiciones</a></p></details>
  </section>;
}
export function FloatingQuote() {
  const [visible,setVisible] = useState(false);
  useEffect(()=>{
    const hero = document.getElementById("inicio");
    if (!hero) { setVisible(true); return; }
    const observer = new IntersectionObserver(([entry])=>setVisible(!entry.isIntersecting));
    observer.observe(hero);
    return ()=>observer.disconnect();
  },[]);
  return visible && <Quote className={"btn "+s.float} subject="una reparación o reforma"/>;
}

export function Detail({page, base}) {
  const [open,setOpen] = useState(false);
  const {post,projects:items}=page;
  const related = servicePages.filter(p=>post ? p.projects.includes(post) : page.name==="Reformas" ? p.name.startsWith("Reformas de") : p.name==="Reformas");
  return <article className={"wrap "+s.block}>
    <nav className={s.links} aria-label="Ruta de navegación"><a href={base||"/"}>Inicio</a> / <a href={(base||"/")+(post?"#trabajos":"#servicios")}>{post?"Trabajos":"Servicios"}</a></nav>
    <h1>{page.title}</h1>
    <p className={s.lead}>{post ? page.summary : page.text}</p>
    <div className={s.actions}>
      <Quote subject={post?"un trabajo similar a «"+page.title+"»":page.name.toLowerCase()}/>
      <a href={base+"/garantias"}>Consultar garantía</a>
    </div>
    {post && <>
      <h2>Fotos del trabajo</h2>
      <div className={s.gallery}>{post.images.map((im,i)=><figure key={i}>
        <img src={im.src} loading={i<2?"eager":"lazy"} alt={im.alt || page.title}/>
        <figcaption>{im.stage}</figcaption>
      </figure>)}</div>
      <button className="btn" onClick={()=>setOpen(true)}>Abrir galería{post.videos?.length?" y videos":""}</button>
      {open && <ProjectDialog post={post} onClose={()=>setOpen(false)}/>}
    </>}
    {items?.length>0 && <><h2>Trabajos realizados</h2><Gallery items={items} base={base}/></>}
    {(post?.virtualTour || (tour && items?.includes(tour) && page.name==="Reformas de baños")) && <Tour post={post || tour}/>}
    {related.length>0 && <><h2>Servicios relacionados</h2><div className={s.links}>{related.map(p=><a key={p.path} href={base+p.path}>{p.name}</a>)}</div></>}
  </article>;
}
