# ATLASSCORE Platform

Monorepo del sitio oficial de ATLASSCORE. La interfaz y los servicios de negocio están separados para mantener límites de seguridad claros y permitir despliegues independientes.

## Estructura

```text
ATLASSCORE-WEBSITE/
├── frontend/                 # React 19 + TypeScript + Vite
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.ts
├── backend/                  # Backend administrado con Supabase
│   ├── docs/                 # Arquitectura y contratos de API
│   └── supabase/
│       ├── functions/        # Edge Functions TypeScript
│       ├── migrations/       # Esquema SQL versionado
│       └── tests/            # Pruebas de base de datos y permisos
├── .env                      # Credenciales locales; nunca se versiona
├── .env.example              # Plantilla segura
└── package.json              # Scripts y workspaces del monorepo
```

## Comandos

```bash
npm install
npm run dev
npm run lint
npm run build
```

Los comandos se ejecutan desde la raíz y delegan en `frontend/`. El backend se gestionará con Supabase CLI y migraciones versionadas.

## Seguridad

- Solo las variables con prefijo `VITE_` pueden llegar al navegador.
- `SUPABASE_SECRET_KEY` y las credenciales privadas de EmailJS son exclusivas del backend.
- Todas las tablas expuestas usarán Row Level Security.
- Las operaciones administrativas se realizarán mediante funciones autenticadas.

Consulta [frontend/README.md](frontend/README.md) y [backend/README.md](backend/README.md) para las responsabilidades de cada aplicación.
