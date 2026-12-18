/**
 * Contenido de la landing de Nodo Salud (/). Los textos viven acá para
 * revisarlos de un vistazo sin entrar al markup.
 */

/** Contacto comercial (Francisco). El kickoff se coordina por WhatsApp. */
export const CONTACTO = {
  whatsapp: "5493517870338",
  whatsappVisible: "+54 9 351 787-0338",
  email: "franciscomendoza4599@gmail.com",
};

const whatsapp = (texto: string) => `https://wa.me/${CONTACTO.whatsapp}?text=${encodeURIComponent(texto)}`;

export const kickoffHref = whatsapp("Hola, quiero coordinar un kickoff para sumar mi centro a Nodo Salud.");
export const mantenimientoHref = whatsapp("Hola, quiero consultar por el mantenimiento mensual de Nodo Salud.");
export const emailHref = `mailto:${CONTACTO.email}?subject=${encodeURIComponent("Quiero sumar mi centro a Nodo Salud")}`;

/** Los links a WhatsApp abren en otra pestaña. */
export const EXTERNO = { target: "_blank", rel: "noopener noreferrer" } as const;

/** Portal de un centro real funcionando (marca blanca). */
export const DEMO_CENTRO = "/nodo-recta";

export const TERMINOS = "/terminos";

export const SECCIONES = [
  { id: "problema", label: "El problema" },
  { id: "solucion", label: "La solución" },
  { id: "producto", label: "El producto" },
  { id: "caso", label: "Caso de éxito" },
  { id: "como-trabajamos", label: "Cómo trabajamos" },
  { id: "precios", label: "Precios" },
] as const;

/* ---------------------------------------------------------------- Problema */

/** La consulta real del 23/10/2026 (docs/sistema-actual/relevamiento.md), sin nombres ni números. */
export const CHAT: { hora: string; de: "paciente" | "centro"; texto: string; nota: string }[] = [
  { hora: "13:11", de: "paciente", texto: "Hola, ¿el doctor atiende por Swiss Medical o Prevención Salud?", nota: "Escribe al WhatsApp del centro." },
  { hora: "14:05", de: "centro", texto: "Osde, Omint y Swiss Medical. Particular $40.000. NO RECIBIMOS TARJETAS.", nota: "Primera respuesta: 54 minutos después." },
  { hora: "14:13", de: "paciente", texto: "¿Podré sacar un turno para noviembre?", nota: "Pregunta por un turno." },
  {
    hora: "14:26",
    de: "centro",
    texto: "Entrá a la web DESDE UNA COMPUTADORA. 1) Elegí el profesional 2) Buscá un día en verde 3) Poné tu DNI… Si no sos paciente, mandame nombre, DNI y obra social y te cargo.",
    nota: "Le mandan un instructivo de 8 pasos.",
  },
  { hora: "14:28", de: "paciente", texto: "El link no me funciona en la compu.", nota: "La web no le anda." },
  { hora: "14:29", de: "centro", texto: "Por la mañana escribí a este otro contacto.", nota: "Lo derivan a otro número." },
];

export const DOLORES = [
  {
    cifra: "9",
    cuenta: 9,
    titulo: "números de WhatsApp para un mismo centro",
    texto: "Cada profesional deriva a su celular. El paciente rebota de un número a otro y nadie ve la demanda completa.",
  },
  {
    cifra: "4 h",
    cuenta: 4,
    sufijo: " h",
    titulo: "de atención por día",
    texto: "La secretaría responde de 9 a 13. Lo que se pregunta a la noche o el fin de semana queda sin respuesta.",
  },
  {
    cifra: "8",
    cuenta: 8,
    titulo: "pasos para sacar un turno",
    texto: "Un instructivo que pide entrar desde una computadora, cuando casi todos los pacientes llegan desde el celular.",
  },
  {
    cifra: "A mano",
    titulo: "cada paciente nuevo",
    texto: "Antes de darle el turno, la secretaría lo carga en el sistema. Justo con el paciente que más cuesta conseguir.",
  },
  {
    cifra: "Texto libre",
    titulo: "las reglas de cada profesional",
    texto: "«Solo mayores de 18», «por Omint, solo menores de 15»: el sistema no las aplica y se dan turnos que no corresponden.",
  },
  {
    cifra: "Un DNI",
    titulo: "alcanza para entrar",
    texto: "Sin contraseña, sin código y sin conexión cifrada. Son datos de salud, protegidos por la Ley 25.326.",
  },
];

/* ---------------------------------------------------------------- Solución */

export const PASOS = [
  {
    titulo: "Escribe al WhatsApp de siempre",
    texto: "A cualquier hora, le responde el centro con el link a su portal. Sin esperar a que abra la recepción.",
    estado: "Respuesta al instante",
  },
  {
    titulo: "Elige y reserva en un minuto",
    texto: "Entra con su DNI y un código por WhatsApp. Elige especialidad, profesional, cobertura y horario. El sistema aplica las reglas de cada profesional.",
    estado: "Reserva desde el celular",
  },
  {
    titulo: "Turno confirmado, agenda al día",
    texto: "El horario se bloquea en la agenda del profesional. El día del turno, recepción marca la llegada y el profesional avisa que pase.",
    estado: "Turno en su lugar",
  },
];

