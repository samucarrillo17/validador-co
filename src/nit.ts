import { aTexto, invalido, type Resultado } from "./tipos";

/** Pesos oficiales de la DIAN, aplicados de derecha a izquierda sobre la base del NIT. */
const PESOS = [3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, 71];

export interface ResultadoNIT extends Resultado {
  /** Número base, sin dígito de verificación. */
  base?: string;
  /** Dígito de verificación calculado. */
  dv?: number;
  /** Ejemplo: 900.123.456-7 */
  formateado?: string;
}

export interface OpcionesNIT {
  /** Si es true (por defecto) exige que el NIT incluya el dígito, ej. 900123456-7. */
  exigirDV?: boolean;
}

/** Calcula el dígito de verificación de un NIT a partir de su base (1 a 15 dígitos). */
export function calcularDV(base: string): number {
  if (!/^\d{1,15}$/.test(base)) {
    throw new RangeError("La base del NIT debe tener entre 1 y 15 dígitos numéricos");
  }
  let suma = 0;
  for (let i = 0; i < base.length; i++) {
    suma += Number(base[base.length - 1 - i]) * PESOS[i];
  }
  const residuo = suma % 11;
  return residuo > 1 ? 11 - residuo : residuo;
}

function conPuntos(base: string): string {
  return base.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/**
 * Valida un NIT colombiano. El dígito de verificación debe ir separado por guion:
 * "900123456-7" o "900.123.456-7".
 */
export function validarNIT(valor: unknown, opciones: OpcionesNIT = {}): ResultadoNIT {
  const { exigirDV = true } = opciones;
  const texto = aTexto(valor);
  if (texto === null) return invalido("El NIT debe ser texto");

  const limpio = texto.replace(/[\s.]/g, "");
  if (limpio === "") return invalido("El NIT es obligatorio");

  const m = /^(\d{6,15})(?:-(\d))?$/.exec(limpio);
  if (!m) return invalido("Formato de NIT inválido. Ejemplo: 900123456-7");

  const base = m[1];
  const dv = calcularDV(base);
  const formateado = `${conPuntos(base)}-${dv}`;

  if (m[2] === undefined) {
    if (exigirDV) return invalido("Falta el dígito de verificación. Ejemplo: 900123456-7");
    return { valido: true, base, dv, formateado };
  }

  if (Number(m[2]) !== dv) {
    return invalido(`El dígito de verificación no coincide (debería ser ${dv})`);
  }
  return { valido: true, base, dv, formateado };
}

/** Da formato 900.123.456-7 a un NIT válido. Si no es válido, devuelve el texto original. */
export function formatearNIT(valor: unknown): string {
  const r = validarNIT(valor, { exigirDV: false });
  return r.valido && r.formateado ? r.formateado : String(valor ?? "");
}
