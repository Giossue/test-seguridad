// ¿QUÉ ES EL MODO TÚNEL?
// En Modo Túnel, TODO el paquete IP original (cabecera + datos) es encapsulado dentro de un nuevo paquete IP.
// El paquete viaja entre los gateways (puntos extremos del túnel), no entre los hosts finales directamente.
// ¿QUÉ ES LA CARGA ÚTIL (PAYLOAD)? Es el mensaje o dato que queremos transmitir de forma segura.
// En este simulador: los datos de la transferencia bancaria.
// ¿QUÉ REPRESENTA EL ENCAPSULAMIENTO? Es envolver el paquete original con nuevas capas:
// IP exterior → capa de encapsulamiento → IP original → payload protegido → cierre visual.
import { type FormEvent, useMemo, useState } from "react"
import { motion } from "framer-motion"
import { Banknote, Landmark, Loader2, LockKeyhole, Send } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { SimulationState, TransferData } from "@/types/tunnel"

interface TransferFormProps {
  simulationState: SimulationState
  onSubmit: (data: TransferData) => Promise<void>
  error: string | null
}

const busyStates: SimulationState[] = [
  "encapsulando",
  "transmitiendo",
  "desencapsulando",
]

export function TransferForm({
  simulationState,
  onSubmit,
  error,
}: TransferFormProps) {
  const [formData, setFormData] = useState<TransferData>({
    cuenta_origen: "001-784-553",
    cuenta_destino: "002-911-204",
    monto: 500,
    mensaje: "Pago universitario de demostración",
  })

  const isBusy = busyStates.includes(simulationState)
  const payloadPreview = useMemo(
    () =>
      `TRANSFERENCIA | ${formData.cuenta_origen || "001"} → ${
        formData.cuenta_destino || "002"
      } | $${Number(formData.monto || 0).toLocaleString("es-ES")}`,
    [formData],
  )

  const updateField = <Key extends keyof TransferData>(
    key: Key,
    value: TransferData[Key],
  ) => {
    setFormData((current) => ({ ...current, [key]: value }))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (isBusy) {
      return
    }

    void onSubmit({
      ...formData,
      monto: Number(formData.monto) || 0,
    })
  }

  return (
    <Card className="h-full overflow-hidden border-tunnel-border/80 bg-white shadow-xl shadow-slate-200/80">
      <CardHeader className="gap-4 border-b border-tunnel-border/80 bg-white">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-2">
            <Badge className="w-fit border-tunnel-secure/30 bg-tunnel-secure/12 text-tunnel-secure hover:bg-tunnel-secure/16">
              <LockKeyhole className="size-3.5" data-icon="inline-start" />
              Túnel Seguro Activo
            </Badge>
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-2xl border border-tunnel-accent/30 bg-tunnel-accent/12 text-tunnel-accent shadow-tunnel">
                <Landmark className="size-5" />
              </div>
              <div>
                <CardTitle className="text-xl tracking-tight text-tunnel-text">
                  Transferencia Segura
                </CardTitle>
                <CardDescription className="text-tunnel-muted">
                  Escenario bancario conceptual para visualizar IPsec en Modo Túnel.
                </CardDescription>
              </div>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-5 p-5">
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <div className="flex flex-col gap-2">
            <Label htmlFor="cuenta_origen">Cuenta Origen</Label>
            <Input
              id="cuenta_origen"
              className="mono-data border-tunnel-border/90 bg-white"
              placeholder="001-000-000"
              value={formData.cuenta_origen}
              onChange={(event) => updateField("cuenta_origen", event.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="cuenta_destino">Cuenta Destino</Label>
            <Input
              id="cuenta_destino"
              className="mono-data border-tunnel-border/90 bg-white"
              placeholder="002-000-000"
              value={formData.cuenta_destino}
              onChange={(event) => updateField("cuenta_destino", event.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="monto">Monto</Label>
            <div className="relative">
              <Banknote className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-tunnel-secure" />
              <Input
                id="monto"
                className="mono-data border-tunnel-border/90 bg-white pl-10"
                min="1"
                step="0.01"
                type="number"
                value={formData.monto}
                onChange={(event) =>
                  updateField("monto", Number(event.target.value) || 0)
                }
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="mensaje">Mensaje</Label>
            <Input
              id="mensaje"
              className="border-tunnel-border/90 bg-white"
              placeholder="Concepto de transferencia"
              value={formData.mensaje}
              onChange={(event) => updateField("mensaje", event.target.value)}
            />
          </div>

          <div className="rounded-xl border border-tunnel-border/80 bg-white p-3">
            <p className="text-xs uppercase tracking-[0.24em] text-tunnel-muted">
              Payload original antes de encapsular
            </p>
            <p className="mono-data mt-2 break-words text-sm text-tunnel-packet">
              {payloadPreview}
            </p>
          </div>

          {error ? (
            <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive-foreground">
              {error}
            </div>
          ) : null}

          <Button
            className="h-12 rounded-xl bg-tunnel-accent text-white shadow-tunnel hover:bg-tunnel-accent/90"
            disabled={isBusy}
            type="submit"
          >
            {isBusy ? (
              <motion.span
                animate={{ rotate: 360 }}
                className="flex items-center"
                transition={{ duration: 0.9, ease: "linear", repeat: Infinity }}
              >
                <Loader2 className="size-4" data-icon="inline-start" />
              </motion.span>
            ) : (
              <Send className="size-4" data-icon="inline-start" />
            )}
            {isBusy ? "Simulación en curso" : "Enviar por túnel"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
