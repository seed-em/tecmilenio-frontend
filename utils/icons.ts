import React from 'react';
import type { SvgIconProps } from '@mui/material/SvgIcon';

import SvgIcon from '@mui/material/SvgIcon';
// MUI Icons comúnmente usados
import Search from '@mui/icons-material/Search';
import ArrowForward from '@mui/icons-material/ArrowForward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowBack from '@mui/icons-material/ArrowBack';
import ArrowUpward from '@mui/icons-material/ArrowUpward';
import ArrowDownward from '@mui/icons-material/ArrowDownward';
import ExpandMore from '@mui/icons-material/ExpandMore';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ChevronRight from '@mui/icons-material/ChevronRight';
import ChevronLeft from '@mui/icons-material/ChevronLeft';
import Menu from '@mui/icons-material/Menu';
import Close from '@mui/icons-material/Close';
import Add from '@mui/icons-material/Add';
import Remove from '@mui/icons-material/Remove';
import Edit from '@mui/icons-material/Edit';
import Delete from '@mui/icons-material/Delete';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import Share from '@mui/icons-material/Share';
import Download from '@mui/icons-material/Download';
import Upload from '@mui/icons-material/Upload';
import Print from '@mui/icons-material/Print';
import Save from '@mui/icons-material/Save';
import Star from '@mui/icons-material/Star';
import StarBorder from '@mui/icons-material/StarBorder';
import Favorite from '@mui/icons-material/Favorite';
import FavoriteBorder from '@mui/icons-material/FavoriteBorder';
import ThumbUp from '@mui/icons-material/ThumbUp';
import ThumbDown from '@mui/icons-material/ThumbDown';
import Home from '@mui/icons-material/Home';
import Person from '@mui/icons-material/Person';
import Group from '@mui/icons-material/Group';
import Email from '@mui/icons-material/Email';
import Phone from '@mui/icons-material/Phone';
import LocationOn from '@mui/icons-material/LocationOn';
import DateRange from '@mui/icons-material/DateRange';
import Schedule from '@mui/icons-material/Schedule';
import Settings from '@mui/icons-material/Settings';
import Info from '@mui/icons-material/Info';
import Warning from '@mui/icons-material/Warning';
import Error from '@mui/icons-material/Error';
import CheckCircle from '@mui/icons-material/CheckCircle';
import Cancel from '@mui/icons-material/Cancel';
import PlayArrow from '@mui/icons-material/PlayArrow';
import Pause from '@mui/icons-material/Pause';
import Stop from '@mui/icons-material/Stop';
import Replay from '@mui/icons-material/Replay';
import VolumeUp from '@mui/icons-material/VolumeUp';
import VolumeOff from '@mui/icons-material/VolumeOff';
import Facebook from '@mui/icons-material/Facebook';
import Instagram from '@mui/icons-material/Instagram';
import YouTube from '@mui/icons-material/YouTube';
import Twitter from '@mui/icons-material/Twitter';
import LinkedIn from '@mui/icons-material/LinkedIn';
import WhatsApp from '@mui/icons-material/WhatsApp';
import Telegram from '@mui/icons-material/Telegram';
import ChatBubbleOutline from '@mui/icons-material/ChatBubbleOutline';
import SmartToyRounded from '@mui/icons-material/SmartToyRounded';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import PlayCircleOutline from '@mui/icons-material/PlayCircleOutline';
import LocalPhoneOutlinedIcon from '@mui/icons-material/LocalPhoneOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import ArrowOutwardOutlinedIcon from '@mui/icons-material/ArrowOutwardOutlined';
import AssignmentIcon from '@mui/icons-material/Assignment';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import SmartToyOutlinedIcon from '@mui/icons-material/SmartToyOutlined';
import ChatOutlinedIcon from '@mui/icons-material/ChatOutlined';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';

export type IconComponent = React.ComponentType<SvgIconProps>;

// Icono de Facebook redondeado personalizado
const FacebookRounded: IconComponent = (props) =>
  React.createElement(
    SvgIcon,
    { ...props, viewBox: '0 0 24 24' },
    React.createElement('path', { 
      d: 'M12 2C6.477 2 2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.879V14.89h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.989C18.343 21.129 22 16.99 22 12c0-5.523-4.477-10-10-10z'
    })
  );

