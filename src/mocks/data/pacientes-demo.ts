import type { Sex } from "@/lib/api/types";

/**
 * El paciente de cada centro que usa la pill "Paciente" del login. Son
 * personas inventadas (DNI y celular ficticios). Cada uno vive en la base de su
 * centro: el mismo DNI en otro centro sería otra ficha.
 */
export type PacienteDemo = {
  id: string;
  firstName: string;
  lastName: string;
  sex: Sex;
  birthDate: string;
  insuranceId: string;
  dni: string;
  phone: string;
  email: string;
  /** Su próximo turno, ya reservado, y una consulta anterior con el mismo profesional. */
  turno: { professionalId: string; time: string; minAhead: number };
};

export const PACIENTES_DEMO: Record<string, PacienteDemo> = {
  recta: {
    id: "p-francisco",
    firstName: "Francisco",
    lastName: "Ledesma",
    sex: "M",
    birthDate: "1997-03-14",
    insuranceId: "swiss-medical",
    dni: "40123456",
    phone: "351 811-4420",
    email: "francisco.ledesma@correo.test",
    turno: { professionalId: "bilbao", time: "10:15", minAhead: 2 },
  },
  demo: {
    id: "p-camila",
    firstName: "Camila",
    lastName: "Ríos",
    sex: "F",
    birthDate: "1994-08-22",
    insuranceId: "osde",
    dni: "38765432",
    phone: "351 600-1234",
    email: "camila.rios@correo.test",
    turno: { professionalId: "herrera", time: "10:00", minAhead: 2 },
  },
};
