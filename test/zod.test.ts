import { describe, expect, it } from "vitest";
import { z } from "zod";
import { cedulaSchema, celularSchema, fijoSchema, nitSchema, placaSchema } from "../src/zod";

describe("esquemas de Zod", () => {
  const formulario = z.object({
    nit: nitSchema,
    cedula: cedulaSchema,
    placa: placaSchema,
    celular: celularSchema,
    fijo: fijoSchema.optional(),
  });

  it("acepta un formulario válido", () => {
    const r = formulario.safeParse({
      nit: "800197268-4",
      cedula: "1.234.567.890",
      placa: "ABC123",
      celular: "+57 300 123 4567",
    });
    expect(r.success).toBe(true);
  });

  it("recorta espacios antes de validar", () => {
    expect(nitSchema.safeParse("  800197268-4  ").success).toBe(true);
  });

  it("devuelve los mensajes en español por campo", () => {
    const r = formulario.safeParse({
      nit: "800197268-5",
      cedula: "123",
      placa: "XX",
      celular: "123",
    });
    expect(r.success).toBe(false);
    if (!r.success) {
      const errores = z.flattenError(r.error).fieldErrors;
      expect(errores.nit?.[0]).toContain("dígito de verificación");
      expect(errores.cedula?.[0]).toContain("entre 6 y 10");
      expect(errores.placa?.[0]).toContain("Placa inválida");
      expect(errores.celular?.[0]).toContain("Celular inválido");
    }
  });

  it("rechaza valores que no son texto", () => {
    expect(nitSchema.safeParse(123).success).toBe(false);
  });
});
