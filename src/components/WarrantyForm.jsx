import React from 'react';
import useCollaboratorEmail from './useCollaboratorEmail';
import {warrantyFields} from '../warranty';
import s from './ProfessionalArea.module.css';

export default function WarrantyForm({base=''}) {
  const delivery=useCollaboratorEmail(base,'warranty');
  async function submit(event) {
    event.preventDefault();
    const fields=warrantyFields(new FormData(event.currentTarget));
    if(!/^[+\d() .-]{6,30}$/.test(fields.phone) || fields.phone.replace(/\D/g,'').length<6) {
      event.currentTarget.elements.phone.setCustomValidity('Indique un número de teléfono válido.');
      event.currentTarget.elements.phone.reportValidity();return;
    }
    const {website,...contact}=fields;
    await delivery.send(contact,undefined,website);
  }
  return <form id="solicitar-garantia" className={s.form} onSubmit={submit} onInput={event=>{event.target.setCustomValidity?.('');delivery.clearResult();}} aria-busy={delivery.sending} aria-labelledby="warranty-form-title">
    <div className={s.formHeading}>
      <p className="eyebrow">ASISTENCIA POR GARANTÍA</p>
      <h2 id="warranty-form-title">Solicite la revisión <em>de su trabajo.</em></h2>
      <p>Indique el número de cotización o certificado y describa el inconveniente. EDILNOVA recibirá la solicitud por correo y se pondrá en contacto para evaluar el caso.</p>
      <p className={s.note}>Todos los campos son obligatorios. No incluya documentos de identidad ni información de pago. No se admiten archivos adjuntos.</p>
    </div>
    <div className={s.honeypot} aria-hidden="true"><label>Deje este campo vacío<input name="website" tabIndex={-1} autoComplete="off" maxLength={200}/></label></div>
    <fieldset className={s.deliveryFields} disabled={delivery.sending}>
      <div className={s.fieldGrid}>
        <label>Nombre y apellido<input name="name" required autoComplete="name" maxLength={80}/></label>
        <label>Teléfono<input name="phone" required type="tel" autoComplete="tel" maxLength={30}/></label>
        <label>Correo electrónico<input name="email" required type="email" autoComplete="email" maxLength={120}/></label>
        <label>Número de cotización o certificado<input name="reference" required maxLength={120}/></label>
      </div>
      <label>Dirección del trabajo<input name="address" required autoComplete="street-address" maxLength={200}/></label>
      <label>Descripción del inconveniente<textarea name="description" required rows={5} maxLength={1500} placeholder="Indique qué ocurre, cuándo lo advirtió y qué trabajo realizó EDILNOVA."/></label>
    </fieldset>
    <p className={s.disclosure} id="warranty-review">La recepción de esta solicitud no confirma la cobertura de garantía. Cada caso se revisa según el trabajo realizado, la documentación y las condiciones aplicables. Los datos se utilizarán para gestionar esta solicitud.</p>
    {delivery.configuration===null ? <p className={s.note} role="status">Comprobando disponibilidad del envío…</p> : !delivery.configuration.enabled ? <p className={s.disclosure} role="status">El envío por correo no está disponible en este momento. Puede solicitar asistencia desde la <a href={base+'/#contacto'}>sección de contacto</a>.</p> : <>
      <div className={s.verificationPanel}><div ref={delivery.verificationRef} className={s.verificationWidget}/></div>
      <p className={s.note}>La verificación utiliza Cloudflare Turnstile. Al enviar, Gmail procesa los datos para entregarlos a EDILNOVA.</p>
    </>}
    {delivery.error && <p className={s.error} role="alert">{delivery.error}</p>}
    <button className="btn" type="submit" disabled={!delivery.configuration?.enabled||delivery.sending||delivery.delivered} aria-describedby="warranty-review">{delivery.sending?'Enviando solicitud…':delivery.delivered?'Solicitud enviada':'Enviar solicitud de garantía'}</button>
    {delivery.delivered && <section className={s.prepared} role="status"><h3>Solicitud enviada</h3><p>El correo fue aceptado para su entrega a EDILNOVA. La solicitud queda pendiente de revisión; este mensaje no confirma la cobertura.</p></section>}
  </form>;
}
