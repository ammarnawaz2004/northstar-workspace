"use server";
import { revalidatePath } from "next/cache";
import { auth } from "../../auth";
import { db } from "./db";
import { ticketInput, transitionInput, transitions } from "./validation";

export type ActionState = { error?: string; success?: boolean };

export async function createTicket(_previous: ActionState, form: FormData): Promise<ActionState> {
  const session = await auth();
  if (!session?.user?.id) return { error: "Sign in to create a request." };
  const parsed = ticketInput.safeParse({ title: form.get("title"), description: form.get("description"), priority: form.get("priority") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check your request." };
  await db.ticket.create({ data: { ...parsed.data, ownerId: session.user.id, events: { create: { actorId: session.user.id, action: "CREATED", detail: parsed.data.title } } } });
  revalidatePath("/dashboard");
  return { success: true };
}

export async function transitionTicket(_previous: ActionState, form: FormData): Promise<ActionState> {
  const session = await auth();
  if (!session?.user?.id) return { error: "Sign in to update a request." };
  const parsed = transitionInput.safeParse({ id: form.get("id"), status: form.get("status") });
  if (!parsed.success) return { error: "Invalid status change." };
  const result = await db.$transaction(async (tx) => {
    const ticket = await tx.ticket.findUnique({ where: { id: parsed.data.id } });
    if (!ticket || (ticket.ownerId !== session.user.id && session.user.role !== "ADMIN")) return false;
    if (!transitions[ticket.status].includes(parsed.data.status)) return false;
    const changed = await tx.ticket.updateMany({ where: { id: ticket.id, status: ticket.status }, data: { status: parsed.data.status } });
    if (changed.count !== 1) return false;
    await tx.ticketEvent.create({ data: { ticketId: ticket.id, actorId: session.user.id, action: "STATUS_CHANGED", detail: `${ticket.status} → ${parsed.data.status}` } });
    return true;
  });
  if (!result) return { error: "Request not found or transition is not allowed." };
  revalidatePath("/dashboard");
  return { success: true };
}
