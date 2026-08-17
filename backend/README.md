# Backend

Backend serverless basado en Supabase PostgreSQL, Auth y Edge Functions.

## Responsabilidades

- Disponibilidad y reservas atómicas.
- Prevención de horarios duplicados.
- Cancelaciones y bloqueos gestionados directamente por los propietarios desde Supabase.
- Notificaciones mediante EmailJS.
- Auditoría y protección de datos.

Cada cambio de base de datos será una migración SQL inmutable. Las funciones públicas validan toda entrada y la base permanece inaccesible directamente para visitantes.
