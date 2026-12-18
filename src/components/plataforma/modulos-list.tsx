"use client";

import { BellRing, ChartNoAxesColumn, Check, ListOrdered, MessageCircle, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "@/lib/toast";

type Modulo = { id: string; icon: LucideIcon; titulo: string; descripcion: string; puntos: string[] };

const MODULOS: Modulo[] = [
  {
    id: "whatsapp",
    icon: MessageCircle,
    titulo: "Turnos por WhatsApp, 24/7",
    descripcion: "Un asistente en el WhatsApp del centro que da, confirma y cancela turnos a cualquier hora, con las reglas de cada profesional.",
    puntos: ["Responde fuera de horario", "Pasa a la secretaría lo que no puede resolver"],
  },
  {
    id: "recordatorios",
    icon: BellRing,
    titulo: "Recordatorios automáticos",
    descripcion: "Aviso por WhatsApp 48 y 24 horas antes, con botón para confirmar o cancelar. El turno cancelado vuelve a la agenda.",
    puntos: ["Baja el ausentismo", "Sin llamadas de la recepción"],
  },
  {
    id: "lista-de-espera",
    icon: ListOrdered,
    titulo: "Lista de espera",
    descripcion: "Para los profesionales con más demanda: cuando se libera un turno, se le ofrece al primero de la lista.",
    puntos: ["Ningún hueco queda vacío", "En orden de llegada"],
  },
  {
    id: "reportes",
    icon: ChartNoAxesColumn,
    titulo: "Reportes avanzados",
    descripcion: "Ocupación por profesional, ausentismo por cobertura, canales de reserva y facturación estimada, exportables.",
    puntos: ["Exporta a Excel", "Comparativas mes a mes"],
  },
];

export function ModulosList() {
  const [pedidos, setPedidos] = useState<string[]>([]);

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {MODULOS.map(({ id, icon: Icon, titulo, descripcion, puntos }) => {
        const pedido = pedidos.includes(id);
        return (
          <Card key={id} className="flex flex-col p-5">
            <div className="flex items-start justify-between gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                <Icon aria-hidden className="size-5" />
              </span>
              {pedido ? <Badge variant="primary">Pedido</Badge> : <Badge>No activado</Badge>}
            </div>
            <h2 className="mt-4 font-semibold tracking-tight">{titulo}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{descripcion}</p>
            <ul className="mt-3 space-y-1">
              {puntos.map((punto) => (
                <li key={punto} className="flex items-center gap-2 text-[13px]">
                  <Check aria-hidden className="size-3.5 text-success" />
                  {punto}
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-5">
              <Button
                variant="outline"
                disabled={pedido}
                onClick={() => {
                  setPedidos((list) => [...list, id]);
                  toast.success("Le avisamos a Nodo Salud", { description: `Te contactan para activar ${titulo.toLowerCase()}.` });
                }}
              >
                {pedido ? "Ya lo pediste" : "Quiero activarlo"}
              </Button>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
