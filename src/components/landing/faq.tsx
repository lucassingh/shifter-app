"use client";

import { Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";

/** Preguntas frecuentes con apertura animada (altura automática). */
export function Faq({ items }: { items: readonly (readonly [string, string])[] }) {
  const [open, setOpen] = useState<number | null>(0);
  const baseId = useId();

  return (
    <ul className="border-b border-[var(--l-line)]">
      {items.map(([question, answer], index) => {
        const expanded = open === index;
        const panelId = `${baseId}-panel-${index}`;
        return (
          <li key={question} className="border-t border-[var(--l-line)]">
            <h4>
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() => setOpen(expanded ? null : index)}
                className="group flex w-full items-center justify-between gap-6 py-6 text-left text-lg font-medium"
              >
                <span className="transition-colors group-hover:text-[var(--l-taupe)]">{question}</span>
                <motion.span
                  animate={{ rotate: expanded ? 45 : 0 }}
                  transition={{ type: "spring", stiffness: 300, damping: 22 }}
                  className="grid size-9 shrink-0 place-items-center rounded-full border border-[var(--l-line)] transition-colors group-hover:border-[var(--l-taupe)]"
                >
                  <Plus aria-hidden className="size-4" />
                </motion.span>
              </button>
            </h4>
            <AnimatePresence initial={false}>
              {expanded && (
                <motion.div
                  id={panelId}
                  key="panel"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ type: "spring", duration: 0.5, bounce: 0 }}
                  className="overflow-hidden"
                >
                  <p className="pb-6 pr-12 text-[var(--l-ink-2)]">{answer}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        );
      })}
    </ul>
  );
}
