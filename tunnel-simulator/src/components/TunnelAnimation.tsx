// ¿QUÉ ES EL MODO TÚNEL?
// En Modo Túnel, TODO el paquete IP original (cabecera + datos) es encapsulado dentro de un nuevo paquete IP.
// El paquete viaja entre los gateways (puntos extremos del túnel), no entre los hosts finales directamente.
// ¿QUÉ ES LA CARGA ÚTIL (PAYLOAD)? Es el mensaje o dato que queremos transmitir de forma segura.
// En este simulador: los datos de la transferencia bancaria.
// ¿QUÉ REPRESENTA EL ENCAPSULAMIENTO? Es envolver el paquete original con nuevas capas:
// IP exterior → capa de encapsulamiento → IP original → payload protegido → cierre visual.
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Network, Server } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { SimulationState, TunnelPacket } from "@/types/tunnel";

interface TunnelAnimationProps {
  simulationState: SimulationState;
  packet: TunnelPacket | null;
}

const TRANSMISSION_DURATION_SECONDS = 12;

const statusCopy: Record<
  SimulationState,
  { label: string; description: string }
> = {
  idle: {
    label: "SISTEMA LISTO",
    description: "Ingresa una transferencia para iniciar el túnel.",
  },
  encapsulando: {
    label: "PASO 1 · ENCAPSULANDO",
    description: "Gateway A agrega capas al payload.",
  },
  transmitiendo: {
    label: "PASO 2 · TRANSMITIENDO",
    description: "El paquete encapsulado cruza lentamente el túnel.",
  },
  desencapsulando: {
    label: "PASO 3 · DESENCAPSULANDO",
    description: "Gateway B separa y retira las capas.",
  },
  recibido: {
    label: "PASO 4 · RECIBIDO ✓",
    description: "El banco recupera el payload original.",
  },
};

const packetPosition: Record<SimulationState, number> = {
  idle: 95,
  encapsulando: 285,
  transmitiendo: 495,
  desencapsulando: 610,
  recibido: 720,
};

const protectedStates: SimulationState[] = [
  "encapsulando",
  "transmitiendo",
  "desencapsulando",
];

const phasePercent: Record<SimulationState, number> = {
  idle: 0,
  encapsulando: 25,
  transmitiendo: 50,
  desencapsulando: 75,
  recibido: 100,
};

const packetLayers = [
  { label: "▓▓ IP EXTERNA", fill: "#00e5ff", text: "#001014" },
  { label: "░░ CAPA ENC", fill: "#1d4ed8", text: "#dff9ff" },
  { label: "██ IP ORIGINAL", fill: "#cbd5e1", text: "#0f172a" },
  { label: "◈◈ PAYLOAD🔒", fill: "#ffc107", text: "#1a1200", pulse: true },
  { label: "▒▒ CIERRE", fill: "#1a2e1a", text: "#00ff88" },
];

const particleRows = [170, 188, 206, 224, 242, 260, 278, 296];

function HostCard({
  type,
  label,
  ip,
  x,
  y,
  active,
}: {
  type: "client" | "bank";
  label: string;
  ip: string;
  x: number;
  y: number;
  active: boolean;
}) {
  const border = type === "client" ? "#00e5ff" : "#00ff88";

  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        width="152"
        height="86"
        rx="12"
        fill="#020c07"
        stroke={border}
        strokeWidth="2"
        filter="url(#hostGlow)"
      />
      <rect x="14" y="18" width="16" height="16" rx="3" fill={border} />
      {active ? (
        <motion.circle
          animate={{ opacity: [0.25, 1, 0.25] }}
          cx="132"
          cy="26"
          fill={border}
          r="5"
          transition={{ duration: 1, repeat: Infinity }}
        />
      ) : (
        <circle cx="132" cy="26" fill="#1a2e1a" r="5" />
      )}
      <text
        className="fill-[#dff9ff] font-mono text-[15px] font-bold"
        x="40"
        y="31"
      >
        {label}
      </text>
      <text className="fill-[#00ff88] font-mono text-[12px]" x="14" y="61">
        {ip}
      </text>
    </g>
  );
}

