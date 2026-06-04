// ¿QUÉ ES EL MODO TÚNEL?
// En Modo Túnel, TODO el paquete IP original (cabecera + datos) es encapsulado dentro de un nuevo paquete IP.
// El paquete viaja entre los gateways (puntos extremos del túnel), no entre los hosts finales directamente.
// ¿QUÉ ES LA CARGA ÚTIL (PAYLOAD)? Es el mensaje o dato que queremos transmitir de forma segura.
// En este simulador: los datos de la transferencia bancaria.
// ¿QUÉ REPRESENTA EL ENCAPSULAMIENTO? Es envolver el paquete original con nuevas capas:
// IP exterior → capa de encapsulamiento → IP original → payload protegido → cierre visual.
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock3,
  Eye,
  FileText,
  History,
  Layers,
  Settings,
  Shield,
  Trash2,
  Unlock,
  X,
  type LucideIcon,
} from "lucide-react";

import { PacketVisual } from "@/components/PacketVisual";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type {
  DecapsulationResult,
  LogEntry,
  SimulationHistoryItem,
  SimulationState,
  TunnelPacket,
} from "@/types/tunnel";

interface StatusLogProps {
  simulationState: SimulationState;
  packet: TunnelPacket | null;
  timestamps: Partial<Record<SimulationState, string>>;
  logEntries: LogEntry[];
  history: SimulationHistoryItem[];
  result: DecapsulationResult | null;
  error: string | null;
  onClearEventHistory: () => void;
  onClearTransferHistory: () => void;
  onClearAllHistory: () => void;
}

interface StepDefinition {
  id: number;
  label: string;
  icon: LucideIcon;
  estado: SimulationState;
  description: string;
}

const steps: StepDefinition[] = [
  {
    id: 1,
    label: "Mensaje creado",
    icon: FileText,
    estado: "idle",
    description: "Se arma la carga útil con los datos bancarios originales.",
  },
  {
    id: 2,
    label: "Encapsulando",
    icon: Layers,
    estado: "encapsulando",
    description:
      "Gateway A envuelve el paquete original y protege la carga útil.",
  },
  {
    id: 3,
    label: "Transmisión segura",
    icon: Shield,
    estado: "transmitiendo",
    description:
      "El paquete encapsulado viaja lento entre Gateway A y Gateway B.",
  },
  {
    id: 4,
    label: "Desencapsulando",
    icon: Unlock,
    estado: "desencapsulando",
    description:
      "Gateway B retira capas externas y recupera el paquete interno.",
  },
  {
    id: 5,
    label: "Mensaje recibido",
    icon: CheckCircle2,
    estado: "recibido",
    description: "La carga útil conceptual llega al banco y se confirma.",
  },
];

const stateRank: Record<SimulationState, number> = {
  idle: 1,
  encapsulando: 2,
  transmitiendo: 3,
  desencapsulando: 4,
  recibido: 5,
};

const stateLabel: Record<SimulationState, string> = {
  idle: "En espera",
  encapsulando: "Encapsulando",
  transmitiendo: "Transmitiendo",
  desencapsulando: "Desencapsulando",
  recibido: "Recibido",
};

function truncate(value: string | undefined, max = 78) {
  if (!value) {
    return "No disponible";
  }

  return value.length > max ? `${value.slice(0, max)}...` : value;
}

function successLabel(value: boolean | undefined) {
  if (value === undefined) {
    return "Sin validar";
  }

  return value ? "Correcto" : "Falló";
}

function SummaryItem({
  label,
  value,
}: {
  label: string;
  value: string | number | undefined;
}) {
  return (
    <div className="rounded-xl border border-tunnel-border/70 bg-slate-50/80 p-3">
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-tunnel-muted">
        {label}
      </p>
      <p className="mono-data mt-1 truncate text-sm font-semibold text-tunnel-text">
        {String(value ?? "No disponible")}
      </p>
    </div>
  );
}

function CompactField({
  label,
  value,
}: {
  label: string;
  value: string | number | boolean | undefined;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-tunnel-border/60 py-2 last:border-b-0">
      <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-tunnel-muted">
        {label}
      </span>
      <span className="mono-data max-w-[65%] truncate text-right text-xs text-tunnel-text">
        {String(value ?? "No disponible")}
      </span>
    </div>
  );
}

