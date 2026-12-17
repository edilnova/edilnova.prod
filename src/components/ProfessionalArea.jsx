import React, {useRef, useState} from "react";
import {ContactAction} from "./ProtectedContact";
import {ProjectGrid} from "./Portfolio";
import {projects} from "../pages";
import {services} from "../services";
import {collaboratorMessage, professionalPdf} from "../professional";
import s from "./ProfessionalArea.module.css";

export function ProfessionalInvitation() {
  return <aside className={s.invitation} aria-labelledby="professional-invitation">
    <div className={"wrap " + s.invitationInner}>
      <div><p className="eyebrow">ÁREA PROFESIONAL</p>
        <h2 id="professional-invitation">¿Representa a una empresa o desarrolla actividad profesional en el sector edilicio?</h2>
        <p>Conozca nuestras soluciones para empresas y las posibilidades de colaboración profesional que ofrece EDILNOVA.</p>
      </div>
      <div className={s.secondaryLinks}><a href="/test/empresas">Presentación empresarial <span aria-hidden="true">↗</span></a><a href="/test/colaboradores">Red de colaboradores <span aria-hidden="true">↗</span></a></div>
    </div>
  </aside>;
}

function Breadcrumbs({current}) {
  return <nav className={s.breadcrumbs} aria-label="Ruta de navegación"><a href="/test">Inicio</a><span aria-hidden="true">/</span>{current !== "Área profesional" && <><a href="/test/area-profesional">Área profesional</a><span aria-hidden="true">/</span></>}<span aria-current="page">{current}</span></nav>;
}

function PdfPresentation({compact = false}) {
  return <section className={s.document + (compact ? " " + s.documentCompact : "")} aria-labelledby="company-presentation">
    <div className={s.documentPreview}><img src="/test/images/presentacion-empresarial.webp" width="420" height="594" alt="Portada de la presentación empresarial de EDILNOVA" loading="lazy"/></div>
    <div><p className="eyebrow">PRESENTACIÓN EMPRESARIAL · PDF</p><h2 id="company-presentation">Una presentación para <em>conocer nuestra propuesta.</em></h2>
      <p>Servicios, experiencia en intervenciones realizadas y modalidades de contratación. Un documento para evaluar la propuesta y compartirla con su organización.</p>
      <div className={s.documentActions}>
        <a className="btn" href={professionalPdf} target="_blank" rel="noopener noreferrer">Ver presentación empresarial <span aria-hidden="true">↗</span></a>
        <a className={s.secondaryButton} href={professionalPdf} download="EDILNOVA-presentacion-empresarial.pdf">Descargar presentación empresarial <span aria-hidden="true">↓</span></a>
      </div><p className={s.note}>PDF · 4 páginas · 1,2 MB. La opción de visualización abre una pestaña nueva.</p>
    </div>
  </section>;
}

function ProfessionalHome() {
  return <div className={"wrap " + s.page}>
    <Breadcrumbs current="Área profesional"/>
    <header className={s.pageIntro}><p className="eyebrow">EDILNOVA · ÁREA PROFESIONAL</p><h1>Relaciones de trabajo, <em>con una propuesta clara.</em></h1><p>Un espacio para organizaciones que necesitan resolver trabajos edilicios y para profesionales independientes interesados en establecer vínculos de colaboración.</p></header>
    <div className={s.destinations}>
      <a href="/test/empresas"><span className={s.number}>01 / EMPRESAS</span><h2>Soluciones para su organización.</h2><p>Conozca nuestra propuesta para inmobiliarias, administradores, estudios, constructoras y comercios.</p><strong>Conocer la propuesta empresarial <span aria-hidden="true">→</span></strong></a>
      <a href="/test/colaboradores"><span className={s.number}>02 / COLABORADORES</span><h2>Una red de especialidades.</h2><p>Presente sus servicios y establezca un vínculo de colaboración independiente, según las necesidades de cada proyecto.</p><strong>Conocer la red de colaboradores <span aria-hidden="true">→</span></strong></a>
    </div>
    <p className={s.returnLink}>¿Busca una reparación o reforma para su hogar? <a href="/test#servicios">Consultar servicios para particulares →</a></p>
    <PdfPresentation compact/>
  </div>;
}

const audiences = [
  ["Inmobiliarias", "Reparaciones y acondicionamiento de inmuebles para su uso, alquiler o venta."],
  ["Administradores de edificios", "Mantenimiento y reparación de espacios comunes, instalaciones y unidades."],
  ["Arquitectos y estudios", "Ejecución de intervenciones y coordinación de especialidades según el proyecto."],
  ["Constructoras", "Colaboración en trabajos específicos y terminaciones, con un alcance acordado."],
  ["Empresas y comercios", "Conservación, reparación y adecuación de sus espacios de trabajo."],
];

