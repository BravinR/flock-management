import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { usersTable } from "@/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { error } from "console";

export async function GET(request: NextRequest, { params }: {params: Promise<{id: string}>}) {
    try {
        const {id} = await params;
        const userId = parseInt(id);

        if  (isNaN(userId)) return NextResponse.json({error: "Invalid ID"}, {status: 400});
        const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId))

        if (!user) return NextResponse.json({error: "User not found!"}, {status: 404})

        return NextResponse.json(user, {status: 200});
    } catch (error) {
        console.error("Error fetching user:", error);
        return NextResponse.json({error: "Failed to fetch user!"}, {status: 500})
    }
}

export async function PUT(request: NextRequest, { params }: {params: Promise<{id: string}>}) {
    try {
        const {id} = await params;
        const userId = parseInt(id);

        if (isNaN(userId)) return NextResponse.json({error: "Invalid ID"}, {status: 400})

        const body = await request.json();
        const updateData: any = { updateAt: new Date() };

        if (body.name) updateData.name = body.name;
        if (body.email) updateData.email = body.email;
        if (body.password) {
            if (!body.password.match(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/)) {
                return NextResponse.json(
                    {error: "Password must have at least 8 chars, including uppercase, lowercase, and number!"}, { status: 400}
                )
            }
            updateData.password = await bcrypt.hash(body.password, 10)
        }
        if (body.role) updateData.role = body.role;
        
        const [updatedUser] = await db.update(usersTable).set(updateData).where(eq(usersTable.id, userId)).returning()

        if (!updatedUser) return NextResponse.json({error: "User not found!"}, {status: 404})

        return NextResponse.json(updatedUser, {status: 200})
    } catch(error) {
        console.log("Error updating user:", error)
        return NextResponse.json({error: "Failed to update user!"}, {status: 500})
    }
}

//delete
export async function DELETE(request: NextRequest, { params }: {params : Promise<{id: string}>}) {
    try {
        const { id } = await params;
        const userId = parseInt(id)

        if (isNaN(userId)) return NextResponse.json({error: "Invalid ID"}, {status: 400});

        const [deletedUser] = await db.delete(usersTable).where(eq(usersTable.id, userId)).returning()
        if (!deletedUser) return NextResponse.json({error: "User not found"}, {status: 404})

        return NextResponse.json({message: "User deleted successfully"}, {status: 200})
    } catch (error) {
        console.log("Error deleting user:", error)
        return NextResponse.json({error: "Failed to delete user"}, {status: 500});
    }
}