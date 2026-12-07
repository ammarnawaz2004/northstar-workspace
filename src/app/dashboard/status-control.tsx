"use client";
import { useActionState } from "react";
import { transitionTicket } from "@/lib/actions";
export function StatusControl({ id, status }: { id: string; status: "OPEN" | "IN_PROGRESS" | "RESOLVED" }) {
  const [state, action, pending] = useActionState(transitionTicket, {});
  const transitions: Record<typeof status, typeof status[]> = {
    OPEN: ["IN_PROGRESS"],
    IN_PROGRESS: ["OPEN", "RESOLVED"],
    RESOLVED: ["OPEN"],
  };
  return <div className="status-control-wrap"><form action={action} className="status-control"><input type="hidden" name="id" value={id}/><label className="sr-only" htmlFor={`status-${id}`}>Move request from {status.replace("_", " ")}</label><select id={`status-${id}`} name="status" defaultValue=""><option value="" disabled>Change status…</option>{transitions[status].map((nextStatus) => <option key={nextStatus} value={nextStatus}>{nextStatus.replace("_", " ")}</option>)}</select><button className="quiet" disabled={pending}>{pending ? "Saving…" : "Update status"}</button></form>{state.error && <p className="form-error" role="alert">{state.error}</p>}{state.success && <p className="form-success" role="status">Status updated.</p>}</div>;
}
