"use client";

import { useEffect, useRef, useState } from "react";

const SIZES = { desktop: 1280, phone: 390 };

/** The page with drafts, next to the form. It refreshes in place each time a draft is saved. */
export function LivePreview({ section, savedAt, onClose }: { section: string; savedAt: number; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [size, setSize] = useState<keyof typeof SIZES>("desktop");
  const [area, setArea] = useState({ w: 0, h: 0 });
  const first = useRef(true);

  useEffect(() => {
    const el = box.current!;
    const watch = new ResizeObserver(() => setArea({ w: el.clientWidth, h: el.clientHeight }));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    frame.current?.contentWindow?.location.reload(); // keeps the scroll position
  }, [savedAt]);

  const scale = area.w ? Math.min(1, area.w / SIZES[size]) : 1;
  return (
    <aside className="live" aria-label="Live preview">
      <div className="page-head">
        <span className="row-buttons">
          {(Object.keys(SIZES) as (keyof typeof SIZES)[]).map((s) => <button key={s} type="button" className="plain" aria-pressed={size === s} onClick={() => setSize(s)}>{s === "phone" ? "Phone" : "Computer"}</button>)}
        </span>
        <button type="button" className="plain" onClick={onClose}>Hide preview</button>
      </div>
      <div ref={box} className="live-box">
        <iframe key={size} ref={frame} title="The page with your drafts" src={`/admin/preview#${section}`} style={{ width: SIZES[size], height: area.h / scale, transform: `scale(${scale})`, marginLeft: Math.max(0, (area.w - SIZES[size] * scale) / 2) }} />
      </div>
    </aside>
  );
}
