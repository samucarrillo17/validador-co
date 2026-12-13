# Validador-co

Validadores de documentos colombianos, sin dependencias: **NIT** (con dígito de verificación), **cédula**, **placa**, **celular** y **teléfono fijo**. Incluye esquemas opcionales para **Zod** con mensajes de error en español.

## Qué hace y qué NO hace

Valida **formato y coherencia** (por ejemplo, que el dígito de verificación de un NIT sea el correcto).

**No verifica identidad.** No puede comprobar que una cédula exista ni que el nombre coincida con ella: esa información está en la Registraduría y solo se consulta mediante proveedores autorizados, con consentimiento del titular (Ley de Habeas Data). Esta librería no consulta ningún servicio externo.

## Instalación

```bash
pnpm add validador-co
# opcional, para los esquemas (requiere Zod 4):
pnpm add zod@^4
```

> Los esquemas de `validador-co/zod` están hechos para **Zod 4**. Las funciones del núcleo (`validador-co`) no dependen de Zod y funcionan con cualquier versión.

## Uso básico

Todas las funciones devuelven `{ valido, error? }` más datos útiles.

```ts
import { validarNIT, validarCedula, validarPlaca, validarCelular, validarFijo } from "validador-co";

validarNIT("800.197.268-4");
// { valido: true, base: "800197268", dv: 4, formateado: "800.197.268-4" }

validarNIT("800197268-5");
// { valido: false, error: "El dígito de verificación no coincide (debería ser 4)" }

validarCedula("1.234.567.890"); // { valido: true, numero: "1234567890", formateado: "1.234.567.890" }
validarPlaca("abc12d");         // { valido: true, tipo: "moto", placa: "ABC12D" }
validarCelular("+57 300 123 4567"); // { valido: true, numero: "3001234567", formateado: "300 123 4567" }
validarFijo("6012345678");      // { valido: true, tipo: "nacional", ... }
```

Otras utilidades: `calcularDV(base)`, `formatearNIT`, `formatearCedula`, `formatearCelular`.

## Con React Hook Form

Sin Zod, usando `validate`:

```tsx
<input
  {...register("nit", {
    validate: (v) => validarNIT(v).valido || "NIT inválido",
  })}
/>
```

Mejor aún, mostrando el mensaje específico:

```tsx
validate: (v) => {
  const r = validarNIT(v);
  return r.valido || r.error;
}
```

Con `useForm({ mode: "onChange" })` se valida mientras se escribe.

## Con Zod

```ts
import { z } from "zod";
import { nitSchema, cedulaSchema, placaSchema, celularSchema } from "validador-co/zod";

const schema = z.object({
  nit: nitSchema,
  cedula: cedulaSchema,
  placa: placaSchema,
  celular: celularSchema,
});
```

Y con React Hook Form:

```tsx
import { zodResolver } from "@hookform/resolvers/zod";

const form = useForm({ resolver: zodResolver(schema), mode: "onChange" });
```

Esquemas disponibles: `nitSchema`, `nitOpcionalDVSchema`, `cedulaSchema`, `placaSchema`, `celularSchema`, `fijoSchema`. Todos recortan espacios antes de validar.

## Reglas

- **NIT:** base de 6 a 15 dígitos y dígito de verificación separado por guion. Algoritmo oficial de la DIAN (pesos 3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, 71; módulo 11). Los tests incluyen NIT reales (DIAN, Ecopetrol, Bancolombia).
- **Cédula:** 6 a 10 dígitos, sin ceros a la izquierda y sin repetir el mismo dígito.
- **Placa:** carro `ABC123` y moto `ABC12D`.
- **Celular:** 10 dígitos que empiezan por 3; acepta `+57`, `57` y `0057`.
- **Fijo:** 7 dígitos, o 10 con indicativo `60X`.

## Desarrollo

```bash
npm install
npm test
npm run build
```

## Ideas para contribuir

- Cédula de extranjería, NUIP, PPT y otros documentos.
- Más tipos de placa (remolques, diplomáticas, etc.).
- Hook o componente de React que formatee mientras se escribe.
- Más casos de prueba con NIT reales.

## Licencia

MIT
