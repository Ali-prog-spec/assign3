"use client"

import { useEffect, useState } from "react"
import Link from "next/link"

export default function LeadsPage() {
  const [leads, setLeads] = useState<any[]>([])
  const [error, setError] = useState("")
  const [filterStatus, setFilterStatus] = useState("All")
  const [filterPriority, setFilterPriority] = useState("All")
  const [userRole, setUserRole] = useState("")

  // For creating a new lead
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [newLead, setNewLead] = useState({ name: "", email: "", phone: "", budget: 0, propertyInterest: "" })

  const fetchInitialData = async () => {
    const roleRes = await fetch("/api/auth/me")
    if (roleRes.ok) {
      const roleData = await roleRes.json()
      setUserRole(roleData.user.role)
    }
    fetchLeads()
  }

  const fetchLeads = async () => {
    const res = await fetch("/api/leads")
    if (res.ok) {
      setLeads(await res.json())
    } else {
      setError("Failed to load leads")
    }
  }

  useEffect(() => {
    fetchInitialData()
    const interval = setInterval(fetchLeads, 5000) // Polling
    return () => clearInterval(interval)
  }, [])

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newLead)
    })
    if (res.ok) {
      setShowCreateModal(false)
      setNewLead({ name: "", email: "", phone: "", budget: 0, propertyInterest: "" })
      fetchLeads()
    } else {
      const data = await res.json()
      alert(data.error || "Failed to create lead")
    }
  }

  const filteredLeads = leads.filter(l => {
    if (filterStatus !== "All" && l.status !== filterStatus) return false
    if (filterPriority !== "All" && l.score !== filterPriority) return false
    return true
  })

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h2 className="text-xl font-bold text-gray-800">Leads Management</h2>
        {userRole === "admin" && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700 transition"
          >
            + New Lead
          </button>
        )}
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex gap-4">
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="border p-2 rounded">
          <option value="All">All Statuses</option>
          <option value="New">New</option>
          <option value="Contacted">Contacted</option>
          <option value="Closed">Closed</option>
        </select>
        <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} className="border p-2 rounded">
          <option value="All">All Priorities</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b text-left text-sm text-black">
            <tr>
              <th className="p-4">Name</th>
              <th className="p-4">Status</th>
              <th className="p-4">Priority (Score)</th>
              <th className="p-4">Assigned Agent</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredLeads.map(lead => (
              <tr key={lead._id} className="border-b last:border-0 hover:bg-gray-50">
                <td className="p-4">
                  <p className="font-medium text-gray-800">{lead.name}</p>
                  <p className="text-xs text-black">{lead.email}</p>
                </td>
                <td className="p-4">
                  <span className={`px-2 py-1 text-xs rounded-full ${lead.status === 'New' ? 'bg-blue-100 text-blue-800' : lead.status === 'Contacted' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>
                    {lead.status}
                  </span>
                </td>
                <td className="p-4">
                  <span className={`px-2 py-1 text-xs rounded-full ${lead.score === 'High' ? 'bg-red-100 text-red-800' : lead.score === 'Medium' ? 'bg-orange-100 text-orange-800' : 'bg-gray-100 text-gray-800'}`}>
                    {lead.score}
                  </span>
                </td>
                <td className="p-4 text-sm text-black">
                  {lead.assignedTo?.name || "Unassigned"}
                </td>
                <td className="p-4">
                  <Link href={`/dashboard/leads/${lead._id}`} className="text-blue-600 hover:underline text-sm font-medium">
                    View Details
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showCreateModal && userRole === "admin" && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-6">
            <h3 className="text-xl font-bold mb-4">Create New Lead</h3>
            <form onSubmit={handleCreateLead} className="space-y-4">
              <input required type="text" placeholder="Name" value={newLead.name} onChange={e => setNewLead({...newLead, name: e.target.value})} className="w-full border p-2 rounded" />
              <input type="email" placeholder="Email" value={newLead.email} onChange={e => setNewLead({...newLead, email: e.target.value})} className="w-full border p-2 rounded" />
              <input type="text" placeholder="Phone (e.g. 923001234567)" value={newLead.phone} onChange={e => setNewLead({...newLead, phone: e.target.value})} className="w-full border p-2 rounded" />
              <input required type="number" placeholder="Budget (in PKR)" value={newLead.budget || ''} onChange={e => setNewLead({...newLead, budget: Number(e.target.value)})} className="w-full border p-2 rounded" />
              <input type="text" placeholder="Property Interest" value={newLead.propertyInterest} onChange={e => setNewLead({...newLead, propertyInterest: e.target.value})} className="w-full border p-2 rounded" />
              
              <div className="flex gap-3 justify-end mt-6">
                <button type="button" onClick={() => setShowCreateModal(false)} className="px-4 py-2 text-black hover:bg-gray-100 rounded">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                  Save Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
