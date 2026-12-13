import { aTexto, invalido, type Resultado } from "./tipos";

export interface ResultadoTelefono extends Resultado {
  /** Solo dígitos, sin indicativo de país. */
  numero?: string;
  formateado?: string;
}

export interface ResultadoFijo extends ResultadoTelefono {
  /** "local" = 7 dígitos; "nacional" = 10 dígitos con indicativo (60X). */
  tipo?: "local" | "nacional";
}

/** Quita separadores y el indicativo de país (+57, 0057 o 57). */
function limpiar(texto: string): string {
  let t = texto.replace(/[\s().-]/g, "");
  if (t.startsWith("+")) t = t.slice(1);
  else if (t.startsWith("00")) t = t.slice(2);
  if (t.length === 12 && t.startsWith("57")) t = t.slice(2);
  return t;
}

/** Valida un celular colombiano: 10 dígitos que empiezan por 3. Acepta +57. */
export function validarCelular(valor: unknown): ResultadoTelefono {
  const texto = aTexto(valor);
  if (texto === null) return invalido("El celular debe ser texto o número");

  const numero = limpiar(texto);
  if (numero === "") return invalido("El celular es obligatorio");
  if (!/^\d+$/.test(numero)) return invalido("El celular solo debe contener números");
  if (!/^3\d{9}$/.test(numero)) {
    return invalido("Celular inválido: debe tener 10 dígitos y empezar por 3");
  }
  return {
    valido: true,
    numero,
    formateado: `${numero.slice(0, 3)} ${numero.slice(3, 6)} ${numero.slice(6)}`,
  };
}

/**
 * Valida un teléfono fijo colombiano:
 * - 7 dígitos (local), ej. 2345678
 * - 10 dígitos con indicativo 60X, ej. 6012345678 (Bogotá)
 */
export function validarFijo(valor: unknown): ResultadoFijo {
  const texto = aTexto(valor);
  if (texto === null) return invalido("El teléfono debe ser texto o número");

  const numero = limpiar(texto);
  if (numero === "") return invalido("El teléfono es obligatorio");
  if (!/^\d+$/.test(numero)) return invalido("El teléfono solo debe contener números");

  if (/^[2-8]\d{6}$/.test(numero)) {
    return {
      valido: true,
      tipo: "local",
      numero,
      formateado: `${numero.slice(0, 3)} ${numero.slice(3)}`,
    };
  }
  if (/^60[1-8]\d{7}$/.test(numero)) {
    return {
      valido: true,
      tipo: "nacional",
      numero,
      formateado: `(${numero.slice(0, 3)}) ${numero.slice(3, 6)} ${numero.slice(6)}`,
    };
  }
  return invalido("Teléfono fijo inválido: 7 dígitos, o 10 con indicativo (ej. 6012345678)");
}

/** Da formato 300 123 4567. Si no es válido, devuelve el texto original. */
export function formatearCelular(valor: unknown): string {
  const r = validarCelular(valor);
  return r.valido && r.formateado ? r.formateado : String(valor ?? "");
}