/* ---------------------------------------------------------------- Producto */

export type Funcion = {
  id: string;
  quien: string;
  titulo: string;
  texto: string;
  puntos: string[];
  imagen: { src: string; alt: string; ruta: string; formato: "panel" | "celular"; noche?: string; enfoque?: { escala: number; origen: string } };
  /** Una segunda pantalla que acompaña a la principal. */
  extra?: { src: string; alt: string; rotulo: string };
};

export const FUNCIONES: Funcion[] = [
  {
    id: "agenda",
    quien: "Secretaría",
    titulo: "La agenda de todo el centro, en una pantalla.",
    texto: "Cada profesional en su columna, con su horario y su consultorio. La secretaría confirma turnos, marca llegadas y ve quién está en sala.",
    puntos: ["Agenda del día y de la semana", "Llegadas, ausentes y sala de espera", "Filtro por especialidad"],
    imagen: {
      src: "/producto/panel-agenda.webp",
      noche: "/producto/panel-agenda-noche.webp",
      alt: "Agenda del día con tres profesionales y sus turnos, cada uno con su estado",
      ruta: "agenda",
      formato: "panel",
    },
  },
  {
    id: "turno",
    quien: "Secretaría",
    titulo: "Cada turno, con todos sus datos.",
    texto: "Paciente, cobertura, canal por el que reservó y si confirmó el recordatorio. Las acciones cambian según el estado del turno.",
    puntos: ["Confirmar, cancelar o marcar ausente", "Canal de reserva: WhatsApp, web o recepción", "Historial de cada paciente"],
    imagen: {
      src: "/producto/panel-turno.webp",
      alt: "Ficha de un turno con el paciente en sala, su cobertura y cómo reservó",
      ruta: "agenda",
      formato: "panel",
      enfoque: { escala: 1.55, origen: "100% 0%" },
    },
  },
  {
    id: "directorio",
    quien: "Administración",
    titulo: "Profesionales, especialidades y coberturas.",
    texto: "El alta de un profesional lleva un minuto: especialidad, días y horarios, duración del turno, coberturas y honorario particular.",
    puntos: ["Especialidades y obras sociales del centro", "Reglas por profesional: edad, cobertura, tipo de consulta", "Consultorios y horarios"],
    imagen: { src: "/producto/panel-profesional-nuevo.webp", alt: "Formulario para dar de alta un profesional con su especialidad, horarios y coberturas", ruta: "profesionales/nuevo", formato: "panel" },
  },
  {
    id: "profesional",
    quien: "Profesional",
    titulo: "Sus turnos y su sala de espera.",
    texto: "Cada profesional ve solo lo suyo: quién llegó, quién sigue y quiénes son sus pacientes. Avisa que pase desde el panel.",
    puntos: ["Su agenda, día por día", "Quién está en sala", "Sus pacientes, y nada más"],
    imagen: { src: "/producto/profesional-agenda.webp", alt: "Agenda de una dermatóloga con sus turnos del lunes", ruta: "agenda", formato: "panel" },
  },
  {
    id: "paciente",
    quien: "Paciente",
    titulo: "Turno desde el celular, sin instructivo.",
    texto: "Entra con su DNI y un código que le llega por WhatsApp. Reserva, y después confirma, cancela o reprograma según las condiciones de cada profesional.",
    puntos: ["Sin contraseñas", "Elige profesional, día y horario", "Mis turnos, siempre a mano"],
    imagen: { src: "/producto/paciente-sacar-turno.webp", alt: "Pantalla del celular para sacar turno: lista de profesionales para elegir", ruta: "nuevo-turno", formato: "celular" },
  },
  {
    id: "numeros",
    quien: "Dirección",
    titulo: "Los números del centro, todos los días.",
    texto: "Ocupación, ausentismo, reservas fuera de horario y turnos por canal. Para decidir con datos y no a ojo.",
    puntos: ["Ocupación de la semana", "Ausentismo de los últimos 30 días", "De dónde llegan las reservas"],
    imagen: {
      src: "/producto/panel-inicio.webp",
      noche: "/producto/panel-inicio-noche.webp",
      alt: "Inicio del panel con los indicadores del centro y los turnos por día y canal",
      ruta: "",
      formato: "panel",
    },
  },
  {
    id: "marca",
    quien: "Marca",
    titulo: "Con la marca de cada centro.",
    texto: "Logo, colores, tipografía y favicon del centro en su portal, en el ingreso y en el panel. Los pacientes ven la marca del centro, no la nuestra.",
    puntos: ["Portal propio para pacientes", "Dominio propio", "Remitente del centro en WhatsApp"],
    imagen: { src: "/producto/panel-apariencia.webp", alt: "Pantalla de apariencia: color, tipografía, logo, isotipo y favicon con vista previa", ruta: "apariencia", formato: "panel" },
    extra: {
      src: "/producto/portal-recta.webp",
      alt: "Portal de Consultorios Médicos La Recta, con su logo, sus colores y su tipografía",
      rotulo: "El portal de La Recta, con su marca",
    },
  },
];

