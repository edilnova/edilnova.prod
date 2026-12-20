import React, {createContext, useContext, useRef, useState} from "react";
import {ContactAction} from "./ProtectedContact";
import {ProjectGrid} from "./Portfolio";
import {projects} from "../pages";
import {services} from "../services";
import {professionalPdf,collaboratorFields} from "../professional";
import useCollaboratorEmail from "./useCollaboratorEmail";
import s from "./ProfessionalArea.module.css";

const ProfessionalBase = createContext("");

export function ProfessionalInvitation({base=""}) {
  return <aside className={s.invitation} aria-labelledby="professional-invitation">
    <div className={"wrap " + s.invitationInner}>
      <div><p className="eyebrow">ÁREA PROFESIONAL</p>
        <h2 id="professional-invitation">¿Representa a una empresa o desarrolla actividad profesional en el sector edilicio?</h2>
        <p>Conozca nuestras soluciones para empresas y las posibilidades de colaboración profesional que ofrece EDILNOVA.</p>
      </div>
      <div className={s.secondaryLinks}><a href={base+"/empresas"}>Presentación empresarial <span aria-hidden="true">↗</span></a><a href={base+"/colaboradores"}>Red de colaboradores <span aria-hidden="true">↗</span></a></div>
    </div>
  </aside>;
}

function Breadcrumbs({current}) {
  const base=useContext(ProfessionalBase);
  return <nav className={s.breadcrumbs} aria-label="Ruta de navegación"><a href={base || "/"}>Inicio</a><span aria-hidden="true">/</span>{current !== "Área profesional" && <><a href={base+"/area-profesional"}>Área profesional</a><span aria-hidden="true">/</span></>}<span aria-current="page">{current}</span></nav>;
}

function PdfPresentation({compact = false}) {
  return <section className={s.document + (compact ? " " + s.documentCompact : "")} aria-labelledby="company-presentation">
    <div className={s.documentPreview}><img src="/images/presentacion-empresarial.webp" width="420" height="594" alt="Portada de la presentación empresarial de EDILNOVA" loading="lazy"/></div>
    <div><p className="eyebrow">PRESENTACIÓN EMPRESARIAL · PDF</p><h2 id="company-presentation">Una presentación para <em>conocer nuestra propuesta.</em></h2>
      <p>Servicios, experiencia en intervenciones realizadas y modalidades de contratación. Un documento para evaluar la propuesta y compartirla con su organización.</p>
      <div className={s.documentActions}>
        <a className="btn" href={professionalPdf} target="_blank" rel="noopener noreferrer">Ver presentación empresarial <span aria-hidden="true">↗</span></a>
        <a className={s.secondaryButton} href={professionalPdf} download="EDILNOVA-presentacion-empresarial.pdf">Descargar presentación empresarial <span aria-hidden="true">↓</span></a>
      </div><p className={s.note}>PDF · 4 páginas · 1,5 MB. La opción de visualización abre una pestaña nueva.</p>
    </div>
  </section>;
}

function ProfessionalHome() {
  const base=useContext(ProfessionalBase);
  return <div className={"wrap " + s.page}>
    <Breadcrumbs current="Área profesional"/>
    <header className={s.pageIntro}><p className="eyebrow">EDILNOVA · ÁREA PROFESIONAL</p><h1>Relaciones de trabajo, <em>con una propuesta clara.</em></h1><p>Un espacio para organizaciones que necesitan resolver trabajos edilicios y para profesionales independientes interesados en establecer vínculos de colaboración.</p></header>
    <div className={s.destinations}>
      <a href={base+"/empresas"}><span className={s.number}>01 / EMPRESAS</span><h2>Soluciones para su organización.</h2><p>Conozca nuestra propuesta para inmobiliarias, administradores, estudios, constructoras y comercios.</p><strong>Conocer la propuesta empresarial <span aria-hidden="true">→</span></strong></a>
      <a href={base+"/colaboradores"}><span className={s.number}>02 / COLABORADORES</span><h2>Red de profesionales y oficios.</h2><p>Buscamos profesionales, técnicos, trabajadores independientes y empresas interesados en participar en proyectos de EDILNOVA, aportando sus servicios y especialidades bajo condiciones acordadas para cada intervención.</p><strong>Postularse como colaborador <span aria-hidden="true">→</span></strong></a>
    </div>
    <p className={s.returnLink}>¿Busca una reparación o reforma para su hogar? <a href={base+"/#servicios"}>Consultar servicios para particulares →</a></p>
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
  const base=useContext(ProfessionalBase);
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
    <section className={s.block} aria-labelledby="professional-work"><p className="eyebrow">TRABAJOS REALIZADOS</p><h2 id="professional-work">La propuesta, <em>en trabajos concretos.</em></h2><p>Intervenciones publicadas en nuestro portfolio. Las fotografías muestran el trabajo ejecutado y sus resultados.</p><ProjectGrid items={featured} base={base}/><a className={s.allWork} href={base+"/#trabajos"}>Ver todos los trabajos realizados →</a></section>
    <PdfPresentation/>
    <section className={s.commercialContact}><p className="eyebrow">CONTACTO COMERCIAL</p><h2>Conversemos sobre <em>su próxima intervención.</em></h2><p>Indique el tipo de inmueble, su ubicación y las tareas previstas. Podemos evaluar un trabajo puntual o conversar sobre necesidades de mantenimiento y posibles acuerdos comerciales.</p><ContactAction className="btn" message="Hola, quisiera conversar sobre trabajos o un posible acuerdo comercial con EDILNOVA. Represento a una empresa o actividad profesional.">Contactar con EDILNOVA ↗</ContactAction><a href={base+"/colaboradores"}>¿Ofrece servicios profesionales? Conozca la red de colaboradores →</a></section>
  </div>;
}

