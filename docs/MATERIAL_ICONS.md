# Guía de Material Icons - Tecmilenio

## Instalación

Material Icons ya está instalado en el proyecto con los siguientes paquetes:

```bash
npm install @mui/icons-material @mui/material @emotion/react @emotion/styled
```

## Uso Básico

### Importar Iconos

```jsx
import HomeIcon from '@mui/icons-material/Home';
import SearchIcon from '@mui/icons-material/Search';
import MenuIcon from '@mui/icons-material/Menu';
import PersonIcon from '@mui/icons-material/Person';
import SettingsIcon from '@mui/icons-material/Settings';
```

### Tamaños de Iconos

Según la guía de diseño, los iconos deben usar múltiplos de 4px:

```jsx
import { iconSizes } from '@/app/utils/designSystem';

// Usando tamaños predefinidos de Material UI
<HomeIcon fontSize="small" />      // 20px
<HomeIcon fontSize="medium" />     // 24px (default)
<HomeIcon fontSize="large" />      // 32px

// Usando tamaños personalizados según guía de diseño
<HomeIcon style={{ fontSize: iconSizes.xs }} />  // 16px
<HomeIcon style={{ fontSize: iconSizes.sm }} />  // 24px
<HomeIcon style={{ fontSize: iconSizes.md }} />  // 32px
<HomeIcon style={{ fontSize: iconSizes.lg }} />  // 40px
<HomeIcon style={{ fontSize: iconSizes.xl }} />  // 48px
```

## Colores de Iconos

### Usando Colores del Sistema

```jsx
// Almost Black para alto contraste
<HomeIcon className="text-almost-black-950" />

// Verde Master Dark
<SearchIcon className="text-verde-master-dark-700" />

// Colores de Segmento
<PersonIcon className="text-naranja-preparatoria-500" />
<SettingsIcon className="text-verde-profesional-500" />
<MenuIcon className="text-verde-posgrados-500" />
<HomeIcon className="text-azul-skilling-center-500" />
```

### Estados de Iconos

```jsx
// Estado normal y hover
<button className="group">
  <HomeIcon className="text-tono-grises-500 group-hover:text-verde-master-dark-700" />
</button>

// Estado activo
<HomeIcon className="text-verde-master-bright-500" />

// Estado deshabilitado
<HomeIcon className="text-tono-grises-300" />
```

## Variantes de Iconos

Material Icons tiene tres variantes principales:

### Filled (Default)
```jsx
import HomeIcon from '@mui/icons-material/Home';
<HomeIcon />
```

### Outlined
```jsx
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
<HomeOutlinedIcon />
```

### Rounded
```jsx
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
<HomeRoundedIcon />
```

## Ejemplos de Componentes

### Botón con Icono

```jsx
import SearchIcon from '@mui/icons-material/Search';
import { buttonStyles, iconSizes } from '@/app/utils/designSystem';

export function SearchButton({ segment = 'default' }) {
  return (
    <button className={buttonStyles[segment].primary}>
      <SearchIcon style={{ fontSize: iconSizes.sm }} />
      <span className="ml-2">Buscar</span>
    </button>
  );
}
```

### Icono con Badge

```jsx
import NotificationsIcon from '@mui/icons-material/Notifications';

export function NotificationIcon({ count }) {
  return (
    <div className="relative">
      <NotificationsIcon className="text-almost-black-900" fontSize="medium" />
      {count > 0 && (
        <span className="absolute -top-1 -right-1 bg-naranja-preparatoria-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
          {count}
        </span>
      )}
    </div>
  );
}
```

### Navegación con Iconos

```jsx
import HomeIcon from '@mui/icons-material/Home';
import SchoolIcon from '@mui/icons-material/School';
import WorkIcon from '@mui/icons-material/Work';
import { iconSizes } from '@/app/utils/designSystem';

const navigationItems = [
  { icon: HomeIcon, label: 'Inicio', segment: 'default' },
  { icon: SchoolIcon, label: 'Preparatoria', segment: 'preparatoria' },
  { icon: WorkIcon, label: 'Profesional', segment: 'profesional' },
];

export function Navigation() {
  return (
    <nav className="flex gap-4">
      {navigationItems.map((item) => (
        <button 
          key={item.label}
          className="flex items-center gap-2 hover:opacity-80"
        >
          <item.icon style={{ fontSize: iconSizes.sm }} />
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  );
}
```

## Iconos Comunes del Sistema

### Navegación
- `Home` - Inicio
- `Menu` - Menú
- `ArrowBack` - Regresar
- `ArrowForward` - Siguiente
- `Close` - Cerrar

### Acciones
- `Add` - Agregar
- `Edit` - Editar
- `Delete` - Eliminar
- `Save` - Guardar
- `Search` - Buscar
- `FilterList` - Filtrar

### Usuarios
- `Person` - Usuario
- `AccountCircle` - Cuenta
- `Group` - Grupo
- `SupervisorAccount` - Administrador

### Educación
- `School` - Escuela/Educación
- `MenuBook` - Libro/Curso
- `Assignment` - Tarea/Asignación
- `Class` - Clase
- `Science` - Ciencia

### Comunicación
- `Email` - Correo
- `Phone` - Teléfono
- `Chat` - Chat
- `Notifications` - Notificaciones

### Estado
- `CheckCircle` - Completado
- `Error` - Error
- `Warning` - Advertencia
- `Info` - Información

## Recursos

- Buscar iconos: https://mui.com/material-ui/material-icons/
- Documentación oficial: https://mui.com/material-ui/icons/
