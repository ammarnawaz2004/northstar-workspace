import { redirect } from "next/navigation";
import { auth } from "../../../auth";
import { db } from "@/lib/db";
import { RequestForm } from "./request-form";
import { TicketBoard } from "./ticket-board";
export const dynamic = "force-dynamic";
export default async function Dashboard() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const [tickets, admins] = await Promise.all([
    db.ticket.findMany({
      where: session.user.role === "ADMIN" ? {} : { ownerId: session.user.id },
      orderBy: { updatedAt: "desc" },
      include: {
        owner: { select: { name: true } },
        assignee: { select: { id: true, name: true } },
        events: { orderBy: { createdAt: "desc" }, include: { actor: { select: { name: true } } } },
        comments: { where: session.user.role === "ADMIN" ? {} : { isInternal: false }, orderBy: { createdAt: "asc" }, include: { author: { select: { name: true } } } },
      },
    }),
    session.user.role === "ADMIN" ? db.user.findMany({ where: { role: "ADMIN" }, orderBy: { name: "asc" }, select: { id: true, name: true } }) : Promise.resolve([]),
  ]);
  const boardTickets = tickets.map((ticket) => ({
    id: ticket.id,
    title: ticket.title,
    description: ticket.description,
    status: ticket.status,
    priority: ticket.priority,
    owner: ticket.owner.name,
    assigneeId: ticket.assigneeId,
    assignee: ticket.assignee?.name ?? null,
    updatedAt: ticket.updatedAt.toISOString(),
    events: ticket.events.map((event) => ({
      id: event.id,
      action: event.action,
      detail: event.detail,
      actor: event.actor?.name ?? "Workspace",
      createdAt: event.createdAt.toISOString(),
    })),
    comments: ticket.comments.map((comment) => ({ id: comment.id, body: comment.body, author: comment.author?.name ?? "Former teammate", isInternal: comment.isInternal, createdAt: comment.createdAt.toISOString() })),
  }));

  return (
    <section className="workspace-page">
      <div className="section-heading">
        <div>
          <p className="eyebrow">GOOD TO SEE YOU, {session.user.name?.toUpperCase()}</p>
          <h1>{session.user.role === "ADMIN" ? "Support workspace" : "Your requests"}</h1>
          <p className="section-description">{session.user.role === "ADMIN" ? "Review the queue and keep every request moving." : "Open a request and follow every update through resolution."}</p>
        </div>
        <span className="pill">{session.user.role === "ADMIN" ? "Support admin" : "Member"}</span>
      </div>
      <div className="dashboard-layout">
        <aside className="panel request-panel">
          <div className="panel-heading"><p className="eyebrow">START HERE</p><h2>New request</h2></div>
          <p className="panel-intro">Describe what you need help with. Your workspace will keep the updates together.</p>
          <RequestForm/>
          <p className="privacy-note"><span aria-hidden="true">◈</span> Share only information needed to resolve the request.</p>
        </aside>
        <TicketBoard tickets={boardTickets} isAdmin={session.user.role === "ADMIN"} admins={admins}/>
      </div>
    </section>
  );
}