function PayloadOnly() {
  return (
    <g>
      <rect
        x="-72"
        y="-34"
        width="144"
        height="68"
        rx="10"
        fill="#00ff88"
        stroke="#00ff88"
        strokeWidth="2"
        filter="url(#packetGlow)"
      />
      <text
        className="fill-black font-mono text-[15px] font-bold"
        textAnchor="middle"
        x="0"
        y="-4"
      >
        PAYLOAD
      </text>
      <text
        className="fill-black font-mono text-[10px] font-bold"
        textAnchor="middle"
        x="0"
        y="18"
      >
        ORIGINAL
      </text>
    </g>
  );
}

function NetworkPacket({ state }: { state: SimulationState }) {
  const peeling = state === "desencapsulando";

  return (
    <g>
      <rect
        x="-108"
        y="-104"
        width="216"
        height="208"
        rx="14"
        fill="#020c07"
        stroke="#00ff88"
        strokeWidth="2.5"
        filter="url(#packetGlow)"
      />
      {packetLayers.map((layer, index) => {
        const detach = peeling && index <= 1;
        return (
          <motion.g
            animate={{
              opacity: detach ? 0 : 1,
              x: detach ? (index === 0 ? -42 : 42) : 0,
              y: detach ? -52 - index * 18 : 0,
            }}
            key={layer.label}
            transition={{ duration: 1.1 }}
          >
            <rect
              x="-92"
              y={-86 + index * 39}
              width="184"
              height="30"
              rx="6"
              fill={layer.fill}
              opacity={layer.pulse ? 0.95 : 0.86}
            />
            <rect
              x="-92"
              y={-86 + index * 39}
              width="9"
              height="30"
              rx="4"
              fill="#ffffff"
              opacity="0.85"
            />
            {layer.pulse ? (
              <motion.rect
                animate={{ opacity: [0.25, 0.72, 0.25] }}
                x="-92"
                y={-86 + index * 39}
                width="184"
                height="30"
                rx="6"
                fill="#fff8d6"
                transition={{ duration: 1.1, repeat: Infinity }}
              />
            ) : null}
            <text
              className="font-mono text-[12px] font-bold"
              fill={layer.text}
              x="-76"
              y={-66 + index * 39}
            >
              {layer.label}
            </text>
          </motion.g>
        );
      })}
    </g>
  );
}

function PacketGlyph({
  protectedMode,
  state,
}: {
  protectedMode: boolean;
  state: SimulationState;
}) {
  return protectedMode ? <NetworkPacket state={state} /> : <PayloadOnly />;
}

function PhaseProgress({
  simulationState,
}: {
  simulationState: SimulationState;
}) {
  const percent = phasePercent[simulationState];
  const filled = Math.round(percent / 5);
  const bar = "█".repeat(filled) + "░".repeat(20 - filled);

  return (
    <div className="border-t border-[#00ff8840] px-5 py-4 font-mono text-[#00ff88]">
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm md:text-base">
        <span>
          &gt; FASE {bar} {percent}% [{simulationState}
          {simulationState === "recibido" ? " ✓" : ""}]
        </span>
        <span className="text-[#00e5ff]">
          TIMER: {new Date().toLocaleTimeString("es-ES")}
        </span>
      </div>
    </div>
  );
}

