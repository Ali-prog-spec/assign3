import Activity from "@/models/Activity"

type LogActivityParams = {
  leadId: string
  action: string
  userId: string
  details?: string
}

export async function logActivity({ leadId, action, userId, details }: LogActivityParams) {
  try {
    await Activity.create({
      leadId,
      action,
      userId,
      details
    })
  } catch (error) {
    console.error("Failed to log activity:", error)
  }
}
