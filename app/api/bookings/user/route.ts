import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/database"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const email = searchParams.get("email")

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 })
    }

    // Try to fetch bookings from database
    const result = await query(
      `
      SELECT 
        b.*,
        d.name as destination_name,
        d.location as destination_location,
        d.duration_days as destination_duration_days
      FROM bookings b
      JOIN destinations d ON b.destination_id = d.id
      WHERE b.customer_email = $1
      ORDER BY b.created_at DESC
    `,
      [email],
    )

    const bookings = result.rows.map((row) => ({
      id: row.id,
      destination_id: row.destination_id,
      customer_name: row.customer_name,
      customer_email: row.customer_email,
      customer_phone: row.customer_phone,
      booking_date: row.travel_date,
      number_of_people: row.guests,
      total_amount: row.total_amount,
      payment_status: row.payment_status,
      special_requests: row.special_requests || "",
      created_at: row.created_at,
      destination: {
        id: row.destination_id,
        name: row.destination_name,
        location: row.destination_location,
        duration_days: row.destination_duration_days,
      },
    }))

    return NextResponse.json({ bookings, databaseConnected: true })
  } catch (error) {
    console.error("Database error:", error)
    return NextResponse.json(
      {
        bookings: [],
        databaseConnected: false,
        error: "Database connection failed",
      },
      { status: 500 },
    )
  }
}
