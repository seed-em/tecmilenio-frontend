// Utilidades para el Sistema de Diseño de Tecmilenio

/**
 * Clases de utilidad para tipografía
 * Uso: Importa estas constantes en tus componentes para mantener consistencia
 */

export const typography = {
  // Desktop
  desktop: {
    h1: 'font-montserrat text-h1-desktop',
    h2: 'font-montserrat text-h2-desktop',
    h3: 'font-montserrat text-h3-desktop',
    h4: 'font-montserrat text-h4-desktop',
    h5: 'font-montserrat text-h5-desktop',
    h6: 'font-montserrat text-h6-desktop',
    subtitle1: 'font-mulish text-subtitle-1-desktop',
    subtitle2: 'font-mulish text-subtitle-2-desktop',
    body1: 'font-mulish text-body-1-desktop',
    body2: 'font-mulish text-body-2-desktop',
    button: 'font-montserrat text-button-desktop',
    link1: 'font-mulish text-link-1-desktop',
    link2: 'font-mulish text-link-2-desktop',
    caption: 'font-mulish text-caption-desktop',
  },
  // Mobile
  mobile: {
    h1: 'font-montserrat text-h1-mobile',
    h2: 'font-montserrat text-h2-mobile',
    h3: 'font-montserrat text-h3-mobile',
    h4: 'font-montserrat text-h4-mobile',
    h5: 'font-montserrat text-h5-mobile',
    h6: 'font-montserrat text-h6-mobile',
    subtitle1: 'font-mulish text-subtitle-1-mobile',
    subtitle2: 'font-mulish text-subtitle-2-mobile',
    body1: 'font-mulish text-body-1-mobile',
    body2: 'font-mulish text-body-2-mobile',
    button: 'font-montserrat text-button-mobile',
    link1: 'font-mulish text-link-1-mobile',
    link2: 'font-mulish text-link-2-mobile',
    caption: 'font-mulish text-caption-mobile',
  },
  // Responsive (automáticamente ajusta entre desktop y mobile)
  responsive: {
    h1: 'font-montserrat text-h1-mobile md:text-h1-desktop',
    h2: 'font-montserrat text-h2-mobile md:text-h2-desktop',
    h3: 'font-montserrat text-h3-mobile md:text-h3-desktop',
    h4: 'font-montserrat text-h4-mobile md:text-h4-desktop',
    h5: 'font-montserrat text-h5-mobile md:text-h5-desktop',
    h6: 'font-montserrat text-h6-mobile md:text-h6-desktop',
    subtitle1: 'font-mulish text-subtitle-1-mobile md:text-subtitle-1-desktop',
    subtitle2: 'font-mulish text-subtitle-2-mobile md:text-subtitle-2-desktop',
    body1: 'font-mulish text-body-1-mobile md:text-body-1-desktop',
    body2: 'font-mulish text-body-2-mobile md:text-body-2-desktop',
    button: 'font-montserrat text-button-mobile md:text-button-desktop',
    link1: 'font-mulish text-link-1-mobile md:text-link-1-desktop',
    link2: 'font-mulish text-link-2-mobile md:text-link-2-desktop',
    caption: 'font-mulish text-caption-mobile md:text-caption-desktop',
  },
};

/**
 * Paleta de colores por segmento
 * Uso: Facilita la aplicación de colores según el segmento educativo
 */

export const segmentColors = {
  preparatoria: {
    primary: 'bg-naranja-preparatoria-500',
    secondary: 'bg-naranja-preparatoria-400',
    light: 'bg-naranja-preparatoria-300',
    lighter: 'bg-naranja-preparatoria-200',
    lightest: 'bg-naranja-preparatoria-100',
    text: 'text-naranja-preparatoria-500',
    border: 'border-naranja-preparatoria-500',
    hover: 'hover:bg-naranja-preparatoria-600',
  },
  profesional: {
    primary: 'bg-verde-profesional-500',
    secondary: 'bg-verde-profesional-400',
    light: 'bg-verde-profesional-300',
    lighter: 'bg-verde-profesional-200',
    lightest: 'bg-verde-profesional-100',
    text: 'text-verde-profesional-500',
    border: 'border-verde-profesional-500',
    hover: 'hover:bg-verde-profesional-600',
  },
  posgrados: {
    primary: 'bg-verde-posgrados-500',
    secondary: 'bg-verde-posgrados-400',
    light: 'bg-verde-posgrados-300',
    lighter: 'bg-verde-posgrados-200',
    lightest: 'bg-verde-posgrados-100',
    text: 'text-verde-posgrados-500',
    border: 'border-verde-posgrados-500',
    hover: 'hover:bg-verde-posgrados-600',
  },
  skillingCenter: {
    primary: 'bg-azul-skilling-center-500',
    secondary: 'bg-azul-skilling-center-400',
    light: 'bg-azul-skilling-center-300',
    lighter: 'bg-azul-skilling-center-200',
    lightest: 'bg-azul-skilling-center-100',
    text: 'text-azul-skilling-center-500',
    border: 'border-azul-skilling-center-500',
    hover: 'hover:bg-azul-skilling-center-600',
  },
};

