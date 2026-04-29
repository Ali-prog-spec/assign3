"use client"

import { useEffect, useState } from "react"
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer } from "recharts"

type AnalyticsData = {
  totalLeads: number
  leadsByStatus: { _id: string; count: number }[]
  leadsByPriority: { _id: string; count: number }[]
  agentPerformance: {
    agentName: string
    agentEmail: string
    totalHandled: number
    statuses: string[]
  }[]
}

export default function AdminDashboard() {
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [error, setError] = useState("")

  const fetchAnalytics = async () => {
    const res = await fetch("/api/analytics")
    if (res.ok) {
      setData(await res.json())
    } else {
      const errData = await res.json()
      setError(errData.error || "Failed to load analytics")
    }
  }

  useEffect(() => {
    fetchAnalytics()
    const interval = setInterval(fetchAnalytics, 5000) // Polling every 5s
    return () => clearInterval(interval)
  }, [])

  if (error) return <div className="text-red-500">{error}</div>
  if (!data) return <div>Loading analytics...</div>

  // Colors for charts
  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']
  const PRIORITY_COLORS = { 'High': '#ef4444', 'Medium': '#f59e0b', 'Low': '#10b981' }

  // Generate simple insights
  const getInsights = () => {
    const insights = []
    
    if (data.totalLeads > 0) {
      const topAgent = [...data.agentPerformance].sort((a, b) => b.totalHandled - a.totalHandled)[0]
      if (topAgent) insights.push(`🏆 ${topAgent.agentName} is your top performing agent with ${topAgent.totalHandled} leads.`)
      
      const newLeads = data.leadsByStatus.find(s => s._id === "New")
      if (newLeads && newLeads.count > data.totalLeads * 0.4) {
        insights.push(`⚠️ ${(newLeads.count / data.totalLeads * 100).toFixed(0)}% of your leads are still in 'New' status. Consider following up.`)
      }

      const highPriority = data.leadsByPriority.find(p => p._id === "High")
      if (highPriority) {
        insights.push(`🔥 You have ${highPriority.count} High Priority leads. Ensure they are assigned immediately.`)
      }
    } else {
      insights.push("No leads found. Start by creating some leads.")
    }

    return insights
  }

  const chartDataStatus = data.leadsByStatus.map(d => ({ name: d._id || 'Unknown', value: d.count }))
  const chartDataPriority = data.leadsByPriority.map(d => ({ name: d._id || 'Unknown', count: d.count }))

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 md:col-span-1">
          <h3 className="text-black text-sm font-medium">Total Leads</h3>
          <p className="text-4xl font-bold text-gray-800 mt-2">{data.totalLeads}</p>
        </div>
        <div className="bg-gradient-to-r from-indigo-50 to-blue-50 p-6 rounded-xl shadow-sm border border-blue-100 md:col-span-2">
          <h3 className="text-blue-900 text-sm font-bold mb-2">💡 AI Insights</h3>
          <ul className="space-y-2">
            {getInsights().map((insight, idx) => (
              <li key={idx} className="text-blue-800 text-sm font-medium">{insight}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-96">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Leads by Status</h3>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartDataStatus}
                cx="50%"
                cy="45%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
                label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
              >
                {chartDataStatus.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <RechartsTooltip />
              <Legend verticalAlign="bottom" height={36} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-96">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Leads by Priority</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartDataPriority}
              margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} allowDecimals={false} />
              <RechartsTooltip cursor={{ fill: '#f3f4f6' }} />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {chartDataPriority.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={PRIORITY_COLORS[entry.name as keyof typeof PRIORITY_COLORS] || COLORS[0]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Agent Performance</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-sm text-black border-b border-gray-200">
                <th className="pb-3 px-4 font-semibold">Agent Name</th>
                <th className="pb-3 px-4 font-semibold">Email</th>
                <th className="pb-3 px-4 font-semibold text-right">Total Leads Handled</th>
              </tr>
            </thead>
            <tbody>
              {data.agentPerformance.map((agent, i) => (
                <tr key={i} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                  <td className="py-4 px-4 text-gray-800 font-medium">{agent.agentName}</td>
                  <td className="py-4 px-4 text-black">{agent.agentEmail}</td>
                  <td className="py-4 px-4 font-bold text-blue-600 text-right">{agent.totalHandled}</td>
                </tr>
              ))}
              {data.agentPerformance.length === 0 && (
                <tr>
                  <td colSpan={3} className="py-8 text-center text-gray-500">No agents have been assigned any leads yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
