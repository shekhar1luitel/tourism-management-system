import { createClient } from "@supabase/supabase-js"
import { query } from "./database"

// Fallback to local database if Supabase is not configured
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null

export type Destination = {
  id: number
  name: string
  description: string
  price: number
  location: string
  image_url: string
  rating: number
  duration_days: number
  created_at: string
}

export type Booking = {
  id: number
  destination_id: number
  customer_name: string
  customer_email: string
  customer_phone: string
  booking_date: string
  number_of_people: number
  total_amount: number
  payment_status: string
  payment_id: string
  special_requests?: string
  khalti_pidx?: string
  khalti_transaction_id?: string
  created_at: string
}

// Local database functions
export const db = {
  destinations: {
    async findMany() {
      if (supabase) {
        const { data, error } = await supabase
          .from("destinations")
          .select("*")
          .order("created_at", { ascending: false })
        if (error) throw error
        return data
      }

      const result = await query("SELECT * FROM destinations ORDER BY created_at DESC")
      return result.rows
    },

    async findById(id: number) {
      if (supabase) {
        const { data, error } = await supabase.from("destinations").select("*").eq("id", id).single()
        if (error) throw error
        return data
      }

      const result = await query("SELECT * FROM destinations WHERE id = $1", [id])
      return result.rows[0]
    },

    async create(destination: Omit<Destination, "id" | "created_at">) {
      if (supabase) {
        const { data, error } = await supabase.from("destinations").insert(destination).select().single()
        if (error) throw error
        return data
      }

      const result = await query(
        "INSERT INTO destinations (name, description, price, location, image_url, rating, duration_days) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *",
        [
          destination.name,
          destination.description,
          destination.price,
          destination.location,
          destination.image_url,
          destination.rating,
          destination.duration_days,
        ],
      )
      return result.rows[0]
    },

    async update(id: number, destination: Partial<Destination>) {
      if (supabase) {
        const { data, error } = await supabase.from("destinations").update(destination).eq("id", id).select().single()
        if (error) throw error
        return data
      }

      const fields = Object.keys(destination).filter((key) => key !== "id" && key !== "created_at")
      const values = fields.map((field) => destination[field as keyof Destination])
      const setClause = fields.map((field, index) => `${field} = $${index + 2}`).join(", ")

      const result = await query(`UPDATE destinations SET ${setClause} WHERE id = $1 RETURNING *`, [id, ...values])
      return result.rows[0]
    },

    async delete(id: number) {
      if (supabase) {
        const { error } = await supabase.from("destinations").delete().eq("id", id)
        if (error) throw error
        return
      }

      await query("DELETE FROM destinations WHERE id = $1", [id])
    },
  },

  bookings: {
    async findMany() {
      if (supabase) {
        const { data, error } = await supabase
          .from("bookings")
          .select(`
            *,
            destinations (
              name,
              location,
              price
            )
          `)
          .order("created_at", { ascending: false })
        if (error) throw error
        return data
      }

      const result = await query(`
        SELECT b.*, d.name as destination_name, d.location as destination_location, d.price as destination_price
        FROM bookings b
        LEFT JOIN destinations d ON b.destination_id = d.id
        ORDER BY b.created_at DESC
      `)
      return result.rows
    },

    async create(booking: Omit<Booking, "id" | "created_at">) {
      if (supabase) {
        const { data, error } = await supabase.from("bookings").insert(booking).select().single()
        if (error) throw error
        return data
      }

      const result = await query(
        `INSERT INTO bookings (
          destination_id, customer_name, customer_email, customer_phone, 
          booking_date, number_of_people, total_amount, payment_status, 
          payment_id, special_requests, khalti_pidx, khalti_transaction_id
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING *`,
        [
          booking.destination_id,
          booking.customer_name,
          booking.customer_email,
          booking.customer_phone,
          booking.booking_date,
          booking.number_of_people,
          booking.total_amount,
          booking.payment_status,
          booking.payment_id,
          booking.special_requests,
          booking.khalti_pidx,
          booking.khalti_transaction_id,
        ],
      )
      return result.rows[0]
    },

    async update(id: number, booking: Partial<Booking>) {
      if (supabase) {
        const { data, error } = await supabase.from("bookings").update(booking).eq("id", id).select().single()
        if (error) throw error
        return data
      }

      const fields = Object.keys(booking).filter((key) => key !== "id" && key !== "created_at")
      const values = fields.map((field) => booking[field as keyof Booking])
      const setClause = fields.map((field, index) => `${field} = $${index + 2}`).join(", ")

      const result = await query(`UPDATE bookings SET ${setClause} WHERE id = $1 RETURNING *`, [id, ...values])
      return result.rows[0]
    },
  },
}
