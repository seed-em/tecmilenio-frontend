"use client";

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { getIcon } from '@/utils/icons';
import type { FloatingButton, FloatingContactCta } from '@/services/header';
import WhatsAppFormPanel from '@/components/ui/WhatsAppFormPanel';

type HubSpotWidget = {
  open: () => void;
  close: () => void;
  status?: () => { loaded: boolean };
};

const openHubSpotWidget = (maxWaitMs = 20000) => {
  if (typeof window === 'undefined') return;
  const start = Date.now();
  const tick = () => {
    const api = (window as unknown as { HubSpotConversations?: { widget?: HubSpotWidget } }).HubSpotConversations;
    const widget = api?.widget;
    const status = widget?.status?.();
    if (!widget) return;
    if (!status || status.loaded) {
      try {
        widget.open();
      } catch {
        // noop
      }
      return;
    }
    if (Date.now() - start > maxWaitMs) return;
    setTimeout(tick, 250);
  };
  tick();
};

const closeHubSpotWidget = (maxWaitMs = 20000) => {
  if (typeof window === 'undefined') return;
  const start = Date.now();
  const tick = () => {
    const api = (window as unknown as { HubSpotConversations?: { widget?: HubSpotWidget } }).HubSpotConversations;
    const widget = api?.widget;
    const status = widget?.status?.();
    if (!widget) return;
    if (!status || status.loaded) {
      try {
        widget.close();
      } catch {
        // noop
      }
      return;
    }
    if (Date.now() - start > maxWaitMs) return;
    setTimeout(tick, 250);
  };
  tick();
};

export interface ContactOption {
  id: string;
  label: string;
  icon: string;
  href?: string;
  onClick?: () => void;
  formHtml?: string;
  assistantHtml?: string;
  isAssistant?: boolean;
  whatsappTitle?: string | null;
  whatsappHeader?: string | null;
}

export interface FloatingContactButtonProps {
  options?: ContactOption[];
  position?: 'right' | 'left';
  offset?: {
    bottom?: string;
    right?: string;
    left?: string;
  };
  floatingButtons?: FloatingButton[];
  contactCta?: FloatingContactCta | null;
}

const normalizeFnKey = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

// Mapea un botón del CMS a un ContactOption.
// `field_configuration` es el URL para botones de link, HTML de formulario para Whatsapp, o un <script> para el asistente.
const mapButtonToOption = (btn: FloatingButton): ContactOption => {
  const key = normalizeFnKey(btn.functionName);
  const base: ContactOption = { id: btn.id, label: btn.label, icon: btn.icon };
  const config = (btn.configurationHtml || '').trim();
  const isAssistant = key.includes('asistente') || btn.functionTid === '83' || btn.functionTid === '113';
  const isWhatsapp = btn.functionTid === '81' || btn.functionTid === '114' || key.includes('whatsapp');
  if (isAssistant && config.includes('<')) {
    return { ...base, assistantHtml: config, isAssistant: true };
  }
  // Asistente virtual sin config: el script ya puede venir global desde el layout
  if (isAssistant) {
    return { ...base, isAssistant: true };
  }
  // Whatsapp con config HTML → abre panel con formulario embebido
  if (isWhatsapp && config.includes('<')) {
    return { ...base, formHtml: config, whatsappTitle: btn.whatsappTitle ?? null, whatsappHeader: btn.whatsappHeader ?? null };
  }
  // Para el resto: el config es la URL (tel:, ruta interna, etc.)
  return config ? { ...base, href: config } : base;
};

interface FloatingContactOptionProps {
  option: ContactOption;
  index: number;
  isMobile: boolean;
  isExpanded: boolean;
  onClick: (option: ContactOption) => void;
}

interface FloatingContactOptionContentProps {
  option: ContactOption;
  index: number;
  isMobile: boolean;
  isExpanded: boolean;
}

const FloatingContactOptionContent = ({ option, index, isMobile, isExpanded }: FloatingContactOptionContentProps) => {
  const IconComponent = getIcon(option.icon);

  return (
    <div
      className={`cursor-pointer flex items-center ${isMobile ? 'justify-center gap-2' : 'gap-4'} py-3 px-3 hover:bg-verde-master-medium-500 rounded-lg transition-all duration-300 ${
        isMobile
          ? (isExpanded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2')
          : (isExpanded ? 'opacity-100' : 'opacity-0')
      }`}
      style={{
        animationDelay: isMobile && isExpanded ? `${index * 150}ms` : '0ms',
        transitionDelay: isMobile && isExpanded ? `${index * 150}ms` : '0ms'
      }}
    >
      <IconComponent
        style={{ fontSize: 24 }}
        className="text-white flex-shrink-0"
      />
      <span
        className={`text-white font-bold text-base ${isMobile ? 'text-center' : 'whitespace-nowrap'}`}
      >
        {option.label}
      </span>
    </div>
  );
};

