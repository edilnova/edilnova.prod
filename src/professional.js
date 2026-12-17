export const professionalPages = [
  {path: "/area-profesional", title: "Área profesional", description: "Soluciones para empresas y vínculos de colaboración con profesionales independientes de EDILNOVA."},
  {path: "/empresas", title: "Soluciones para empresas y profesionales", description: "Mantenimiento, reparaciones y reformas para inmobiliarias, administradores, estudios, constructoras y comercios en Montevideo."},
  {path: "/colaboradores", title: "Red de colaboradores", description: "Presente su perfil profesional y establezca un vínculo de colaboración independiente con EDILNOVA."},
];
export const professionalPdf = "/test/documentos/presentacion-empresarial-edilnova.pdf";

export function collaboratorMessage(fields, specialties) {
  return [
    "Hola, quisiera solicitar mi incorporación a la red de colaboradores independientes de EDILNOVA.",
    "Nombre y apellido: " + fields.name,
    "Teléfono: " + fields.phone,
    "Correo electrónico: " + fields.email,
    "Especialidades: " + specialties.join(", "),
    "Zona de trabajo: " + fields.zone,
    "Experiencia: " + fields.experience,
    "Servicios que ofrezco: " + fields.description,
    ...(fields.portfolio ? ["Portfolio o trabajos: " + fields.portfolio] : []),
    "Entiendo que esta solicitud no constituye una solicitud de empleo, no implica una relación laboral ni garantiza la asignación de trabajos.",
  ].join("\n\n");
}
