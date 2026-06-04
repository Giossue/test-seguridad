// ¿QUÉ ES EL MODO TÚNEL?
// En Modo Túnel, TODO el paquete IP original (cabecera + datos) se encapsula dentro de un nuevo paquete IP.
// El paquete viaja entre gateways, no directamente entre los hosts finales.
// ¿QUÉ ES LA CARGA ÚTIL (PAYLOAD)? Son los datos que queremos transmitir: aquí, la transferencia bancaria.
// ¿QUÉ REPRESENTA EL ENCAPSULAMIENTO? Envolver el paquete original con capas: IP exterior → capa de encapsulamiento → IP original → payload protegido → cierre visual.
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
