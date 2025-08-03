import { type NextRequest, NextResponse } from "next/server"
import { initiateKhaltiPayment } from "@/lib/khalti"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const paymentData = {
      amount: body.amount,
      purchase_order_id: body.purchase_order_id,
      purchase_order_name: body.purchase_order_name,
      customer_info: body.customer_info,
      return_url: body.return_url,
      website_url: body.website_url,
    }

    const result = await initiateKhaltiPayment(paymentData)

    return NextResponse.json(result)
  } catch (error) {
    console.error("Khalti initiation error:", error)
    return NextResponse.json({ error: "Failed to initiate payment" }, { status: 500 })
  }
}
