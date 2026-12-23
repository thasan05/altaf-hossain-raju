"use client";

import type { ReactNode } from "react";

export function ConfirmButton({ question, children }: { question: string; children: ReactNode }) {
  return <button className="plain" onClick={(e) => { if (!confirm(question)) e.preventDefault(); }}>{children}</button>;
}
