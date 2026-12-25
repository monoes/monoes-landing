"use client";

import { useEffect, useState } from "react";

export function CopyButton({ text }: { text: string }) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  useEffect(() => {
    if (state === "idle") return;
    const t = setTimeout(() => setState("idle"), 2000);
    return () => clearTimeout(t);
  }, [state]);

  const copy = () =>
    // clipboard is missing on plain http and can be refused
    (navigator.clipboard?.writeText(text) ?? Promise.reject()).then(
      () => setState("done"),
      () => setState("failed"),
    );

  return (
    <button type="button" className="st-copy" onClick={copy}>
      <span aria-live="polite">{state === "done" ? "Copied" : state === "failed" ? "Select it to copy" : "Copy"}</span>
    </button>
  );
}
