"use client";

import { useMemo, useState } from "react";
import { StatusControl } from "./status-control";
import { TicketAssignment, TicketConversation } from "./ticket-collaboration";

type TicketStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED";
type Ticket = {
  id: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: number;
  owner: string;
  assigneeId: string | null;
  assignee: string | null;
  updatedAt: string;
  events: { id: string; action: string; detail: string | null; actor: string; createdAt: string }[];
  comments: { id: string; body: string; author: string; isInternal: boolean; createdAt: string }[];
};
type Admin = { id: string; name: string };

const statusLabels: Record<TicketStatus, string> = { OPEN: "Open", IN_PROGRESS: "In progress", RESOLVED: "Resolved" };

export function TicketBoard({ tickets, isAdmin, admins }: { tickets: Ticket[]; isAdmin: boolean; admins: Admin[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("ALL");
  const visibleTickets = useMemo(() => tickets.filter((ticket) => {
    const matchesQuery = `${ticket.title} ${ticket.description} ${ticket.owner} ${ticket.assignee ?? ""} ${ticket.comments.map((comment) => comment.body).join(" ")}`.toLowerCase().includes(query.trim().toLowerCase());
    return matchesQuery && (status === "ALL" || ticket.status === status);
  }), [query, status, tickets]);
  const counts = {
    total: tickets.length,
    open: tickets.filter((ticket) => ticket.status === "OPEN").length,
    active: tickets.filter((ticket) => ticket.status === "IN_PROGRESS").length,
    resolved: tickets.filter((ticket) => ticket.status === "RESOLVED").length,
  };

  return (
    <div className="board-area workspace-main">
      <div className="workspace-stats" aria-label="Request summary">
        <div className="stat-card"><span>All requests</span><strong>{counts.total}</strong><small>{isAdmin ? "Across your workspace" : "Created by you"}</small></div>
        <div className="stat-card"><span>Open</span><strong>{counts.open}</strong><small>Waiting for support</small></div>
        <div className="stat-card"><span>In progress</span><strong>{counts.active}</strong><small>Being worked on</small></div>
        <div className="stat-card"><span>Resolved</span><strong>{counts.resolved}</strong><small>Completed requests</small></div>
      </div>

      <div className="board-heading"><div><p className="eyebrow">YOUR SERVICE DESK</p><h2>{isAdmin ? "Request queue" : "Request history"}</h2><p>{isAdmin ? "Review new issues and move each one forward." : "See the latest progress on requests you’ve opened."}</p></div><span className="result-count">{tickets.length} {tickets.length === 1 ? "request" : "requests"}</span></div>

      <div className="board-toolbar">
        <label className="search-field"><span className="sr-only">Search requests</span><span aria-hidden="true">⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search requests" type="search"/></label>
        <label className="filter-field">Status <select value={status} onChange={(event) => setStatus(event.target.value)}><option value="ALL">All statuses</option><option value="OPEN">Open</option><option value="IN_PROGRESS">In progress</option><option value="RESOLVED">Resolved</option></select></label>
      </div>

      {visibleTickets.length === 0 ? (
        <div className="empty-state"><span className="empty-icon" aria-hidden="true">◷</span><h3>{tickets.length === 0 ? "Your queue is clear" : "No matching requests"}</h3><p>{tickets.length === 0 ? "Create a request on the left and updates will appear here." : "Try another keyword or clear the status filter."}</p>{(query || status !== "ALL") && <button className="quiet" onClick={() => { setQuery(""); setStatus("ALL"); }}>Clear filters</button>}</div>
      ) : (
        <div className="ticket-list" aria-live="polite">
          {visibleTickets.map((ticket) => (
            <article className="ticket" key={ticket.id}>
              <div className="ticket-top"><span className={`status ${ticket.status.toLowerCase()}`}><span className="status-dot" aria-hidden="true"/>{statusLabels[ticket.status]}</span><span className={`priority priority-${ticket.priority}`}>{ticket.priority === 3 ? "High" : ticket.priority === 1 ? "Low" : "Normal"} priority</span></div>
              <div className="ticket-content"><h3>{ticket.title}</h3><p>{ticket.description}</p></div>
              <div className="ticket-meta"><span>Opened by <strong>{ticket.owner}</strong></span><span>Updated <time dateTime={ticket.updatedAt}>{new Date(ticket.updatedAt).toLocaleDateString()}</time></span></div>
              {isAdmin ? <TicketAssignment ticketId={ticket.id} assigneeId={ticket.assigneeId} admins={admins}/> : <p className="assigned-note">Support owner: <strong>{ticket.assignee ?? "To be assigned"}</strong></p>}
              {isAdmin ? <StatusControl id={ticket.id} status={ticket.status}/> : <p className="member-status-note"><span aria-hidden="true">◈</span> The support team will update this status as they work on your request.</p>}
              <TicketConversation ticketId={ticket.id} comments={ticket.comments} isAdmin={isAdmin}/>
              <details className="audit-details">
                <summary><span>Activity history</span><span className="audit-count">{ticket.events.length} {ticket.events.length === 1 ? "event" : "events"}</span></summary>
                <ol className="activity-list">
                  {ticket.events.map((event) => (
                    <li key={event.id}>
                      <span className={`activity-marker ${event.action === "STATUS_CHANGED" ? "changed" : "created"}`} aria-hidden="true"/>
                      <div><strong>{event.action === "STATUS_CHANGED" ? "Status updated" : event.action === "ASSIGNED" ? "Assigned to support" : event.action === "UNASSIGNED" ? "Assignment cleared" : event.action === "COMMENTED" ? "Public reply added" : "Request created"}</strong><p>{event.detail ?? "Request opened"}</p><small>By {event.actor} · <time dateTime={event.createdAt}>{new Date(event.createdAt).toLocaleString()}</time></small></div>
                    </li>
                  ))}
                </ol>
              </details>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
