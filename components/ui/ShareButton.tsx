"use client";

import { useState, useRef, useEffect, ReactNode } from "react";
import ShareIcon from "@mui/icons-material/Share";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CheckIcon from "@mui/icons-material/Check";
import { getIcon } from "@/utils/icons";

export type ShareButtonSize = "small" | "medium" | "large";
export type ShareButtonSegment =
  | "default"
  | "view-more"
  | "cardPrimary"
  | "cardSecundary"
  | "banner";

export interface ShareButtonProps {
  url?: string;
  title?: string;
  size?: ShareButtonSize;
  segment?: ShareButtonSegment;
  className?: string;
  mainButtonClassName?: string;
  textClassName?: string;
  iconCircleClassName?: string;
  networkButtonClassName?: string;
  copyButtonClassName?: string;
  lang?: "es" | "en";
  label?: string;
  shareTitle?: string;
  shareText?: string;
  shareUrl?: string;
  networks?: Array<{
    network: string;
    url: string;
  }>;
}

// Traducciones
const translations = {
  es: {
    share: "Compartir",
    copyLink: "Copiar enlace",
    copied: "¡Copiado!"
  },
  en: {
    share: "Share",
    copyLink: "Copy link",
    copied: "Copied!"
  }
};

// Mapeo de colores por segmento (similar a Button)
const segmentColors: Record<ShareButtonSegment, { bg: string; text: string; hoverBg: string; hoverText: string }> = {
  default: {
    bg: "bg-verde-master-bright-500",
    text: "text-verde-master-dark-500",
    hoverBg: "group-hover:bg-white",
    hoverText: "group-hover:text-verde-master-medium-500",
  },
  "view-more": {
    bg: "",
    text: "text-verde-master-dark-500",
    hoverBg: "group-hover:bg-verde-master-dark-600",
    hoverText: "group-hover:text-verde-master-profesional-500",
  },
  cardPrimary: {
    bg: "bg-verde-master-dark-500",
    text: "text-blanco",
    hoverBg: "group-hover:bg-verde-master-dark-500",
    hoverText: "group-hover:text-verde-master-bright-500",
  },
  cardSecundary: {
    bg: "bg-transparent",
    text: "text-verde-master-dark-500",
    hoverBg: "",
    hoverText: "group-hover:text-verde-master-medium-500 group-hover:!border-verde-master-medium-500",
  },
  banner: {
    bg: "bg-transparent",
    text: "text-white",
    hoverBg: "",
    hoverText: "group-hover:text-verde-master-bright-500 group-hover:border-verde-master-bright-500",
  },
};

type SocialNetwork = {
  name: string;
  icon: ReactNode;
  getUrl: (url: string, title?: string) => string;
  color: string;
};

const getSocialNetworks = (isMobile: boolean): SocialNetwork[] => {
  const EmailIcon = getIcon('ic:baseline-email');
  const WhatsAppIcon = getIcon('ic:baseline-whatsapp');
  const FacebookIcon = getIcon('ic:baseline-facebook');
  const InstagramIcon = getIcon('mdi:instagram');
  const XIcon = getIcon('simple-icons:x');
  
  return [
    {
      name: "Email",
      icon: <EmailIcon fontSize={isMobile ? "small" : "medium"} />,
      getUrl: (url, title) => 
        `mailto:?subject=${encodeURIComponent(title || 'Compartir enlace')}&body=${encodeURIComponent(url)}`,
      color: "hover:bg-[#EA4335] hover:text-white",
    },
    {
      name: "WhatsApp",
      icon: <WhatsAppIcon fontSize={isMobile ? "small" : "medium"} />,
      getUrl: (url, title) => 
        `https://wa.me/?text=${encodeURIComponent(`${title || ''} ${url}`)}`,
      color: "hover:bg-[#25D366] hover:text-white",
    },
    {
      name: "Facebook",
      icon: <FacebookIcon fontSize={isMobile ? "small" : "medium"} />,
      getUrl: (url) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      color: "hover:bg-[#1877F2] hover:text-white",
    },
    {
      name: "Instagram",
      icon: <InstagramIcon fontSize={isMobile ? "small" : "medium"} />,
      getUrl: (url) => `https://www.instagram.com/?url=${encodeURIComponent(url)}`,
      color: "hover:bg-gradient-to-r hover:from-[#833AB4] hover:via-[#FD1D1D] hover:to-[#F77737] hover:text-white",
    },
    {
      name: "X (Twitter)",
      icon: <XIcon fontSize={isMobile ? "small" : "medium"} />,
      getUrl: (url, title) => 
        `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title || '')}`,
      color: "hover:bg-[#000000] hover:text-white",
    },
  ];
};