function TunnelSvg({
  simulationState,
  packet,
  compact = false,
}: {
  simulationState: SimulationState;
  packet: TunnelPacket | null;
  compact?: boolean;
}) {
  const isActive = simulationState !== "idle" && simulationState !== "recibido";
  const protectedMode = protectedStates.includes(simulationState);
  const packetId = packet?.packet_id ?? "PKT-READY";
  const clientIp = packet?.inner_ip_header.src_ip ?? "192.168.1.x";
  const bankIp = packet?.inner_ip_header.dst_ip ?? "192.168.1.20";
  const packetAnimation =
    simulationState === "transmitiendo"
      ? { x: [285, 340, 420, 495], y: [230, 230, 230, 230] }
      : {
          x: packetPosition[simulationState],
          y: simulationState === "recibido" ? 325 : 230,
        };

  if (compact) {
    return (
      <svg className="h-36 w-full" role="img" viewBox="0 0 520 160">
        <defs>
          <filter id="compactGlow">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <text
          className="fill-[#00ff88] font-mono text-[14px] font-bold"
          x="26"
          y="42"
        >
          CLIENTE
        </text>
        <line
          filter="url(#compactGlow)"
          stroke="#00e5ff"
          strokeDasharray="10 8"
          strokeWidth="4"
          x1="112"
          x2="408"
          y1="78"
          y2="78"
        />
        <rect
          x="224"
          y="56"
          width="72"
          height="40"
          rx="8"
          fill="#020c07"
          stroke="#00ff88"
        />
        <text
          className="fill-[#00e5ff] font-mono text-[12px] font-bold"
          textAnchor="middle"
          x="260"
          y="81"
        >
          TÚNEL
        </text>
        <text
          className="fill-[#00ff88] font-mono text-[14px] font-bold"
          x="418"
          y="42"
        >
          BANCO
        </text>
      </svg>
    );
  }

  return (
    <svg
      aria-label="Animación terminal del túnel IPsec"
      className="h-full min-h-[520px] w-full font-mono"
      role="img"
      viewBox="0 0 820 460"
    >
      <defs>
        <filter id="glow">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="packetGlow">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="hostGlow">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <marker
          id="termArrow"
          markerHeight="10"
          markerWidth="10"
          orient="auto"
          refX="8"
          refY="3"
        >
          <path d="M0,0 L0,6 L9,3 z" fill="#00ff88" />
        </marker>
      </defs>

      <text
        className="fill-[#00e5ff] font-mono text-[22px] font-bold"
        textAnchor="middle"
        x="410"
        y="48"
      >
        {statusCopy[simulationState].label}
      </text>
      <text
        className="fill-[#00ff88] font-mono text-[13px]"
        textAnchor="middle"
        x="410"
        y="74"
      >
        {statusCopy[simulationState].description}
      </text>

      <HostCard
        active={isActive}
        ip={clientIp}
        label="CLIENTE"
        type="client"
        x={54}
        y={184}
      />
      <HostCard
        active={isActive}
        ip={bankIp}
        label="BANCO"
        type="bank"
        x={614}
        y={184}
      />

      <rect
        filter="url(#glow)"
        x="250"
        y="160"
        width="310"
        height="150"
        rx="72"
        fill="#020c07"
        stroke="#00ff88"
        strokeWidth="3"
        opacity="0.92"
      />
      <line
        filter="url(#glow)"
        markerEnd="url(#termArrow)"
        opacity={isActive ? 1 : 0.38}
        stroke="#00e5ff"
        strokeDasharray="11 8"
        strokeLinecap="round"
        strokeWidth="5"
        x1="270"
        x2="540"
        y1="235"
        y2="235"
      />
      <text
        className="fill-[#00e5ff] font-mono text-[15px] font-bold"
        textAnchor="middle"
        x="410"
        y="118"
      >
        [ TÚNEL EDUCATIVO · CARGA ÚTIL ]
      </text>

      {isActive
        ? particleRows.map((y, index) => (
            <motion.circle
              animate={{ cx: [255, 555], opacity: [0, 1, 0] }}
              cy={y}
              fill="#00ff88"
              key={y}
              r="3"
              transition={{
                delay: index * 0.24,
                duration: 2.2,
                ease: "linear",
                repeat: Infinity,
              }}
            />
          ))
        : null}

      <motion.g
        animate={packetAnimation}
        initial={false}
        key={simulationState === "transmitiendo" ? packetId : "packet-static"}
        transition={
          simulationState === "transmitiendo"
            ? { duration: TRANSMISSION_DURATION_SECONDS, ease: "linear" }
            : { damping: 18, stiffness: 90, type: "spring" }
        }
      >
        <PacketGlyph protectedMode={protectedMode} state={simulationState} />
      </motion.g>

    </svg>
  );
}

