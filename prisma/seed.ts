import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { hash } from "bcryptjs";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL must be configured before seeding.");

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
async function main() {
  const email = process.env.DEMO_ADMIN_EMAIL ?? "admin@example.test";
  const password = process.env.DEMO_ADMIN_PASSWORD;
  if (!password || password.length < 16) throw new Error("Set DEMO_ADMIN_PASSWORD to a unique local value of at least 16 characters before seeding.");
  await db.user.upsert({ where: { email }, update: {}, create: { email, name: "Demo Administrator", role: "ADMIN", passwordHash: await hash(password, 12) } });
  const memberEmail = process.env.DEMO_MEMBER_EMAIL ?? "member@example.test";
  const memberPassword = process.env.DEMO_MEMBER_PASSWORD;
  if (!memberPassword || memberPassword.length < 16) throw new Error("Set DEMO_MEMBER_PASSWORD to a unique local value of at least 16 characters before seeding.");
  await db.user.upsert({ where: { email: memberEmail }, update: {}, create: { email: memberEmail, name: "Demo Member", role: "MEMBER", passwordHash: await hash(memberPassword, 12) } });
}
main().finally(() => db.$disconnect());
