export async function sendEmail({ to, subject, html }: { to: string; subject: string; html: string }) {
  // In a real application, we would use nodemailer with actual credentials here.
  // Since no credentials were provided, we mock the email sending for now.
  console.log(`\n--- MOCK EMAIL ---`)
  console.log(`To: ${to}`)
  console.log(`Subject: ${subject}`)
  console.log(`Body (HTML):\n${html}`)
  console.log(`------------------\n`)
  return true
}

export function getNewLeadTemplate(lead: any) {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
      <h2 style="color: #2b6cb0;">New Lead Alert</h2>
      <p>A new lead has been generated in the system.</p>
      <div style="background-color: #f7fafc; padding: 15px; border-radius: 6px; margin: 20px 0;">
        <p><strong>Name:</strong> ${lead.name}</p>
        <p><strong>Email:</strong> ${lead.email || 'N/A'}</p>
        <p><strong>Phone:</strong> ${lead.phone || 'N/A'}</p>
        <p><strong>Budget:</strong> PKR ${lead.budget}</p>
        <p><strong>Interest:</strong> ${lead.propertyInterest || 'N/A'}</p>
        <p><strong>Priority:</strong> <span style="color: ${lead.score === 'High' ? 'green' : lead.score === 'Medium' ? 'orange' : 'gray'}; font-weight: bold;">${lead.score}</span></p>
      </div>
      <p>Please log in to the CRM to review and assign this lead.</p>
      <a href="http://localhost:3000/dashboard/leads/${lead._id}" style="display: inline-block; background-color: #2b6cb0; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px; font-weight: bold;">View Lead</a>
    </div>
  `
}

export function getLeadAssignedTemplate(lead: any, agentName: string) {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
      <h2 style="color: #6b46c1;">New Lead Assigned!</h2>
      <p>Hi ${agentName},</p>
      <p>You have been assigned a new lead. Please follow up as soon as possible.</p>
      <div style="background-color: #faf5ff; padding: 15px; border-radius: 6px; margin: 20px 0;">
        <p><strong>Name:</strong> ${lead.name}</p>
        <p><strong>Phone:</strong> ${lead.phone || 'N/A'}</p>
        <p><strong>Budget:</strong> PKR ${lead.budget}</p>
        <p><strong>Status:</strong> ${lead.status}</p>
        <p><strong>Priority:</strong> <span style="color: ${lead.score === 'High' ? 'green' : lead.score === 'Medium' ? 'orange' : 'gray'}; font-weight: bold;">${lead.score}</span></p>
      </div>
      <p>Click below to view the full details and start tracking your interactions.</p>
      <a href="http://localhost:3000/dashboard/leads/${lead._id}" style="display: inline-block; background-color: #6b46c1; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px; font-weight: bold;">View Lead Details</a>
    </div>
  `
}
