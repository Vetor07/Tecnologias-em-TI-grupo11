"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";

type Props = {
  options: string[];
  value: string[];
  onChange: (next: string[]) => void;
  maxSelected?: number; // opcional
};

export default function InterestsSelector({
  options,
  value,
  onChange,
  maxSelected,
}: Props) {
  function toggle(opt: string) {
    const selected = value.includes(opt);

    if (selected) {
      onChange(value.filter((v) => v !== opt));
      return;
    }

    if (typeof maxSelected === "number" && value.length >= maxSelected) return;
    onChange([...value, opt]);
  }

  return (
    <div className="w-full">
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const selected = value.includes(opt);

          return (
            <motion.button
              key={opt}
              type="button"
              onClick={() => toggle(opt)}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              className={[
                "rounded-full px-3 py-2 text-sm font-semibold transition",
                "border shadow-sm",
                selected
                  ? "bg-secondary/60 border-primary/20 text-primary"
                  : "bg-white border-primary/15 text-primary/90 hover:bg-secondary/30",
              ].join(" ")}
              aria-pressed={selected}
            >
              <span className="inline-flex items-center gap-2">
                <span
                  className={[
                    "h-2 w-2 rounded-full",
                    selected ? "bg-primary" : "bg-secondary",
                  ].join(" ")}
                />
                {opt}
              </span>
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence mode="popLayout">
        {value.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 6, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: 6, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden mt-4"
          >
            <div className="rounded-2xl border border-primary/15 bg-white shadow-sm px-4 py-3">
              <p className="text-sm text-primary/90">
                Selecionados:{" "}
                <span className="font-semibold text-primary">
                  {value.join(", ")}
                </span>
              </p>

              {typeof maxSelected === "number" && (
                <p className="mt-1 text-xs text-primary/70">
                  {value.length}/{maxSelected} selecionados
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
