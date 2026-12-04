"use client";
import { useActionState } from "react";
import { transitionTicket } from "@/lib/actions";
export function StatusControl({ id, status }: { id: string; status: "OPEN" | "IN_PROGRESS" | "RESOLVED" }) {
  const [state, action, pending] = useActionState(transitionTicket, {});
  return <><form action={action}><input type="hidden" name="id" value={id}/><label className="sr-only" htmlFor={`status-${id}`}>New status</label><select id={`status-${id}`} name="status" defaultValue={status}><option value="OPEN">Open</option><option value="IN_PROGRESS">In progress</option><option value="RESOLVED">Resolved</option></select><button className="quiet" disabled={pending}>{pending ? "Saving…" : "Update status"}</button></form>{state.error && <p className="form-error" role="alert">{state.error}</p>}{state.success && <p className="form-success" role="status">Status updated.</p>}</>;
}
