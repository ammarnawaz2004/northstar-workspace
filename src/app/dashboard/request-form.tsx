"use client";
import { useActionState } from "react";
import { createTicket } from "@/lib/actions";
export function RequestForm() {
  const [state, action, pending] = useActionState(createTicket, {});
  return <form action={action}><label>Short title<input name="title" minLength={5} maxLength={140} required/></label><label>What happened?<textarea name="description" minLength={20} maxLength={5000} rows={5} required/></label><label>Priority<select name="priority" defaultValue="2"><option value="1">Low</option><option value="2">Normal</option><option value="3">High</option></select></label><button className="button" disabled={pending}>{pending ? "Creating…" : "Create request"}</button>{state.error && <p className="form-error" role="alert">{state.error}</p>}{state.success && <p className="form-success" role="status">Request added to your workspace.</p>}</form>;
}
