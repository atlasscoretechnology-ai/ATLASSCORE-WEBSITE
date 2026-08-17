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

    const { data, error } = await adminClient().rpc('book_appointment', {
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

    return json({ appointment: { id: data.id, startsAt: data.starts_at, endsAt: data.ends_at, status: data.status } }, 201)
  } catch (error) {
    console.error(error)
    return json({ error: errorMessage(error) }, 500)
  }
})