// Icono de X (nuevo Twitter)
const XIcon: IconComponent = (props) =>
  React.createElement(
    SvgIcon,
    { ...props, viewBox: '0 0 24 24' },
    React.createElement('path', { 
      d: 'M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z'
    })
  );

// Mapa de iconos con nombres MUI y alias Iconify usados por el CMS
export const iconMap: Record<string, IconComponent> = {
  // Búsqueda
  'search': Search,
  'line-md:search': Search,
  'mdi:magnify': Search,
  'mdi:search': Search,

  // Flechas direccionales
  'arrow-forward': ArrowForward,
  'ic:baseline-arrow-downward': ArrowDownwardIcon,
  'mdi:arrow-right': ArrowForward,
  'ic:baseline-arrow-forward': ArrowForward,
  'ic:outline-arrow-forward': ArrowForward,
  'arrow-back': ArrowBack,
  'mdi:arrow-left': ArrowBack,
  'ic:baseline-arrow-back': ArrowBack,
  'ic:outline-arrow-back': ArrowBack,
  'ic:baseline-arrow-outward': ArrowOutwardOutlinedIcon,
  'arrow-upward': ArrowUpward,
  'mdi:arrow-up': ArrowUpward,
  'arrow-downward': ArrowDownward,
  'mdi:arrow-down': ArrowDownward,

  // Expansión/Dropdown
  'expand-more': ExpandMore,
  'line-md:arrow-down-circle': ExpandMore,
  'mdi:chevron-down': ExpandMore,
  'expand-less': ExpandLess,
  'line-md:arrow-up-circle': ExpandLess,
  'mdi:chevron-up': ExpandLess,

  // Navegación
  'chevron-right': ChevronRight,
  'mdi:chevron-right': ChevronRight,
  'chevron-left': ChevronLeft,
  'mdi:chevron-left': ChevronLeft,
  'menu': Menu,
  'mdi:menu': Menu,
  'close': Close,
  'mdi:close': Close,

  // Acciones básicas
  'add': Add,
  'mdi:plus': Add,
  'remove': Remove,
  'mdi:minus': Remove,
  'edit': Edit,
  'mdi:pencil': Edit,
  'delete': Delete,
  'mdi:delete': Delete,
  'ic:baseline-delete-outline': DeleteOutlineIcon,
  'visibility': Visibility,
  'mdi:eye': Visibility,
  'visibility-off': VisibilityOff,
  'mdi:eye-off': VisibilityOff,

  // Compartir y archivos
  'share': Share,
  'mdi:share': Share,
  'download': Download,
  'mdi:download': Download,
  'ic:outline-file-download': FileDownloadOutlinedIcon,
  'upload': Upload,
  'mdi:upload': Upload,
  'print': Print,
  'mdi:printer': Print,
  'save': Save,
  'mdi:content-save': Save,

  // Interacciones
  'star': Star,
  'mdi:star': Star,
  'star-border': StarBorder,
  'mdi:star-outline': StarBorder,
  'favorite': Favorite,
  'mdi:heart': Favorite,
  'favorite-border': FavoriteBorder,
  'mdi:heart-outline': FavoriteBorder,
  'thumb-up': ThumbUp,
  'mdi:thumb-up': ThumbUp,
  'thumb-down': ThumbDown,
  'mdi:thumb-down': ThumbDown,

  // Navegación y usuarios
  'home': Home,
  'mdi:home': Home,
  'person': Person,
  'mdi:account': Person,
  'group': Group,
  'mdi:account-group': Group,

  // Contacto
  'email': Email,
  'mdi:email': Email,
  'phone': Phone,
  'mdi:phone': Phone,
  'ic:baseline-phone': Phone,
  'location-on': LocationOn,
  'mdi:map-marker': LocationOn,
  'ic:outline-phone': LocalPhoneOutlinedIcon,
  'ic:baseline-local-phone': LocalPhoneOutlinedIcon,
  'ic:baseline-assignment': AssignmentIcon,
  'ic:outline-assignment': AssignmentOutlinedIcon,
  
  
  // Tiempo
  'date-range': DateRange,
  'mdi:calendar': DateRange,
  'schedule': Schedule,
  'mdi:clock': Schedule,
  
  // Sistema
  'settings': Settings,
  'mdi:cog': Settings,
  'info': Info,
  'mdi:information': Info,
  'warning': Warning,
  'mdi:alert': Warning,
  'error': Error,
  'mdi:alert-circle': Error,
  'check-circle': CheckCircle,
  'mdi:check-circle': CheckCircle,
  'cancel': Cancel,
  'mdi:cancel': Cancel,

  // Comunicación y asistente
  'mdi:message-text': Email,
  'mdi:chat': ChatBubbleOutline,
  'mdi:robot': SmartToyRounded,
  'mdi:robot-happy': SmartToyRounded,
  'ic:outline-smart-toy': SmartToyOutlinedIcon,
  'ic:baseline-smart-toy': SmartToyIcon,
  'ic:baseline-chat-bubble-outline': ChatBubbleOutline,
  'ic:outline-message': ChatOutlinedIcon,

  // Media
  'play-arrow': PlayArrow,
  'mdi:play': PlayArrow,
  'pause': Pause,
  'mdi:pause': Pause,
  'stop': Stop,
  'mdi:stop': Stop,
  'replay': Replay,
  'mdi:replay': Replay,
  'volume-up': VolumeUp,
  'mdi:volume-high': VolumeUp,
  'volume-off': VolumeOff,
  'mdi:volume-off': VolumeOff,

  // Redes sociales
  'facebook': FacebookRounded,
  'mdi:facebook': FacebookRounded,
  'mdi:facebook-box': Facebook,
  'ic:baseline-facebook': FacebookRounded,
  'instagram': Instagram,
  'mdi:instagram': Instagram,
  'ic:baseline-instagram': Instagram,
  'simple-icons:instagram': Instagram,
  'line-md:instagram': Instagram,
  'youtube': YouTube,
  'mdi:youtube': YouTube,
  'linkedin': LinkedIn,
  'mdi:linkedin': LinkedIn,
  'whatsapp': WhatsApp,
  'mdi:whatsapp': WhatsApp,
  'ic:baseline-whatsapp': WhatsApp,
  'telegram': Telegram,
  'mdi:telegram': Telegram,
  'twitter': Twitter,  // Icono viejo de Twitter
  'mdi:twitter': Twitter,
  'x': XIcon,  // Nuevo icono de X
  'line-md:twitter-x': XIcon,
  'simple-icons:x': XIcon,
  
  // Iconos adicionales para compartir
  'ic:baseline-email': Email,
  'ic:baseline-content-copy': ContentCopyIcon,
  'ic:baseline-share': Share,
  'ic:baseline-play-circle-outline': PlayCircleOutline,

  // Alias comunes
  'arrow-top-right': ArrowForward,
  'mdi:arrow-top-right': ArrowForward,
};

