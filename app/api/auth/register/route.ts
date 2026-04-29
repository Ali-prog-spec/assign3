import { connectDB } from "@/lib/db"
import User from "@/models/User"
import jwt from "jsonwebtoken"
import { cookies } from "next/headers"

export async function POST(req: Request) {
  try {
    await connectDB()
    const { name, email, password, role } = await req.json()

    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return Response.json({ error: "User already exists" }, { status: 400 })
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role || "agent"
    })

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET || "fallback_secret",
      { expiresIn: "1d" }
    )

    const cookieStore = await cookies()
    cookieStore.set("token", token, {
      httpOnly: true,
      secure: false, // allow HTTP for local network testing
      sameSite: "lax",
      maxAge: 86400,
      path: "/"
    })

    return Response.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role } })
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 })
  }
}
