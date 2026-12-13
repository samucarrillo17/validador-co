import { aTexto, invalido, type Resultado } from "./tipos";

export interface ResultadoCedula extends Resultado {
  /** Solo dígitos. */
  numero?: string;
  /** Ejemplo: 1.234.567.890 */
  formateado?: string;
}

function conPuntos(numero: string): string {
  return numero.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/**
 * Valida el FORMATO de una cédula de ciudadanía colombiana.
 *
 * La cédula no tiene dígito de verificación, así que esto NO comprueba que el
 * número exista ni que pertenezca a una persona: eso solo lo puede hacer la
 * Registraduría o un proveedor autorizado.
 */
export function validarCedula(valor: unknown): ResultadoCedula {
  const texto = aTexto(valor);
  if (texto === null) return invalido("La cédula debe ser texto o número");

  const limpio = texto.replace(/[\s.]/g, "");
  if (limpio === "") return invalido("La cédula es obligatoria");
  if (!/^\d+$/.test(limpio)) return invalido("La cédula solo debe contener números");
  if (limpio.length < 6 || limpio.length > 10) {
    return invalido("La cédula debe tener entre 6 y 10 dígitos");
  }
  if (limpio.startsWith("0")) return invalido("La cédula no puede empezar por 0");
  if (/^(\d)\1+$/.test(limpio)) {
    return invalido("La cédula no puede repetir el mismo dígito");
  }
  return { valido: true, numero: limpio, formateado: conPuntos(limpio) };
}

/** Da formato 1.234.567.890. Si no es válida, devuelve el texto original. */
export function formatearCedula(valor: unknown): string {
  const r = validarCedula(valor);
  return r.valido && r.formateado ? r.formateado : String(valor ?? "");
}