function CollaboratorForm() {
  const base=useContext(ProfessionalBase);
  const formRef = useRef(null);
  const delivery = useCollaboratorEmail(base);
  const [specialties,setSpecialties] = useState([]);
  const [error,setError] = useState("");
  const options = ["Arquitectura", "Servicios técnicos", ...services.map(item => item.name), "Otra especialidad"];
  async function prepare(event) {
    event.preventDefault();
    if (!specialties.length) {setError("Seleccione al menos una profesión o especialidad.");formRef.current.querySelector('input[type="checkbox"]').focus();return;}
    setError("");
    const fields = collaboratorFields(new FormData(formRef.current));
    for (const key of ["name","phone","email","zone","experience","description"]) {
      if (!fields[key]) {formRef.current.elements[key].setCustomValidity("Complete este campo.");formRef.current.elements[key].reportValidity();return;}
    }
    if (!/^[+\d()\s.-]+$/.test(fields.phone) || fields.phone.replace(/\D/g,"").length < 6) {
      formRef.current.elements.phone.setCustomValidity("Indique un número de teléfono válido.");
      formRef.current.elements.phone.reportValidity();return;
    }
    const website=fields.website;delete fields.website;
    await delivery.send(fields,specialties,website);
  }
  return <form ref={formRef} className={s.form} onSubmit={prepare} onInput={event=>{event.target.setCustomValidity?.("");delivery.clearResult();}} aria-busy={delivery.sending}>
    <div className={s.formHeading}><p className="eyebrow">PRESENTACIÓN DE SERVICIOS</p><h2>Presente sus servicios <em>a EDILNOVA.</em></h2><p id="form-channel">Envíe su presentación por correo electrónico a EDILNOVA desde este formulario, sin abrir otra aplicación. Sus datos se utilizarán para conocer sus servicios y evaluar posibles intervenciones.</p><p className={s.note}>Todos los campos son obligatorios salvo el enlace a trabajos. No adjunte documentos de identidad ni información sensible.</p></div>
    <div className={s.honeypot} aria-hidden="true"><label>Deje este campo vacío<input name="website" tabIndex={-1} autoComplete="off" maxLength={200}/></label></div>
    <fieldset className={s.deliveryFields} disabled={delivery.sending}>
    <div className={s.fieldGrid}>
      <label>Nombre y apellido o nombre de la empresa<input name="name" autoComplete="name" required maxLength={80}/></label>
      <label>Teléfono<input name="phone" type="tel" autoComplete="tel" required maxLength={30}/></label>
      <label>Correo electrónico<input name="email" type="email" autoComplete="email" required maxLength={120}/></label>
      <label>Zona de trabajo<input name="zone" required maxLength={120} placeholder="Localidades o barrios en los que ofrece sus servicios"/></label>
    </div>
    <fieldset className={s.specialties} aria-describedby={error ? "specialty-error" : "specialty-help"}><legend>Profesión o especialidades</legend><p id="specialty-help">Puede seleccionar más de una opción.</p><div>{options.map(option=><label key={option}><input type="checkbox" value={option} checked={specialties.includes(option)} onChange={event=>{setSpecialties(current=>event.target.checked?[...current,option]:current.filter(value=>value!==option));setError("");delivery.clearResult();}}/>{option}</label>)}</div>{error && <p className={s.error} id="specialty-error" role="alert">{error}</p>}</fieldset>
    <label>Experiencia<input name="experience" required maxLength={160} placeholder="Experiencia en su especialidad y tipos de trabajos realizados"/></label>
    <label>Descripción de los servicios que ofrece<textarea name="description" required rows={4} maxLength={700} placeholder="Describa brevemente sus servicios y el tipo de trabajos que realiza."/></label>
    <label>Enlace a portfolio o fotografías de trabajos · opcional<input name="portfolio" type="url" maxLength={350} placeholder="https://" aria-describedby="portfolio-help"/></label><p className={s.note} id="portfolio-help">Puede compartir un sitio, perfil profesional o álbum de fotografías accesible mediante un enlace. No se admiten archivos adjuntos.</p>
    </fieldset>
    <p className={s.disclosure} id="collaboration-disclosure">La postulación no constituye una solicitud de empleo ni implica una relación laboral. Incorporarse a la red no garantiza la asignación de trabajos. Cada propuesta podrá aceptarse o rechazarse libremente; su alcance y sus condiciones económicas se acordarán previamente.</p>
    {delivery.configuration===null ? <p className={s.note} role="status">Comprobando disponibilidad del envío…</p> : !delivery.configuration.enabled ? <p className={s.disclosure} role="status">El formulario de correo todavía no está habilitado. Puede consultar a EDILNOVA desde la <a href={base+"/#contacto"}>sección de contacto</a>.</p> : <><div className={s.verificationPanel}><div ref={delivery.verificationRef} className={s.verificationWidget}/></div><p className={s.note}>La verificación antiautomatización utiliza Cloudflare Turnstile. Al enviar, los datos de su presentación se procesan mediante Gmail para entregarlos a EDILNOVA. No se crea un perfil público.</p></>}
    {delivery.error && <p className={s.error} role="alert">{delivery.error}</p>}
    <button className="btn" type="submit" disabled={!delivery.configuration?.enabled||delivery.sending||delivery.delivered} aria-describedby="form-channel collaboration-disclosure">{delivery.sending ? "Enviando presentación…" : delivery.delivered ? "Presentación enviada" : "Enviar presentación por correo"}</button>
    {delivery.delivered && <section className={s.prepared} role="status"><h3>Presentación enviada</h3><p>Gmail aceptó el envío a EDILNOVA. La recepción no implica la incorporación a la red ni garantiza la asignación de trabajos.</p></section>}
  </form>;
}