/**
 * Tamaños de iconos según la guía de diseño (múltiplos de 4)
 * Para usar con Material Icons: <Icon style={{ fontSize: iconSizes.sm }} />
 */

export const iconSizes = {
  xs: 16,    // 16px
  sm: 24,    // 24px (default Material Icons)
  md: 32,    // 32px
  lg: 40,    // 40px
  xl: 48,    // 48px
};

/**
 * Tamaños de iconos para Tailwind (cuando uses SVG personalizados)
 */

export const iconClasses = {
  xs: 'w-4 h-4',    // 16px
  sm: 'w-6 h-6',    // 24px
  md: 'w-8 h-8',    // 32px
  lg: 'w-10 h-10',  // 40px
  xl: 'w-12 h-12',  // 48px
};

/**
 * Espaciado estándar del sistema (múltiplos de 8px)
 */

export const spacing = {
  xs: 'p-2',    // 8px
  sm: 'p-4',    // 16px
  md: 'p-6',    // 24px
  lg: 'p-8',    // 32px
  xl: 'p-12',   // 48px
  '2xl': 'p-16', // 64px
};

/**
 * Contenedores estándar
 */

export const containers = {
  desktop: 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8',
  mobile: 'w-full px-4',
  full: 'w-full',
};

/**
 * Estilos de botones según segmento
 */

export const buttonStyles = {
  preparatoria: {
    primary: `${typography.responsive.button} bg-naranja-preparatoria-500 text-blanco hover:bg-naranja-preparatoria-600 px-6 py-3 rounded-lg transition-colors`,
    secondary: `${typography.responsive.button} bg-naranja-preparatoria-100 text-naranja-preparatoria-500 hover:bg-naranja-preparatoria-200 px-6 py-3 rounded-lg transition-colors`,
    outline: `${typography.responsive.button} border-2 border-naranja-preparatoria-500 text-naranja-preparatoria-500 hover:bg-naranja-preparatoria-50 px-6 py-3 rounded-lg transition-colors`,
  },
  profesional: {
    primary: `${typography.responsive.button} bg-verde-profesional-500 text-blanco hover:bg-verde-profesional-600 px-6 py-3 rounded-lg transition-colors`,
    secondary: `${typography.responsive.button} bg-verde-profesional-100 text-verde-profesional-500 hover:bg-verde-profesional-200 px-6 py-3 rounded-lg transition-colors`,
    outline: `${typography.responsive.button} border-2 border-verde-profesional-500 text-verde-profesional-500 hover:bg-verde-profesional-50 px-6 py-3 rounded-lg transition-colors`,
  },
  posgrados: {
    primary: `${typography.responsive.button} bg-verde-posgrados-500 text-blanco hover:bg-verde-posgrados-600 px-6 py-3 rounded-lg transition-colors`,
    secondary: `${typography.responsive.button} bg-verde-posgrados-100 text-verde-posgrados-500 hover:bg-verde-posgrados-200 px-6 py-3 rounded-lg transition-colors`,
    outline: `${typography.responsive.button} border-2 border-verde-posgrados-500 text-verde-posgrados-500 hover:bg-verde-posgrados-50 px-6 py-3 rounded-lg transition-colors`,
  },
  skillingCenter: {
    primary: `${typography.responsive.button} bg-azul-skilling-center-500 text-blanco hover:bg-azul-skilling-center-600 px-6 py-3 rounded-lg transition-colors`,
    secondary: `${typography.responsive.button} bg-azul-skilling-center-100 text-azul-skilling-center-500 hover:bg-azul-skilling-center-200 px-6 py-3 rounded-lg transition-colors`,
    outline: `${typography.responsive.button} border-2 border-azul-skilling-center-500 text-azul-skilling-center-500 hover:bg-azul-skilling-center-50 px-6 py-3 rounded-lg transition-colors`,
  },
  default: {
    primary: `${typography.responsive.button} bg-verde-master-dark-700 text-blanco hover:bg-verde-master-dark-800 px-6 py-3 rounded-lg transition-colors`,
    secondary: `${typography.responsive.button} bg-tono-grises-100 text-almost-black-900 hover:bg-tono-grises-200 px-6 py-3 rounded-lg transition-colors`,
    outline: `${typography.responsive.button} border-2 border-verde-master-dark-700 text-verde-master-dark-700 hover:bg-verde-master-dark-50 px-6 py-3 rounded-lg transition-colors`,
  },
};