const FloatingContactOption = ({ option, index, isMobile, isExpanded, onClick }: FloatingContactOptionProps) => {
  const isExternal = option.href?.startsWith('http') ?? false;
  const content = <FloatingContactOptionContent option={option} index={index} isMobile={isMobile} isExpanded={isExpanded} />;

  return option.href ? (
    <Link
      key={option.id}
      href={option.href}
      className="block hover:bg-verde-master-medium-500 rounded-lg transition-colors duration-200"
      onClick={() => onClick(option)}
      target={isExternal ? '_blank' : '_self'}
      rel={isExternal ? 'noopener noreferrer' : undefined}
    >
      {content}
    </Link>
  ) : (
    <button
      key={option.id}
      onClick={() => onClick(option)}
      className="text-left w-full hover:bg-verde-master-medium-500 rounded-lg transition-colors duration-200"
    >
      {content}
    </button>
  );
};

interface FloatingContactMainButtonProps {
  isMobile: boolean;
  isButtonExpanded: boolean;
  ctaLabel: string;
  ctaIcon: string;
  onClick: () => void;
}

const getMainButtonContainerClass = (isMobile: boolean, isButtonExpanded: boolean) =>
  `cursor-pointer bg-verde-master-bright-600 shadow-xl hover:shadow-2xl transition-all duration-700 ease-in-out font-bold flex items-center justify-center relative pointer-events-auto flex-shrink-0 border-0 outline-none focus:outline-none focus:ring-0 ${
    isButtonExpanded ? 'opacity-90' : 'opacity-100'
  } ${isMobile ? 'order-1' : 'order-2'}`;

const getMainButtonStyle = (isMobile: boolean, isButtonExpanded: boolean): React.CSSProperties => ({
  width: isMobile ? 'auto' : (isButtonExpanded ? '56px' : '120px'),
  height: isMobile ? 'auto' : (isButtonExpanded ? '96px' : '100px'),
  padding: isMobile ? '14px 22.5px' : (isButtonExpanded ? '28px 8px' : undefined),
  borderRadius: isMobile ? '20px 0 0 0' : (isButtonExpanded ? '0' : '20px 0 0 20px'),
  transitionProperty: 'all',
  transitionDuration: '700ms',
  transitionTimingFunction: 'ease-in-out',
});

const getMainButtonAriaLabel = (ctaLabel: string, isButtonExpanded: boolean) => {
  const action = isButtonExpanded ? 'Cerrar' : 'Abrir';
  return ctaLabel ? `${action} menú de ${ctaLabel}` : `${action} menú`;
};

interface FloatingContactMainButtonContentProps {
  ctaLabel: string;
  ctaIcon: string;
  isButtonExpanded: boolean;
}

const FloatingContactMainButtonMobile = ({ ctaLabel, ctaIcon, isButtonExpanded }: FloatingContactMainButtonContentProps) => {
  const CloseIcon = getIcon(isButtonExpanded ? 'mdi:close' : ctaIcon);
  return (
    <div className="flex items-center gap-3">
      <span className="text-[16px] font-bold text-black whitespace-nowrap">{ctaLabel}</span>
      <CloseIcon style={{ fontSize: 24 }} className="text-verde-master-dark-900" />
    </div>
  );
};

const FloatingContactMainButtonDesktop = ({ ctaLabel, ctaIcon, isButtonExpanded }: FloatingContactMainButtonContentProps) => {
  const ChatIcon = getIcon(ctaIcon);
  const ArrowIcon = getIcon('mdi:chevron-right');
  return (
    <>
      <div
        className={`flex flex-col items-center justify-center gap-[6px] transition-all duration-700 ease-in-out origin-right overflow-hidden ${
          isButtonExpanded ? 'opacity-0 scale-x-0' : 'opacity-100 scale-x-100'
        }`}
        style={{ transformOrigin: 'right center' }}
      >
        <ChatIcon style={{ fontSize: 32 }} className="text-verde-master-dark-900" />
        <span className="text-base font-bold text-black whitespace-nowrap">{ctaLabel}</span>
      </div>

      <div
        className={`absolute inset-0 flex items-center justify-center transition-all duration-700 ease-in-out ${
          isButtonExpanded ? 'opacity-100' : 'opacity-0'
        }`}
        aria-hidden={!isButtonExpanded}
      >
        <ArrowIcon style={{ fontSize: 40 }} className="text-verde-master-dark-900" />
      </div>
    </>
  );
};

