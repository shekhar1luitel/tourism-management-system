import { Pool } from "pg"

const pool = new Pool({
  user: process.env.POSTGRES_USER || "shekhar",
  password: process.env.POSTGRES_PASSWORD || "",
  host: process.env.POSTGRES_HOST || "localhost",
  port: Number(process.env.POSTGRES_PORT) || 5432,
  database: process.env.POSTGRES_DATABASE || "tourism_db",
})

export async function query(text: string, params?: any[]) {
  const client = await pool.connect()
  try {
    const result = await client.query(text, params)
    return result
  } finally {
    client.release()
  }
}

export async function testConnection() {
  try {
    const result = await query("SELECT NOW() as timestamp")
    return { success: true, timestamp: result.rows[0].timestamp }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Unknown error" }
  }
}

export async function getDestinations() {
  try {
    const result = await query(`
      SELECT * FROM destinations 
      ORDER BY created_at DESC
    `)
    return result.rows
  } catch (error) {
    console.error("Error fetching destinations:", error)
    return []
  }
}

export async function getDestinationById(id: number) {
  try {
    const result = await query(
      `
      SELECT * FROM destinations 
      WHERE id = $1
    `,
      [id],
    )
    return result.rows[0] || null
  } catch (error) {
    console.error("Error fetching destination:", error)
    return null
  }
}

export async function createBooking(booking: {
  destination_id: number
  customer_name: string
  customer_email: string
  customer_phone: string
  travel_date: string
  guests: number
  total_amount: number
  payment_status?: string
}) {
  try {
    const result = await query(
      `
      INSERT INTO bookings (
        destination_id, customer_name, customer_email, customer_phone,
        travel_date, guests, total_amount, payment_status, booking_date
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, CURRENT_DATE)
      RETURNING *
    `,
      [
        booking.destination_id,
        booking.customer_name,
        booking.customer_email,
        booking.customer_phone,
        booking.travel_date,
        booking.guests,
        booking.total_amount,
        booking.payment_status || "pending"
      ],
    )
    return result.rows[0]
  } catch (error) {
    console.error("Error creating booking:", error)
    throw error
  }
}

export async function getBookings() {
  try {
    const result = await query(`
      SELECT b.*, d.name as destination_name, d.location
      FROM bookings b
      JOIN destinations d ON b.destination_id = d.id
      ORDER BY b.created_at DESC
    `)
    return result.rows
  } catch (error) {
    console.error("Error fetching bookings:", error)
    return []
  }
}

export async function getUserByEmail(email: string) {
  try {
    const result = await query(
      `
      SELECT * FROM users 
      WHERE email = $1
    `,
      [email],
    )
    return result.rows[0] || null
  } catch (error) {
    console.error("Error fetching user:", error)
    return null
  }
}

export async function createUser(user: {
  name: string
  email: string
  hashedPassword: string
  role?: string
}) {
  try {
    const result = await query(
      `
      INSERT INTO users (name, email, password, role)
      VALUES ($1, $2, $3, $4)
      RETURNING id, name, email, role
    `,
      [user.name, user.email, user.hashedPassword, user.role || "visitor"],
    )
    return result.rows[0]
  } catch (error) {
    console.error("Error creating user:", error)
    throw error
  }
}

export default pool
