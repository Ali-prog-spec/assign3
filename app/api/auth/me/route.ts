import { requireAuth } from "@/middleware/auth"

export async function GET(req: Request) {
  try {
    const user = await requireAuth()
    return Response.json({ user })
  } catch (err: any) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }
}
