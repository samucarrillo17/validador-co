import "reflect-metadata";
import { describe, expect, it } from "vitest";
import { validate } from "class-validator";
import { plainToInstance, Transform } from "class-transformer";
import { EsCedula, EsCelular, EsFijo, EsNIT, EsPlaca } from "../src/class-validator";
import { normalizarCedula, normalizarCelular, normalizarNIT } from "../src";

class ClienteDto {
  @EsCedula()
  cedula!: string;

  @EsNIT()
  nit!: string;

  @EsCelular()
  celular!: string;

  @EsPlaca()
  placa!: string;

  @EsFijo({ message: "El teléfono fijo no es válido" })
  fijo!: string;
}

function crear(datos: Record<string, unknown>) {
  return Object.assign(new ClienteDto(), datos);
}

const valido = {
  cedula: "1.128.124.030",
  nit: "800.197.268-4",
  celular: "+57 300 423 7449",
  placa: "abc12d",
  fijo: "6012345678",
};

describe("decoradores de class-validator", () => {
  it("acepta un DTO válido", async () => {
    expect(await validate(crear(valido))).toHaveLength(0);
  });

  it("reporta cada campo inválido con su mensaje en español", async () => {
    const errores = await validate(
      crear({ cedula: "12", nit: "800197268-5", celular: "123", placa: "X", fijo: "1" }),
    );
    const porCampo = Object.fromEntries(
      errores.map((e) => [e.property, Object.values(e.constraints ?? {})[0]]),
    );
    expect(Object.keys(porCampo).sort()).toEqual(["cedula", "celular", "fijo", "nit", "placa"]);
    expect(porCampo.cedula).toContain("entre 6 y 10");
    expect(porCampo.nit).toContain("debería ser 4");
    expect(porCampo.celular).toContain("Celular inválido");
    expect(porCampo.placa).toContain("Placa inválida");
  });

  it("respeta un mensaje personalizado", async () => {
    const errores = await validate(crear({ ...valido, fijo: "1" }));
    expect(errores).toHaveLength(1);
    expect(errores[0].constraints?.esFijo).toBe("El teléfono fijo no es válido");
  });

  it("rechaza valores ausentes o de otro tipo", async () => {
    const errores = await validate(crear({ ...valido, cedula: undefined, nit: 123 }));
    expect(errores.map((e) => e.property).sort()).toEqual(["cedula", "nit"]);
  });

  it("EsNIT acepta la opción exigirDV: false", async () => {
    class SinDv {
      @EsNIT({ exigirDV: false })
      nit!: string;
    }
    expect(await validate(Object.assign(new SinDv(), { nit: "800197268" }))).toHaveLength(0);
    expect(await validate(Object.assign(new ClienteDto(), { ...valido, nit: "800197268" }))).not.toHaveLength(0);
  });
});

describe("normalizar con @Transform (como lo haría un DTO de Nest)", () => {
  class RegistroDto {
    @Transform(({ value }) => normalizarCedula(value))
    @EsCedula()
    cedula!: string;

    @Transform(({ value }) => normalizarNIT(value))
    @EsNIT()
    nit!: string;

    @Transform(({ value }) => normalizarCelular(value))
    @EsCelular()
    celular!: string;
  }

  it("deja los valores limpios, listos para guardar", async () => {
    const dto = plainToInstance(RegistroDto, {
      cedula: "1.128.124.030",
      nit: "800.197.268-4",
      celular: "+57 300 423 7449",
    });
    expect(dto.cedula).toBe("1128124030");
    expect(dto.nit).toBe("800197268-4");
    expect(dto.celular).toBe("3004237449");
    expect(await validate(dto)).toHaveLength(0);
  });

  it("los valores inválidos pasan sin cambios y la validación los rechaza", async () => {
    const dto = plainToInstance(RegistroDto, { cedula: "abc", nit: "1", celular: "2" });
    expect(dto.cedula).toBe("abc");
    expect(await validate(dto)).toHaveLength(3);
  });
});
