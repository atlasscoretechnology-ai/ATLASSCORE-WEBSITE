# ATLASSCORE — Website

Sitio web oficial de **ATLASSCORE**, construido con [React](https://react.dev/), [TypeScript](https://www.typescriptlang.org/) y [Vite](https://vite.dev/).

## Requisitos previos

- [Node.js](https://nodejs.org/) 20 o superior
- npm 10 o superior (incluido con Node.js)

## Puesta en marcha

Instalar dependencias:

```bash
npm install
```

Levantar el entorno de desarrollo:

```bash
npm run dev
```

La aplicación quedará disponible en `http://localhost:5173`.

## Scripts disponibles

| Script            | Descripción                                              |
| ----------------- | --------------------------------------------------------- |
| `npm run dev`     | Inicia el servidor de desarrollo con hot reload.           |
| `npm run build`   | Compila TypeScript y genera el build de producción en `dist/`. |
| `npm run preview` | Sirve localmente el build de producción para verificarlo.  |
| `npm run lint`    | Ejecuta el linter ([oxlint](https://oxc.rs/docs/guide/usage/linter)) sobre el código fuente. |

## Estructura del proyecto

```
ATLASSCORE-WEBSITE/
├── public/                  # Archivos estáticos servidos tal cual (favicon, etc.)
├── src/
│   ├── assets/               # Imágenes, íconos y recursos estáticos importados en el código
│   │   ├── images/
│   │   └── icons/
│   ├── components/
│   │   ├── common/            # Componentes reutilizables (botones, tarjetas, inputs, etc.)
│   │   └── layout/             # Componentes de estructura (Header, Footer, Layout)
│   ├── pages/                   # Vistas/páginas de la aplicación
│   ├── hooks/                    # Custom hooks de React
│   ├── styles/                    # Estilos globales o compartidos adicionales
│   ├── types/                      # Tipos e interfaces de TypeScript compartidos
│   ├── utils/                       # Funciones utilitarias y helpers
│   ├── App.tsx                       # Componente raíz de la aplicación
│   ├── main.tsx                       # Punto de entrada de React
│   └── index.css                       # Estilos base globales
├── index.html                           # Plantilla HTML principal
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## Tecnologías

- **React 19** — librería para construir la interfaz de usuario.
- **TypeScript** — tipado estático sobre JavaScript.
- **Vite** — bundler y servidor de desarrollo.
- **oxlint** — linter para mantener la calidad del código.

## Convenciones de trabajo

- Los componentes de estructura de página (header, footer, layout general) viven en `src/components/layout`.
- Los componentes reutilizables sin lógica de negocio propia viven en `src/components/common`.
- Cada página nueva se agrega en `src/pages` y se registra donde corresponda en el enrutamiento de la aplicación.
- Los recursos estáticos (imágenes, íconos) se colocan en `src/assets`, salvo aquellos que deban servirse sin procesar, que van en `public/`.

## Licencia

Uso interno / privado — ATLASSCORE.
