import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import jwt from "jsonwebtoken"
import Link from "next/link"

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies()
  const token = cookieStore.get("token")?.value

  if (!token) {
    redirect("/auth/login")
  }

  let user
  try {
    user = jwt.verify(token, process.env.JWT_SECRET || "fallback_secret") as any
  } catch (err) {
    redirect("/auth/login")
  }

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-900 text-white flex flex-col">
        <div className="p-6">
          <h1 className="text-2xl font-bold text-blue-400">CRM System</h1>
          <p className="text-sm text-gray-400 mt-2">{user.role === "admin" ? "Admin Panel" : "Agent Portal"}</p>
        </div>
        <nav className="flex-1 px-4 space-y-2">
          <Link
            href={user.role === "admin" ? "/dashboard/admin" : "/dashboard/agent"}
            className="block px-4 py-2 rounded bg-gray-800 hover:bg-gray-700 transition"
          >
            Dashboard
          </Link>
          <Link
            href="/dashboard/leads"
            className="block px-4 py-2 rounded hover:bg-gray-800 transition"
          >
            {user.role === "admin" ? "All Leads" : "My Leads"}
          </Link>
        </nav>
        <div className="p-4">
          <form action={async () => {
            "use server"
            const cookieStore = await cookies()
            cookieStore.delete("token")
            redirect("/auth/login")
          }}>
            <button type="submit" className="w-full py-2 bg-red-600 hover:bg-red-700 rounded transition text-sm">
              Logout
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b px-6 py-4 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-800">Dashboard</h2>
          <div className="text-sm text-black">
            Welcome back!
          </div>
        </header>
        <div className="flex-1 overflow-auto p-6">
          {children}
        </div>
      </main>
    </div>
  )
}
