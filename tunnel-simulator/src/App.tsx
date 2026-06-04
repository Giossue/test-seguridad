// ¿QUÉ ES EL MODO TÚNEL?
// En Modo Túnel, TODO el paquete IP original (cabecera + datos) es encapsulado dentro de un nuevo paquete IP.
// El paquete viaja entre los gateways (puntos extremos del túnel), no entre los hosts finales directamente.
// ¿QUÉ ES LA CARGA ÚTIL (PAYLOAD)? Es el mensaje o dato que queremos transmitir de forma segura.
// En este simulador: los datos de la transferencia bancaria.
// ¿QUÉ REPRESENTA EL ENCAPSULAMIENTO? Es envolver el paquete original con nuevas capas:
// IP exterior → capa de encapsulamiento → IP original → payload protegido → cierre visual.
import { useEffect, useMemo, useState } from "react";

import { StatusLog } from "@/components/StatusLog";
import { TransferForm } from "@/components/TransferForm";
import { TunnelAnimation } from "@/components/TunnelAnimation";
import type {
  DecapsulationResult,
  EncapsulateResponse,
  LogEntry,
  SimulationHistoryItem,
  SimulationState,
  TransferData,
  TunnelPacket,
} from "@/types/tunnel";

const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";
const ENCAPSULATION_DURATION_MS = 4000;
const TRANSMISSION_DURATION_MS = 12000;
const DECAPSULATION_DURATION_MS = 4500;
const TRANSFER_HISTORY_KEY = "tunnel-simulator-transfer-history";
const EVENT_HISTORY_KEY = "tunnel-simulator-event-history";
const busyStates: SimulationState[] = [
  "encapsulando",
  "transmitiendo",
  "desencapsulando",
];

function delay(milliseconds: number) {
  return new Promise((resolve) => window.setTimeout(resolve, milliseconds));
}

function timestamp() {
  return new Date().toLocaleTimeString("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Error desconocido";
}

function createSimulationId() {
  return `ENVIO-${Date.now().toString(36).toUpperCase()}`;
}

function readStorageArray<Item>(key: string): Item[] {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as Item[]) : [];
  } catch {
    return [];
  }
}

function buildHistoryItem({
  data,
  estado,
  eventos,
  packet,
  result,
  simulationId,
}: {
  data: TransferData;
  estado: SimulationHistoryItem["estado"];
  eventos: LogEntry[];
  packet: TunnelPacket | null;
  result: DecapsulationResult | null;
  simulationId: string;
}): SimulationHistoryItem {
  return {
    timestamp: timestamp(),
    simulation_id: simulationId,
    packet_id: packet?.packet_id ?? "SIN-PAQ",
    cuenta_origen: data.cuenta_origen,
    cuenta_destino: data.cuenta_destino,
    monto: data.monto,
    mensaje_original: data.mensaje,
    estado,
    payload_original: packet?.payload_original,
    payload_cifrado: packet?.payload_protegido,
    payload_descifrado: result?.payload_descifrado,
    descifrado_exitoso: result?.descifrado_exitoso,
    outer_src_ip: packet?.outer_ip_header.src_ip,
    outer_dst_ip: packet?.outer_ip_header.dst_ip,
    outer_protocol: packet?.outer_ip_header.protocol,
    inner_src_ip: packet?.inner_ip_header.src_ip,
    inner_dst_ip: packet?.inner_ip_header.dst_ip,
    encapsulation_type: packet?.encapsulation_header.tipo,
    encapsulation_note: packet?.encapsulation_header.descripcion,
    eventos,
  };
}

