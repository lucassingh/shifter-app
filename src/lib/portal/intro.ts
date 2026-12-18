/** Atributo que se pone en <html> si el loader del portal ya se vio en esta pestaña. */
export const INTRO_ATRIBUTO = "data-intro-vista";

/** Clave de sessionStorage del loader, por centro. */
export const introClave = (centroId: string) => `nodo-salud:intro:${centroId}`;

/**
 * Script inline que corre antes del primer paint: si el loader ya se vio en
 * esta sesión, marca <html> y el CSS lo esconde sin parpadeo
 * (ver .portal-intro en globals.css).
 */
export function introScript(clave: string) {
  return `try{if(sessionStorage.getItem(${JSON.stringify(clave)}))document.documentElement.setAttribute(${JSON.stringify(INTRO_ATRIBUTO)},"")}catch(e){}`;
}