function classNames(...classes: Array<string | false | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export default function ShareButton({
  url,
  title = "",
  size = "medium",
  segment = "default",
  className = "",
  mainButtonClassName,
  textClassName,
  iconCircleClassName,
  networkButtonClassName,
  copyButtonClassName,
  lang = "es",
  label,
  shareUrl,
  networks,
}: ShareButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const t = translations[lang];
  const colors = segmentColors[segment];

  const textClasses = {
    small: "pr-3 text-sm",
    medium: "pr-3 text-base",
    large: "pr-3 lg:text-lg text-base",
  }[size];

  const iconCircleSize = {
    small: "w-7 h-7 border-3 border-white",
    medium: "w-11 h-11 border-3 border-white",
    large: "w-12 h-12 border-3 border-white",
  }[size];

  // Cerrar menú al hacer clic fuera
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        menuRef.current &&
        buttonRef.current &&
        !menuRef.current.contains(event.target as Node) &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isOpen]);

  const handleShare = async (network: SocialNetwork, customUrl?: string) => {
    // Copiar la URL de la página actual al portapapeles
    try {
      const urlToCopy = typeof window !== 'undefined' ? window.location.href : '';
      await navigator.clipboard.writeText(urlToCopy);
    } catch (err) {
      console.error("Error al copiar:", err);
    }
    
    // Abrir la red social
    const finalUrl = customUrl || network.getUrl(url || '', title);
    window.open(finalUrl, "_blank", "noopener,noreferrer,width=600,height=400");
    setIsOpen(false);
  };

  const handleCopyLink = async () => {
    try {
      const urlToCopy = shareUrl || url || (typeof window !== 'undefined' ? window.location.href : '');
      await navigator.clipboard.writeText(urlToCopy);
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
        setIsOpen(false);
      }, 1500);
    } catch (err) {
      console.error("Error al copiar:", err);
    }
  };

  // Estado para detectar si es mobile
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Función para mapear iconos del servicio a componentes usando getIcon
  const getIconComponent = (iconName: string) => {
    const Icon = getIcon(iconName, ShareIcon);
    return <Icon fontSize={isMobile ? "small" : "medium"} />;
  };

  // Función para generar la URL de compartir según el tipo de red social
  const getShareUrl = (iconName: string, pageUrl: string) => {
    const encodedUrl = encodeURIComponent(pageUrl);
    const encodedTitle = encodeURIComponent(title || '');
    
    const urlMap: Record<string, string> = {
      'ic:baseline-facebook': `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedTitle}`,
      'simple-icons:x': `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
      'ic:baseline-whatsapp': `https://wa.me/?text=${encodedTitle ? encodedTitle + '%20' : ''}${encodedUrl}`,
      'ic:baseline-email': `mailto:?subject=${encodedTitle}&body=${encodedUrl}`,
      'mdi:instagram': `https://www.instagram.com/?url=${encodedUrl}`,
    };
    
    return urlMap[iconName] || pageUrl;
  };

  // Función para obtener el color de hover según el tipo de red
  const getNetworkColor = (iconName: string) => {
    const colorMap: Record<string, string> = {
      'ic:baseline-facebook': 'hover:bg-[#1877F2] hover:text-white',
      'simple-icons:x': 'hover:bg-[#000000] hover:text-white',
      'ic:baseline-content-copy': 'hover:bg-white',
      'ic:baseline-whatsapp': 'hover:bg-[#25D366] hover:text-white',
      'ic:baseline-email': 'hover:bg-[#EA4335] hover:text-white',
      'mdi:instagram': 'hover:bg-gradient-to-r hover:from-[#833AB4] hover:via-[#FD1D1D] hover:to-[#F77737] hover:text-white',
    };
    return colorMap[iconName] || 'hover:bg-white';
  };

  // Determinar si usar redes del servicio o las por defecto
  const useCustomNetworks = networks && networks.length > 0;
  const socialNetworks = useCustomNetworks ? networks : [];
  const defaultNetworks = getSocialNetworks(isMobile);

  // Calcular posiciones: disposición en media luna con distancia fija entre botones
  const getPosition = (index: number, totalButtons: number) => {
    // Si solo hay un botón, colocarlo directamente arriba
    if (totalButtons === 1) {
      const offsetX = isMobile ? 90 : 120;
      const radius = isMobile ? 90 : 110;
      return {
        x: offsetX,
        y: -radius,
      };
    }
    
    // Distancia fija entre botones (en píxeles a lo largo del arco)
    const arcSpacing = isMobile ? 55 : 65; // Espaciado entre botones en el arco
    const radius = isMobile ? 90 : 110; // Radio del arco
    
    // Calcular el ángulo total del arco basado en la cantidad de botones
    // Cada botón ocupa arcSpacing píxeles de arco
    const totalArcLength = (totalButtons - 1) * arcSpacing;
    const totalAngleRadians = totalArcLength / radius; // Convertir longitud de arco a radianes
    const totalAngleDegrees = totalAngleRadians * (180 / Math.PI);
    
    // Centrar el arco (empezar desde un ángulo negativo)
    const startAngle = -totalAngleDegrees / 2;
    const angleStep = totalAngleDegrees / (totalButtons - 1);
    const angle = (startAngle + angleStep * index) * (Math.PI / 180);
    
    const offsetX = isMobile ? 90 : 120; // Desplazamiento horizontal base
    
    return {
      x: offsetX + Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
    };
  };

  return (
    <div className={classNames("relative inline-block", className)}>
      {/* Botón principal */}
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        className={classNames(
          "inline-flex items-center gap-0 group cursor-pointer justify-center transition-all duration-200",
          mainButtonClassName
        )}
        aria-label={t.share}
        aria-expanded={isOpen}
      >
        <span
          className={classNames(
            colors.bg,
            colors.hoverBg,
            colors.hoverText,
            colors.text,
            "font-bold transition-all duration-200",
            textClasses,
            textClassName
          )}
        >
          {label || t.share}
        </span>
        <span
          className={classNames(
            colors.bg,
            colors.hoverBg,
            colors.text,
            colors.hoverText,
            "rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-200",
            iconCircleSize,
            iconCircleClassName
          )}
        >
          <ShareIcon />
        </span>
      </button>

      {/* Menú flotante en media luna */}
      <div ref={menuRef} className="absolute top-0 left-5 lg:left-0 pointer-events-none z-50">
        {useCustomNetworks ? (
          // Renderizar redes del servicio
          <>
            {socialNetworks.map((networkData, index) => {
              const totalButtons = socialNetworks.length;
              const position = getPosition(index, totalButtons);
              const delay = index * 50;
              const isCopyButton = networkData.network === 'ic:baseline-content-copy';
              
              const handleCustomNetworkClick = async () => {
                if (isCopyButton) {
                  handleCopyLink();
                } else {
                  // Obtener la URL de la página actual
                  const currentPageUrl = typeof window !== 'undefined' ? window.location.href : '';
                  
                  // Copiar la URL de la página actual al portapapeles
                  try {
                    await navigator.clipboard.writeText(currentPageUrl);
                  } catch (err) {
                    console.error("Error al copiar:", err);
                  }
                  
                  // Generar la URL de compartir correcta según la red social
                  const shareUrl = getShareUrl(networkData.network, currentPageUrl);
                  
                  // Abrir la red social
                  window.open(shareUrl, "_blank", "noopener,noreferrer");
                  setIsOpen(false);
                }
              };
              
              return (
                <button
                  key={index}
                  onClick={handleCustomNetworkClick}
                  className={classNames(
                    "absolute rounded-full flex items-center justify-center cursor-pointer",
                    isMobile ? "w-10 h-10 text-sm" : "w-12 h-12",
                    "bg-white shadow-lg border-2 border-verde-master-bright-500",
                    "text-verde-master-dark-500 transition-all duration-300",
                    isCopyButton && copied ? "bg-verde-master-bright-500" : getNetworkColor(networkData.network),
                    "pointer-events-auto z-50",
                    "hover:scale-110",
                    !isOpen && "opacity-0 scale-0",
                    isCopyButton ? copyButtonClassName : networkButtonClassName
                  )}
                  style={{
                    transform: isOpen ? `translate(${position.x}px, ${position.y}px)` : 'translate(0, 0) scale(0)',
                    transition: `all 0.3s ease-out ${isOpen ? delay : (socialNetworks.length - index) * 50}ms`,
                  }}
                  aria-label={isCopyButton ? (copied ? t.copied : t.copyLink) : `Compartir en red social`}
                >
                  {isCopyButton && copied ? <CheckIcon fontSize={isMobile ? "small" : "medium"} /> : getIconComponent(networkData.network)}
                </button>
              );
            })}
          </>
        ) : (
          // Renderizar redes por defecto
          <>
            {/* Botón de copiar enlace (primera posición - índice 0) */}
            {(() => {
              const totalButtons = defaultNetworks.length + 1;
              const copyPosition = getPosition(0, totalButtons);
              const copyDelay = 0;
              
              return (
                <button
                  onClick={handleCopyLink}
                  className={classNames(
                    "absolute rounded-full flex items-center justify-center cursor-pointer",
                    isMobile ? "w-10 h-10 text-sm" : "w-12 h-12",
                    "bg-white shadow-lg border-2 border-verde-master-bright-500",
                    "text-verde-master-dark-500 transition-all duration-300",
                    copied ? "bg-verde-master-bright-500" : "hover:bg-verde-master-bright-500 hover:scale-110",
                    "pointer-events-auto z-50",
                    !isOpen && "opacity-0 scale-0",
                    copyButtonClassName
                  )}
                  style={{
                    transform: isOpen ? `translate(${copyPosition.x}px, ${copyPosition.y}px)` : 'translate(0, 0) scale(0)',
                    transition: `all 0.3s ease-out ${isOpen ? copyDelay : 0}ms`,
                  }}
                  aria-label={copied ? t.copied : t.copyLink}
                >
                  {copied ? <CheckIcon fontSize={isMobile ? "small" : "medium"} /> : <ContentCopyIcon fontSize={isMobile ? "small" : "medium"} />}
                </button>
              );
            })()}

            {/* Redes sociales (empiezan desde índice 1) */}
            {defaultNetworks.map((network, index) => {
              const totalButtons = defaultNetworks.length + 1;
              const position = getPosition(index + 1, totalButtons);
              const delay = (index + 1) * 50;
              
              return (
                <button
                  key={network.name}
                  onClick={() => handleShare(network)}
                  className={classNames(
                    "absolute rounded-full flex items-center justify-center cursor-pointer",
                    isMobile ? "w-10 h-10 text-sm" : "w-12 h-12",
                    "bg-white shadow-lg border-2 border-verde-master-bright-500",
                    "text-verde-master-dark-500 transition-all duration-300",
                    network.color,
                    "pointer-events-auto z-50",
                    "hover:scale-110",
                    !isOpen && "opacity-0 scale-0",
                    networkButtonClassName
                  )}
                  style={{
                    transform: isOpen ? `translate(${position.x}px, ${position.y}px)` : 'translate(0, 0) scale(0)',
                    transition: `all 0.3s ease-out ${isOpen ? delay : (defaultNetworks.length - index) * 50}ms`,
                  }}
                  aria-label={`Compartir en ${network.name}`}
                >
                  {network.icon}
                </button>
              );
            })}
          </>
        )}
      </div>

    </div>
  );
}
