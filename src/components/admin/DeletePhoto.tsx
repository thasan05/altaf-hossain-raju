"use client";

import { useState } from "react";
import { deletePhoto } from "@/app/admin/actions";

export function DeletePhoto({ id, name }: { id: string; name: string }) {
  const [error, setError] = useState<string>();
  return <>
    <button type="button" className="plain" onClick={async () => { if (confirm(`Delete ${name}? This can't be undone.`)) setError((await deletePhoto(id)).error); }}>Delete</button>
    {error && <span className="bad" role="alert">{error}</span>}
  </>;
}
