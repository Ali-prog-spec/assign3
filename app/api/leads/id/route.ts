import { connectDB } from "@/lib/db"
import Lead from "@/models/Lead"
import { requireAuth } from "@/middleware/auth"
import { logActivity } from "@/services/activityService"

export async function GET(req: Request, { params }: any) {
  const user = await requireAuth()

  await connectDB()

  const lead = await Lead.findById(params.id)

  if (!lead) {
    return Response.json({ error: "Not found" }, { status: 404 })
  }

  // Agent restriction
  if (user.role === "agent" && lead.assignedTo?.toString() !== user.id) {
    return Response.json({ error: "Forbidden" }, { status: 403 })
  }

  return Response.json(lead)
}
export async function DELETE(req: Request, { params }: any) {
  const user = await requireAuth()

  if (user.role !== "admin") {
    return Response.json({ error: "Only admin can delete" }, { status: 403 })
  }

  await connectDB()

  await Lead.findByIdAndDelete(params.id)

  return Response.json({ message: "Deleted" })
}
export async function PUT(req: Request, { params }: any) {
  const user = await requireAuth()
  const body = await req.json()

  await connectDB()

  const lead = await Lead.findById(params.id)

  if (!lead) {
    return Response.json({ error: "Not found" }, { status: 404 })
  }

  if (user.role === "agent" && lead.assignedTo?.toString() !== user.id) {
    return Response.json({ error: "Forbidden" }, { status: 403 })
  }

  Object.assign(lead, body)
  await lead.save()

  await logActivity({
    leadId: lead._id,
    action: "LEAD_UPDATED",
    userId: user.id,
    details: JSON.stringify(body)
  })

  return Response.json(lead)
}
