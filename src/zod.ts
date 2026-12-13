import { z } from "zod";
import { validarNIT } from "./nit";
import { validarCedula } from "./cedula";
import { validarPlaca } from "./placa";
import { validarCelular, validarFijo } from "./telefono";
import type { Resultado } from "./tipos";

function esquema(validar: (valor: string) => Resultado) {
  return z
    .string()
    .trim()
    .check((ctx) => {
      const r = validar(ctx.value);
      if (!r.valido) {
        ctx.issues.push({
          code: "custom",
          message: r.error ?? "Valor inválido",
          input: ctx.value,
        });
      }
    });
}

/** NIT con dígito de verificación, ej. "900123456-7". */
export const nitSchema = esquema((v) => validarNIT(v));

/** NIT con o sin dígito de verificación. */
export const nitOpcionalDVSchema = esquema((v) => validarNIT(v, { exigirDV: false }));

/** Formato de cédula de ciudadanía (6 a 10 dígitos). */
export const cedulaSchema = esquema(validarCedula);

/** Placa de carro (ABC123) o moto (ABC12D). */
export const placaSchema = esquema(validarPlaca);

/** Celular colombiano (acepta +57). */
export const celularSchema = esquema(validarCelular);

/** Teléfono fijo colombiano (7 dígitos o 10 con indicativo). */
export const fijoSchema = esquema(validarFijo);