const FloatingContactMainButton = ({ isMobile, isButtonExpanded, ctaLabel, ctaIcon, onClick }: FloatingContactMainButtonProps) => {
  return (
    <button
      onClick={onClick}
      className={getMainButtonContainerClass(isMobile, isButtonExpanded)}
      style={getMainButtonStyle(isMobile, isButtonExpanded)}
      aria-label={getMainButtonAriaLabel(ctaLabel, isButtonExpanded)}
      aria-expanded={isButtonExpanded}
    >
      {isMobile ? (
        <FloatingContactMainButtonMobile ctaLabel={ctaLabel} ctaIcon={ctaIcon} isButtonExpanded={isButtonExpanded} />
      ) : (
        <FloatingContactMainButtonDesktop ctaLabel={ctaLabel} ctaIcon={ctaIcon} isButtonExpanded={isButtonExpanded} />
      )}
    </button>
  );
};

const getPositionStyles = (
  position: 'right' | 'left',
  offset: FloatingContactButtonProps['offset'],
  formPanelOption: ContactOption | null,
  isChatOpen: boolean,
  isMobile: boolean
): React.CSSProperties => ({
  position: 'fixed' as const,
  zIndex: (formPanelOption || isChatOpen) && !isMobile ? 1020 : 1000,
  ...(position === 'right' ? { right: offset?.right } : { left: offset?.left }),
  bottom: 0,
});

const getRootContainerClass = (
  isMobile: boolean,
  isAnimatingIn: boolean,
  isExpanded: boolean,
  formPanelOption: ContactOption | null,
  isChatOpen: boolean
): string =>
  `${isMobile ? 'flex flex-col items-end' : 'flex items-end'} fixed transition-all duration-1000 ease-out ${
    isAnimatingIn ? 'translate-x-full opacity-0' : 'translate-x-0 opacity-100'
  } ${!isExpanded && !formPanelOption && !isChatOpen ? 'pointer-events-none' : ''}`;