function PayloadPanel({
  label,
  value,
}: {
  label: string;
  value: string | undefined;
}) {
  return (
    <div className="rounded-xl border border-tunnel-border/70 bg-white p-3">
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-tunnel-muted">
        {label}
      </p>
      <p className="mono-data mt-2 break-words text-xs leading-relaxed text-tunnel-text">
        {truncate(value, 180)}
      </p>
    </div>
  );
}

function eventsForItem(item: SimulationHistoryItem, logEntries: LogEntry[]) {
  if (item.eventos?.length) {
    return item.eventos;
  }

  if (!item.simulation_id) {
    return [];
  }

  return logEntries
    .filter((entry) => entry.simulation_id === item.simulation_id)
    .reverse();
}

function historyItemId(item: SimulationHistoryItem, index: number) {
  return `${item.simulation_id ?? item.packet_id}-${item.timestamp}-${index}`;
}

function HistoryDetailModal({
  events,
  item,
  onClose,
}: {
  events: LogEntry[];
  item: SimulationHistoryItem;
  onClose: () => void;
}) {
  const isSuccessful = item.descifrado_exitoso === true;
  const visibleEvents = events.slice(0, 5);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
      <button
        aria-label="Cerrar modal"
        className="absolute inset-0 cursor-default"
        onClick={onClose}
        type="button"
      />

      <motion.div
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative z-10 flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-tunnel-border bg-white shadow-2xl shadow-slate-950/30"
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        transition={{ duration: 0.18 }}
      >
        <header className="border-b border-tunnel-border/80 bg-white px-5 py-4">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-tunnel-accent">
                Detalle del envío
              </p>
              <h2 className="mt-1 text-xl font-semibold text-tunnel-text">
                Transferencia por túnel
              </h2>
              <p className="mono-data mt-1 text-[11px] text-tunnel-muted">
                ID {item.packet_id} · {item.timestamp}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Badge
                className={
                  isSuccessful
                    ? "bg-tunnel-secure/12 text-tunnel-secure"
                    : "bg-destructive/12 text-destructive"
                }
              >
                {successLabel(item.descifrado_exitoso)}
              </Badge>
              <Button
                className="shrink-0"
                onClick={onClose}
                size="icon"
                type="button"
                variant="outline"
              >
                <X className="size-4" />
              </Button>
            </div>
          </div>
        </header>

        <div className="min-h-0 overflow-y-auto p-5">
          <section className="grid gap-3 md:grid-cols-3">
            <SummaryItem
              label="Monto"
              value={`$${item.monto.toLocaleString("es-ES")}`}
            />
            <SummaryItem label="Origen" value={item.cuenta_origen} />
            <SummaryItem label="Destino" value={item.cuenta_destino} />
          </section>

          <section className="mt-4 rounded-2xl border border-tunnel-border/70 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-tunnel-muted">
                  Ruta del encapsulamiento
                </p>
                <p className="mt-1 text-sm text-tunnel-muted">
                  Se agrega una cabecera exterior para transportar el paquete
                  original por el túnel.
                </p>
              </div>
              <Badge className="border-tunnel-accent/30 bg-tunnel-accent/12 text-tunnel-accent">
                {item.outer_protocol ?? "Túnel educativo"}
              </Badge>
            </div>

            <div className="mt-4 grid gap-3 lg:grid-cols-[1fr_auto_1fr] lg:items-center">
              <div className="rounded-xl border border-tunnel-accent/25 bg-tunnel-accent/5 p-3">
                <p className="text-xs font-semibold text-tunnel-accent">
                  Cabecera exterior
                </p>
                <CompactField label="Origen" value={item.outer_src_ip} />
                <CompactField label="Destino" value={item.outer_dst_ip} />
              </div>

              <div className="hidden rounded-full border border-tunnel-border bg-white p-2 text-tunnel-muted lg:block">
                <ArrowRight className="size-4" />
              </div>

              <div className="rounded-xl border border-tunnel-secure/25 bg-tunnel-secure/5 p-3">
                <p className="text-xs font-semibold text-tunnel-secure">
                  Paquete original interno
                </p>
                <CompactField label="Origen" value={item.inner_src_ip} />
                <CompactField label="Destino" value={item.inner_dst_ip} />
              </div>
            </div>
          </section>

          <section className="mt-4 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="rounded-2xl border border-tunnel-border/70 bg-white p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-tunnel-muted">
                Carga útil
              </p>
              <CompactField label="Mensaje" value={item.mensaje_original} />
              <CompactField
                label="Descifrado"
                value={successLabel(item.descifrado_exitoso)}
              />
              <PayloadPanel
                label="Payload recuperado"
                value={item.payload_descifrado}
              />
            </div>

            <PayloadPanel
              label="Payload protegido"
              value={item.payload_cifrado}
            />
          </section>

          <section className="mt-4 rounded-2xl border border-tunnel-border/70 bg-white p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-tunnel-muted">
                Proceso clave
              </p>
              {events.length > visibleEvents.length ? (
                <span className="text-xs text-tunnel-muted">
                  +{events.length - visibleEvents.length} eventos más
                </span>
              ) : null}
            </div>

            <div className="mt-3 flex flex-col gap-2">
              {visibleEvents.length === 0 ? (
                <p className="text-sm text-tunnel-muted">
                  Sin eventos registrados para este envío.
                </p>
              ) : (
                visibleEvents.map((entry, eventIndex) => (
                  <div
                    className="grid grid-cols-[74px_1fr] gap-3 text-sm"
                    key={`${item.packet_id}-${eventIndex}-${entry.timestamp}-${entry.estado}`}
                  >
                    <span className="mono-data text-xs text-tunnel-accent">
                      {entry.timestamp}
                    </span>
                    <p className="min-w-0 text-tunnel-text/85">
                      <span className="font-semibold text-tunnel-muted">
                        {entry.estado}
                      </span>{" "}
                      · {entry.mensaje}
                    </p>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </motion.div>
    </div>
  );
}

export function StatusLog(props: StatusLogProps) {
  const {
    simulationState,
    packet,
    timestamps,
    logEntries,
    history,
    result,
    error,
    onClearAllHistory,
  } = props;
  const [openHistoryId, setOpenHistoryId] = useState<string | null>(null);
  const currentRank = stateRank[simulationState];
  const shouldShowPacket = packet && simulationState !== "idle";
  const selectedHistory = useMemo(() => {
    if (!openHistoryId) {
      return null;
    }

    return (
      history.find(
        (item, index) => historyItemId(item, index) === openHistoryId,
      ) ?? null
    );
  }, [history, openHistoryId]);
  const selectedHistoryEvents = selectedHistory
    ? eventsForItem(selectedHistory, logEntries)
    : [];

  return (
    <>
      <Card className="h-full overflow-hidden border-tunnel-border/80 bg-white shadow-xl shadow-slate-200/80">
        <CardHeader className="gap-4 border-b border-tunnel-border/80 bg-white">
          <div className="flex items-start justify-between gap-4">
            <div>
              <CardTitle className="text-xl tracking-tight text-tunnel-text">
                Bitácora
              </CardTitle>
              <CardDescription className="text-tunnel-muted">
                Proceso, historial completo y configuración.
              </CardDescription>
            </div>
            <Badge className="border-tunnel-accent/30 bg-tunnel-accent/12 text-tunnel-accent hover:bg-tunnel-accent/16">
              <Activity className="size-3.5" data-icon="inline-start" />
              {stateLabel[simulationState]}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="max-h-[calc(100vh-2rem)] overflow-y-auto p-5">
          <Tabs defaultValue="proceso">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="proceso">Proceso</TabsTrigger>
              <TabsTrigger value="historial">Historial</TabsTrigger>
              <TabsTrigger value="configuracion">Config</TabsTrigger>
            </TabsList>

            <TabsContent value="proceso">
              <div className="flex flex-col gap-3">
                {steps.map((step) => {
                  const StepIcon = step.icon;
                  const rank = stateRank[step.estado];
                  const isActive = simulationState === step.estado;
                  const isComplete =
                    currentRank > rank ||
                    (simulationState === "recibido" &&
                      step.estado === "recibido");
                  const timestamp = timestamps[step.estado];

                  return (
                    <div
                      className="rounded-2xl border border-tunnel-border/70 bg-white p-3"
                      key={step.id}
                    >
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl border border-tunnel-border bg-tunnel-bg/80">
                          {isComplete ? (
                            <CheckCircle2 className="size-5 text-tunnel-secure" />
                          ) : isActive ? (
                            simulationState === "idle" ? (
                              <StepIcon className="size-5 text-tunnel-accent" />
                            ) : (
                              <motion.div
                                animate={{ rotate: 360 }}
                                transition={{
                                  duration: 1.2,
                                  ease: "linear",
                                  repeat: Infinity,
                                }}
                              >
                                <StepIcon className="size-5 text-tunnel-accent" />
                              </motion.div>
                            )
                          ) : (
                            <Circle className="size-4 text-tunnel-muted" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-semibold text-tunnel-text">
                              {step.label}
                            </p>
                            <span className="mono-data flex items-center gap-1 text-[10px] text-tunnel-muted">
                              <Clock3 className="size-3" />
                              {timestamp ?? (isActive ? "activo" : "pendiente")}
                            </span>
                          </div>
                          <p className="mt-1 text-sm leading-relaxed text-tunnel-muted">
                            {step.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {shouldShowPacket ? <PacketVisual packet={packet} /> : null}

                {result ? (
                  <div className="rounded-2xl border border-tunnel-secure/30 bg-tunnel-secure/10 p-4">
                    <p className="font-semibold text-tunnel-secure">
                      {result.mensaje}
                    </p>
                    <p className="mt-1 text-sm text-tunnel-muted">
                      {result.descripcion}
                    </p>
                  </div>
                ) : null}

                {error ? (
                  <div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive-foreground">
                    {error}
                  </div>
                ) : null}
              </div>
            </TabsContent>

            <TabsContent value="historial">
              <div className="rounded-2xl border border-tunnel-border/70 bg-white p-4">
                <div className="mb-3 flex items-center gap-2">
                  <History className="size-4 text-tunnel-accent" />
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-tunnel-muted">
                    Historial completo por envío
                  </p>
                </div>

                <div className="flex max-h-[620px] flex-col gap-3 overflow-y-auto pr-1">
                  {history.length === 0 ? (
                    <p className="text-sm text-tunnel-muted">
                      Sin pruebas guardadas.
                    </p>
                  ) : (
                    history.map((item, index) => {
                      const itemId = historyItemId(item, index);

                      return (
                        <div
                          className="rounded-2xl border border-tunnel-border/70 bg-white p-3"
                          key={itemId}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <p className="font-semibold text-tunnel-text">
                                Envío {index + 1} · {item.packet_id}
                              </p>
                              <p className="mono-data mt-1 text-[11px] text-tunnel-muted">
                                {item.timestamp} · {item.cuenta_origen} →{" "}
                                {item.cuenta_destino} · $
                                {item.monto.toLocaleString("es-ES")}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge
                                className={
                                  item.estado === "recibido"
                                    ? "bg-tunnel-secure/12 text-tunnel-secure"
                                    : "bg-destructive/12 text-destructive"
                                }
                              >
                                {item.estado}
                              </Badge>
                              <Button
                                aria-label="Ver detalle del envío"
                                className="shrink-0"
                                onClick={() => setOpenHistoryId(itemId)}
                                size="icon"
                                type="button"
                                variant="outline"
                              >
                                <Eye className="size-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="configuracion">
              <div className="rounded-2xl border border-tunnel-border/70 bg-white p-4">
                <div className="mb-4 flex items-center gap-2">
                  <Settings className="size-4 text-tunnel-accent" />
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-tunnel-muted">
                    Configuración
                  </p>
                </div>

                <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-3">
                  <p className="font-semibold text-destructive">
                    Borrar historial
                  </p>
                  <p className="mt-1 text-sm text-tunnel-muted">
                    Elimina todas las pruebas guardadas, eventos y detalles de
                    cifrado.
                  </p>
                  <Button
                    className="mt-3 w-full"
                    onClick={onClearAllHistory}
                    type="button"
                    variant="destructive"
                  >
                    <Trash2 className="size-4" />
                    Borrar todas las pruebas
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {selectedHistory ? (
        <HistoryDetailModal
          events={selectedHistoryEvents}
          item={selectedHistory}
          onClose={() => setOpenHistoryId(null)}
        />
      ) : null}
    </>
  );
}
