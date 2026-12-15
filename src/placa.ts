import { aTexto, invalido, type Resultado } from "./tipos";

export type TipoPlaca = "carro" | "moto";

export interface ResultadoPlaca extends Resultado {
  tipo?: TipoPlaca;
  /** En mayúsculas y sin espacios ni guiones. */
  placa?: string;
}

/**
 * Valida el formato de una placa colombiana.
 * - Carro: ABC123
 * - Moto actual: ABC12D
 * - Moto antigua (vigente): ABC12
 * Acepta minúsculas, espacios y guion (ABC-123).
 */
export function validarPlaca(valor: unknown): ResultadoPlaca {
  const texto = aTexto(valor);
  if (texto === null) return invalido("La placa debe ser texto");

  const placa = texto.replace(/[\s-]/g, "").toUpperCase();
  if (placa === "") return invalido("La placa es obligatoria");

  if (/^[A-Z]{3}\d{3}$/.test(placa))
    return { valido: true, tipo: "carro", placa };
  if (/^[A-Z]{3}\d{2}[A-Z]?$/.test(placa))
    return { valido: true, tipo: "moto", placa };

  return invalido(
    "Placa inválida. Ejemplos: ABC123 (carro), ABC12D o IFR83 (moto)",
  );
}
