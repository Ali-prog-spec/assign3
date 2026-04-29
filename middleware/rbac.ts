export function requireRole(user: any, role: "admin" | "agent") {
  if (user.role !== role) {
    throw new Error("Access denied")
  }
}