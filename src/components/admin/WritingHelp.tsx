"use client";

import { useState } from "react";
import { writingHelp } from "@/app/admin/actions";

const ACTIONS = [["improve", "Make it clearer"], ["shorten", "Shorten"], ["proofread", "Fix grammar"], ["expand", "Write from notes"]];

/** Suggests new text for one field. Nothing changes until "Use this" is pressed. */
export function WritingHelp({ label, value, max, onAccept }: { label: string; value: string; max: number; onAccept: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ text?: string; error?: string }>({});
  async function ask(action: string) {
    setBusy(true); setResult({});
    try { setResult(await writingHelp(action, value, label, note, max)); }
    catch { setResult({ error: "That didn't go through. Check the connection and try again." }); }
    setBusy(false);
  }
  const tooLong = (result.text?.length ?? 0) > max;
  return (
    <div className="writing-help">
      <button type="button" className="plain" aria-expanded={open} onClick={() => setOpen(!open)}>Writing help</button>
      {open && (
        <div>
          <div className="row-buttons">{ACTIONS.map(([id, name]) => <button key={id} type="button" className="button quiet" disabled={busy || !value.trim()} onClick={() => ask(id)}>{name}</button>)}</div>
          <input aria-label="Extra instruction" placeholder="Anything else? For example: mention the client" maxLength={400} value={note} onChange={(e) => setNote(e.target.value)} />
          <div aria-live="polite">
            {busy && <p className="help">Writing.</p>}
            {result.error && <p className="bad">{result.error}</p>}
            {result.text && <>
              <p className="suggestion">{result.text}</p>
              {tooLong && <p className="bad">This is {result.text.length - max} characters too long for the field. Ask to shorten it.</p>}
              <p className="row-buttons"><button type="button" className="button" disabled={tooLong} onClick={() => { onAccept(result.text!); setResult({}); setOpen(false); }}>Use this</button><button type="button" className="plain" onClick={() => setResult({})}>Keep mine</button></p>
            </>}
          </div>
          <p className="help">Your text is sent to Claude. Check the facts before you use the result.</p>
        </div>
      )}
    </div>
  );
}