function CompactPanel({ simulationState, packet }: TunnelAnimationProps) {
  return (
    <Card className="h-full overflow-hidden border-[#00ff8840] bg-[#020c07] font-mono text-[#00ff88] shadow-xl shadow-slate-200/80">
      <CardHeader className="border-b border-[#00ff8840] bg-black/80">
        <div className="flex items-center gap-3">
          <Network className="size-5 text-[#00e5ff]" />
          <div>
            <CardTitle className="font-mono text-xl tracking-tight text-[#00e5ff]">
              &gt; TÚNEL IPSEC · MODO TÚNEL
            </CardTitle>
            <CardDescription className="font-mono text-[#00ff88]/75">
              Sistema listo. Ingresa una transferencia.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-5">
        <TunnelSvg compact packet={packet} simulationState={simulationState} />
        <div className="mt-4 rounded-xl border border-[#00ff8840] bg-black/45 p-3">
          <p className="text-sm">
            Estado:{" "}
            <span className="text-[#00e5ff]">
              ● {simulationState.toUpperCase()}
            </span>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

function AnimationModal({
  modalOpen,
  packet,
  simulationState,
  onContinue,
}: TunnelAnimationProps & { modalOpen: boolean; onContinue: () => void }) {
  if (!modalOpen) {
    return null;
  }

  const packetId = packet?.packet_id ?? "PKT-READY";

  return (
    <div className="fixed inset-0 z-50 bg-black/85 p-4 font-mono text-[#00ff88] backdrop-blur-sm md:p-8">
      <div
        className="pointer-events-none absolute inset-0 opacity-100"
        style={{
          background:
            "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,255,136,0.03) 2px, rgba(0,255,136,0.03) 4px)",
        }}
      />

      <div className="relative mx-auto flex h-full max-w-7xl flex-col overflow-hidden rounded-2xl border border-[#00ff8840] bg-[#020c07] shadow-[0_0_45px_rgba(0,255,136,0.18)]">
        <header className="flex items-center justify-between gap-4 border-b border-[#00ff8840] px-5 py-4">
          <div className="flex items-center gap-3">
            <Server className="size-5 text-[#00e5ff]" />
            <div>
              <p className="text-lg font-bold tracking-[0.2em] text-[#00e5ff]">
                TÚNEL IPSEC · MODO TÚNEL
              </p>
              <p className="text-xs text-[#00ff88]/70">
                network monitor / tunnel simulator
              </p>
            </div>
          </div>
          <div className="rounded-lg border border-[#00ff8840] bg-black/50 px-3 py-2 text-sm text-[#ffc107]">
            ID: {packetId}
          </div>
        </header>

        <main className="min-h-0 flex-1 p-4">
          <div className="h-full rounded-xl border border-[#00ff8840] bg-black/45 p-2">
            <TunnelSvg packet={packet} simulationState={simulationState} />
          </div>
        </main>

        <footer className="border-t border-[#00ff8840]">
          <PhaseProgress simulationState={simulationState} />
          {simulationState === "recibido" ? (
            <div className="flex justify-center px-5 pb-5">
              <Button
                className="h-12 rounded-xl border border-[#00ff88] bg-[#00ff88] px-8 font-mono font-bold text-black shadow-[0_0_25px_rgba(0,255,136,0.35)] hover:bg-[#00e676]"
                onClick={onContinue}
                type="button"
              >
                CONTINUAR <ArrowRight className="size-4" />
              </Button>
            </div>
          ) : null}
        </footer>
      </div>
    </div>
  );
}

export function TunnelAnimation({
  simulationState,
  packet,
}: TunnelAnimationProps) {
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (simulationState === "idle") {
      return;
    }

    const openTimer = window.setTimeout(() => setModalOpen(true), 0);
    return () => window.clearTimeout(openTimer);
  }, [simulationState]);

  return (
    <>
      <CompactPanel packet={packet} simulationState={simulationState} />
      <AnimationModal
        modalOpen={modalOpen}
        onContinue={() => setModalOpen(false)}
        packet={packet}
        simulationState={simulationState}
      />
    </>
  );
}
