import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/database"

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const bookingId = Number(params.id)
    if (isNaN(bookingId)) {
      return NextResponse.json({ error: "Invalid booking ID" }, { status: 400 })
    }

    const { payment_status } = await request.json()

    if (!payment_status) {
      return NextResponse.json({ error: "Missing payment_status" }, { status: 400 })
    }

    const result = await query(
      `
      UPDATE bookings
      SET payment_status = $1
      WHERE id = $2
      RETURNING *
      `,
      [payment_status, bookingId]
    )

    if (result.rows.length === 0) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 })
    }

    return NextResponse.json({
      message: "Booking updated successfully",
      booking: result.rows[0],
    })
  } catch (error) {
    console.error("Error updating booking:", error)
    return NextResponse.json({ error: "Failed to update booking" }, { status: 500 })
  }
}
