# Sistema de Diseño - Tecmilenio

Este documento describe el sistema de diseño implementado basado en las especificaciones de Figma.

## Configuración Técnica

### Tailwind CSS v4

Este proyecto usa **Tailwind CSS v4**, que tiene una configuración diferente a v3:

- **Los colores se definen en `app/globals.css`** usando la directiva `@theme`
- El archivo `tailwind.config.ts` se mantiene mínimo (solo content paths)
- Las clases de utilidad se generan automáticamente desde las variables CSS con prefijo `--color-`

**Importante:** Todos los colores personalizados deben agregarse en `app/globals.css` dentro del bloque `@theme`:

```css
@theme {
  --color-verde-master-dark-900: #000f0d;
  --color-blanco: #ffffff;
  /* Esto genera automáticamente: bg-verde-master-dark-900, text-blanco, etc. */
}
```

## Paleta de Colores

### Colores Principales

#### Verde Master Dark
- `verde-master-dark-950`: #03261C
- `verde-master-dark-900`: #053D2D
- `verde-master-dark-800`: #08533D
- `verde-master-dark-700`: #0A694E
- `verde-master-dark-600`: #0D805E
- `verde-master-dark-500`: #0F966F

#### Verde Master Medium
- `verde-master-medium-500`: #10B981
- `verde-master-medium-400`: #34D399
- `verde-master-medium-300`: #6EE7B7
- `verde-master-medium-200`: #A7F3D0
- `verde-master-medium-100`: #D1FAE5

#### Verde Master Bright
- `verde-master-bright-500`: #22C55E
- `verde-master-bright-400`: #4ADE80
- `verde-master-bright-300`: #86EFAC
- `verde-master-bright-200`: #BBF7D0
- `verde-master-bright-100`: #DCFCE7

#### Almost Black
- `almost-black-950`: #0A0A0A
- `almost-black-900`: #171717
- `almost-black-800`: #262626
- `almost-black-700`: #404040
- `almost-black-600`: #525252

#### Tonos Grises
- `tono-grises-500`: #6B7280
- `tono-grises-400`: #9CA3AF
- `tono-grises-300`: #D1D5DB
- `tono-grises-200`: #E5E7EB
- `tono-grises-100`: #F3F4F6

### Colores de Segmento

#### Naranja Preparatoria
- `naranja-preparatoria-500`: #EA580C
- `naranja-preparatoria-400`: #F97316
- `naranja-preparatoria-300`: #FB923C
- `naranja-preparatoria-200`: #FDBA74
- `naranja-preparatoria-100`: #FED7AA

#### Verde Profesional
- `verde-profesional-500`: #16A34A
- `verde-profesional-400`: #22C55E
- `verde-profesional-300`: #4ADE80
- `verde-profesional-200`: #86EFAC
- `verde-profesional-100`: #BBF7D0

#### Verde Posgrados
- `verde-posgrados-500`: #059669
- `verde-posgrados-400`: #10B981
- `verde-posgrados-300`: #34D399
- `verde-posgrados-200`: #6EE7B7
- `verde-posgrados-100`: #A7F3D0

#### Azul Skilling Center
- `azul-skilling-center-500`: #0891B2
- `azul-skilling-center-400`: #06B6D4
- `azul-skilling-center-300`: #22D3EE
- `azul-skilling-center-200`: #67E8F9
- `azul-skilling-center-100`: #A5F3FC

## Tipografía

### Fuentes Tipográficas

#### Montserrat
Uso: Títulos, encabezados (H1-H6)
Pesos disponibles:
- Light (300)
- Regular (400)
- Medium (500)
- Semibold (600)
- Extrabold (700)
- Black (800)

#### Mulish
Uso: Cuerpo de texto, botones, enlaces, subtítulos
Pesos disponibles:
- Extralight (200)
- Light (300)
- Regular (400)
- Semibold (600)
- Bold (700)
- Extrabold (800)
- Black (900)

### Jerarquía Tipográfica

