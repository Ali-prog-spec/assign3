import { connectDB } from "@/lib/db"
import Lead from "@/models/Lead"
import Activity from "@/models/Activity"
import { requireAuth } from "@/middleware/auth"
import { checkRateLimit } from "@/middleware/rateLimit"
import { logActivity } from "@/services/activityService"

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireAuth()
    await checkRateLimit(user)
    await connectDB()
    const { id } = await params

    const lead = await Lead.findById(id).populate("assignedTo", "name email")
    if (!lead) {
      return Response.json({ error: "Lead not found" }, { status: 404 })
    }

    if (user.role !== "admin" && lead.assignedTo?._id.toString() !== user.id) {
      return Response.json({ error: "Forbidden" }, { status: 403 })
    }

    const activities = await Activity.find({ leadId: id }).populate("userId", "name").sort({ createdAt: -1 })

    return Response.json({ lead, activities })
  } catch (err: any) {
    const status = err.message.includes("Rate limit") ? 429 : 401
    return Response.json({ error: err.message }, { status })
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireAuth()
    await checkRateLimit(user)
    await connectDB()
    const { id } = await params
    const body = await req.json()

    const lead = await Lead.findById(id)
    if (!lead) return Response.json({ error: "Lead not found" }, { status: 404 })

    if (user.role !== "admin" && lead.assignedTo?.toString() !== user.id) {
      return Response.json({ error: "Forbidden" }, { status: 403 })
    }

    // Prevent non-admins from reassigning
    if (user.role !== "admin" && body.assignedTo && body.assignedTo !== lead.assignedTo?.toString()) {
      delete body.assignedTo
    }

    Object.assign(lead, body)
    await lead.save()

    await logActivity({
      leadId: lead._id,
      action: "LEAD_UPDATED",
      userId: user.id,
      details: `Updated fields: ${Object.keys(body).join(", ")}`
    })

    return Response.json(lead)
  } catch (err: any) {
    const status = err.message.includes("Rate limit") ? 429 : 401
    return Response.json({ error: err.message }, { status })
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireAuth()
    await checkRateLimit(user)
    await connectDB()
    const { id } = await params

    if (user.role !== "admin") {
      return Response.json({ error: "Forbidden: Only admins can delete leads" }, { status: 403 })
    }

    await Lead.findByIdAndDelete(id)
    await Activity.deleteMany({ leadId: id })

    return Response.json({ success: true })
  } catch (err: any) {
    const status = err.message.includes("Rate limit") ? 429 : 401
    return Response.json({ error: err.message }, { status })
  }
}
