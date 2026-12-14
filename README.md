# validador-co

Validadores y formato para documentos colombianos, sin dependencias: **NIT** (con dígito de verificación), **cédula**, **placa**, **celular** y **teléfono fijo**.

Funciona en Node y en el navegador (Express, NestJS, Next.js, React, etc.), con esquemas opcionales de **Zod 4** y decoradores para **NestJS**.

📖 **Documentación completa, ejemplos por framework y demo:** [validador-co](https://validador-co.vercel.app/)

## Qué hace y qué NO hace

Valida **formato y coherencia** (por ejemplo, que el dígito de verificación de un NIT sea el correcto).

**No verifica identidad.** No puede comprobar que una cédula exista ni que el nombre coincida con ella: esa información está en la Registraduría y solo se consulta mediante proveedores autorizados, con consentimiento del titular (Ley de Habeas Data). Esta librería no consulta ningún servicio externo.

## Instalación

```bash
npm install validador-co
```

## Uso básico

Todas las funciones devuelven `{ valido, error? }` más datos útiles.

```ts
import { validarNIT, validarCedula, validarPlaca, validarCelular, validarFijo } from "validador-co";

validarNIT("800.197.268-4");
// { valido: true, base: "800197268", dv: 4, formateado: "800.197.268-4" }

validarNIT("800197268-5");
// { valido: false, error: "El dígito de verificación no coincide (debería ser 4)" }

validarCedula("1.128.124.030"); // { valido: true, numero: "1128124030", formateado: "1.128.124.030" }
validarPlaca("abc12d");         // { valido: true, tipo: "moto", placa: "ABC12D" }
validarCelular("+57 300 423 7449"); // { valido: true, numero: "3004237449", formateado: "300 423 7449" }
validarFijo("6012345678");      // { valido: true, tipo: "nacional", ... }
```

> **NIT:** el dígito de verificación se separa con guion (`900123456-7`).

## Guardar el valor limpio

Para mostrar usa el valor **formateado**; para guardar en la base de datos y enviar al backend, el valor **limpio** (sin puntos ni espacios):

```ts
import { normalizarCedula, normalizarCelular, normalizarNIT, normalizarPlaca } from "validador-co";

normalizarCedula("1.128.124.030");     // "1128124030"
normalizarCelular("+57 300 423 7449"); // "3004237449"
normalizarNIT("800.197.268-4");        // "800197268-4"
normalizarPlaca("abc-123");            // "ABC123"
```

Si el valor no es válido, se devuelve sin cambios. Son útiles, por ejemplo, con `@Transform` de `class-transformer` en un DTO de Nest.

## Con Zod 4 (opcional)

Necesitas `zod@^4` instalado.

```ts
import { z } from "zod";
import { nitSchema, cedulaSchema, placaSchema, celularSchema } from "validador-co/zod";

const schema = z.object({ nit: nitSchema, cedula: cedulaSchema, placa: placaSchema, celular: celularSchema });
```

## Con NestJS (opcional)

Necesitas `class-validator@^0.14` instalado.

```ts
import { EsCedula, EsNIT, EsCelular } from "validador-co/class-validator";

export class CrearClienteDto {
  @EsCedula() cedula: string;
  @EsNIT() nit: string;
  @EsCelular() celular: string;
}
```

Decoradores disponibles: `@EsCedula()`, `@EsNIT()`, `@EsCelular()`, `@EsFijo()` y `@EsPlaca()`.

## Reglas

- **NIT:** base de 6 a 15 dígitos y dígito de verificación separado por guion. Algoritmo oficial de la DIAN (módulo 11). Los tests incluyen NIT reales (DIAN, Ecopetrol, Bancolombia).
- **Cédula:** 6 a 10 dígitos, sin ceros a la izquierda y sin repetir el mismo dígito.
- **Placa:** carro `ABC123` y moto `ABC12D`.
- **Celular:** 10 dígitos que empiezan por 3; acepta `+57`, `57` y `0057`.
- **Fijo:** 7 dígitos, o 10 con indicativo `60X`.

## Ideas para contribuir

- Cédula de extranjería, NUIP, PPT y otros documentos.
- Más tipos de placa (remolques, diplomáticas, etc.).
- Más casos de prueba con NIT reales.

## Licencia

MIT