const getMenuClass = (isMobile: boolean, isExpanded: boolean): string =>
  `relative z-50 ${
    isMobile
      ? `order-2 w-screen grid overflow-hidden items-end transition-[grid-template-rows] duration-500 ease-in-out ${
          isExpanded ? 'pointer-events-auto grid-rows-[1fr]' : 'pointer-events-none grid-rows-[0fr]'
        }`
      : `order-1 transition-opacity duration-300 ease-in-out ${
          isExpanded ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`
  }`;

const getPanelClass = (isMobile: boolean, isExpanded: boolean): string =>
  `bg-verde-master-dark-500 shadow-2xl w-full overflow-hidden min-h-0 transition-transform duration-500 ease-in-out origin-bottom ${
    isMobile ? 'rounded-tl-3xl rounded-tr-none rounded-br-none rounded-bl-none' : 'rounded-l-3xl rounded-r-none'
  } ${isMobile && !isExpanded ? 'translate-y-full' : 'translate-y-0'}`;

export default function FloatingContactButton({
  options,
  position = 'right',
  offset = { bottom: '2rem', right: '0' },
  floatingButtons,
  contactCta,
}: FloatingContactButtonProps) {
  const ctaLabel = contactCta?.label ?? '';
  const ctaIcon = contactCta?.icon ?? '';
  const [isMobile, setIsMobile] = useState(false);
  const resolvedOptions = useMemo<ContactOption[]>(() => {
    if (options && options.length > 0) return options;
    if (floatingButtons && floatingButtons.length > 0) return floatingButtons.map(mapButtonToOption);
    return [];
  }, [options, floatingButtons]);
  const visibleOptions = useMemo(() => {
    return resolvedOptions.filter((o) => {
      const href = (o.href || "").trim().toLowerCase();
      const isCall = href.startsWith("tel:");
      if (isCall && !isMobile) return false;
      return true;
    });
  }, [isMobile, resolvedOptions]);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isAnimatingIn, setIsAnimatingIn] = useState(true);
  const [formPanelOption, setFormPanelOption] = useState<ContactOption | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);

  // Mostrar el botón con animación de deslizamiento desde la derecha
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true);
      // Iniciar animación de entrada después de un pequeño delay
      setTimeout(() => setIsAnimatingIn(false), 50);
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mql = window.matchMedia('(max-width: 767px)');
    const apply = () => setIsMobile(Boolean(mql.matches));
    apply();
    mql.addEventListener('change', apply);
    return () => mql.removeEventListener('change', apply);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let observer: MutationObserver | null = null;
    let raf = 0;

    const setChatOpenAttr = (open: boolean) => {
      try {
        const el = document.documentElement;
        if (open) el.dataset.hubspotChatOpen = '1';
        else delete el.dataset.hubspotChatOpen;
      } catch {
        // noop
      }
    };

    const computeOpen = () => {
      const container = document.querySelector<HTMLDivElement>('#hubspot-messages-iframe-container');
      const shadow = container?.querySelector<HTMLDivElement>('.hs-shadow-container');
      const isOpen = !!shadow?.classList.contains('active');
      setChatOpenAttr(isOpen);
      setIsChatOpen(isOpen);
    };

    const start = () => {
      const container = document.querySelector<HTMLDivElement>('#hubspot-messages-iframe-container');
      if (!container) return;

      observer = new MutationObserver(() => {
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(computeOpen);
      });

      observer.observe(container, {
        attributes: true,
        subtree: true,
        childList: true,
        attributeFilter: ['class'],
      });

      computeOpen();
    };

    const startDeadline = Date.now() + 20000;
    const tick = () => {
      start();
      if (observer) return;
      if (Date.now() > startDeadline) return;
      setTimeout(tick, 300);
    };
    tick();

    return () => {
      if (observer) observer.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // Cerrar el menú al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (isExpanded && !target.closest('[data-floating-contact]')) {
        setIsExpanded(false);
      }
    };

    if (isExpanded) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isExpanded]);

  const isButtonExpanded = isExpanded || !!formPanelOption || isChatOpen;

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const el = document.documentElement;
    const isFloatingMenuOpen = isExpanded || !!formPanelOption;
    if (isMobile && isFloatingMenuOpen) {
      el.dataset.floatingContactOpen = '1';
    } else {
      delete el.dataset.floatingContactOpen;
    }
    return () => {
      delete el.dataset.floatingContactOpen;
    };
  }, [formPanelOption, isExpanded, isMobile]);

  const toggleExpanded = () => {
    if (formPanelOption) {
      setFormPanelOption(null);
      return;
    }
    if (isChatOpen) {
      try {
        delete document.documentElement.dataset.hubspotChatOpen;
      } catch {
        // noop
      }
      closeHubSpotWidget();
      return;
    }
    setIsExpanded(!isExpanded);
  };

  const handleOptionClick = (option: ContactOption) => {
    if (option.formHtml) {
      setFormPanelOption(option);
      setTimeout(() => setIsExpanded(false), 150);
      return;
    }
    if (option.isAssistant || option.assistantHtml) {
      try {
        document.documentElement.dataset.hubspotChatOpen = '1';
      } catch {
        // noop
      }
      openHubSpotWidget();
      setTimeout(() => setIsExpanded(false), 150);
      return;
    }
    if (option.onClick) {
      option.onClick();
    }
    // Cerrar el menú después de hacer clic en una opción
    setTimeout(() => setIsExpanded(false), 150);
  };

  const positionStyles = getPositionStyles(position, offset, formPanelOption, isChatOpen, isMobile);

  if (!isVisible) return null;

  return (
    <>
      <WhatsAppFormPanel
        isOpen={!!formPanelOption}
        onClose={() => setFormPanelOption(null)}
        configHtml={formPanelOption?.formHtml ?? ''}
        title={formPanelOption?.whatsappTitle ?? undefined}
        description={formPanelOption?.whatsappHeader ?? undefined}
      />
      <div
        className={getRootContainerClass(isMobile, isAnimatingIn, isExpanded, formPanelOption, isChatOpen)}
        tabIndex={-1}
        style={positionStyles}
        data-floating-contact
      >
        {/* Menú de opciones - aparece encima del botón */}
        <div
          className={getMenuClass(isMobile, isExpanded)}
        >
          <div
            className={getPanelClass(isMobile, isExpanded)}
          >
            {/* Lista de opciones */}
            <div className="flex flex-col gap-4 py-2 px-4">
              {visibleOptions.map((option, index) => (
                <FloatingContactOption
                  key={option.id}
                  option={option}
                  index={index}
                  isMobile={isMobile}
                  isExpanded={isExpanded}
                  onClick={handleOptionClick}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Botón principal - pegado al borde derecho */}
        <FloatingContactMainButton
          isMobile={isMobile}
          isButtonExpanded={isButtonExpanded}
          ctaLabel={ctaLabel}
          ctaIcon={ctaIcon}
          onClick={toggleExpanded}
        />
      </div>
    </>
  );
}