import { registerDecorator } from "class-validator";
import type { ValidationOptions } from "class-validator";
import { validarCedula } from "./cedula";
import { validarNIT } from "./nit";
import type { OpcionesNIT } from "./nit";
import { validarPlaca } from "./placa";
import { validarCelular, validarFijo } from "./telefono";
import type { Resultado } from "./tipos";

/**
 * Decoradores para `class-validator` (el que usa NestJS en sus DTOs).
 *
 * ```ts
 * export class CrearClienteDto {
 *   @EsCedula() cedula: string;
 *   @EsNIT() nit: string;
 *   @EsCelular() celular: string;
 * }
 * ```
 */

function crearDecorador(
  nombre: string,
  validar: (valor: unknown) => Resultado,
  mensajePorDefecto: string,
) {
  return (opciones?: ValidationOptions): PropertyDecorator =>
    (objeto, propiedad) => {
      registerDecorator({
        name: nombre,
        target: objeto.constructor,
        propertyName: propiedad as string,
        options: opciones,
        validator: {
          validate: (valor: unknown) => validar(valor).valido,
          // Si el usuario pasó su propio `message`, class-validator lo usa en lugar de este.
          defaultMessage: (args) =>
            validar(args?.value).error ?? `${args?.property ?? "El campo"}: ${mensajePorDefecto}`,
        },
      });
    };
}

/** Cédula de ciudadanía (formato: 6 a 10 dígitos; acepta puntos). */
export const EsCedula = crearDecorador("esCedula", validarCedula, "cédula inválida");

/** Celular colombiano (10 dígitos que empiezan por 3; acepta +57). */
export const EsCelular = crearDecorador("esCelular", validarCelular, "celular inválido");

/** Teléfono fijo colombiano (7 dígitos o 10 con indicativo). */
export const EsFijo = crearDecorador("esFijo", validarFijo, "teléfono fijo inválido");

/** Placa de carro (ABC123) o moto (ABC12D). */
export const EsPlaca = crearDecorador("esPlaca", validarPlaca, "placa inválida");

/** NIT con dígito de verificación. Con `{ exigirDV: false }` acepta NIT sin dígito. */
export function EsNIT(
  opcionesNIT: OpcionesNIT = {},
  opciones?: ValidationOptions,
): PropertyDecorator {
  return crearDecorador("esNIT", (v) => validarNIT(v, opcionesNIT), "NIT inválido")(opciones);
}
