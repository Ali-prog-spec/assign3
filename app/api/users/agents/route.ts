import { connectDB } from "@/lib/db"
import User from "@/models/User"
import { requireAuth } from "@/middleware/auth"

export async function GET(req: Request) {
  try {
    const user = await requireAuth()
    if (user.role !== "admin") {
      return Response.json({ error: "Forbidden" }, { status: 403 })
    }
    await connectDB()
    const agents = await User.find({ role: "agent" }).select("name email")
    return Response.json(agents)
  } catch (err: any) {
    return Response.json({ error: err.message }, { status: 500 })
  }
}
