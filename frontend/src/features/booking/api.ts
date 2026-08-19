import type { AppointmentConfirmation, AvailabilitySlot, BookingRequest } from './types'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

function configuration() {
  if (!supabaseUrl || !publishableKey) throw new Error('SUPABASE_NOT_CONFIGURED')
  return { baseUrl: `${supabaseUrl.replace(/\/$/, '')}/functions/v1`, publishableKey }
}

async function parseResponse<T>(response: Response): Promise<T> {
  const payload = await response.json().catch(() => ({})) as { error?: string }
  if (!response.ok) throw new Error(payload.error ?? `HTTP_${response.status}`)
  return payload as T
}

export async function getAvailability(start: string, end: string, signal?: AbortSignal) {
  const config = configuration()
  const query = new URLSearchParams({ start, end })
  const response = await fetch(`${config.baseUrl}/get-availability?${query}`, {
    headers: { apikey: config.publishableKey },
    signal,
  })
  return parseResponse<{ slots: AvailabilitySlot[]; timezone: string }>(response)
}

export async function createAppointment(input: BookingRequest) {
  const config = configuration()
  const response = await fetch(`${config.baseUrl}/create-appointment`, {
    method: 'POST',
    headers: { apikey: config.publishableKey, 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  return parseResponse<{
    appointment: AppointmentConfirmation
    notificationSent?: boolean
    notifications?: { admin: boolean; client: boolean }
  }>(response)
}
