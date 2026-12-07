"use server";
import { revalidatePath } from "next/cache";
import { auth, signIn } from "../../auth";
import { AuthError } from "next-auth";
import { hash } from "bcryptjs";
import { db } from "./db";
import { canManageTicketStatus } from "./permissions";
import { loginInput, registrationInput, ticketInput, transitionInput, transitions } from "./validation";

export type ActionState = { error?: string; success?: boolean; fieldErrors?: Record<string, string> };

function fieldErrors(issues: { path: PropertyKey[]; message: string }[]) {
  return Object.fromEntries(issues.map((issue) => [String(issue.path[0] ?? "form"), issue.message]));
}

export async function loginUser(_previous: ActionState, form: FormData): Promise<ActionState> {
  const parsed = loginInput.safeParse({ email: form.get("email"), password: form.get("password") });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error.issues) };
  try {
    await signIn("credentials", { ...parsed.data, redirectTo: "/dashboard" });
  } catch (error) {
    if (error instanceof AuthError) return { error: "Email or password is incorrect." };
    throw error;
  }
  return { success: true };
}

export async function registerMember(_previous: ActionState, form: FormData): Promise<ActionState> {
  if ((await auth())?.user?.id) return { error: "You’re already signed in." };
  const parsed = registrationInput.safeParse({
    name: form.get("name"),
    email: form.get("email"),
    password: form.get("password"),
    confirmPassword: form.get("confirmPassword"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error.issues) };

  const { name, email, password } = parsed.data;
  if (await db.user.findUnique({ where: { email }, select: { id: true } })) {
    return { fieldErrors: { email: "An account with this email already exists. Sign in instead." } };
  }

  try {
    await db.user.create({
      data: { name, email, passwordHash: await hash(password, 12), role: "MEMBER" },
    });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return { fieldErrors: { email: "An account with this email already exists. Sign in instead." } };
    }
    throw error;
  }

  try {
    await signIn("credentials", { email, password, redirectTo: "/dashboard" });
  } catch (error) {
    if (error instanceof AuthError) return { error: "Your account was created. Please sign in." };
    throw error;
  }
  return { success: true };
}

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
  if (!canManageTicketStatus(session.user.role)) return { error: "Only administrators can update request status." };
  const parsed = transitionInput.safeParse({ id: form.get("id"), status: form.get("status") });
  if (!parsed.success) return { error: "Invalid status change." };
  const result = await db.$transaction(async (tx) => {
    const ticket = await tx.ticket.findUnique({ where: { id: parsed.data.id } });
    if (!ticket) return false;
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
