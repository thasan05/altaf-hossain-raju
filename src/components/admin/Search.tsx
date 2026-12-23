"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Entry } from "@/lib/cms/overview";

/** Ctrl or Cmd + K: jump to any screen or any single entry. */
export function Search({ entries }: { entries: Entry[] }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [text, setText] = useState("");
  const [active, setActive] = useState(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); if (!dialog.current?.open) dialog.current?.showModal(); }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => { list.current?.children[active]?.scrollIntoView({ block: "nearest" }); }, [active]);

  const found = useMemo(() => {
    const words = text.toLowerCase().split(/\s+/).filter(Boolean);
    return entries.filter((e) => words.length ? words.every((w) => `${e.title} ${e.hint} ${e.words ?? ""}`.toLowerCase().includes(w)) : !e.href.includes("?")).slice(0, 40);
  }, [entries, text]);
  const go = (i: number) => { if (!found[i]) return; dialog.current?.close(); router.push(found[i].href); };

  return (
    <>
      <button type="button" className="search-open" onClick={() => dialog.current?.showModal()}>Search <kbd>Ctrl K</kbd></button>
      <dialog ref={dialog} className="search" aria-label="Search the panel" onClose={() => { setText(""); setActive(0); }} onClick={(e) => { if (e.target === dialog.current) dialog.current?.close(); }}>
        <input value={text} autoFocus role="combobox" aria-expanded aria-controls="search-results" aria-activedescendant={found[active] ? `search-${active}` : undefined}
          aria-label="Search screens and entries" placeholder="Search screens and entries"
          onChange={(e) => { setText(e.target.value); setActive(0); }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setActive((n) => Math.min(n + 1, found.length - 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setActive((n) => Math.max(n - 1, 0)); }
            if (e.key === "Enter") { e.preventDefault(); go(active); }
          }} />
        <ul id="search-results" ref={list} role="listbox" aria-label="Results">
          {found.map((e, i) => <li key={e.href + e.title} id={`search-${i}`} role="option" aria-selected={i === active} onMouseMove={() => setActive(i)} onClick={() => go(i)}>{e.title}<span>{e.hint}</span></li>)}
        </ul>
        {found.length === 0 && <p className="help">Nothing matches that.</p>}
      </dialog>
    </>
  );
}
