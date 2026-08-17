import { createClient } from 'npm:@supabase/supabase-js@2'

const url = Deno.env.get('SUPABASE_URL')!
const publicKey = Deno.env.get('SUPABASE_PUBLISHABLE_KEY') ?? Deno.env.get('SUPABASE_ANON_KEY')!
const secretKey = Deno.env.get('SUPABASE_SECRET_KEY') ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

export const adminClient = () => createClient(url, secretKey, {
  auth: { persistSession: false, autoRefreshToken: false },
})

export const userClient = (authorization: string) => createClient(url, publicKey, {
  global: { headers: { Authorization: authorization } },
  auth: { persistSession: false, autoRefreshToken: false },
})

export async function requireAdmin(request: Request) {
  const authorization = request.headers.get('Authorization') ?? ''
  if (!authorization.startsWith('Bearer ')) throw new Error('UNAUTHORIZED')
  const client = userClient(authorization)
  const { data, error } = await client.auth.getUser(authorization.slice(7))
  if (error || !data.user) throw new Error('UNAUTHORIZED')
  const { data: admin } = await adminClient().from('admin_users').select('user_id').eq('user_id', data.user.id).eq('active', true).maybeSingle()
  if (!admin) throw new Error('FORBIDDEN')
  return data.user
}
