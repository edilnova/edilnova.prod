import React from "react";
import { ContactAction } from "./ProtectedContact";
import s from "./RepairConsultation.module.css";
export default function RepairConsultation() {
  return (
    <section
      className={s.section}
      id="consulta"
      aria-labelledby="consulta-title"
    >
      <div className={"wrap " + s.layout}>
        <div>
          <p className="eyebrow">COTIZACIONES</p>
          <h2 id="consulta-title">
            No se preocupe por consultar precios, le ofrecemos
            <br />
            <em>cotización y diagnóstico sin cargo.</em>
          </h2>
          <p>
            Escuchamos sus necesidades y le acompañamos para definir una
            solución a medida. Desde una reparación hasta una remodelación,
            preparamos una cotización sin cargo, con el detalle de los trabajos,
            los materiales y sus costos.
          </p>
          <ContactAction
            className="btn"
            message="Hola, quisiera solicitar una cotización sin cargo para mi proyecto."
          >
            Solicitar cotización sin cargo ↗
          </ContactAction>
          <p>
            <a
              href="/garantias"
              style={{
                textDecoration: "underline",
                textUnderlineOffset: "4px",
              }}
            >
              Conozca los plazos y condiciones de garantía ↗
            </a>
          </p>
        </div>
        <div className={s.scope}>
          <h3>Acompañamiento desde la primera idea.</h3>
          <ol>
            <li>
              <strong>Escucha y evaluación personalizada.</strong>
              <span>
                Conversamos sobre lo que necesita resolver, sus prioridades y su
                presupuesto para proponer alternativas que se ajusten a su caso.
              </span>
            </li>
            <li>
              <strong>Visualización de la solución.</strong>
              <span>
                Definimos juntos la propuesta y, cuando el proyecto lo requiere,
                podemos realizar una maqueta digital en CAD para visualizar el
                resultado antes de avanzar.
              </span>
            </li>
            <li>
              <strong>Cotización detallada y sin cargo.</strong>
              <span>
                Explicamos qué incluye cada trabajo, qué materiales se necesitan
                y cuánto cuesta. Respondemos sus consultas y ajustamos la
                propuesta en conjunto antes de empezar.
              </span>
            </li>
          </ol>
        </div>
      </div>
      {/* Oferta de orientación pausada; conservar para una futura reactivación.
<div className="wrap"><aside className={s.offer} aria-labelledby="guided-title"><div><p className="eyebrow">ORIENTACIÓN PARA REALIZAR LA REPARACIÓN</p><h3 id="guided-title">Una alternativa: resolverlo con nuestra guía</h3><p>Si el operario considera que puede resolver la reparación siguiendo sus indicaciones, le ofrecerá una orientación para realizarla por su cuenta. Solo si acepta esta alternativa, abonará un pago único de <strong>$600 UYU por la orientación.</strong></p></div><div><p><strong>Si aplica la intervención propuesta y no logra solucionarlo, el operario resolverá el problema sin ningún cargo adicional por el servicio.</strong></p><p className={s.note}>Los $600 UYU corresponden exclusivamente a esta orientación para reparar por su cuenta; no son una tarifa general de diagnóstico ni de presupuesto. Los materiales se cobran aparte.</p></div></aside></div>
*/}
    </section>
  );
}
