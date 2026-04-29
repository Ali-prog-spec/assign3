const rateLimitMap = new Map<string, { count: number; lastReset: number }>()

export async function checkRateLimit(user: any) {
  if (user.role === "admin") {
    return // Admins have no limit
  }

  const now = Date.now()
  const windowMs = 60 * 1000 // 1 minute
  const limit = 50 // 50 requests per minute for agents

  let userRateData = rateLimitMap.get(user.id)

  if (!userRateData || now - userRateData.lastReset > windowMs) {
    userRateData = { count: 0, lastReset: now }
  }

  userRateData.count += 1
  rateLimitMap.set(user.id, userRateData)

  if (userRateData.count > limit) {
    throw new Error("Rate limit exceeded. Try again later.")
  }
}
