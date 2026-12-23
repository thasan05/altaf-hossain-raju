"use client";

import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { autosave, dropDraft, restore, saveDoc, type Result } from "@/app/admin/actions";
import { blank, type DocSchema, type Field } from "@/content/schema";
import type { Base } from "@/lib/cms/store";
import { LivePreview } from "./LivePreview";
import { PhotoPicker, type PhotoChoice } from "./PhotoPicker";
import { WritingHelp } from "./WritingHelp";

type Values = Record<string, unknown>;
interface Shared { photos: PhotoChoice[]; addPhoto: (p: PhotoChoice) => void; writing: boolean; open: string }

const AUTOSAVE_MS = 1500;
/** Where each part appears on the page, for the preview. */
const PLACE: Partial<Record<string, string>> = { profile: "hero", metrics: "impact", awards: "credentials", leadership: "about", press: "media", seo: "hero", layout: "hero" };

const PREVIEW_KEY = "live-preview";
const onPreview = (fn: () => void) => { addEventListener("storage", fn); return () => removeEventListener("storage", fn); };
const previewOn = () => { try { return localStorage.getItem(PREVIEW_KEY) !== "off"; } catch { return true; } };

/** The state of each part this window has touched, so leaving a screen, even with the Back button, never loses work or brings old text back. */
interface Kept { version: number; values: Values; saved: boolean; draft: boolean }
const kept = new Map<string, Kept>();
const TAB = crypto.randomUUID();

