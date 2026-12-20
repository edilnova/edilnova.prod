export const warrantyFieldNames = ['name','phone','email','reference','address','description','website'];

export function warrantyFields(formData) {
  return Object.fromEntries(warrantyFieldNames.map(key=>[key,String(formData.get(key) ?? '').trim()]));
}

export function warrantyMessage(fields) {
  return [
    'Solicitud de asistencia por garantía recibida desde el sitio de EDILNOVA.',
    'Nombre y apellido: '+fields.name,
    'Teléfono: '+fields.phone,
    'Correo electrónico: '+fields.email,
    'Número de cotización o certificado: '+fields.reference,
    'Dirección del trabajo: '+fields.address,
    'Descripción del inconveniente: '+fields.description,
    'La solicitud queda pendiente de revisión. Su recepción no confirma la cobertura de garantía.',
  ].join('\n\n');
}