function Companies() {
  const featured = projects.filter(p => p.post.images?.length).slice(0,3).map(p => p.post);
  return <div className={"wrap " + s.page}>
    <Breadcrumbs current="Empresas"/>
    <div className={s.companyIntro}>
      <header className={s.pageIntro}><p className="eyebrow">EMPRESAS Y PROFESIONALES</p><h1>Un mismo contacto para <em>sus necesidades edilicias.</em></h1><p>Mantenimiento, reparaciones y reformas para organizaciones y profesionales en Montevideo. Evaluamos cada necesidad y coordinamos las especialidades que requiere la intervención.</p>
        <ContactAction className="btn" message="Hola, represento a una empresa o estudio profesional y quisiera evaluar una propuesta de servicios edilicios con EDILNOVA.">Consultar una propuesta comercial ↗</ContactAction>
      </header>
      <aside className={s.documentShortcut}><span className={s.fileIcon} aria-hidden="true">PDF</span><p className="eyebrow">CONOZCA EDILNOVA</p><h2>Presentación empresarial</h2><p>La propuesta, los servicios y las modalidades de contratación en un documento.</p><a href={professionalPdf} target="_blank" rel="noopener noreferrer">Ver presentación empresarial ↗</a><a href={professionalPdf} download="EDILNOVA-presentacion-empresarial.pdf">Descargar presentación empresarial ↓</a></aside>
    </div>
    <section className={s.block} aria-labelledby="audiences-title"><p className="eyebrow">CON QUIÉNES TRABAJAMOS</p><h2 id="audiences-title">Cada inmueble, <em>una necesidad diferente.</em></h2><div className={s.audiences}>{audiences.map(([title,text])=><article key={title}><h3>{title}</h3><p>{text}</p></article>)}</div></section>
    <section className={s.coordination} aria-labelledby="coordination-title"><div><p className="eyebrow">COORDINACIÓN DE TRABAJOS</p><h2 id="coordination-title">Distintas especialidades, <em>un alcance acordado.</em></h2><p>Centralizar la consulta permite revisar las tareas en conjunto, definir sus prioridades y preparar una propuesta acorde al inmueble.</p></div><ol><li><strong>Evaluar la necesidad.</strong><span>Relevamos el problema o la intervención prevista y sus condiciones.</span></li><li><strong>Definir la propuesta.</strong><span>Detallamos el alcance, los materiales y los costos antes de avanzar.</span></li><li><strong>Coordinar la intervención.</strong><span>Acordamos la ejecución de las tareas y las especialidades involucradas.</span></li></ol></section>
    <section className={s.block} aria-labelledby="professional-work"><p className="eyebrow">TRABAJOS REALIZADOS</p><h2 id="professional-work">La propuesta, <em>en trabajos concretos.</em></h2><p>Intervenciones publicadas en nuestro portfolio. Las fotografías muestran el trabajo ejecutado y sus resultados.</p><ProjectGrid items={featured} base="/test"/><a className={s.allWork} href="/test#trabajos">Ver todos los trabajos realizados →</a></section>
    <PdfPresentation/>
    <section className={s.commercialContact}><p className="eyebrow">CONTACTO COMERCIAL</p><h2>Conversemos sobre <em>su próxima intervención.</em></h2><p>Indique el tipo de inmueble, su ubicación y las tareas previstas. Podemos evaluar un trabajo puntual o conversar sobre necesidades de mantenimiento y posibles acuerdos comerciales.</p><ContactAction className="btn" message="Hola, quisiera conversar sobre trabajos o un posible acuerdo comercial con EDILNOVA. Represento a una empresa o actividad profesional.">Contactar con EDILNOVA ↗</ContactAction><a href="/test/colaboradores">¿Ofrece servicios profesionales? Conozca la red de colaboradores →</a></section>
  </div>;
}

