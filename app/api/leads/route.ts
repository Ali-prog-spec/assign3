import { connectDB } from "@/lib/db"
import Lead from "@/models/Lead"
import { requireAuth } from "@/middleware/auth"
import { checkRateLimit } from "@/middleware/rateLimit"
import { logActivity } from "@/services/activityService"
import { sendEmail, getNewLeadTemplate } from "@/services/emailService"

export async function POST(req: Request) {
  try {
    const user = await requireAuth()
    await checkRateLimit(user)

    if (user.role !== "admin") {
      return Response.json({ error: "Forbidden: Only admins can create leads" }, { status: 403 })
    }

    const body = await req.json()
    await connectDB()

    const lead = await Lead.create({
      ...body,
      assignedTo: user.id // Assigned to the admin by default, can be reassigned later
    })

    await logActivity({
      leadId: lead._id,
      action: "LEAD_CREATED",
      userId: user.id
    })

    await sendEmail({
      to: user.email || "admin@crm.com",
      subject: "New Lead Created",
      html: getNewLeadTemplate(lead)
    })

    return Response.json(lead)
  } catch (err: any) {
    const status = err.message === "Rate limit exceeded. Try again later." ? 429 : 401
    return Response.json({ error: err.message }, { status })
  }
}

export async function GET(req: Request) {
  try {
    const user = await requireAuth()
    await checkRateLimit(user)

    await connectDB()

    let leads
    if (user.role === "admin") {
      leads = await Lead.find().populate("assignedTo", "name email")
    } else {
      leads = await Lead.find({ assignedTo: user.id })
    }

    return Response.json(leads)
  } catch (err: any) {
    const status = err.message === "Rate limit exceeded. Try again later." ? 429 : 401
    return Response.json({ error: err.message }, { status })
  }
}