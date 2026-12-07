"use client";
import { useActionState } from "react";
import { createTicket } from "@/lib/actions";
export function RequestForm() {
  const [state, action, pending] = useActionState(createTicket, {});
  return (
    <form action={action} className="request-form">
      <label htmlFor="request-title">Short title</label>
      <input id="request-title" name="title" minLength={5} maxLength={140} placeholder="e.g. Can’t access my account" required/>
      <span className="field-hint">5–140 characters</span>
      <label htmlFor="request-description">What happened?</label>
      <textarea id="request-description" name="description" minLength={20} maxLength={5000} rows={5} placeholder="Add the details that will help the support team understand the issue…" required/>
      <span className="field-hint">At least 20 characters. Avoid passwords or sensitive personal information.</span>
      <label htmlFor="request-priority">How urgent is it?</label>
      <select id="request-priority" name="priority" defaultValue="2"><option value="1">Low</option><option value="2">Normal</option><option value="3">High</option></select>
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
      {state.success && <p className="form-success" role="status">Request added to your workspace.</p>}
      <button className="button button-wide" type="submit" disabled={pending}>{pending ? "Creating request…" : "Create request"}<span aria-hidden="true">→</span></button>
    </form>
  );
}
