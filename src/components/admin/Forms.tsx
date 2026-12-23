"use client";

import { useActionState } from "react";
import { addPerson, changePassword, publishAll, restoreBackup, signIn } from "@/app/admin/actions";

export function SignInForm({ redirectTo }: { redirectTo: string }) {
  const [state, action, pending] = useActionState(signIn, {});
  return (
    <form action={action} className="stack">
      <input type="hidden" name="redirectTo" value={redirectTo} />
      <label>Email<input name="email" type="email" autoComplete="username" defaultValue={state.username} required /></label>
      <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
      {state.error && <p className="bad" role="alert">{state.error}</p>}
      <button className="button" disabled={pending}>{pending ? "Signing in" : "Sign in"}</button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, {});
  return (
    <form action={action} className="stack narrow">
      <label>Current password<input name="current" type="password" autoComplete="current-password" required /></label>
      <label>New password<span className="help">At least 12 characters.</span><input name="next" type="password" autoComplete="new-password" minLength={12} required /></label>
      <label>New password again<input name="again" type="password" autoComplete="new-password" minLength={12} required /></label>
      {state.error && <p className="bad" role="alert">{state.error}</p>}
      {state.ok && <p className="good" role="status">{state.ok}</p>}
      <button className="button" disabled={pending}>Change password</button>
    </form>
  );
}

export function PersonForm() {
  const [state, action, pending] = useActionState(addPerson, {});
  return (
    <form action={action} className="stack narrow">
      <label>Name<input name="name" autoComplete="off" maxLength={80} required /></label>
      <label>Email<input name="email" type="email" autoComplete="off" required /></label>
      <label>First password<span className="help">At least 12 characters.</span><input name="password" type="password" autoComplete="new-password" minLength={12} required /></label>
      {state.error && <p className="bad" role="alert">{state.error}</p>}
      {state.ok && <p className="good" role="status">{state.ok}</p>}
      <button className="button" disabled={pending}>Add this person</button>
    </form>
  );
}

export function RestoreForm() {
  const [state, action, pending] = useActionState(restoreBackup, {});
  return (
    <form action={action} className="stack narrow">
      <label>Backup file<input name="file" type="file" accept="application/json,.json" required /></label>
      {state.error && <p className="bad" role="alert">{state.error}</p>}
      {state.ok && <p className="good" role="status">{state.ok}</p>}
      <button className="button quiet" disabled={pending}>Load as drafts</button>
    </form>
  );
}

export function PublishAll({ count }: { count: number }) {
  const [state, action, pending] = useActionState(publishAll, {});
  return (
    <form action={action} className="publish-all" onSubmit={(e) => { if (!confirm(`Publish all ${count} drafts now?`)) e.preventDefault(); }}>
      {count > 0 && <button className="button" disabled={pending}>Publish all drafts</button>}
      <span role="status" className={state.error ? "bad" : "good"}>{state.error ?? state.ok}</span>
    </form>
  );
}