function CollaboratorForm() {
  const formRef = useRef(null);
  const previewRef = useRef(null);
  const [specialties,setSpecialties] = useState([]);
  const [error,setError] = useState("");
  const [message,setMessage] = useState("");
  const options = ["Arquitectura", "Servicios técnicos", ...services.map(item => item.name), "Otra especialidad"];
  function prepare(event) {
    event.preventDefault();
    if (!specialties.length) {setError("Seleccione al menos una profesión o especialidad.");formRef.current.querySelector('input[type="checkbox"]').focus();return;}
    setError("");
    const fields = Object.fromEntries([...new FormData(formRef.current)].map(([key,value])=>[key,String(value).trim()]));
    for (const key of ["name","phone","email","zone","experience","description"]) {
      if (!fields[key]) {formRef.current.elements[key].setCustomValidity("Complete este campo.");formRef.current.elements[key].reportValidity();return;}
    }
    if (!/^[+\d()\s.-]+$/.test(fields.phone) || fields.phone.replace(/\D/g,"").length < 6) {
      formRef.current.elements.phone.setCustomValidity("Indique un número de teléfono válido.");
      formRef.current.elements.phone.reportValidity();return;
    }
    setMessage(collaboratorMessage(fields,specialties));
    requestAnimationFrame(()=>{previewRef.current?.focus();previewRef.current?.scrollIntoView({behavior:"auto",block:"nearest"});});
  }
  return <form ref={formRef} className={s.form} onSubmit={prepare} onInput={event=>{event.target.setCustomValidity?.("");setMessage("");}}>
    <div className={s.formHeading}><p className="eyebrow">PRESENTE SU PERFIL</p><h2>Establezca un vínculo <em>de colaboración.</em></h2><p id="form-channel">La solicitud se prepara aquí y se envía por WhatsApp. Revise el mensaje y envíelo allí para compartir su perfil con EDILNOVA. Este formulario no registra ni almacena sus datos en la web.</p><p className={s.note}>Todos los campos son obligatorios salvo el enlace a trabajos.</p></div>
    <div className={s.fieldGrid}>
      <label>Nombre y apellido<input name="name" autoComplete="name" required maxLength={80}/></label>
      <label>Teléfono<input name="phone" type="tel" autoComplete="tel" required maxLength={30}/></label>
      <label>Correo electrónico<input name="email" type="email" autoComplete="email" required maxLength={120}/></label>
      <label>Zona de trabajo<input name="zone" required maxLength={120} placeholder="Localidades o barrios en los que ofrece sus servicios"/></label>
    </div>
    <fieldset className={s.specialties} aria-describedby={error ? "specialty-error" : "specialty-help"}><legend>Profesión o especialidades</legend><p id="specialty-help">Puede seleccionar más de una opción.</p><div>{options.map(option=><label key={option}><input type="checkbox" value={option} checked={specialties.includes(option)} onChange={event=>{setSpecialties(current=>event.target.checked?[...current,option]:current.filter(value=>value!==option));setError("");setMessage("");}}/>{option}</label>)}</div>{error && <p className={s.error} id="specialty-error" role="alert">{error}</p>}</fieldset>
    <label>Experiencia<input name="experience" required maxLength={160} placeholder="Tiempo de experiencia y tipos de intervenciones realizadas"/></label>
    <label>Descripción de los servicios que ofrece<textarea name="description" required rows={4} maxLength={700} placeholder="Describa brevemente sus servicios y el tipo de trabajos en los que puede colaborar."/></label>
    <label>Enlace a portfolio o fotografías de trabajos · opcional<input name="portfolio" type="url" maxLength={350} placeholder="https://" aria-describedby="portfolio-help"/></label><p className={s.note} id="portfolio-help">Puede compartir un sitio, perfil profesional o álbum de fotografías. Si prefiere enviar archivos, podrá adjuntarlos directamente en WhatsApp.</p>
    <p className={s.disclosure} id="collaboration-disclosure">La presentación de su perfil no constituye una solicitud de empleo, no implica una relación laboral ni garantiza la asignación de trabajos. Las posibles colaboraciones se evaluarán según las necesidades de cada proyecto.</p>
    <button className="btn" type="submit" aria-describedby="form-channel collaboration-disclosure">Solicitar incorporación a la red</button>
    {message && <section className={s.prepared} ref={previewRef} tabIndex={-1} aria-labelledby="prepared-title"><h3 id="prepared-title">Solicitud preparada para revisar</h3><p role="status">Todavía no se ha enviado su solicitud. Continúe en WhatsApp, revise el mensaje y envíelo para compartir su perfil.</p><details><summary>Revisar el mensaje preparado</summary><p className={s.message}>{message}</p></details><ContactAction className="btn" message={message}>Continuar en WhatsApp ↗</ContactAction></section>}
  </form>;
}

function Collaborators() {
  return <div className={"wrap " + s.page}>
    <Breadcrumbs current="Red de colaboradores"/>
    <header className={s.pageIntro}><p className="eyebrow">RED DE COLABORADORES</p><h1>Conectamos especialidades para <em>desarrollar proyectos.</em></h1><p>Buscamos establecer vínculos con profesionales, técnicos y especialistas independientes para colaborar según las necesidades de cada intervención.</p><a className={s.allWork} href="#perfil-profesional">Presentar un perfil profesional ↓</a></header>
    <div className={s.collaborationLayout}>
      <aside className={s.collaborationIntro}><h2>Una red, <em>distintas formas de aportar.</em></h2><p>Arquitectos, técnicos, electricistas, sanitarios, pintores, albañiles, yeseros, carpinteros y especialistas en impermeabilización y revestimientos.</p><ol><li><strong>Presente sus servicios.</strong><span>Comparta su especialidad, experiencia y zona de trabajo.</span></li><li><strong>Establezcamos contacto.</strong><span>La información permite conocer su actividad y conversar sobre posibles colaboraciones.</span></li><li><strong>Definamos cada intervención.</strong><span>El alcance y las condiciones se acuerdan para cada trabajo, cuando exista una oportunidad de colaboración.</span></li></ol><p className={s.note}>¿Representa a una organización que necesita contratar servicios? <a href="/test/empresas">Conozca nuestra propuesta para empresas.</a></p></aside>
      <div id="perfil-profesional"><CollaboratorForm/></div>
    </div>
  </div>;
}

export default function ProfessionalArea({path}) {
  return path === "/empresas" ? <Companies/> : path === "/colaboradores" ? <Collaborators/> : <ProfessionalHome/>;
}
