import { connectDB } from "@/lib/db"
import User from "@/models/User"
import jwt from "jsonwebtoken"
import bcrypt from "bcryptjs"
import { cookies } from "next/headers"

export async function POST(req: Request) {
  try {
    await connectDB()
    const { email, password } = await req.json()

    const user = await User.findOne({ email })
    if (!user) {
      return Response.json({ error: "Invalid credentials" }, { status: 401 })
    }

    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return Response.json({ error: "Invalid credentials" }, { status: 401 })
    }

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
