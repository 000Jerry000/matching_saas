import "server-only";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { users } from "@/db/schema";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";

/** Authoritative check: valid signed cookie AND the user still exists with the admin role. */
export async function getAdmin() {
  await connection(); // request-time only (token expiry check reads the clock)
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const session = verifySessionToken(token);
  if (!session) return null;
  const [user] = await db
    .select({ id: users.id, email: users.email, role: users.role })
    .from(users)
    .where(eq(users.id, session.uid));
  return user?.role === "admin" ? user : null;
}

export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}
