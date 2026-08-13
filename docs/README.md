# Documentación - Proyecto Tecmilenio

Bienvenido a la documentación del proyecto Tecmilenio Front-end.

## Índice de Documentación

### Sistema de Diseño
- **[DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md)** - Guía completa del sistema de diseño
  - Paleta de colores (principales y por segmento)
  - Tipografía (Montserrat y Mulish)
  - Jerarquía tipográfica (Desktop y Mobile)
  - Distribuciones y espaciado
  - Iconografía
  - Ejemplos de uso en código

### Iconos
- **[MATERIAL_ICONS.md](./MATERIAL_ICONS.md)** - Guía de uso de Material Icons
  - Instalación
  - Importación de iconos
  - Tamaños y colores
  - Variantes (Filled, Outlined, Rounded)
  - Ejemplos de componentes
  - Lista de iconos comunes

## Estructura del Proyecto

```
Tecmilenio-Front/
├── app/
│   ├── components/        # Componentes reutilizables
│   ├── utils/            # Utilidades y helpers
│   │   └── designSystem.ts   # Constantes del sistema de diseño
│   ├── globals.css       # Estilos globales y variables CSS
│   ├── layout.tsx        # Layout principal
│   └── page.tsx          # Página de inicio
├── docs/                 # Documentación
├── public/              # Archivos estáticos
├── tailwind.config.ts   # Configuración de Tailwind
└── package.json         # Dependencias del proyecto
```

## Stack Tecnológico

- **Framework**: Next.js 15.5.5
- **UI**: React 19.1.0
- **Estilos**: Tailwind CSS 4
- **Iconos**: Material Icons (@mui/icons-material)
- **Lenguaje**: TypeScript 5

## Paleta de Colores Rápida

### Principales
- Verde Master Dark: `#03261C - #0F966F`
- Verde Master Medium: `#10B981 - #D1FAE5`
- Verde Master Bright: `#22C55E - #DCFCE7`
- Almost Black: `#0A0A0A - #525252`
- Tonos Grises: `#6B7280 - #F3F4F6`

### Por Segmento
- Naranja Preparatoria: `#EA580C - #FED7AA`
- Verde Profesional: `#16A34A - #BBF7D0`
- Verde Posgrados: `#059669 - #A7F3D0`
- Azul Skilling Center: `#0891B2 - #A5F3FC`

## Tipografía Rápida

### Familias
- **Montserrat**: Títulos y encabezados (H1-H6), botones
- **Mulish**: Cuerpo de texto, subtítulos, enlaces

### Tamaños Desktop
- H1: 80px | H2: 56px | H3: 48px | H4: 40px | H5: 32px | H6: 24px

### Tamaños Mobile
- H1: 48px | H2: 32px | H3: 32px | H4: 28px | H5: 24px | H6: 20px

## Uso del Sistema de Diseño

### Importar Utilidades

```jsx
import { 
  typography, 
  segmentColors, 
  iconSizes,
  buttonStyles 
} from '@/app/utils/designSystem';
```

### Ejemplo de Uso

```jsx
// Tipografía
<h1 className={typography.responsive.h1}>Título</h1>
<p className={typography.responsive.body1}>Texto</p>

// Colores por segmento
<div className="bg-naranja-preparatoria-500">Preparatoria</div>
<div className="bg-verde-profesional-500">Profesional</div>

// Iconos
import HomeIcon from '@mui/icons-material/Home';
<HomeIcon style={{ fontSize: iconSizes.sm }} />
```

## Componentes de Ejemplo

Revisa el componente de ejemplo en:
- `app/components/ExampleComponent.tsx`

## Scripts Disponibles

```bash
# Desarrollo
npm run dev

# Compilar para producción
npm run build

# Iniciar en producción
npm run start

# Linter
npm run lint
```

## Recursos Externos

- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Material Icons](https://mui.com/material-ui/material-icons/)
- [Google Fonts - Montserrat](https://fonts.google.com/specimen/Montserrat)
- [Google Fonts - Mulish](https://fonts.google.com/specimen/Mulish)
