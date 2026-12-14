import { validarCedula } from "./cedula";
import { validarNIT } from "./nit";
import { validarPlaca } from "./placa";
import { validarCelular, validarFijo } from "./telefono";

/**
 * Funciones para dejar el valor en su forma "limpia", la que conviene guardar
 * en la base de datos. Si el valor no es válido, lo devuelven sin cambios.
 */

/** "1.128.124.030" → "1128124030" */
export function normalizarCedula<T>(valor: T): T | string {
  const r = validarCedula(valor);
  return r.valido && r.numero ? r.numero : valor;
}

/** "+57 300 423 7449" → "3004237449" */
export function normalizarCelular<T>(valor: T): T | string {
  const r = validarCelular(valor);
  return r.valido && r.numero ? r.numero : valor;
}

/** "6012345678" → "6012345678" (sin espacios ni indicativo de país). */
export function normalizarFijo<T>(valor: T): T | string {
  const r = validarFijo(valor);
  return r.valido && r.numero ? r.numero : valor;
}

/** "900.123.456-7" → "900123456-7" (sin puntos, con guion antes del dígito de verificación). */
export function normalizarNIT<T>(valor: T): T | string {
  const r = validarNIT(valor);
  return r.valido && r.base !== undefined && r.dv !== undefined ? `${r.base}-${r.dv}` : valor;
}

/** "abc-123" → "ABC123" */
export function normalizarPlaca<T>(valor: T): T | string {
  const r = validarPlaca(valor);
  return r.valido && r.placa ? r.placa : valor;
}
