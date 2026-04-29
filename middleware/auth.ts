import jwt from "jsonwebtoken"
import { cookies } from "next/headers"

export async function requireAuth() {
  const cookieStore = await cookies()
  const token = cookieStore.get("token")?.value

  if (!token) {
    throw new Error("Unauthorized")
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback_secret") as any
    return decoded
  } catch (error) {
    throw new Error("Invalid token")
  }
}