export const DETALLES = [
  { titulo: "Cada centro, aislado", texto: "Los datos de un centro nunca se cruzan con los de otro." },
  { titulo: "Permisos por rol", texto: "Cada persona ve y hace solo lo que le corresponde." },
  { titulo: "Datos de salud protegidos", texto: "Acceso con código, conexión cifrada y Ley 25.326." },
  { titulo: "El WhatsApp del centro", texto: "Código de acceso, confirmaciones y recordatorios desde su número." },
  { titulo: "Dominio propio", texto: "El portal y el panel, en la dirección del centro." },
  { titulo: "Migración incluida", texto: "Traemos pacientes y profesionales del sistema que usan hoy." },
];

/* ---------------------------------------------------------- Caso de éxito */

/** Colores del manual de La Recta (los mismos de src/mocks/data/centros/con-recta.ts y de su logo). Solo los usa esta sección. */
export const RECTA = {
  /** Verde de la marca: acentos, segunda línea de los títulos, barras. */
  verde: "#0E7A63",
  menta: "#2CC4A0",
  /** Verde tinta: títulos y cifras. */
  tinta: "#0A3A30",
  /** El gris verdoso del logo: el texto corrido. */
  gris: "#4E6660",
  /** Verde muy claro: fondos de tarjetas. */
  tint: "#E4F6F0",
};

/** El centro, según el relevamiento (docs/sistema-actual/relevamiento.md). */
export const CASO_CENTRO = [
  { cifra: "43", texto: "profesionales" },
  { cifra: "35", texto: "especialidades" },
  { cifra: "64", texto: "obras sociales y prepagas" },
  { cifra: "16", texto: "áreas en su portal" },
];

/** Antes, lo que vimos en el relevamiento; después, cómo queda configurado con Nodo Salud. */
export const CASO_CAMBIOS = [
  { que: "Números de WhatsApp", antes: "9", despues: "1, el del centro" },
  { que: "Horario para pedir turno", antes: "De 9 a 13 h", despues: "Las 24 horas" },
  { que: "Pasos para sacar un turno", antes: "8, desde una computadora", despues: "3, desde el celular" },
  { que: "Profesionales con turnos online", antes: "37 de 43", despues: "43 de 43" },
  { que: "Un paciente nuevo", antes: "Lo carga la secretaría", despues: "Se registra solo" },
  { que: "Obras sociales", antes: "70, con duplicados", despues: "64, una por cobertura" },
];

/**
 * Indicadores del caso. OJO: son valores inventados (pedido de Lucas, 18/12),
 * presentados en la página como proyección. Reemplazarlos por los del panel
 * de La Recta cuando haya datos reales.
 */
export const CASO_RESULTADOS = {
  tiempo: { antes: 78, antesTexto: "1 h 18 min", despues: 2, despuesTexto: "2 min" },
  concretados: "+38 %",
  efectividad: 91,
  ausentismo: { variacion: "−42 %", antes: "18 %", despues: "10 %" },
};

/* ---------------------------------------------------------- Cómo trabajamos */

export const ETAPAS = [
  {
    nombre: "Kickoff",
    titulo: "Nos sentamos con el centro.",
    texto: "Relevamos especialidades, profesionales, coberturas y reglas, el número de WhatsApp y el sistema que usan hoy.",
    entregas: ["Relevamiento", "Reglas de cada profesional", "Plan de la implementación"],
  },
  {
    nombre: "Implementación",
    titulo: "Lo dejamos andando.",
    texto: "Damos de alta el centro y su administrador, que carga especialidades y profesionales, o los migramos. Cada profesional define sus horarios. Armamos la landing del centro y conectamos su dominio y su WhatsApp.",
    entregas: ["Centro y administrador", "Landing con su marca", "Dominio y WhatsApp del centro"],
  },
  {
    nombre: "Salida",
    titulo: "Y nos quedamos.",
    texto: "Capacitamos a la secretaría y a los profesionales, convivimos dos semanas con el sistema anterior y desde ahí corre el mantenimiento mensual.",
    entregas: ["Capacitación", "Dos semanas de convivencia", "Soporte continuo"],
  },
];

/* ---------------------------------------------------------------- Precios */

export const KICKOFF_INCLUYE = [
  "Kickoff y relevamiento del centro",
  "Alta del centro y de su administrador",
  "Carga o migración de especialidades, profesionales y coberturas",
  "Reglas de cada profesional y condiciones para cancelar o reprogramar",
  "Landing del centro con su marca",
  "Dominio propio con certificado de seguridad",
  "Conexión del WhatsApp del centro con su cuenta de Meta",
  "Capacitación para la secretaría y los profesionales",
];

export const MANTENIMIENTO_INCLUYE = [
  "Licencias de los profesionales activos",
  "Servidores, copias de seguridad y monitoreo",
  "Soporte para la secretaría",
  "Actualizaciones y mejoras del producto",
  "Datos de salud resguardados según la Ley 25.326",
];

export const MODULOS = ["Recordatorios y lista de espera", "Cobros y señas con Mercado Pago", "Reportes para la dirección", "Asistente 24/7 en el chat"];
