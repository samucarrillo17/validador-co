/** Resultado base que devuelven todos los validadores. */
export interface Resultado {
  valido: boolean;
  /** Mensaje en español, solo presente cuando `valido` es false. */
  error?: string;
}

export function invalido<T extends Resultado = Resultado>(error: string): T {
  return { valido: false, error } as T;
}

/** Convierte el valor a texto si es string o number; si no, devuelve null. */
export function aTexto(valor: unknown): string | null {
  if (typeof valor === "string") return valor;
  if (typeof valor === "number" && Number.isFinite(valor)) return String(valor);
  return null;
}
