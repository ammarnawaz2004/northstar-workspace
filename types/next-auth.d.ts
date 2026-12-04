import "next-auth";
import "next-auth/jwt";
declare module "next-auth" { interface User { role: "MEMBER" | "ADMIN" } interface Session { user: User } }
declare module "next-auth/jwt" { interface JWT { role: "MEMBER" | "ADMIN" } }