function Collaborators() {
  const base=useContext(ProfessionalBase);
  return <div className={"wrap " + s.page}>
    <Breadcrumbs current="Red de colaboradores"/>
    <header className={s.pageIntro}><p className="eyebrow">RED DE COLABORADORES</p><h1>Red de profesionales <em>y oficios.</em></h1><p>EDILNOVA está conformando una red de profesionales, técnicos, trabajadores independientes y empresas a quienes recurrir según las características y necesidades de cada proyecto.</p><a className={s.allWork} href="#perfil-profesional">Presentar mis servicios ↓</a></header>
    <div className={s.collaborationLayout}>
      <aside className={s.collaborationIntro}><h2>Participación según <em>cada proyecto.</em></h2><p>La red está dirigida a profesionales y empresas de arquitectura, servicios técnicos, electricidad, sanitaria, pintura, albañilería, yeso, carpintería, impermeabilización y revestimientos.</p><ol><li><strong>Servicios y especialidades complementarios.</strong><span>Buscamos generar nuevas oportunidades de trabajo, desde reparaciones y mantenimiento hasta proyectos de distintas magnitudes, combinando los servicios que requiere cada intervención.</span></li><li><strong>Independencia y libertad de decisión.</strong><span>Cada profesional o empresa mantiene su independencia y decide libremente si acepta o rechaza cada propuesta.</span></li><li><strong>Condiciones acordadas previamente.</strong><span>Antes de cada intervención se definen el alcance, la participación y las condiciones económicas. La incorporación a la red no garantiza la asignación de trabajos.</span></li></ol><p className={s.note}>La red está orientada a proyectos de EDILNOVA. No funciona como bolsa de empleo ni como directorio público de profesionales.</p><p className={s.note}>¿Representa a una organización que necesita contratar servicios? <a href={base+"/empresas"}>Conozca nuestra propuesta para empresas.</a></p></aside>
      <div id="perfil-profesional"><CollaboratorForm/></div>
    </div>
  </div>;
}

export default function ProfessionalArea({path,base=""}) {
  return <ProfessionalBase.Provider value={base}>{path === "/empresas" ? <Companies/> : path === "/colaboradores" ? <Collaborators/> : <ProfessionalHome/>}</ProfessionalBase.Provider>;
}
