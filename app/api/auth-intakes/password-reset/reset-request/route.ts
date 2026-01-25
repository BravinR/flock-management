import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { usersTable } from "@/db/schema";
import { eq } from "drizzle-orm";
import { generateVerificationCode } from "@/lib/verification";
import { verificationMail } from "@/lib/resetMail";

export async function POST(request: NextRequest) {
    const { email } = await request.json()

    if (!email) {
        return NextResponse.json({error: "Email is required"}, {status: 400})
    }

    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email))

    if (!user) {
        return NextResponse.json({error: "User not found, please recheck your email"}, {status: 404})
    }

    const resetCode = generateVerificationCode();
    const expiry = new Date(Date.now() + 15 * 60 * 1000);

    await db.update(usersTable).set({resetCode, resetExpiry: expiry, updatedAt: new Date()}).where(eq(usersTable.id, user.id))

    await verificationMail(email, resetCode, {subject: "Password Resest Code"})

    return NextResponse.json({message: "Reset code has been sent to your email"}, {status: 200})
}