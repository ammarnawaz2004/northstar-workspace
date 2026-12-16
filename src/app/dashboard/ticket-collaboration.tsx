"use client";

import { useActionState } from "react";
import { addTicketComment, assignTicket } from "@/lib/actions";

type Admin = { id: string; name: string };
type Comment = { id: string; body: string; author: string; isInternal: boolean; createdAt: string };

export function TicketAssignment({ ticketId, assigneeId, admins }: { ticketId: string; assigneeId: string | null; admins: Admin[] }) {
  const [state, action, pending] = useActionState(assignTicket, {});
  return <div className="assignment-panel"><form action={action} className="assignment-form">
    <input type="hidden" name="id" value={ticketId}/>
    <label htmlFor={`assignee-${ticketId}`}>Assigned to
      <select id={`assignee-${ticketId}`} name="assigneeId" defaultValue={assigneeId ?? ""}>
        <option value="">Unassigned</option>
        {admins.map((admin) => <option key={admin.id} value={admin.id}>{admin.name}</option>)}
      </select>
    </label>
    <button className="quiet" type="submit" disabled={pending}>{pending ? "Saving…" : "Save assignment"}</button>
  </form>
  {state.error && <p className="form-error" role="alert">{state.error}</p>}
  {state.success && <p className="form-success" role="status">Assignment saved.</p>}
  </div>;
}

export function TicketConversation({ ticketId, comments, isAdmin }: { ticketId: string; comments: Comment[]; isAdmin: boolean }) {
  const [state, action, pending] = useActionState(addTicketComment, {});
  return <section className="conversation" aria-label="Request conversation">
    <div className="conversation-heading"><div><p className="eyebrow">WORK TOGETHER</p><h4>Conversation</h4></div><span>{comments.length} {comments.length === 1 ? "message" : "messages"}</span></div>
    {comments.length === 0 ? <p className="conversation-empty">No messages yet. Add context or ask a follow-up here.</p> : <ol className="comment-list">
      {comments.map((comment) => <li className={`comment ${comment.isInternal ? "internal-comment" : ""}`} key={comment.id}>
        <div className="comment-byline"><strong>{comment.author}</strong>{comment.isInternal && <span className="internal-tag">Support only</span>}<time dateTime={comment.createdAt}>{new Date(comment.createdAt).toLocaleString()}</time></div>
        <p>{comment.body}</p>
      </li>)}
    </ol>}
    <form action={action} className="comment-form">
      <input type="hidden" name="id" value={ticketId}/>
      <label htmlFor={`reply-${ticketId}`}>Add a message<textarea id={`reply-${ticketId}`} name="body" maxLength={2000} rows={3} placeholder="Share an update or ask a question…" required/></label>
      {isAdmin && <label className="internal-option"><input type="checkbox" name="isInternal"/> Add as an internal support note</label>}
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
      {state.success && <p className="form-success" role="status">Message added.</p>}
      <button className="button" type="submit" disabled={pending}>{pending ? "Posting…" : "Send message"}<span aria-hidden="true">→</span></button>
    </form>
  </section>;
}
