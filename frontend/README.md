# Frontend

Aplicación React responsable de presentación, interacción y consumo de APIs. Nunca contiene claves secretas ni autoriza operaciones administrativas.

## Organización progresiva

```text
src/
├── components/     # Componentes reutilizables
├── features/       # Dominios: booking, contact y admin
├── hooks/          # Hooks compartidos
├── lib/            # Clientes externos y configuración pública
├── pages/          # Composición de pantallas
├── styles/         # Estilos globales y tokens
└── types/          # Tipos del frontend
```

Las carpetas se incorporarán al extraer responsabilidades de la pantalla actual, evitando abstracciones vacías.
