import { adminClient } from '../_shared/supabase.ts'
import { errorMessage, handleOptions, json } from '../_shared/http.ts'

Deno.serve(async (request) => {
  const options = handleOptions(request)
  if (options) return options
  if (request.method !== 'GET') return json({ error: 'METHOD_NOT_ALLOWED' }, 405)

  try {
    const url = new URL(request.url)
    const start = url.searchParams.get('start')
    const end = url.searchParams.get('end')
    if (!start || !end || !/^\d{4}-\d{2}-\d{2}$/.test(start) || !/^\d{4}-\d{2}-\d{2}$/.test(end)) {
      return json({ error: 'INVALID_DATE_RANGE' }, 400)
    }
    const rangeDays = (Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / 86_400_000
    if (rangeDays < 0 || rangeDays > 62) return json({ error: 'INVALID_DATE_RANGE' }, 400)

    const { data, error } = await adminClient().rpc('get_available_slots', {
      p_start_date: start,
      p_end_date: end,
    })
    if (error) throw error
    return json({ slots: data ?? [], timezone: 'America/Santo_Domingo' })
  } catch (error) {
    console.error(error)
    return json({ error: errorMessage(error) }, 500)
  }
})
