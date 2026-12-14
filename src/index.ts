export type { Resultado } from "./tipos";
export { validarNIT, calcularDV, formatearNIT } from "./nit";
export type { ResultadoNIT, OpcionesNIT } from "./nit";
export { validarCedula, formatearCedula } from "./cedula";
export type { ResultadoCedula } from "./cedula";
export { validarPlaca } from "./placa";
export type { ResultadoPlaca, TipoPlaca } from "./placa";
export { validarCelular, validarFijo, formatearCelular } from "./telefono";
export type { ResultadoTelefono, ResultadoFijo } from "./telefono";
export {
  normalizarCedula,
  normalizarCelular,
  normalizarFijo,
  normalizarNIT,
  normalizarPlaca,
} from "./normalizar";
