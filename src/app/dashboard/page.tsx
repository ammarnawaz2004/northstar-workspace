import { redirect } from "next/navigation";
import { auth } from "../../../auth";
import { db } from "@/lib/db";
import { RequestForm } from "./request-form";
import { StatusControl } from "./status-control";
export const dynamic = "force-dynamic";
export default async function Dashboard() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const tickets = await db.ticket.findMany({ where: session.user.role === "ADMIN" ? {} : { ownerId: session.user.id }, orderBy: { updatedAt: "desc" }, include: { owner: { select: { name: true } }, events: { orderBy: { createdAt: "desc" }, take: 1 } } });
  return <section><div className="section-heading"><div><p className="eyebrow">GOOD TO SEE YOU, {session.user.name?.toUpperCase()}</p><h1>Your requests</h1></div><span className="pill">{session.user.role}</span></div><div className="dashboard-grid"><div className="panel"><h2>New request</h2><RequestForm/></div><div className="ticket-list">{tickets.length === 0 && <div className="empty"><b>Nothing in the queue yet.</b><span>Create a request to start a traceable conversation.</span></div>}{tickets.map((t) => <article className="ticket" key={t.id}><div className="ticket-top"><span className={`status ${t.status.toLowerCase()}`}>{t.status.replace("_", " ")}</span><span>Priority {t.priority}</span></div><h2>{t.title}</h2><p>{t.description}</p><small>Opened by {t.owner.name} · {t.updatedAt.toLocaleDateString()}</small><StatusControl id={t.id} status={t.status}/><details><summary>Latest audit event</summary><small>{t.events[0]?.action}: {t.events[0]?.detail ?? "—"}</small></details></article>)}</div></div></section>;
}
