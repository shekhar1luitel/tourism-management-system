import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/database"

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const destinationId = Number(params.id)
    if (isNaN(destinationId)) {
      return NextResponse.json({ error: "Invalid destination ID" }, { status: 400 })
    }

    const result = await query(
      `DELETE FROM destinations WHERE id = $1 RETURNING *`,
      [destinationId]
    )

    if (result.rows.length === 0) {
      return NextResponse.json({ error: "Destination not found" }, { status: 404 })
    }

    return NextResponse.json({
      message: "Destination deleted successfully",
      destination: result.rows[0],
    })
  } catch (error) {
    console.error("Error deleting destination:", error)
    return NextResponse.json({ error: "Failed to delete destination" }, { status: 500 })
  }
}
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const destinationId = Number(params.id)
    if (isNaN(destinationId)) {
      return NextResponse.json({ error: "Invalid destination ID" }, { status: 400 })
    }

    const {
      name,
      description,
      price,
      location,
      image_url,
      rating,
      duration_days,
    } = await request.json()

    // Basic validation
    if (!name || !location || price == null) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    const result = await query(
      `
      UPDATE destinations
      SET name = $1,
          description = $2,
          price = $3,
          location = $4,
          image_url = $5,
          rating = $6,
          duration_days = $7
      WHERE id = $8
      RETURNING *
      `,
      [name, description, price, location, image_url, rating, duration_days, destinationId]
    )

    if (result.rows.length === 0) {
      return NextResponse.json({ error: "Destination not found" }, { status: 404 })
    }

    return NextResponse.json({
      message: "Destination updated successfully",
      data: result.rows[0],
    })
  } catch (error) {
    console.error("Error updating destination:", error)
    return NextResponse.json({ error: "Failed to update destination" }, { status: 500 })
  }
}