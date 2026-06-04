// ¿QUÉ ES EL MODO TÚNEL?
// En Modo Túnel, TODO el paquete IP original (cabecera + datos) es encapsulado dentro de un nuevo paquete IP.
// El paquete viaja entre los gateways (puntos extremos del túnel), no entre los hosts finales directamente.
// ¿QUÉ ES LA CARGA ÚTIL (PAYLOAD)? Es el mensaje o dato que queremos transmitir de forma segura.
// En este simulador: los datos de la transferencia bancaria.
// ¿QUÉ REPRESENTA EL ENCAPSULAMIENTO? Es envolver el paquete original con nuevas capas:
// IP exterior → capa de encapsulamiento → IP original → payload protegido → cierre visual.

export type SimulationState =
  | "idle"
  | "encapsulando"
  | "transmitiendo"
  | "desencapsulando"
  | "recibido";

export interface TransferData {
  cuenta_origen: string;
  cuenta_destino: string;
  monto: number;
  mensaje: string;
}

export interface TunnelPacket {
  packet_id: string;
  outer_ip_header: {
    src_ip: string;
    dst_ip: string;
    protocol: string;
    descripcion: string;
  };
  encapsulation_header: {
    tipo: string;
    id_visual: string;
    descripcion: string;
  };
  inner_ip_header: {
    src_ip: string;
    dst_ip: string;
    descripcion: string;
  };
  payload_protegido: string;
  payload_original: string;
  encapsulation_trailer: {
    relleno_visual: string;
    descripcion: string;
  };
  timestamp?: string;
  datos_originales: TransferData;
}

export interface EncapsulateResponse {
  status: "encapsulado";
  packet: TunnelPacket;
}

export interface DecapsulationResult {
  status: "recibido";
  mensaje: string;
  datos_recuperados: TransferData;
  payload_descifrado?: string;
  descifrado_exitoso?: boolean;
  descripcion: string;
}

export interface LogEntry {
  timestamp: string;
  estado: SimulationState;
  mensaje: string;
  simulation_id?: string;
}

export interface SimulationHistoryItem {
  timestamp: string;
  simulation_id?: string;
  packet_id: string;
  cuenta_origen: string;
  cuenta_destino: string;
  monto: number;
  mensaje_original?: string;
  estado: "recibido" | "error";
  payload_original?: string;
  payload_cifrado?: string;
  payload_descifrado?: string;
  descifrado_exitoso?: boolean;
  outer_src_ip?: string;
  outer_dst_ip?: string;
  outer_protocol?: string;
  inner_src_ip?: string;
  inner_dst_ip?: string;
  encapsulation_type?: string;
  encapsulation_note?: string;
  eventos?: LogEntry[];
}
