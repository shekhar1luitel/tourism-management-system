import { type NextRequest, NextResponse } from "next/server"
import { verifyKhaltiPayment } from "@/lib/khalti"

export async function POST(request: NextRequest) {
  try {
    const { pidx } = await request.json()

    if (!pidx) {
      return NextResponse.json({ error: "pidx is required" }, { status: 400 })
    }

    const result = await verifyKhaltiPayment(pidx)

    return NextResponse.json(result)
  } catch (error) {
    console.error("Khalti verification error:", error)
    return NextResponse.json({ error: "Failed to verify payment" }, { status: 500 })
  }
}