#### Desktop
| Elemento | Familia | Tamaño | Peso |
|----------|---------|--------|------|
| H1 | Montserrat | 80px | 600 |
| H2 | Montserrat | 56px | 600 |
| H3 | Montserrat | 48px | 600 |
| H4 | Montserrat | 40px | 600 |
| H5 | Montserrat | 32px | 600 |
| H6 | Montserrat | 24px | 600 |
| Subtitle 1 | Mulish | 22px | - |
| Subtitle 2 | Mulish | 20px | - |
| Body 1 | Mulish | 18px | - |
| Body 2 | Mulish | 16px | - |
| Button | Montserrat | 16px | - |
| Link 1 | Mulish | 16px | - |
| Link 2 | Mulish | 14px | - |
| Caption | Mulish | 12px | - |

#### Mobile
| Elemento | Familia | Tamaño | Peso |
|----------|---------|--------|------|
| H1 | Montserrat | 48px | 600 |
| H2 | Montserrat | 32px | 600 |
| H3 | Montserrat | 32px | 600 |
| H4 | Montserrat | 28px | 600 |
| H5 | Montserrat | 24px | 600 |
| H6 | Montserrat | 20px | 600 |
| Subtitle 1 | Mulish | 18px | - |
| Subtitle 2 | Mulish | 16px | - |
| Body 1 | Mulish | 16px | - |
| Body 2 | Mulish | 14px | - |
| Button | Montserrat | 14px | - |
| Link 1 | Mulish | 14px | - |
| Link 2 | Mulish | 12px | - |
| Caption | Mulish | 12px | - |

## Distribuciones

### Contenedor Central
- Desktop: Ancho horizontal estándar
- Mobile: Ancho horizontal adaptado

### Sistema de Puntos
El diseño utiliza 2 puntos de quiebre principales:
- **Desktop**: Para pantallas grandes
- **Mobile**: Para dispositivos móviles

Configuración estándar de espaciado basado en múltiplos de 8px.

## Iconografía

### Librería de Iconos
El proyecto utiliza **Material Icons** de Google.

Instalación realizada:
```bash
npm install @mui/icons-material @mui/material @emotion/react @emotion/styled
```

### Regla de la Multiplicidad de 4
Los íconos se implementan en múltiplos de 4:
- 8px
- 16px
- 24px (tamaño por defecto)
- 32px
- 40px
- 48px

### Usos del Color en Iconos
- **Negro (Almost Black)**: Alto contraste
- **Verde (Fucsia Básico)**: Acción afirmativa/positiva
- **Azul (Fucsia Oscuro)**: Neutral

### Espaciado entre Módulos
Para distribuir y optimizar el espaciado entre módulos (Desktop y Mobile), se utilizan configuraciones estándar de 8px, 16px, 24px, 32px y superiores.

## Uso en Código

### Colores con Tailwind
```jsx
// Usando variables CSS
<div className="bg-verde-master-dark-950 text-blanco">
  
// Colores de segmento
<div className="bg-naranja-preparatoria-500">
<div className="bg-verde-profesional-500">
<div className="bg-verde-posgrados-500">
<div className="bg-azul-skilling-center-500">
```

### Tipografía
```jsx
// Encabezados (automáticamente usan Montserrat)
<h1>Título Principal</h1>
<h2>Título Secundario</h2>

// Texto de cuerpo (usa Mulish por defecto)
<p className="text-lg">Cuerpo de texto</p>

// Fuente específica
<p className="font-montserrat">Texto en Montserrat</p>
<p className="font-mulish">Texto en Mulish</p>
```

### Iconos Material
```jsx
// Importar iconos de Material Icons
import HomeIcon from '@mui/icons-material/Home';
import SearchIcon from '@mui/icons-material/Search';
import PersonIcon from '@mui/icons-material/Person';

// Tamaños predefinidos (usando fontSize)
<HomeIcon fontSize="small" />      // 20px
<HomeIcon fontSize="medium" />     // 24px (default)
<HomeIcon fontSize="large" />      // 32px

// Tamaños personalizados con style
<HomeIcon style={{ fontSize: 16 }} />  // 16px
<HomeIcon style={{ fontSize: 24 }} />  // 24px
<HomeIcon style={{ fontSize: 32 }} />  // 32px
<HomeIcon style={{ fontSize: 40 }} />  // 40px
<HomeIcon style={{ fontSize: 48 }} />  // 48px

// Con colores del sistema
<HomeIcon className="text-almost-black-950" />
<HomeIcon className="text-verde-master-dark-700" />
<HomeIcon className="text-naranja-preparatoria-500" />

// Ejemplo completo
<HomeIcon 
  fontSize="large" 
  className="text-verde-profesional-500"
/>
```
