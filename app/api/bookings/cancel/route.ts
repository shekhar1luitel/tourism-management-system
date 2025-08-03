import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/database"

export async function PATCH(request: NextRequest) {
  try {
    const { bookingId, email } = await request.json()

    if (!bookingId || !email) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Update booking status to cancelled
    const result = await query(
      `
      UPDATE bookings 
      SET payment_status = 'cancelled' 
      WHERE id = $1 AND customer_email = $2
      RETURNING *
    `,
      [bookingId, email],
    )

    if (result.rows.length === 0) {
      return NextResponse.json({ error: "Booking not found or unauthorized" }, { status: 404 })
    }

    return NextResponse.json({
      message: "Booking cancelled successfully",
      booking: result.rows[0],
    })
  } catch (error) {
    console.error("Cancel booking error:", error)
    return NextResponse.json({ error: "Failed to cancel booking" }, { status: 500 })
  }
}