function App() {
  const [simulationState, setSimulationState] =
    useState<SimulationState>("idle");
  const [packet, setPacket] = useState<TunnelPacket | null>(null);
  const [result, setResult] = useState<DecapsulationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [timestamps, setTimestamps] = useState<
    Partial<Record<SimulationState, string>>
  >({});
  const [logEntries, setLogEntries] = useState<LogEntry[]>(() =>
    readStorageArray<LogEntry>(EVENT_HISTORY_KEY),
  );
  const [history, setHistory] = useState<SimulationHistoryItem[]>(() =>
    readStorageArray<SimulationHistoryItem>(TRANSFER_HISTORY_KEY),
  );

  const isBusy = busyStates.includes(simulationState);
  const apiHint = useMemo(
    () => `Backend FastAPI esperado en ${API_BASE_URL}`,
    [],
  );

  useEffect(() => {
    window.localStorage.setItem(EVENT_HISTORY_KEY, JSON.stringify(logEntries));
  }, [logEntries]);

  useEffect(() => {
    window.localStorage.setItem(TRANSFER_HISTORY_KEY, JSON.stringify(history));
  }, [history]);

  const addLog = (
    estado: SimulationState,
    mensaje: string,
    simulationId: string,
  ) => {
    const entry = {
      timestamp: timestamp(),
      estado,
      mensaje,
      simulation_id: simulationId,
    } satisfies LogEntry;

    setTimestamps((current) => ({ ...current, [estado]: entry.timestamp }));
    setLogEntries((current) => [entry, ...current].slice(0, 120));

    return entry;
  };

  const addHistory = (item: SimulationHistoryItem) => {
    setHistory((current) => [item, ...current].slice(0, 30));
  };

  const clearEventHistory = () => {
    setLogEntries([]);
    setTimestamps({});
    window.localStorage.removeItem(EVENT_HISTORY_KEY);
  };

  const clearTransferHistory = () => {
    setHistory([]);
    window.localStorage.removeItem(TRANSFER_HISTORY_KEY);
  };

  const clearAllHistory = () => {
    clearEventHistory();
    clearTransferHistory();
  };

  const runSimulation = async (data: TransferData) => {
    if (isBusy) {
      return;
    }

    setPacket(null);
    setResult(null);
    setError(null);
    setTimestamps({});

    const simulationId = createSimulationId();
    const runEvents: LogEntry[] = [];
    const record = (estado: SimulationState, mensaje: string) => {
      const entry = addLog(estado, mensaje, simulationId);
      runEvents.push(entry);
    };

    record("idle", "Mensaje de transferencia creado");
    setSimulationState("encapsulando");
    record("encapsulando", "Gateway A envuelve la carga útil con capas visibles");

    try {
      const encapsulateResponse = await fetch(`${API_BASE_URL}/encapsular`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!encapsulateResponse.ok) {
        throw new Error(
          `POST /encapsular respondió ${encapsulateResponse.status}`,
        );
      }

      const encapsulated =
        (await encapsulateResponse.json()) as EncapsulateResponse;

      if (!encapsulated.packet) {
        throw new Error("El backend no devolvió un paquete encapsulado");
      }

      setPacket(encapsulated.packet);
      record(
        "encapsulando",
        `Payload cifrado con Fernet. Token: ${encapsulated.packet.payload_protegido.slice(0, 28)}...`,
      );
      await delay(ENCAPSULATION_DURATION_MS);

      setSimulationState("transmitiendo");
      record("transmitiendo", "Paquete cruza el túnel en 12 segundos");
      await delay(TRANSMISSION_DURATION_MS);

      setSimulationState("desencapsulando");
      record("desencapsulando", "Gateway B separa y quita las capas");
      await delay(DECAPSULATION_DURATION_MS);

      const decapsulateResponse = await fetch(`${API_BASE_URL}/desencapsular`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packet: encapsulated.packet }),
      });

      if (!decapsulateResponse.ok) {
        throw new Error(
          `POST /desencapsular respondió ${decapsulateResponse.status}`,
        );
      }

      const decapsulated =
        (await decapsulateResponse.json()) as DecapsulationResult;

      setResult(decapsulated);
      setSimulationState("recibido");
      record(
        "recibido",
        decapsulated.descifrado_exitoso
          ? "Fernet descifró el payload y recuperó el mensaje original"
          : "Fernet no pudo descifrar el payload",
      );
      addHistory(
        buildHistoryItem({
          data,
          estado: "recibido",
          eventos: runEvents,
          packet: encapsulated.packet,
          result: decapsulated,
          simulationId,
        }),
      );
    } catch (currentError) {
      const message = `${apiHint}. Detalle: ${errorMessage(currentError)}`;
      setError(message);
      setSimulationState("idle");
      record("idle", "Simulación detenida por error de conexión o respuesta");
      addHistory(
        buildHistoryItem({
          data,
          estado: "error",
          eventos: runEvents,
          packet: null,
          result: null,
          simulationId,
        }),
      );
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden p-3 md:p-5">
      <div className="pointer-events-none absolute inset-0 banking-grid opacity-70" />
      <main className="relative grid min-h-[calc(100vh-2.5rem)] gap-4 xl:grid-cols-[minmax(280px,27%)_minmax(560px,46%)_minmax(310px,27%)]">
        <section className="min-h-[720px]">
          <TransferForm
            error={error}
            onSubmit={runSimulation}
            simulationState={simulationState}
          />
        </section>

        <section className="min-h-[720px]">
          <TunnelAnimation packet={packet} simulationState={simulationState} />
        </section>

        <section className="min-h-[720px]">
          <StatusLog
            error={error}
            history={history}
            logEntries={logEntries}
            onClearAllHistory={clearAllHistory}
            onClearEventHistory={clearEventHistory}
            onClearTransferHistory={clearTransferHistory}
            packet={packet}
            result={result}
            simulationState={simulationState}
            timestamps={timestamps}
          />
        </section>
      </main>
    </div>
  );
}

export default App;
