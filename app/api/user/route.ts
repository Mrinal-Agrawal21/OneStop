import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import bcrypt from "bcrypt";
import { z } from "zod";

// Define a schema for input validation
const userSchema = z.object({
    username: z.string().min(1, "Username is required").max(100, "Username must be at most 100 characters long"),
    email: z.string().min(1, "Email is required").email("Invalid email"),
    name: z.string().min(1, "Name is required").max(100, "Name must be at most 100 characters long"),
    password: z.string().min(6, "Password must be at least 6 characters").max(100, "Password must be at most 100 characters long"),
});

// Handle POST request for creating a new user
export async function POST(request: Request) {
    try {
        // Parse the request body
        let body;
        try {
            body = await request.json();
        } catch (error) {
            return NextResponse.json(
                { error: "Invalid JSON in request body" },
                { status: 400 }
            );
        }

        // Validate request body against schema
        const validation = userSchema.safeParse(body);
        if (!validation.success) {
            // Get the first error message from Zod
            const errorMessage = validation.error.issues[0]?.message || "Invalid input";
            return NextResponse.json(
                { error: errorMessage },
                { status: 400 }
            );
        }

        const { username, email, name, password } = validation.data;

        // Check if user already exists
        const existingUser = await db.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return NextResponse.json(
                { error: "User with this email already exists" },
                { status: 400 }
            );
        }

        // Create new user
        const hashedPassword = await bcrypt.hash(password, 10);
        
        try {
            const newUser = await db.user.create({
                data: {
                    username,
                    email,
                    name,
                    password: hashedPassword,
                },
            });

            // Don't send password hash back to client
            const { password: _, ...userWithoutPassword } = newUser;

            return NextResponse.json(
                { user: userWithoutPassword, message: "User created successfully" },
                { status: 201 }
            );
        } catch (dbError) {
            console.error("Database error:", dbError);
            return NextResponse.json(
                { error: "Failed to create user in database" },
                { status: 500 }
            );
        }
    } catch (error) {
        console.error("Error creating user:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

// Handle unsupported methods
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    console.log('Raw session in API route:', JSON.stringify(session, null, 2));
    
    if (!session) {
      return NextResponse.json(
        { 
          error: "No session found",
          session: null,
          authOptions: JSON.stringify(authOptions, null, 2) 
        },
        { status: 401 }
      );
    }

    // Check the actual structure of session.user
    console.log('Session user structure:', {
      hasUser: !!session.user,
      userKeys: session.user ? Object.keys(session.user) : 'No user in session',
      idInUser: session.user?.id ? 'Exists' : 'Missing'
    });

    if (!session.user?.id) {
      return NextResponse.json(
        { 
          error: "User ID not found in session",
          sessionUser: session.user || 'No user in session',
          sessionKeys: Object.keys(session)
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      id: session.user.id,
      username: session.user.username,
      allUserData: session.user // Include all user data for debugging
    });

  } catch (error) {
    console.error('Detailed error in user API route:', {
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    });
    return NextResponse.json(
      { 
        error: "Internal server error",
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}