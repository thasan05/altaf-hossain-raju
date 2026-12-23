"use client";

/* eslint-disable @next/next/no-img-element -- small previews of files already sized for the web */
import { useEffect, useRef, useState } from "react";
import { uploadPhoto } from "@/app/admin/actions";

export interface PhotoChoice { src: string; name: string }
const LONGEST = 1800;

/** Shrinks a photo in the browser, so phone pictures upload quickly and carry no location data. */
async function prepare(file: File): Promise<FormData> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, LONGEST / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  // Safari can't write WebP and returns PNG instead, which is far too big for a photo.
  let blob = await toBlob(canvas, "image/webp");
  if (blob.type !== "image/webp" && blob.size > 1_500_000) blob = await toBlob(canvas, "image/jpeg");
  const form = new FormData();
  form.set("file", new File([blob], file.name, { type: blob.type }));
  form.set("width", String(canvas.width));
  form.set("height", String(canvas.height));
  return form;
}
const toBlob = (c: HTMLCanvasElement, type: string) => new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("no image"))), type, 0.82));

export function Uploader({ onDone }: { onDone?: (p: PhotoChoice) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<{ busy?: boolean; error?: string; ok?: string }>({});
  async function send(file: File | undefined) {
    if (!file) return;
    setState({ busy: true });
    try {
      const r = await uploadPhoto(await prepare(file));
      setState({ error: r.error, ok: r.ok });
      if (r.src) onDone?.({ src: r.src, name: file.name });
    } catch { setState({ error: "That file couldn't be read as a photo. Use a JPEG, PNG or WebP." }); }
    if (input.current) input.current.value = "";
  }
  return (
    <div className="uploader">
      <label className="button quiet">{state.busy ? "Uploading" : "Upload a photo"}<input ref={input} type="file" accept="image/jpeg,image/png,image/webp" disabled={state.busy} onChange={(e) => send(e.target.files?.[0])} /></label>
      <span role="status" className={state.error ? "bad" : "good"}>{state.error ?? state.ok}</span>
    </div>
  );
}

export function PhotoPicker({ value, label, photos, onAdd, onChange }: { value: string; label: string; photos: PhotoChoice[]; onAdd: (p: PhotoChoice) => void; onChange: (src: string) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  // An upload can finish after more typing, so use the form as it is by then.
  const latest = useRef(onChange);
  useEffect(() => { latest.current = onChange; }, [onChange]);
  const pick = (src: string) => { if (dialog.current) { latest.current(src); dialog.current.close(); } };
  return (
    <div className="picker">
      {value ? <img src={value} alt="" /> : <span className="picker-empty">No photo yet</span>}
      <button type="button" className="button quiet" onClick={() => dialog.current?.showModal()}>{value ? "Change photo" : "Choose a photo"}</button>
      <dialog ref={dialog} aria-label={`Choose: ${label}`}>
        <div className="page-head"><h2>Choose a photo</h2><button type="button" className="plain" onClick={() => dialog.current?.close()}>Close</button></div>
        <Uploader onDone={(p) => { onAdd(p); pick(p.src); }} />
        <ul className="photo-grid">{photos.map((p) => <li key={p.src}><button type="button" aria-pressed={p.src === value} onClick={() => pick(p.src)}><img src={p.src} alt="" loading="lazy" /><span>{p.name}</span></button></li>)}</ul>
      </dialog>
    </div>
  );
}
