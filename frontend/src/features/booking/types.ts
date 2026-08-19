export type AvailabilitySlot = {
  starts_at: string
  ends_at: string
}

export type BookingRequest = {
  name: string
  email: string
  phone: string
  country: string
  project: string
  startsAt: string
}

export type AppointmentConfirmation = {
  id: string
  startsAt: string
  endsAt: string
  status: 'pending' | 'confirmed'
}
