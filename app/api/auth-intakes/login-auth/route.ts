import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { usersTable } from "@/db/schema";
import { eq, or } from "drizzle-orm";
import bcrypt from "bcryptjs";

// Login
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { name_or_email, password } = body;

        if (!name_or_email || !password) {
            return NextResponse.json(
                { error: "Name or email and password is required!" },
                { status: 400 }
            );
        }

        const [user] = await db.select().from(usersTable).where(
            or(eq(usersTable.name, name_or_email), eq(usersTable.email, name_or_email))
        );

        if (!user) {
            return NextResponse.json(
                { error: "Invalid credentials" },
                { status: 401 }
            );
        }

        if (!user.isVerified) {
            return NextResponse.json(
                { error: "Please verify your email before logging in!" },
                { status: 403 }
            );
        }

        const passwordMatch = await bcrypt.compare(password, user.password);

        if (!passwordMatch) {
            return NextResponse.json(
                { error: "Wrong password" },
                { status: 401 }
            );
        }

        const { password: _, ...safeUser } = user;

        return NextResponse.json(
            { message: "Login successful!", user: safeUser },
            { status: 200 }
        );
    } catch (err) {
        console.log("Login error", err);
        return NextResponse.json(
            { error: "Login failed" },
            { status: 500 }
        );
    }
}
