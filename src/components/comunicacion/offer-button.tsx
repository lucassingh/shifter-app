"use client";

import { LoaderCircle, Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api/browser";
import { ApiError } from "@/lib/api/http";
import { toast } from "@/lib/toast";

/** Ofrece por WhatsApp el próximo turno libre a alguien de la lista de espera. */
export function OfferButton({ entryId, name }: { entryId: string; name: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [, startTransition] = useTransition();

  async function offer() {
    setBusy(true);
    try {
      const entry = await api.waitlist.offer(entryId);
      toast.success(`Turno ofrecido a ${name}`, {
        description: entry.offer ? `Le llegó por WhatsApp: ${entry.offer.date.split("-").reverse().join("/")} a las ${entry.offer.time}.` : undefined,
      });
      startTransition(() => router.refresh());
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "No pudimos ofrecer el turno");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button variant="outline" size="sm" onClick={() => void offer()} disabled={busy}>
      {busy ? <LoaderCircle aria-hidden className="animate-spin" /> : <Send aria-hidden />}
      Ofrecer próximo turno
    </Button>
  );
}
