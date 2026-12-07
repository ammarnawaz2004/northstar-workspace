export type WorkspaceRole = "MEMBER" | "ADMIN";

export function canManageTicketStatus(role: WorkspaceRole): boolean {
  return role === "ADMIN";
}
