import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { usersTable } from "@/db/schema";
import { eq } from "drizzle-orm";
import { error } from "console";

export async function POST(request: NextRequest) {
    const { code } = await request.json();

    const [user] = await db.select().from(usersTable).where(eq(usersTable.verificationCode, code));

    if (!user) {
        return NextResponse.json({error: "Invalid code"}, {status: 400});
        }

    if  (!user.verificationExpiry) {
        return NextResponse.json({error: "Verification code is invalid"})
    }

    if (user.verificationExpiry < new Date()) {
        return NextResponse.json({error: "Code expired!"}, {status: 400})
    }

    await db.update(usersTable).set({
        isVerified: true,
        verificationCode: null,
        verificationExpiry: null,
        updatedAt: new Date(),
    }).where(eq(usersTable.id, user.id));

    return NextResponse.json({message: "Account verified successfully!"});
}