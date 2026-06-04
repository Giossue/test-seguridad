// ¿QUÉ ES EL MODO TÚNEL?
// En Modo Túnel, TODO el paquete IP original (cabecera + datos) es encapsulado dentro de un nuevo paquete IP.
// El paquete viaja entre los gateways (puntos extremos del túnel), no entre los hosts finales directamente.
// ¿QUÉ ES LA CARGA ÚTIL (PAYLOAD)? Es el mensaje o dato que queremos transmitir de forma segura.
// En este simulador: los datos de la transferencia bancaria.
// ¿QUÉ REPRESENTA EL ENCAPSULAMIENTO? Es envolver el paquete original con nuevas capas:
// IP exterior → capa de encapsulamiento → IP original → payload protegido → cierre visual.
import { ShieldCheck } from "lucide-react";

import { cn } from "@/lib/utils";
import type { TunnelPacket } from "@/types/tunnel";

interface PacketVisualProps {
  packet: TunnelPacket | null;
}

interface PacketLineProps {
  label: string;
  value: string;
  tone?: "accent" | "packet" | "muted" | "secure";
}

const toneClassName: Record<NonNullable<PacketLineProps["tone"]>, string> = {
  accent: "text-tunnel-accent",
  packet: "text-tunnel-packet",
  muted: "text-tunnel-muted",
  secure: "text-tunnel-secure",
};

function PacketLine({ label, value, tone = "accent" }: PacketLineProps) {
  return (
    <div className="grid grid-cols-[92px_minmax(0,1fr)] gap-2 border-b border-slate-200/70 py-1.5 last:border-b-0">
      <span className={cn("font-semibold", toneClassName[tone])}>
        [{label}]
      </span>
      <span className="truncate text-tunnel-text/90">{value}</span>
    </div>
  );
}

export function PacketVisual({ packet }: PacketVisualProps) {
  if (!packet) {
    return (
      <div className="rounded-2xl border border-dashed border-tunnel-border bg-white p-4 text-sm text-tunnel-muted">
        Esperando datos del backend para construir el paquete encapsulado.
      </div>
    );
  }

  const payload =
    packet.payload_protegido.length > 54
      ? `${packet.payload_protegido.slice(0, 54)}…`
      : packet.payload_protegido;

  return (
    <div className="rounded-2xl border border-tunnel-accent/30 bg-white p-4 shadow-inner shadow-tunnel-accent/10">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-tunnel-accent">
            Paquete encapsulado
          </p>
          <p className="mono-data text-[11px] text-tunnel-muted">
            ID {packet.packet_id}
          </p>
        </div>
        <ShieldCheck className="size-5 text-tunnel-secure" />
      </div>

      <div className="mono-data rounded-xl border border-tunnel-border/70 bg-slate-50/90 p-3 text-[11px] leading-relaxed">
        <PacketLine
          label="IP EXT"
          value={`${packet.outer_ip_header.src_ip}→${packet.outer_ip_header.dst_ip} · ${packet.outer_ip_header.protocol}`}
        />
        <PacketLine
          label="CAPA"
          tone="secure"
          value={`${packet.encapsulation_header.tipo} · ${packet.encapsulation_header.id_visual}`}
        />
        <PacketLine
          label="IP ORIG"
          tone="muted"
          value={`${packet.inner_ip_header.src_ip}→${packet.inner_ip_header.dst_ip}`}
        />
        <PacketLine label="PAYLOAD" tone="packet" value={payload} />
        <PacketLine
          label="CIERRE"
          tone="muted"
          value={`Relleno visual: ${packet.encapsulation_trailer.relleno_visual}`}
        />
      </div>
    </div>
  );
}
