import { describe, expect, it } from "vitest";
import {
  calcularDV,
  formatearCedula,
  formatearCelular,
  formatearNIT,
  validarCedula,
  validarCelular,
  validarFijo,
  validarNIT,
  validarPlaca,
} from "../src";

describe("NIT", () => {
  // NIT reales de empresas conocidas, útiles para contrastar el algoritmo.
  const reales: Array<[string, number]> = [
    ["800197268", 4], // DIAN
    ["899999068", 1], // Ecopetrol
    ["890903938", 8], // Bancolombia
  ];

  it.each(reales)("calcula el DV de %s como %i", (base, dv) => {
    expect(calcularDV(base)).toBe(dv);
  });

  it("acepta NIT con guion y con puntos", () => {
    expect(validarNIT("800197268-4").valido).toBe(true);
    expect(validarNIT("800.197.268-4").valido).toBe(true);
    expect(validarNIT(" 800 197 268-4 ").valido).toBe(true);
  });

  it("rechaza un DV incorrecto e informa el correcto", () => {
    const r = validarNIT("800197268-5");
    expect(r.valido).toBe(false);
    expect(r.error).toContain("debería ser 4");
  });

  it("exige el DV por defecto, pero se puede desactivar", () => {
    expect(validarNIT("800197268").valido).toBe(false);
    const r = validarNIT("800197268", { exigirDV: false });
    expect(r.valido).toBe(true);
    expect(r.dv).toBe(4);
  });

  it("rechaza formatos inválidos", () => {
    for (const v of ["", "abc", "12345", "800197268-", "800197268-44", "800197268-a", null, undefined, {}]) {
      expect(validarNIT(v).valido).toBe(false);
    }
  });

  it("el DV siempre es un solo dígito (0-9)", () => {
    const vistos = new Set<number>();
    for (let n = 900000000; n < 900002000; n++) {
      const dv = calcularDV(String(n));
      expect(dv).toBeGreaterThanOrEqual(0);
      expect(dv).toBeLessThanOrEqual(9);
      vistos.add(dv);
    }
    expect(vistos.has(0)).toBe(true);
    expect(vistos.has(1)).toBe(true);
  });

  it("calcularDV lanza error con una base inválida", () => {
    expect(() => calcularDV("12a")).toThrow(RangeError);
    expect(() => calcularDV("")).toThrow(RangeError);
  });

  it("formatea", () => {
    expect(formatearNIT("800197268")).toBe("800.197.268-4");
    expect(formatearNIT("xyz")).toBe("xyz");
  });
});

describe("Cédula", () => {
  it("acepta números válidos con o sin puntos", () => {
    expect(validarCedula("1234567890").valido).toBe(true);
    expect(validarCedula("1.234.567.890").valido).toBe(true);
    expect(validarCedula(79123456).valido).toBe(true);
  });

  it("rechaza longitudes y caracteres inválidos", () => {
    expect(validarCedula("12345").valido).toBe(false);
    expect(validarCedula("12345678901").valido).toBe(false);
    expect(validarCedula("12345a78").valido).toBe(false);
    expect(validarCedula("0123456789").valido).toBe(false);
    expect(validarCedula("").valido).toBe(false);
    expect(validarCedula(undefined).valido).toBe(false);
  });

  it("rechaza dígitos repetidos", () => {
    expect(validarCedula("1111111111").valido).toBe(false);
  });

  it("formatea", () => {
    expect(formatearCedula("1234567890")).toBe("1.234.567.890");
    expect(formatearCedula("79123456")).toBe("79.123.456");
  });
});

describe("Placa", () => {
  it("detecta carro y moto", () => {
    expect(validarPlaca("ABC123")).toMatchObject({ valido: true, tipo: "carro", placa: "ABC123" });
    expect(validarPlaca("abc12d")).toMatchObject({ valido: true, tipo: "moto", placa: "ABC12D" });
    expect(validarPlaca("ABC-123")).toMatchObject({ valido: true, tipo: "carro" });
    expect(validarPlaca(" abc 123 ")).toMatchObject({ valido: true, tipo: "carro" });
    expect(validarPlaca("IFR83")).toMatchObject({ valido: true, tipo: "moto" });
  });

  it("rechaza formatos inválidos", () => {
    for (const v of ["", "AB1234", "ABCD12", "123ABC", "ABC1234", "ABC1D2", 123, null]) {
      expect(validarPlaca(v).valido).toBe(false);
    }
  });
});

describe("Celular", () => {
  it("acepta 10 dígitos que empiezan por 3", () => {
    expect(validarCelular("3001234567").valido).toBe(true);
    expect(validarCelular("300 123 4567").valido).toBe(true);
    expect(validarCelular("(300) 123-4567").valido).toBe(true);
  });

  it("acepta indicativo de país", () => {
    expect(validarCelular("+57 300 123 4567").numero).toBe("3001234567");
    expect(validarCelular("573001234567").numero).toBe("3001234567");
    expect(validarCelular("0057 3001234567").numero).toBe("3001234567");
  });

  it("rechaza números inválidos", () => {
    for (const v of ["", "2001234567", "300123456", "30012345678", "30012a4567", null]) {
      expect(validarCelular(v).valido).toBe(false);
    }
  });

  it("formatea", () => {
    expect(formatearCelular("+573001234567")).toBe("300 123 4567");
  });
});

describe("Teléfono fijo", () => {
  it("acepta 7 dígitos locales", () => {
    expect(validarFijo("2345678")).toMatchObject({ valido: true, tipo: "local" });
    expect(validarFijo("234 5678").valido).toBe(true);
  });

  it("acepta 10 dígitos con indicativo 60X", () => {
    expect(validarFijo("6012345678")).toMatchObject({ valido: true, tipo: "nacional" });
    expect(validarFijo("+57 (601) 234 5678").numero).toBe("6012345678");
  });

  it("rechaza celulares y otros formatos", () => {
    for (const v of ["3001234567", "12345", "6092345678", "", null]) {
      expect(validarFijo(v).valido).toBe(false);
    }
  });
});
