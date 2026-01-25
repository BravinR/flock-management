import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { usersTable } from "@/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

export async function POST(request: NextRequest) {
  const { email, code, newPassword } = await request.json();

  if (!email || !code || !newPassword) {
    return NextResponse.json({ error: "Email, code, and new password are required" }, { status: 400 });
  }
  
  if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(newPassword)) {
    return NextResponse.json({
      error: "Password must have at least 8 chars, uppercase, lowercase, and number"}, { status: 400 });
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email));

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  if (!user.resetCode || !user.resetExpiry || user.resetCode !== code || new Date() > new Date(user.resetExpiry)) {
    return NextResponse.json({ error: "Invalid or expired reset code" }, { status: 400 });
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  await db.update(usersTable).set({ password: hashedPassword, resetCode: null, resetExpiry: null, updatedAt: new Date() }).where(eq(usersTable.id, user.id));

  return NextResponse.json({ message: "Password reset successfully" });
}