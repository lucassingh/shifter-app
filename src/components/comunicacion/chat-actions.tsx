"use client";

import { Bot, CircleCheck, LoaderCircle, SendHorizontal, UserRoundCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/field";
import { api } from "@/lib/api/browser";
import type { ConversationStatus } from "@/lib/api/types";
import { toast } from "@/lib/toast";

/** Respuesta de recepción y cambios de estado de una conversación. */
export function ChatActions({ conversationId, status }: { conversationId: string; status: ConversationStatus }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [, startTransition] = useTransition();

  async function send() {
    const message = text.trim();
    if (!message) return;
    setBusy(true);
    try {
      await api.conversations.reply(conversationId, message);
      setText("");
      startTransition(() => router.refresh());
    } catch {
      toast.error("No se pudo enviar el mensaje", { action: { label: "Reintentar", onClick: () => void send() } });
    } finally {
      setBusy(false);
    }
  }

  async function setStatus(next: ConversationStatus, done: string) {
    await api.conversations.setStatus(conversationId, next);
    toast.success(done);
    startTransition(() => router.refresh());
  }

  return (
    <div className="space-y-3 border-t border-border bg-surface p-4">
      <div className="flex flex-wrap gap-2">
        {status !== "human" && (
          <Button variant="outline" size="sm" onClick={() => void setStatus("human", "Tomaste la conversación")}>
            <UserRoundCheck aria-hidden />
            Tomar conversación
          </Button>
        )}
        {status !== "assistant" && status !== "resolved" && (
          <Button variant="outline" size="sm" onClick={() => void setStatus("assistant", "El asistente sigue la conversación")}>
            <Bot aria-hidden />
            Devolver al asistente
          </Button>
        )}
        {status !== "resolved" && (
          <Button variant="outline" size="sm" onClick={() => void setStatus("resolved", "Conversación resuelta")}>
            <CircleCheck aria-hidden />
            Marcar resuelta
          </Button>
        )}
      </div>
      <form
        className="flex items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          void send();
        }}
      >
        <label htmlFor="reply" className="sr-only">Responder como recepción</label>
        <Textarea
          id="reply"
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              void send();
            }
          }}
          placeholder="Escribí una respuesta como recepción…"
          className="min-h-11 resize-none"
          rows={1}
        />
        <Button type="submit" size="icon" aria-label="Enviar" disabled={busy || !text.trim()}>
          {busy ? <LoaderCircle aria-hidden className="animate-spin" /> : <SendHorizontal aria-hidden />}
        </Button>
      </form>
    </div>
  );
}