export function Editor(props: { docKey: string; schema: DocSchema; initial: Values; hasDraft: boolean; version: number; revisions: { id: string; label: string }[]; photos: PhotoChoice[]; writing: boolean; open: string }) {
  const { docKey, schema, revisions } = props;
  const [start] = useState<Kept>(() => {
    const k = kept.get(docKey);
    return k && (!k.saved || k.version >= props.version) ? k : { version: props.version, values: props.initial, saved: true, draft: props.hasDraft };
  });
  const [values, setValues] = useState(start.values);
  const [photos, setPhotos] = useState(props.photos);
  const [dirty, setDirty] = useState(!start.saved);
  const [hasDraft, setHasDraft] = useState(start.draft);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result>({});
  const [unfinished, setUnfinished] = useState("");
  const [savedAt, setSavedAt] = useState(0);
  const preview = useSyncExternalStore(onPreview, previewOn, () => false);
  const latest = useRef({ values: start.values, edits: 0 });
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const { changed } = result;

  const showPreview = (on: boolean) => {
    try { localStorage.setItem(PREVIEW_KEY, on ? "on" : "off"); } catch {}
    dispatchEvent(new Event("storage"));
  };
  const known = useCallback((): Kept => kept.get(docKey) ?? start, [docKey, start]);

  function edit(v: Values) {
    latest.current = { values: v, edits: latest.current.edits + 1 };
    kept.set(docKey, { ...known(), values: v, saved: false });
    setValues(v); setDirty(true); setUnfinished("");
    if (!changed) setResult({});
  }

  /** Runs one save of what is in the form right now, and notes what the server has afterwards. */
  const send = useCallback(async (save: (v: Values, base: Base) => Promise<Result & { unfinished?: string }>, publish: boolean) => {
    const { values: v, edits } = latest.current;
    const r = await save(v, { version: known().version, tab: TAB });
    const current = latest.current.edits === edits;
    if (r.ok) {
      kept.set(docKey, { values: latest.current.values, version: r.version ?? known().version, saved: current, draft: !publish });
      setHasDraft(!publish); setSavedAt(Date.now());
      if (current) setDirty(false);
    }
    return { r, current };
  }, [docKey, known]);

  // One save at a time, so an older draft never lands on top of a newer one.
  const keep = useCallback(() => {
    queue.current = queue.current.then(async () => {
      const { edits } = latest.current;
      try {
        const { r, current } = await send((v, base) => autosave(docKey, v, base), false);
        if (!current && !r.changed) return;
        setResult(r.ok ? { ok: "Draft saved. Visitors don't see it yet." } : r.unfinished ? {} : r);
        setUnfinished(r.unfinished ?? "");
      } catch { if (latest.current.edits === edits) setResult({ error: "Not saved. Check the connection." }); }
    });
    return queue.current;
  }, [docKey, send]);

  // Going to another screen right after typing still keeps the work.
  const pending = useRef(false);
  useEffect(() => { pending.current = dirty && !busy && !changed; }, [dirty, busy, changed]);
  useEffect(() => () => { if (pending.current) void keep(); }, [keep]);

  useEffect(() => {
    if (!dirty || busy || changed) return;
    const t = setTimeout(keep, AUTOSAVE_MS);
    return () => clearTimeout(t);
  }, [values, dirty, busy, changed, keep]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function run(action: () => Promise<Result>) {
    setBusy(true);
    await queue.current;
    try { setResult(await action()); setUnfinished(""); }
    catch { setResult({ error: "That didn't go through. Check the connection and try again." }); }
    setBusy(false);
  }
  const save = (publish: boolean) => run(async () => (await send((v, base) => saveDoc(docKey, v, publish, base), publish)).r);
  /** For actions that replace the form's contents on the server: load them afresh. */
  const reload = () => { kept.delete(docKey); setDirty(false); setTimeout(() => location.reload(), 600); };
  const replace = (action: () => Promise<Result>) => run(async () => { const r = await action(); if (r.ok) reload(); return r; });
  const keepMine = () => { kept.set(docKey, { ...known(), version: changed!.version, saved: false }); setDirty(true); setResult({}); };

  return (
    <div className={preview ? "editing with-preview" : "editing"}>
    <form onSubmit={(e) => { e.preventDefault(); save(false); }}>
      <header className="page-head"><h1>{schema.title}</h1><p className="links">{!preview && <button type="button" className="plain wide-only" onClick={() => showPreview(true)}>Show preview here</button>}<a href="/admin/preview" target="_blank">Open the preview</a></p></header>
      <p className="lead">{schema.help}</p>
      <Fields fields={schema.fields} values={values} shared={{ photos, addPhoto: (p) => setPhotos((all) => [p, ...all]), writing: props.writing, open: props.open }} onChange={edit} />
      <div className="save-bar">
        {changed
          ? <p role="alert" className="bad">{changed.text} Your last edits aren&apos;t saved. <span className="row-buttons"><button type="button" className="plain" onClick={() => confirm("Load the other version? Your unsaved edits here will be lost.") && reload()}>Load the other version</button><button type="button" className="plain" onClick={keepMine}>Keep mine and replace it</button></span></p>
          : <p role="status" className={result.error ? "bad" : "good"}>{result.error ?? result.ok ?? (unfinished ? `Not saved yet. ${unfinished}` : dirty ? "Editing." : hasDraft ? "This is a draft. Visitors don't see it yet." : "")}</p>}
        <button className="button quiet" disabled={busy || Boolean(changed)}>Save draft</button>
        <button type="button" className="button" disabled={busy || Boolean(changed)} onClick={() => save(true)}>Publish</button>
      </div>
      {(hasDraft || revisions.length > 0) && (
        <section className="history">
          <h2>Earlier versions</h2>
          {hasDraft && <p><button type="button" className="plain" disabled={busy} onClick={() => confirm("Discard this draft and go back to the published version?") && replace(() => dropDraft(docKey))}>Discard this draft</button></p>}
          <ul>{revisions.map((r, i) => <li key={r.id}><span>{r.label}{i === 0 && " (on the site now)"}</span><button type="button" className="plain" disabled={busy} onClick={() => replace(() => restore(docKey, r.id))}>Restore as draft</button></li>)}</ul>
        </section>
      )}
    </form>
    {preview && <LivePreview section={PLACE[docKey] ?? docKey} savedAt={savedAt} onClose={() => showPreview(false)} />}
    </div>
  );
}

function Fields({ fields, values, shared, onChange }: { fields: Record<string, Field>; values: Values; shared: Shared; onChange: (v: Values) => void }) {
  return <div className="fields">{Object.entries(fields).map(([k, f]) => <Input key={k} name={k} field={f} value={values[k]} shared={shared} onChange={(v) => onChange({ ...values, [k]: v })} />)}</div>;
}

function Input({ name, field, value, shared, onChange }: { name: string; field: Field; value: unknown; shared: Shared; onChange: (v: unknown) => void }) {
  const id = useId();
  const help = "help" in field && field.help ? <span className="help" id={`${id}-h`}>{field.help}</span> : null;
  const common = { id, "aria-describedby": help ? `${id}-h` : undefined };
  switch (field.type) {
    case "fixed": return null;
    case "toggle": return <label className="check"><input type="checkbox" checked={value === true} onChange={(e) => onChange(e.target.checked)} />{field.label}</label>;
    case "choice": return <div className="field"><label htmlFor={id}>{field.label}</label><select {...common} value={String(value)} onChange={(e) => onChange(e.target.value)}>{field.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></div>;
    case "number": return <div className="field short"><label htmlFor={id}>{field.label}</label>{help}<input {...common} type="number" inputMode="numeric" min={field.min} max={field.max} value={value === "" ? "" : Number(value)} onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))} /></div>;
    case "image": return <div className="field"><span className="label">{field.label}</span>{help}<PhotoPicker value={String(value ?? "")} label={field.label} photos={shared.photos} onAdd={shared.addPhoto} onChange={onChange} /></div>;
    case "strings": return <Repeater label={field.label} itemLabel={field.itemLabel} items={(value as string[]) ?? []} limit={field.limit} make={() => ""} onChange={onChange}
      render={(item, set, n) => field.long
        ? <div><textarea aria-label={`${field.itemLabel} ${n}`} rows={4} maxLength={field.max} value={item} onChange={(e) => set(e.target.value)} />{shared.writing && <WritingHelp label={field.label} value={item} max={field.max ?? 600} onAccept={set} />}</div>
        : <input aria-label={`${field.itemLabel} ${n}`} maxLength={field.max} value={item} onChange={(e) => set(e.target.value)} />} />;
    case "list": return <Repeater openAt={shared.open.startsWith(`${name}.`) ? Number(shared.open.slice(name.length + 1)) : undefined} label={field.label} itemLabel={field.itemLabel} items={(value as Values[]) ?? []} limit={field.limit} locked={field.locked} folded={Object.keys(field.fields).length > 2} make={() => blank(field.fields)} onChange={onChange}
      title={(item) => { const f = field.fields[field.titleField]; const v = String(item[field.titleField] ?? ""); return f.type === "fixed" ? f.options.find((o) => o.value === v)?.label ?? v : v; }}
      render={(item, set) => <Fields fields={field.fields} values={item} shared={shared} onChange={set} />} />;
    default: {
      const v = String(value ?? "");
      const props = { ...common, value: v, maxLength: field.max, onChange: (e: { target: { value: string } }) => onChange(e.target.value) };
      return <div className="field"><label htmlFor={id}>{field.label}{!field.required && <span className="optional"> optional</span>}</label>{help}{field.type === "long" ? <textarea {...props} rows={3} /> : <input {...props} type={field.type === "email" ? "email" : "text"} />}{field.type === "long" && shared.writing && <WritingHelp label={field.label} value={v} max={field.max ?? 600} onAccept={onChange} />}</div>;
    }
  }
}

