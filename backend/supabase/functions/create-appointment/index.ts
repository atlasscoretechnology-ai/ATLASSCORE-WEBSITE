import { adminClient } from '../_shared/supabase.ts'
import { errorMessage, handleOptions, json } from '../_shared/http.ts'

type BookingInput = {
  name?: string
  email?: string
  phone?: string
  country?: string
  project?: string
  startsAt?: string
}

type AppointmentRow = {
  id: string
  customer_name: string
  customer_email: string
  customer_phone: string | null
  customer_country: string
  project_summary: string
  starts_at: string
  ends_at: string
  status: string
}

type EmailTemplateParams = {
  name: string
  email: string
  phone: string
  country: string
  project: string
  date: string
  time: string
  timezone: string
}

function requiredSecret(name: string) {
  const value = Deno.env.get(name)?.trim()
  if (!value) throw new Error(`MISSING_${name}`)
  return value
}

const wait = (milliseconds: number) => new Promise(resolve => setTimeout(resolve, milliseconds))

function bookingTemplateParams(appointment: AppointmentRow): EmailTemplateParams {
  const startsAt = new Date(appointment.starts_at)
  const timezone = requiredSecret('APP_TIMEZONE')
  const date = new Intl.DateTimeFormat('es-DO', {
    timeZone: timezone, dateStyle: 'full',
  }).format(startsAt)
  const time = new Intl.DateTimeFormat('es-DO', {
    timeZone: timezone, hour: 'numeric', minute: '2-digit', hour12: true,
  }).format(startsAt)
  return {
    name: appointment.customer_name,
    email: appointment.customer_email,
    phone: appointment.customer_phone || 'No proporcionado',
    country: appointment.customer_country,
    project: appointment.project_summary,
    date,
    time,
    timezone,
  }
}

async function sendEmail(templateId: string, templateParams: EmailTemplateParams & { to_email?: string }) {
  const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      service_id: requiredSecret('EMAILJS_SERVICE_ID'),
      template_id: templateId,
      user_id: requiredSecret('EMAILJS_PUBLIC_KEY'),
      accessToken: requiredSecret('EMAILJS_PRIVATE_KEY'),
      template_params: templateParams,
    }),
  })
  if (!response.ok) throw new Error(`EMAILJS_${response.status}:${await response.text()}`)
}

Deno.serve(async (request) => {
  const options = handleOptions(request)
  if (options) return options
  if (request.method !== 'POST') return json({ error: 'METHOD_NOT_ALLOWED' }, 405)

  try {
    const body = await request.json() as BookingInput
    const name = body.name?.trim() ?? ''
    const email = body.email?.trim().toLowerCase() ?? ''
    const phone = body.phone?.trim() ?? ''
    const country = body.country?.trim() ?? ''
    const project = body.project?.trim() ?? ''
    const startsAt = body.startsAt ?? ''
    if (name.length < 2 || name.length > 120 || !/^\S+@\S+\.\S+$/.test(email) || (phone.length > 0 && phone.length < 7) || country.length < 2 || project.length < 10 || project.length > 2000 || Number.isNaN(Date.parse(startsAt))) {
      return json({ error: 'INVALID_BOOKING_DATA' }, 400)
    }

    const client = adminClient()
    const { data, error } = await client.rpc('book_appointment', {
      p_customer_name: name,
      p_customer_email: email,
      p_customer_phone: phone,
      p_customer_country: country,
      p_project_summary: project,
      p_starts_at: startsAt,
    })
    if (error) {
      if (error.message.includes('SLOT_UNAVAILABLE')) return json({ error: 'SLOT_UNAVAILABLE' }, 409)
      throw error
    }

    const appointment = data as AppointmentRow
    const templateParams = bookingTemplateParams(appointment)
    let adminNotificationSent = false
    let clientConfirmationSent = false

    console.info('[EmailJS] Sending admin notification')
    try {
      await sendEmail(requiredSecret('EMAILJS_APPOINTMENT_ADMIN_TEMPLATE_ID'), {
        ...templateParams,
        to_email: requiredSecret('ADMIN_NOTIFICATION_EMAIL'),
      })
      adminNotificationSent = true
      console.info('[EmailJS] Admin notification sent')
    } catch (error) {
      console.error('[EmailJS] Admin notification failed:', errorMessage(error))
    }

    await wait(1100)

    console.info('[EmailJS] Sending client confirmation')
    try {
      await sendEmail(requiredSecret('EMAILJS_CONFIRMATION_TEMPLATE_ID'), templateParams)
      clientConfirmationSent = true
      console.info('[EmailJS] Client confirmation sent')
    } catch (error) {
      console.error('[EmailJS] Client confirmation failed:', errorMessage(error))
    }

    const notificationSent = adminNotificationSent && clientConfirmationSent
    await client.from('appointments').update({ email_status: notificationSent ? 'sent' : 'failed' }).eq('id', data.id)

    return json({
      appointment: { id: data.id, startsAt: data.starts_at, endsAt: data.ends_at, status: data.status },
      notificationSent,
      notifications: { admin: adminNotificationSent, client: clientConfirmationSent },
    }, 201)
  } catch (error) {
    console.error(error)
    return json({ error: errorMessage(error) }, 500)
  }
})
