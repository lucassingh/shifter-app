/**
 * Usuario por defecto de la demo (Dirección). El usuario real de cada pantalla
 * sale de la sesión: getCurrentUser() en el servidor y useCurrentUser() en el
 * cliente. El login (contraseña con hash, sesión firmada) está en src/lib/session.
 */
import { DEMO_USERS, type SessionUser } from "@/lib/session/users";

export type User = SessionUser;

export const currentUser: User = DEMO_USERS[0];
