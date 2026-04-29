"use client"

import { useEffect, useState, use } from "react"
import { useRouter } from "next/navigation"

export default function LeadDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const [lead, setLead] = useState<any>(null)
  const [activities, setActivities] = useState<any[]>([])
  const [error, setError] = useState("")
  const [status, setStatus] = useState("")
  const [userRole, setUserRole] = useState("")
  const [agents, setAgents] = useState<any[]>([])
  const [selectedAgent, setSelectedAgent] = useState("")
  const [followUpDate, setFollowUpDate] = useState("")

  const fetchInitialData = async () => {
    const roleRes = await fetch("/api/auth/me")
    if (roleRes.ok) {
      const roleData = await roleRes.json()
      setUserRole(roleData.user.role)
      if (roleData.user.role === "admin") {
        const agentRes = await fetch("/api/users/agents")
        if (agentRes.ok) setAgents(await agentRes.json())
      }
    }
    fetchLeadDetails()
  }

  const fetchLeadDetails = async () => {
    const res = await fetch(`/api/leads/${resolvedParams.id}`)
    if (res.ok) {
      const data = await res.json()
      setLead(data.lead)
      setActivities(data.activities)
      setStatus(data.lead.status)
      setSelectedAgent(data.lead.assignedTo?._id || "")
      if (data.lead.followUpDate) {
        setFollowUpDate(new Date(data.lead.followUpDate).toISOString().split('T')[0])
      }
    } else {
      setError("Failed to load lead details")
    }
  }

  useEffect(() => {
    fetchInitialData()
  }, [resolvedParams.id])

  const handleUpdateStatus = async () => {
    const res = await fetch(`/api/leads/${resolvedParams.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    })
    if (res.ok) {
      fetchLeadDetails()
    } else {
      alert("Failed to update status")
    }
  }

  const handleUpdateFollowUp = async () => {
    if (!followUpDate) return alert("Select a date first")
    const res = await fetch(`/api/leads/${resolvedParams.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ followUpDate: new Date(followUpDate).toISOString() })
    })
    if (res.ok) {
      alert("Follow-up date updated!")
      fetchLeadDetails()
    } else {
      alert("Failed to update follow-up date")
    }
  }

  const handleAssignAgent = async () => {
    if (!selectedAgent) return alert("Select an agent first")
    const res = await fetch(`/api/leads/assign`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadId: resolvedParams.id, agentId: selectedAgent })
    })
    if (res.ok) {
      alert("Lead assigned successfully!")
      fetchLeadDetails()
    } else {
      const data = await res.json()
      alert(data.error || "Failed to assign lead")
    }
  }

  if (error) return <div className="text-red-500 p-6">{error}</div>
  if (!lead) return <div className="p-6">Loading...</div>

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">{lead.name}</h2>
          <p className="text-black mt-1">{lead.email} • {lead.phone}</p>
          <div className="mt-4 flex gap-3">
            <span className="px-3 py-1 bg-gray-100 text-black rounded-full text-sm">Budget: PKR {lead.budget}</span>
            <span className="px-3 py-1 bg-gray-100 text-black rounded-full text-sm">Priority: {lead.score}</span>
            <span className="px-3 py-1 bg-gray-100 text-black rounded-full text-sm">Interest: {lead.propertyInterest || 'N/A'}</span>
            <span className="px-3 py-1 bg-blue-50 text-blue-800 rounded-full text-sm">Agent: {lead.assignedTo?.name || 'Unassigned'}</span>
          </div>
        </div>
        <div className="flex flex-col items-end gap-3">
          {lead.phone && (
            <a
              href={`https://wa.me/${lead.phone.replace(/\D/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-green-500 text-white px-4 py-2 rounded shadow hover:bg-green-600 transition flex items-center gap-2"
            >
              Chat on WhatsApp
            </a>
          )}
          
          <div className="flex flex-col gap-3 mt-2">
            {userRole === "admin" && (
              <div className="flex items-center gap-2 bg-gray-50 p-2 rounded border">
                <span className="text-sm text-gray-800 font-medium">Assign:</span>
                <select value={selectedAgent} onChange={e => setSelectedAgent(e.target.value)} className="border p-1 rounded text-sm">
                  <option value="">Select Agent</option>
                  {agents.map(agent => (
                    <option key={agent._id} value={agent._id}>{agent.name}</option>
                  ))}
                </select>
                <button onClick={handleAssignAgent} className="bg-purple-600 text-white px-3 py-1 rounded text-sm hover:bg-purple-700">
                  Assign
                </button>
              </div>
            )}
            
            <div className="flex items-center gap-2">
              <select value={status} onChange={e => setStatus(e.target.value)} className="border p-2 rounded text-black">
                <option value="New">New</option>
                <option value="Contacted">Contacted</option>
                <option value="Closed">Closed</option>
              </select>
              <button onClick={handleUpdateStatus} className="bg-blue-600 text-white px-3 py-2 rounded hover:bg-blue-700">
                Update Status
              </button>
            </div>
            
            <div className="flex items-center gap-2 mt-2">
              <span className="text-sm text-gray-800 font-medium">Follow-up:</span>
              <input 
                type="date" 
                value={followUpDate} 
                onChange={e => setFollowUpDate(e.target.value)} 
                className="border p-2 rounded text-black text-sm"
              />
              <button onClick={handleUpdateFollowUp} className="bg-amber-500 text-white px-3 py-2 rounded hover:bg-amber-600 text-sm">
                Set Date
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-6">Activity Timeline</h3>
        <div className="space-y-6">
          {activities.map((activity, i) => (
            <div key={activity._id} className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                {i !== activities.length - 1 && <div className="w-0.5 h-full bg-gray-200 mt-2"></div>}
              </div>
              <div className="pb-6">
                <p className="text-sm text-black">
                  {new Date(activity.createdAt).toLocaleString()} • {activity.userId?.name || 'System'}
                </p>
                <p className="font-medium text-gray-800 mt-1">{activity.action.replace(/_/g, " ")}</p>
                {activity.details && <p className="text-sm text-black mt-1">{activity.details}</p>}
              </div>
            </div>
          ))}
          {activities.length === 0 && <p className="text-black text-sm">No activities recorded.</p>}
        </div>
      </div>
    </div>
  )
}
