"use client"

import { useEffect, useState } from "react"
import Link from "next/link"

export default function AgentDashboard() {
  const [leads, setLeads] = useState<any[]>([])
  const [error, setError] = useState("")

  const fetchLeads = async () => {
    const res = await fetch("/api/leads")
    if (res.ok) {
      setLeads(await res.json())
    } else {
      const errData = await res.json()
      setError(errData.error || "Failed to load leads")
    }
  }

  useEffect(() => {
    fetchLeads()
    const interval = setInterval(fetchLeads, 5000) // Polling
    return () => clearInterval(interval)
  }, [])

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const isOverdue = (dateStr: string) => {
    const d = new Date(dateStr)
    d.setHours(0, 0, 0, 0)
    return d < today
  }

  const isPending = (dateStr: string) => {
    const d = new Date(dateStr)
    d.setHours(0, 0, 0, 0)
    return d >= today
  }

  const isStale = (updatedAtStr: string) => {
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
    return new Date(updatedAtStr) < sevenDaysAgo
  }

  const overdueLeads = leads.filter(l => l.followUpDate && isOverdue(l.followUpDate) && l.status !== "Closed")
  const pendingLeads = leads.filter(l => l.followUpDate && isPending(l.followUpDate) && l.status !== "Closed")
  const staleLeads = leads.filter(l => isStale(l.updatedAt) && l.status !== "Closed")

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h2 className="text-xl font-bold text-gray-800">Agent Overview</h2>
        <p className="text-black mt-1">You have {leads.length} assigned leads.</p>
      </div>

      {overdueLeads.length > 0 && (
        <div className="bg-red-50 border border-red-200 p-6 rounded-xl">
          <h3 className="text-red-800 font-bold text-lg mb-4">🚨 Overdue Follow-ups</h3>
          <ul className="space-y-3">
            {overdueLeads.map(lead => (
              <li key={lead._id} className="flex justify-between items-center text-red-700 bg-white p-4 rounded-lg shadow-sm border border-red-100">
                <span className="font-medium">{lead.name} <span className="text-sm font-normal text-red-500">(Due: {new Date(lead.followUpDate).toLocaleDateString()})</span></span>
                <Link href={`/dashboard/leads/${lead._id}`} className="text-sm bg-red-100 px-4 py-2 rounded-lg font-medium hover:bg-red-200 transition">
                  View Lead
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {pendingLeads.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 p-6 rounded-xl">
          <h3 className="text-amber-800 font-bold text-lg mb-4">⏳ Pending Follow-ups</h3>
          <ul className="space-y-3">
            {pendingLeads.map(lead => (
              <li key={lead._id} className="flex justify-between items-center text-amber-900 bg-white p-4 rounded-lg shadow-sm border border-amber-100">
                <span className="font-medium">{lead.name} <span className="text-sm font-normal text-amber-600">(Due: {new Date(lead.followUpDate).toLocaleDateString()})</span></span>
                <Link href={`/dashboard/leads/${lead._id}`} className="text-sm bg-amber-100 px-4 py-2 rounded-lg font-medium hover:bg-amber-200 transition">
                  View Lead
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {staleLeads.length > 0 && (
        <div className="bg-gray-50 border border-gray-200 p-6 rounded-xl">
          <h3 className="text-gray-800 font-bold text-lg mb-4">💤 Stale Leads (No activity &gt; 7 days)</h3>
          <ul className="space-y-3">
            {staleLeads.map(lead => (
              <li key={lead._id} className="flex justify-between items-center text-gray-700 bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                <span className="font-medium">{lead.name} <span className="text-sm font-normal text-gray-500">(Last active: {new Date(lead.updatedAt).toLocaleDateString()})</span></span>
                <Link href={`/dashboard/leads/${lead._id}`} className="text-sm bg-gray-100 px-4 py-2 rounded-lg font-medium hover:bg-gray-200 transition">
                  View Lead
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
