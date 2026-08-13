# Componente Button

Componente de botón reutilizable basado en el sistema de diseño de Tecmilenio.

## Importación

```tsx
import { Button } from "@/app/components/ui";
```

## Props

| Prop | Tipo | Default | Descripción |
|------|------|---------|-------------|
| `variant` | `"primary" \| "secondary"` | `"primary"` | Variante visual del botón |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | Tamaño del botón |
| `segment` | `ButtonSegment` | `"default"` | Segmento educativo para coloración contextual |
| `disabled` | `boolean` | `false` | Estado deshabilitado |
| `href` | `string` | `undefined` | Si se proporciona, renderiza como Link de Next.js |
| `iconLeft` | `ReactNode` | `undefined` | Icono a la izquierda del texto |
| `iconRight` | `ReactNode` | `undefined` | Icono a la derecha del texto |
| `fullWidth` | `boolean` | `false` | Si es true, ocupa todo el ancho |
| `className` | `string` | `undefined` | Clases CSS adicionales |

### ButtonSegment

```tsx
type ButtonSegment = 
  | "default"         // Master bright green
  | "programs"        // Master dark green
  | "view-more"      // Master dark green
  | "professional"    // Professional green
  | "postgraduates"   // Postgraduates green
  | "skilling-center" // Blue
  | "error"           // Error red
```

## Ejemplos de Uso

### Botón Primario Básico

```tsx
<Button variant="primary">
  Click me
</Button>
```

### Botón con Link

```tsx
<Button 
  variant="primary" 
  href="/contacto"
>
  Ir a Contacto
</Button>
```

### Botón con Icono

```tsx
import ChevronRightIcon from "@mui/icons-material/ChevronRight";

<Button 
  variant="primary"
  iconRight={<ChevronRightIcon />}
>
  Siguiente
</Button>
```

### Botón Secundario (Outline)

La variante `secondary` usa los mismos colores que `primary`.

```tsx
<Button variant="secondary">
  Cancel
</Button>
```

### Botón de Segmento (view-more)

```tsx
<Button 
  variant="primary"
  segment="view-more"
>
  Learn about view-more
</Button>
```

### Botón Full Width

```tsx
<Button 
  variant="primary"
  fullWidth
>
  Registrarse
</Button>
```

### Botón con onClick

```tsx
<Button 
  variant="primary"
  onClick={() => console.log("clicked")}
>
  Submit
</Button>
```

### Diferentes Tamaños

```tsx
<Button size="small">Pequeño</Button>
<Button size="medium">Mediano</Button>
<Button size="large">Grande</Button>
```

## Variantes Visuales

### Primary (Fondo sólido)
- **Default**: Master bright green
- **Programs**: Master dark green
- **view-more**: Master dark green
- **Professional**: Professional green
- **Postgraduates**: Postgraduates green
- **Skilling Center**: Blue
- **Error**: Error red

### Secondary (Outline)
- Botón con borde del color del segmento
- Fondo transparente
- Al hacer hover, se rellena con el color del segmento

## Estados

- **Normal**: Colores base según variante y segmento
- **Hover**: Versión más clara del color
- **Disabled**: Opacidad reducida, cursor not-allowed
- **Focus**: Ring de enfoque para accesibilidad

## Accesibilidad

- Utiliza elementos semánticos (`<button>` o `<a>`)
- Incluye estados de focus visibles
- Soporta navegación por teclado
- Compatible con lectores de pantalla
