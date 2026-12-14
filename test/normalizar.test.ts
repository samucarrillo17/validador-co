import { describe, expect, it } from "vitest";
import {
  normalizarCedula,
  normalizarCelular,
  normalizarFijo,
  normalizarNIT,
  normalizarPlaca,
} from "../src";

describe("normalizar (valor para guardar)", () => {
  it("cédula", () => {
    expect(normalizarCedula("1.128.124.030")).toBe("1128124030");
    expect(normalizarCedula("abc")).toBe("abc");
  });

  it("celular", () => {
    expect(normalizarCelular("+57 300 423 7449")).toBe("3004237449");
    expect(normalizarCelular("123")).toBe("123");
  });

  it("fijo", () => {
    expect(normalizarFijo("(601) 234 5678")).toBe("6012345678");
  });

  it("NIT", () => {
    expect(normalizarNIT("800.197.268-4")).toBe("800197268-4");
    expect(normalizarNIT("800.197.268-5")).toBe("800.197.268-5"); // inválido: sin cambios
  });

  it("placa", () => {
    expect(normalizarPlaca("abc-123")).toBe("ABC123");
  });

  it("devuelve intactos los valores que no son texto", () => {
    expect(normalizarCedula(undefined)).toBe(undefined);
    expect(normalizarCedula(null)).toBe(null);
  });
});
