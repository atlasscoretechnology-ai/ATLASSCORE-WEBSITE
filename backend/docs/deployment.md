# Vinculación y despliegue de Supabase

La vinculación requiere `SUPABASE_ACCESS_TOKEN` y `SUPABASE_DB_PASSWORD` en el `.env` local. Nunca se versionan ni se exponen al frontend.

## Operaciones

1. Vincular el proyecto `notaqftskcjqzwevensd`.
2. Ejecutar las migraciones con `supabase db push`.
3. Desplegar `get-availability` y `create-appointment`.
4. Configurar los secretos de EmailJS y `APP_URL` mediante `supabase secrets set`.

`npm run backend:deploy` aplica únicamente migraciones pendientes mediante la API oficial HTTPS de administración y despliega las Edge Functions. Esto permite trabajar incluso en redes que bloquean los puertos PostgreSQL.
