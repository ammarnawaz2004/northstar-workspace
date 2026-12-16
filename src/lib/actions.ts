"use server";
import { revalidatePath } from "next/cache";
import { auth, signIn } from "../../auth";
import { AuthError } from "next-auth";
import { hash } from "bcryptjs";
import { createHash, randomBytes } from "node:crypto";
import { db } from "./db";
import { canManageTicketStatus } from "./permissions";
import { loginInput, passwordResetInput, passwordResetRequestInput, registrationInput, ticketAssignmentInput, ticketCommentInput, ticketInput, transitionInput, transitions } from "./validation";

export type ActionState = { error?: string; success?: boolean; message?: string; resetUrl?: string; fieldErrors?: Record<string, string> };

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

export async function requestPasswordReset(_previous: ActionState, form: FormData): Promise<ActionState> {
  const parsed = passwordResetRequestInput.safeParse({ email: form.get("email") });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error.issues) };
  if (process.env.NODE_ENV === "production") {
    return { error: "Password recovery email is not configured for this deployment. Contact your workspace administrator." };
  }
  const genericMessage = "If an account exists for that email, a reset link is ready. For this local demo, use the link shown below.";
  const user = await db.user.findUnique({ where: { email: parsed.data.email }, select: { id: true } });
  if (!user) return { success: true, message: genericMessage };
  const now = new Date();
  const rawToken = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(rawToken).digest("hex");
  await db.$transaction([
    db.passwordResetToken.updateMany({ where: { userId: user.id, consumedAt: null }, data: { consumedAt: now } }),
    db.passwordResetToken.create({ data: { userId: user.id, tokenHash, expiresAt: new Date(now.getTime() + 30 * 60 * 1000) } }),
  ]);
  const baseUrl = process.env.AUTH_URL ?? process.env.NEXTAUTH_URL ?? "http://localhost:3000";
  return { success: true, message: genericMessage, resetUrl: `${baseUrl.replace(/\/$/, "")}/reset-password?token=${rawToken}` };
}

export async function resetPassword(_previous: ActionState, form: FormData): Promise<ActionState> {
  const parsed = passwordResetInput.safeParse({ token: form.get("token"), password: form.get("password"), confirmPassword: form.get("confirmPassword") });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error.issues) };
  const tokenHash = createHash("sha256").update(parsed.data.token).digest("hex");
  const now = new Date();
  const token = await db.passwordResetToken.findFirst({ where: { tokenHash, consumedAt: null, expiresAt: { gt: now } }, select: { id: true, userId: true } });
  if (!token) return { error: "This reset link is invalid or expired. Request a new one." };
  const passwordHash = await hash(parsed.data.password, 12);
  const changed = await db.$transaction(async (tx) => {
    const consumed = await tx.passwordResetToken.updateMany({ where: { id: token.id, consumedAt: null, expiresAt: { gt: now } }, data: { consumedAt: now } });
    if (consumed.count !== 1) return false;
    await tx.user.update({ where: { id: token.userId }, data: { passwordHash, sessionVersion: { increment: 1 } } });
    await tx.passwordResetToken.updateMany({ where: { userId: token.userId, id: { not: token.id }, consumedAt: null }, data: { consumedAt: now } });
    return true;
  });
  if (!changed) return { error: "This reset link is invalid or expired. Request a new one." };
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

export async function assignTicket(_previous: ActionState, form: FormData): Promise<ActionState> {
  const session = await auth();
  if (!session?.user?.id) return { error: "Sign in to assign a request." };
  if (!canManageTicketStatus(session.user.role)) return { error: "Only administrators can assign requests." };
  const parsed = ticketAssignmentInput.safeParse({ id: form.get("id"), assigneeId: form.get("assigneeId") });
  if (!parsed.success) return { error: "Choose a valid support teammate." };
  const assigneeId = parsed.data.assigneeId || null;
  if (assigneeId) {
    const assignee = await db.user.findFirst({ where: { id: assigneeId, role: "ADMIN" }, select: { id: true } });
    if (!assignee) return { error: "That teammate cannot be assigned support requests." };
  }
  const changed = await db.$transaction(async (tx) => {
    const ticket = await tx.ticket.findUnique({ where: { id: parsed.data.id }, select: { id: true, assigneeId: true } });
    if (!ticket) return false;
    if (ticket.assigneeId === assigneeId) return true;
    await tx.ticket.update({ where: { id: ticket.id }, data: { assigneeId } });
    const assignee = assigneeId
      ? await tx.user.findUnique({ where: { id: assigneeId }, select: { name: true } })
      : null;
    await tx.ticketEvent.create({ data: { ticketId: ticket.id, actorId: session.user.id, action: assigneeId ? "ASSIGNED" : "UNASSIGNED", detail: assignee?.name ?? "No support owner assigned." } });
    return true;
  });
  if (!changed) return { error: "Request not found." };
  revalidatePath("/dashboard");
  return { success: true };
}

export async function addTicketComment(_previous: ActionState, form: FormData): Promise<ActionState> {
  const session = await auth();
  if (!session?.user?.id) return { error: "Sign in to reply." };
  const parsed = ticketCommentInput.safeParse({ id: form.get("id"), body: form.get("body"), isInternal: form.get("isInternal") === "on" ? "true" : "false" });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check your message." };
  const isInternal = parsed.data.isInternal === "true";
  if (isInternal && !canManageTicketStatus(session.user.role)) return { error: "Only administrators can add internal notes." };
  const ticket = await db.ticket.findFirst({ where: { id: parsed.data.id, ...(session.user.role === "ADMIN" ? {} : { ownerId: session.user.id }) }, select: { id: true } });
  if (!ticket) return { error: "Request not found." };
  await db.$transaction(async (tx) => {
    await tx.ticketComment.create({ data: { ticketId: ticket.id, authorId: session.user.id, body: parsed.data.body, isInternal } });
    await tx.ticket.update({ where: { id: ticket.id }, data: { updatedAt: new Date() } });
    if (!isInternal) {
      await tx.ticketEvent.create({ data: { ticketId: ticket.id, actorId: session.user.id, action: "COMMENTED", detail: "Added a message to the request." } });
    }
  });
  revalidatePath("/dashboard");
  return { success: true };
}
