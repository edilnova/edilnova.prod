import React from "react";
import policy from "../content/warranty.json";
import { ContactAction, ContactValue } from "./ProtectedContact";
import s from "./Warranty.module.css";
import WarrantyForm from './WarrantyForm';

function PolicyText({ text }) {
  return text.split(/(\{phone\}|\{email\})/g).map((part, i) =>
    part === "{phone}" ? <ContactAction key={i} message="Hola, quisiera solicitar asistencia por garantía."><ContactValue field="localDisplay" /></ContactAction> :
    part === "{email}" ? <ContactAction key={i} kind="email"><ContactValue field="email" /></ContactAction> : part
  );
}

function Blocks({ blocks }) {
  return blocks.map((block, i) => block.items ?
    <ul key={i}>{block.items.map(item => <li key={item}><PolicyText text={item} /></li>)}</ul> :
    <p key={i}><PolicyText text={block.text} /></p>
  );
}

export default function Warranty({ base = "" }) {
  const services = policy.slice(2, 10);
  const conditions = policy.slice(10);
  return <section id="garantia" className={s.section} aria-labelledby="garantia-title">
    <div className="wrap">
      <nav aria-label="Ruta de navegación" className={s.breadcrumb}><a href={base || "/"}>Inicio</a><span aria-hidden="true"> / </span><span aria-current="page">Garantía</span></nav>
      <div className={s.intro}>
        <div>
          <p className="eyebrow">RESPALDO A CADA TRABAJO</p>
          <h1 id="garantia-title">Política de <em>garantía.</em></h1>
          <h3>{policy[0].title}</h3>
          <Blocks blocks={policy[0].blocks} />
        </div>
      </div>
      <h3 className={s.groupTitle}>{policy[1].title}</h3>
      <div className={s.services}>{services.map(section => <details key={section.title} className={s.detail}>
        <summary>{section.title}<span aria-hidden="true">+</span></summary>
        <div className={s.body}><Blocks blocks={section.blocks} /></div>
      </details>)}</div>
      <h3 className={s.groupTitle}>Cobertura y condiciones</h3>
      <div>{conditions.map(section => <details key={section.title} className={s.detail}>
        <summary>{section.title}<span aria-hidden="true">+</span></summary>
        <div className={s.body}><Blocks blocks={section.blocks} /></div>
      </details>)}</div>
      <div className={s.assistance}>
        <p>Para solicitar asistencia, indique su número de cotización o certificado y describa el inconveniente.</p>
        <a className="btn" href="#solicitar-garantia">Solicitar revisión por correo ↓</a>
      </div>
      <div className={s.requestForm}><WarrantyForm base={base}/></div>
      <p className={s.alternative}>También puede <ContactAction message="Hola, quisiera solicitar asistencia por garantía. Mi número de cotización o certificado es: ">consultar por WhatsApp</ContactAction>.</p>
    </div>
  </section>;
}
