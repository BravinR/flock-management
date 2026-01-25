import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { usersTable } from "@/db/schema";
import { eq } from "drizzle-orm";
import { generateVerificationCode } from "@/lib/verification";
import { verificationMail } from "@/lib/verificationEmail";

export async function POST(request: NextRequest) {
    const { email } = await request.json();

    if (!email) {
        return NextResponse.json({error: "Email is required"}, {status: 400});
    }

    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email));

    if (!user) {
        return NextResponse.json({error: "User with that email not found!"}, {status: 400})
    }

    if (user.isVerified) {
        return NextResponse.json({message: "Account already verified!"}, {status: 400})
    }

    const newCode = generateVerificationCode();
    const newExpiry = new Date(Date.now() + 15 * 60 * 1000)

    await db.update(usersTable).set({
        verificationCode: newCode,
        verificationExpiry: newExpiry,
        updatedAt: new Date(),
    }).where(eq(usersTable.id, user.id))

    await verificationMail(email, newCode, {subject: "Verify your account"});

    return NextResponse.json({
        message: "New verification code has been sent to your email"
    }, {status: 400})
}
