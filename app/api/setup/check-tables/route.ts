import { NextResponse } from "next/server"
import { query } from "@/lib/database"

export async function GET() {
  try {
    const result = await query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name IN ('users', 'destinations', 'bookings')
      ORDER BY table_name
    `)

    const expectedTables = ["bookings", "destinations", "users"]
    const existingTables = result.rows.map((row) => row.table_name)
    const missingTables = expectedTables.filter((table) => !existingTables.includes(table))

    if (missingTables.length > 0) {
      return NextResponse.json({
        success: false,
        message: `Missing tables: ${missingTables.join(", ")}`,
        tables: { existing: existingTables, missing: missingTables },
      })
    }

    return NextResponse.json({
      success: true,
      message: "All required tables exist",
      tables: { existing: existingTables, missing: [] },
    })
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: `Table check failed: ${error}`,
    })
  }
}
