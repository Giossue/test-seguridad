// ¿QUÉ ES EL MODO TÚNEL?
// En Modo Túnel, TODO el paquete IP original se encapsula dentro de un nuevo paquete IP.
// ¿QUÉ ES LA CARGA ÚTIL (PAYLOAD)? Aquí son los datos de la transferencia bancaria.
// ¿QUÉ REPRESENTA EL ENCAPSULAMIENTO? Capas: IP exterior → capa de encapsulamiento → IP original → payload protegido → cierre visual.
import * as React from "react";
import * as LabelPrimitive from "@radix-ui/react-label";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const labelVariants = cva(
  "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
);

const Label = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> &
    VariantProps<typeof labelVariants>
>(({ className, ...props }, ref) => (
  <LabelPrimitive.Root
    ref={ref}
    className={cn(labelVariants(), className)}
    {...props}
  />
));
Label.displayName = LabelPrimitive.Root.displayName;

export { Label };
