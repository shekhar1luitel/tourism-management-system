import { NextResponse } from "next/server"
import { query } from "@/lib/database"

export async function GET() {
  try {
    const result = await query(`
      SELECT email, role, full_name 
      FROM users 
      WHERE email IN ('admin@tourism.com', 'visitor@example.com')
      ORDER BY role DESC
    `)

    const users = result.rows

    if (users.length < 2) {
      return NextResponse.json({
        success: false,
        message: "Missing default users. Run npm run db:setup to create them.",
        users,
      })
    }

    const hasAdmin = users.some((user) => user.role === "admin")
    const hasVisitor = users.some((user) => user.role === "visitor")

    if (!hasAdmin || !hasVisitor) {
      return NextResponse.json({
        success: false,
        message: "Missing required user roles",
        users,
      })
    }

    return NextResponse.json({
      success: true,
      message: "Authentication system configured correctly",
      users,
    })
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: `Auth test failed: ${error}`,
    })
  }
}
