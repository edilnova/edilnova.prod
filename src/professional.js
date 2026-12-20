export const professionalPages = [
  {path: "/area-profesional", title: "Área profesional", description: "Soluciones para empresas y vínculos de colaboración con profesionales independientes de EDILNOVA."},
  {path: "/empresas", title: "Soluciones para empresas y profesionales", description: "Mantenimiento, reparaciones y reformas para inmobiliarias, administradores, estudios, constructoras y comercios en Montevideo."},
  {path: "/colaboradores", title: "Red de colaboradores", description: "Postúlese como colaborador independiente de EDILNOVA. Profesionales, trabajadores y empresas para proyectos con condiciones acordadas en cada intervención."},
];
export const professionalPdf = "/documentos/presentacion-empresarial-edilnova.pdf";

export function collaboratorFields(formData) {
  return Object.fromEntries(["name","phone","email","zone","experience","description","portfolio","website"].map(key=>[key,String(formData.get(key) ?? "").trim()]));
}

export function collaboratorMessage(fields, specialties) {
  return [
    "Hola, quisiera presentar mis servicios y especialidades para participar de forma independiente en proyectos de EDILNOVA.",
    "Nombre o empresa: " + fields.name,
    "Teléfono: " + fields.phone,
    "Correo electrónico: " + fields.email,
    "Especialidades: " + specialties.join(", "),
    "Zona de trabajo: " + fields.zone,
    "Experiencia: " + fields.experience,
    "Servicios que ofrezco: " + fields.description,
    ...(fields.portfolio ? ["Portfolio o trabajos: " + fields.portfolio] : []),
    "Entiendo que esta postulación no constituye una solicitud de empleo, no implica una relación laboral ni garantiza la asignación de trabajos. Mantengo mi independencia profesional y comercial, puedo aceptar o rechazar cada propuesta y acuerdo previamente las condiciones económicas de cada intervención.",
  ].join("\n\n");
}
