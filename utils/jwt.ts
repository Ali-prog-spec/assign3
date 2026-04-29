import jwt, { JwtPayload } from "jsonwebtoken"

const SECRET = process.env.JWT_SECRET!

interface TokenPayload extends JwtPayload {
  id: string
  role?: string
}

export function generateToken(payload: any) {
  return jwt.sign(payload, SECRET, { expiresIn: "7d" })
}

export function verifyToken(token: string): TokenPayload {
  return jwt.verify(token, SECRET) as TokenPayload
}