import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";
import { authConfig } from "./auth.config";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  trustHost: process.env.AUTH_TRUST_HOST === "true",
  providers: [Credentials({
    credentials: { email: {}, password: {} },
    async authorize(raw) {
      const parsed = z.object({ email: z.string().email(), password: z.string().min(1).max(128) }).safeParse(raw);
      if (!parsed.success) return null;
      const user = await db.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
      if (!user || !(await compare(parsed.data.password, user.passwordHash))) return null;
      return { id: user.id, name: user.name, email: user.email, role: user.role, sessionVersion: user.sessionVersion };
    },
  })],
  callbacks: {
    async jwt({ token, user }) {
      if (user) { token.role = user.role; token.sessionVersion = user.sessionVersion; }
      if (token.sub && token.sessionVersion !== undefined) {
        const current = await db.user.findUnique({ where: { id: token.sub }, select: { sessionVersion: true } });
        if (!current || current.sessionVersion !== token.sessionVersion) { token.sub = undefined; token.role = undefined; }
      }
      return token;
    },
    session({ session, token }) {
      if (session.user && token.sub && token.role) { session.user.id = token.sub; session.user.role = token.role; }
      return session;
    },
  },
});
