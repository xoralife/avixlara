import { NextResponse } from "next/server"
import contactData from "@/data/contact.json"

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

export async function POST(request: Request) {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: "Email service is not configured." }, { status: 500 })
  }

  let body: { name?: string; email?: string; service?: string; message?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 })
  }

  const name = String(body.name ?? "").trim()
  const email = String(body.email ?? "").trim()
  const service = String(body.service ?? "").trim()
  const message = String(body.message ?? "").trim()

  if (!name || !email || !service || !message) {
    return NextResponse.json({ error: "All fields are required." }, { status: 400 })
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 })
  }

  const from = process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev"
  const to = process.env.RESEND_TO_EMAIL || contactData.email

  const html = `
    <div style="font-family: monospace; font-size: 13px; line-height: 1.7; color: #111;">
      <h2 style="margin: 0 0 16px;">New AVIXLARA Inquiry</h2>
      <p><strong>Name:</strong> ${escapeHtml(name)}</p>
      <p><strong>Email:</strong> ${escapeHtml(email)}</p>
      <p><strong>Service:</strong> ${escapeHtml(service)}</p>
      <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;" />
      <p><strong>Project Details:</strong></p>
      <p style="white-space: pre-wrap;">${escapeHtml(message)}</p>
    </div>
  `

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to,
        reply_to: email,
        subject: `AVIXLARA Inquiry — ${service}`,
        html,
      }),
    })

    const result = await response.json()

    if (!response.ok) {
      return NextResponse.json(
        { error: result?.message || "Failed to send email. Check Resend sender/recipient verification." },
        { status: response.status },
      )
    }

    return NextResponse.json({ success: true, id: result.id })
  } catch {
    return NextResponse.json({ error: "Could not reach the email service." }, { status: 502 })
  }
}
