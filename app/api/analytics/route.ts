import { connectDB } from "@/lib/db"
import Lead from "@/models/Lead"
import User from "@/models/User"
import { requireAuth } from "@/middleware/auth"
import { checkRateLimit } from "@/middleware/rateLimit"

export async function GET(req: Request) {
  try {
    const user = await requireAuth()
    await checkRateLimit(user)

    if (user.role !== "admin") {
      return Response.json({ error: "Forbidden" }, { status: 403 })
    }

    await connectDB()

    const totalLeads = await Lead.countDocuments()
    const leadsByStatus = await Lead.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } }
    ])

    const leadsByPriority = await Lead.aggregate([
      { $group: { _id: "$score", count: { $sum: 1 } } }
    ])

    const agentPerformance = await Lead.aggregate([
      { $group: { _id: "$assignedTo", totalHandled: { $sum: 1 }, statuses: { $push: "$status" } } },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "agentInfo"
        }
      },
      { $unwind: "$agentInfo" },
      {
        $project: {
          agentName: "$agentInfo.name",
          agentEmail: "$agentInfo.email",
          totalHandled: 1,
          statuses: 1
        }
      }
    ])

    return Response.json({
      totalLeads,
      leadsByStatus,
      leadsByPriority,
      agentPerformance
    })
  } catch (err: any) {
    const status = err.message.includes("Rate limit") ? 429 : 401
    return Response.json({ error: err.message }, { status })
  }
}
