import { NextResponse } from "next/server"
import { query } from "@/lib/database"

export async function GET() {
  try {
    const userCount = await query("SELECT COUNT(*) FROM users")
    const destinationCount = await query("SELECT COUNT(*) FROM destinations")
    const bookingCount = await query("SELECT COUNT(*) FROM bookings")

    const counts = {
      users: Number.parseInt(userCount.rows[0].count),
      destinations: Number.parseInt(destinationCount.rows[0].count),
      bookings: Number.parseInt(bookingCount.rows[0].count),
    }

    if (counts.users === 0 || counts.destinations === 0) {
      return NextResponse.json({
        success: false,
        message: "Missing sample data. Run npm run db:setup to seed data.",
        counts,
      })
    }

    return NextResponse.json({
      success: true,
      message: `Found ${counts.users} users, ${counts.destinations} destinations, ${counts.bookings} bookings`,
      counts,
    })
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: `Data check failed: ${error}`,
    })
  }
}
