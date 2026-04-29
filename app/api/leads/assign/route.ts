import { connectDB } from "@/lib/db"
import Lead from "@/models/Lead"
import User from "@/models/User"
import { requireAuth } from "@/middleware/auth"
import { logActivity } from "@/services/activityService"
import { sendEmail, getLeadAssignedTemplate } from "@/services/emailService"

export async function PUT(req: Request) {
  try {
    const adminUser = await requireAuth()
    if (adminUser.role !== "admin") {
      return Response.json({ error: "Forbidden: Only admins can assign leads" }, { status: 403 })
    }

    const { leadId, agentId } = await req.json()
    await connectDB()

    const lead = await Lead.findById(leadId)
    if (!lead) return Response.json({ error: "Lead not found" }, { status: 404 })

    const agent = await User.findById(agentId)
    if (!agent) return Response.json({ error: "Agent not found" }, { status: 404 })

    lead.assignedTo = agentId
    await lead.save()

    await logActivity({
      leadId: lead._id,
      action: "LEAD_ASSIGNED",
      userId: adminUser.id,
      details: `Assigned to ${agent.name}`
    })

    await sendEmail({
      to: agent.email,
      subject: "New Lead Assigned",
      html: getLeadAssignedTemplate(lead, agent.name)
    })

    return Response.json({ success: true, lead })
  } catch (err: any) {
    return Response.json({ error: err.message }, { status: 500 })
  }
}