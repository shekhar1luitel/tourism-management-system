import { type NextRequest, NextResponse } from "next/server"
import { createBooking, getBookings } from "@/lib/database"

// Handle POST: Create a new booking
export async function POST(request: NextRequest) {
  try {
    const bookingData = await request.json()

    const {
      destination_id,
      customer_name,
      customer_email,
      customer_phone,
      travel_date,
      guests,
      total_amount,
      special_requests,
    } = bookingData

    if (
      !destination_id ||
      !customer_name ||
      !customer_email ||
      !customer_phone ||
      !travel_date ||
      !guests
    ) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    const booking = await createBooking({
      destination_id,
      customer_name,
      customer_email,
      customer_phone,
      travel_date,
      guests,
      total_amount,
      payment_status: "pending",
    })

    return NextResponse.json({
      message: "Booking created successfully",
      booking,
    })
  } catch (error) {
    console.error("Booking error:", error)
    return NextResponse.json({ error: "Failed to create booking" }, { status: 500 })
  }
}

// Handle GET: List all bookings
export async function GET() {
  try {
    const bookings = await getBookings() // ✅ Corrected function name
    return NextResponse.json({ data: bookings })
  } catch (error) {
    console.error("Error fetching bookings:", error)
    return NextResponse.json({ error: "Failed to fetch bookings" }, { status: 500 })
  }
}