const PlaceholderIcon: IconComponent = (props) =>
  React.createElement(
    SvgIcon,
    { ...props },
    React.createElement('rect', { x: 3, y: 3, width: 18, height: 18, rx: 2 })
  );

const DEFAULT_FALLBACK: IconComponent = PlaceholderIcon;

/**
 * Obtiene un componente de icono basado en el nombre proporcionado
 * @param iconName - Nombre del icono del CMS
 * @param fallback - Icono por defecto si no se encuentra el nombre
 * @returns Componente del icono de MUI
 */
export const getIcon = (
  iconName: string,
  fallback: IconComponent = DEFAULT_FALLBACK
): IconComponent => {
  const normalizedName = iconName.toLowerCase().trim().replace(/\s+/g, '-');
  const IconComponent = iconMap[normalizedName];

  if (!IconComponent) {
    console.warn(`Icono no encontrado: "${iconName}" (normalizado: "${normalizedName}"). Usando fallback.`);
    return fallback;
  }

  return IconComponent;
};

/**
 * Obtiene múltiples iconos basados en un array de nombres
 */
export const getIcons = (
  iconNames: string[],
  fallback: IconComponent = DEFAULT_FALLBACK
): IconComponent[] => iconNames.map((name) => getIcon(name, fallback));

/**
 * Obtiene los nombres disponibles de iconos
 */
export const getAvailableIconNames = (): string[] =>
  Object.keys(iconMap).sort((a, b) => a.localeCompare(b));

/**
 * Verifica si un nombre de icono existe en el mapa
 */
export const iconExists = (iconName: string): boolean => {
  const normalizedName = iconName.toLowerCase().trim().replace(/\s+/g, '-');
  return normalizedName in iconMap;
};

export default getIcon;
