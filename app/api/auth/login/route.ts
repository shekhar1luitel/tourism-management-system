import { type NextRequest, NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { getUserByEmail } from "@/lib/database"

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    console.log("📩 Incoming Login:", email)

    if (!email || !password) {
      return NextResponse.json({ success: false, error: "Email and password are required" }, { status: 400 })
    }

    const user = await getUserByEmail(email.trim().toLowerCase())

    if (!user) {
      console.log("❌ No user found for email:", email)
      return NextResponse.json({ success: false, error: "Invalid credentials" }, { status: 401 })
    }

    console.log("✅ User found:", user)

    const isValidPassword = await bcrypt.compare(password, user.password_hash)

    if (!isValidPassword) {
      console.log("❌ Invalid password for user:", email)
      return NextResponse.json({ success: false, error: "Invalid credentials" }, { status: 401 })
    }

    const { password: _, ...userWithoutPassword } = user

    console.log("✅ Login success:", userWithoutPassword)

    return NextResponse.json({
      success: true,
      message: "Login successful",
      user: userWithoutPassword,
    })
  } catch (error) {
    console.error("🔥 Login error caught:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