function Repeater<T>({ label, itemLabel, items, limit = 50, locked, make, title, render, onChange, openAt, folded }: {
  label: string; itemLabel: string; items: T[]; limit?: number; locked?: boolean; make: () => T; title?: (item: T) => string;
  render: (item: T, set: (v: T) => void, n: number) => React.ReactNode; onChange: (items: T[]) => void; openAt?: number; folded?: boolean;
}) {
  // Stable keys, so typing and open panels follow an item when it moves.
  const [keys, setKeys] = useState(() => items.map(() => crypto.randomUUID()));
  const [open, setOpen] = useState<string | null>(() => (openAt === undefined ? null : keys[openAt] ?? null));
  const opened = useRef<HTMLLIElement>(null);
  useEffect(() => { if (openAt !== undefined) opened.current?.scrollIntoView({ block: "start" }); }, [openAt]);
  const update = (next: T[], nextKeys = keys) => { setKeys(nextKeys); onChange(next); };
  const move = (i: number, by: number) => {
    const n = [...items], k = [...keys];
    [n[i], n[i + by]] = [n[i + by], n[i]]; [k[i], k[i + by]] = [k[i + by], k[i]];
    update(n, k);
  };
  const buttons = (i: number, name: string) => (
    <span className="row-buttons">
      <button type="button" className="plain" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move ${name} up`}>Up</button>
      <button type="button" className="plain" disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label={`Move ${name} down`}>Down</button>
      {!locked && <button type="button" className="plain" onClick={() => confirm(`Remove ${name}?`) && update(items.filter((_, x) => x !== i), keys.filter((_, x) => x !== i))} aria-label={`Remove ${name}`}>Remove</button>}
    </span>
  );
  return (
    <fieldset>
      <legend>{label}</legend>
      <ol className="items">
        {items.map((item, i) => {
          const set = (v: T) => update(items.map((x, y) => (y === i ? v : x)));
          const name = (title?.(item) || `${itemLabel} ${i + 1}`) + ((item as Values)?.show === false || (item as Values)?.visible === false ? " (hidden)" : "");
          if (!title) return <li key={keys[i]} className="line">{render(item, set, i + 1)}{buttons(i, `${itemLabel} ${i + 1}`)}</li>;
          const inline = locked && !folded;
          const shown = inline || open === keys[i];
          return (
            <li key={keys[i]} ref={i === openAt ? opened : undefined} className={`item ${inline ? "line" : ""}`}>
              <div className="item-head">
                {inline ? <span className="item-title">{name}</span> : <button type="button" className="item-title" aria-expanded={shown} onClick={() => setOpen(shown ? null : keys[i])}>{name}</button>}
                {inline && render(item, set, i + 1)}
                {buttons(i, name)}
              </div>
              {shown && !inline && <div className="item-body">{render(item, set, i + 1)}</div>}
            </li>
          );
        })}
      </ol>
      {!locked && items.length < limit && <button type="button" className="button quiet" onClick={() => { const k = crypto.randomUUID(); update([...items, make()], [...keys, k]); setOpen(k); }}>Add {/^[aeiou]/i.test(itemLabel) ? "an" : "a"} {itemLabel}</button>}
    </fieldset>
  );
}
