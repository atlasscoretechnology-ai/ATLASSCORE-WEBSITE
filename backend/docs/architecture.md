# Arquitectura del sistema de reservas

## Flujo público

1. El frontend consulta `get-availability`.
2. El usuario envía la solicitud a `create-appointment`.
3. PostgreSQL aplica la restricción única del horario activo.
4. La función registra la reserva y solicita la notificación.

## Gestión interna

No existe panel administrativo en la aplicación. Los propietarios gestionan cancelaciones y bloqueos directamente desde el dashboard protegido de Supabase. Cambiar una cita a `cancelled` libera automáticamente el horario por la restricción de reservas activas.

## Límites de confianza

- Navegador: entorno no confiable; solo clave publicable.
- Edge Functions: validación, autorización e integraciones privadas.
- PostgreSQL: fuente de verdad, restricciones y RLS.
