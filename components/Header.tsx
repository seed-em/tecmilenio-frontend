"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState, type RefObject } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { Button, Spinner, ErrorState } from "./ui";
import { useGeoLocale } from "@/lib/i18n/useGeoLocale";
import { getHeader } from "@/services/header";
import { getIcon } from "@/utils/icons";
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import SmartLink from "@/helpers/SmartLink";
// Skeleton desactivado temporalmente

export type HeaderSegment =
  | "default"
  | "view-more"
  | "professional"
  | "postgraduates"
  | "banner";

export type NavItem = {
  label: string;
  href?: string;
  children?: Array<{ label: string; href: string }>;
};

export interface HeaderProps {
  topLinks?: Array<{ label: string; href: string }>;
  navItems?: NavItem[];
  languages?: string[];
  currentLanguage?: string;
  onLanguageChange?: (lang: string) => void;
  cta?: { label: string; onClick?: () => void; href?: string };
  onSearch?: (query: string) => void;
  searchPlaceholder?: string;
  segment?: HeaderSegment;
  initialData?: import("@/services/header").HeaderData;
}

function classNames(...parts: Array<string | false | undefined>) {
  return parts.filter(Boolean).join(" ");
}

type HeaderData = import("@/services/header").HeaderData;
type HeaderLanguage = { value: 'en' | 'es'; label: string };
type HeaderCta = { label: string; href?: string; onClick?: () => void };

type HeaderStateSetters = {
  setTopLinksState: (v: Array<{ label: string; href: string }>) => void;
  setLanguagesState: (v: HeaderLanguage[]) => void;
  setSearchIconName: (v: string | null) => void;
  setSearchPlaceholderState: (v: string | null) => void;
  setMobileSecondMenuTitle: (v: string | null) => void;
  setLogoUrl: (v: string | null) => void;
  setNavItemsState: (v: NavItem[]) => void;
  setCtaState: (v: HeaderCta) => void;
  setIsLoading: (v: boolean) => void;
};

const CTA_CONTACT_TYPES = new Set(['icon-link', 'link-with-label', 'link']);

const buildLogoUrl = (uri?: string): string | null => {
  if (!uri) return null;
  const base = process.env.NEXT_PUBLIC_SERVER_URL || "";
  const baseClean = base.endsWith("/") ? base.slice(0, -1) : base;
  const path = uri.startsWith("/") ? uri : `/${uri}`;
  return `${baseClean}${path}`;
};

// Español siempre primero, manteniendo el orden original del resto
const sortLanguagesEsFirst = (a: HeaderLanguage, b: HeaderLanguage): number => {
  if (a.value === 'es') return -1;
  if (b.value === 'es') return 1;
  return 0;
};

const mapHeaderLanguages = (languages: HeaderData['languages']): HeaderLanguage[] =>
  languages
    .map((l) => ({ value: (l.value === 'en' ? 'en' : 'es') as 'en' | 'es', label: l.label }))
    .sort(sortLanguagesEsFirst);

const mapHeaderNavItem = (item: HeaderData['mainMenu'][number]): NavItem | null => {
  if (item.type === 'dropdown') {
    return {
      label: item.label,
      children: item.children.map((c) => ({ label: c.text, href: c.url })),
    };
  }
  if (item.type === 'link') {
    return { label: item.text, href: item.url };
  }
  return null;
};

const mapHeaderNavItems = (mainMenu: HeaderData['mainMenu']): NavItem[] =>
  mainMenu.map(mapHeaderNavItem).filter((x): x is NavItem => Boolean(x));

const getHeaderCta = (contactLink: HeaderData['contactLink']): HeaderCta | null => {
  if (!contactLink || !CTA_CONTACT_TYPES.has(contactLink.type)) return null;
  const cl = contactLink as { text: string; url: string };
  return { label: cl.text, href: cl.url };
};

const applyHeaderData = (data: HeaderData, setters: HeaderStateSetters): void => {
  if (Array.isArray(data.preHeader)) {
    setters.setTopLinksState(data.preHeader.map((l) => ({ label: l.text, href: l.url })));
  }

  if (Array.isArray(data.languages)) {
    setters.setLanguagesState(mapHeaderLanguages(data.languages));
  }

  setters.setSearchIconName(data.searchIcon || null);
  setters.setSearchPlaceholderState(data.searchPlaceholder || null);
  setters.setMobileSecondMenuTitle(data.mobileSecondMenuTitle || null);
  setters.setLogoUrl(buildLogoUrl(data.siteLogo?.uri));

  if (Array.isArray(data.mainMenu)) {
    const mapped = mapHeaderNavItems(data.mainMenu);
    if (mapped.length) setters.setNavItemsState(mapped);
  }

  const cta = getHeaderCta(data.contactLink);
  if (cta) setters.setCtaState(cta);

  setters.setIsLoading(false);
};

const SearchDynIcon = ({ iconName, size, color, className }: { iconName: string; size: number; color: string; className?: string }) => {
  const Icon = getIcon(iconName);
  return <Icon style={{ fontSize: size, color }} className={className} />;
};

const ArrowRightDynIcon = ({ size, color }: { size: number; color?: string }) => {
  const Icon = getIcon('mdi:arrow-right');
  return <Icon style={{ fontSize: size, ...(color ? { color } : {}) }} />;
};

const persistLocale = (loc: 'en' | 'es'): void => {
  try { localStorage.setItem("geo-locale", loc); } catch {}
  try { document.cookie = `geo-locale=${loc}; path=/; max-age=31536000`; } catch {}
};

const buildLocaleTargetUrl = (loc: 'en' | 'es'): string => {
  const path = typeof window !== 'undefined' ? window.location.pathname : '/';
  const search = typeof window !== 'undefined' ? window.location.search : '';
  const segments = path.split('/').filter(Boolean);
  const hasPrefix = segments[0] === 'es' || segments[0] === 'en';
  const rest = '/' + (hasPrefix ? segments.slice(1).join('/') : segments.join('/'));
  const normalizedRest = rest === '/' ? '' : rest;
  return `/${loc}${normalizedRest}${search}`;
};

interface MobileSearchPanelProps {
  mobileSearchOpen: boolean;
  mobileSearchClosing: boolean;
  query: string;
  setQuery: (v: string) => void;
  searchPlaceholderState: string | null;
  searchPlaceholder: string;
  t: (key: string) => string;
  searchIconName: string | null;
  submitSearch: () => void;
  closeMobileSearch: () => void;
  segment: HeaderSegment;
}

function MobileSearchPanel({
  mobileSearchOpen,
  mobileSearchClosing,
  query,
  setQuery,
  searchPlaceholderState,
  searchPlaceholder,
  t,
  searchIconName,
  submitSearch,
  closeMobileSearch,
  segment,
}: MobileSearchPanelProps) {
  if (!mobileSearchOpen && !mobileSearchClosing) return null;
  return (
    <div
      className={classNames(
        "lg:hidden fixed left-0 right-0 top-[72px] z-[60] bg-verde-master-medium-500 border-t border-verde-master-dark-700 h-[calc(100vh-72px)] overflow-y-auto",
        mobileSearchClosing ? "animate-mobileSlideUp" : "animate-mobileSlideDown"
      )}
    >
      <div className="px-4 py-4 min-h-full">
        <div className="flex items-center gap-2 bg-blanco text-verde-master-dark-900 rounded-full px-4 py-3 mb-4">
          <input
            className="bg-transparent outline-none px-2 flex-1 text-verde-master-dark-900 placeholder:text-tono-grises-400"
            placeholder={searchPlaceholderState || t("searchPlaceholder") || searchPlaceholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submitSearch()}
            autoFocus
          />
          <SearchDynIcon iconName={searchIconName || 'search'} size={20} color="#002320" className="flex-shrink-0" />
        </div>
        <Button
          variant="primary"
          size="large"
          segment={segment}
          onClick={() => {
            submitSearch();
            closeMobileSearch();
          }}
          iconRight={<ArrowRightDynIcon size={18} />}
          fullWidth
          className="mb-6"
        >
          Buscar
        </Button>
      </div>
    </div>
  );
}

interface MobileMenuPanelProps {
  mobileOpen: boolean;
  mobileMenuClosing: boolean;
  isLoading: boolean;
  navItemsState: NavItem[];
  languagesState: HeaderLanguage[];
  locale: string;
  topLinksState: Array<{ label: string; href: string }>;
  ctaState: HeaderCta | undefined;
  cta: HeaderProps['cta'];
  segment: HeaderSegment;
  mobileSecondMenuTitle: string | null;
  t: (key: string) => string;
  handleLanguageSelect: (lang: HeaderLanguage) => void;
  closeMobileMenu: () => void;
}

function MobileMenuPanel({
  mobileOpen,
  mobileMenuClosing,
  isLoading,
  navItemsState,
  languagesState,
  locale,
  topLinksState,
  ctaState,
  cta,
  segment,
  mobileSecondMenuTitle,
  t,
  handleLanguageSelect,
  closeMobileMenu,
}: MobileMenuPanelProps) {
  const [openMobileIndex, setOpenMobileIndex] = useState<number | null>(null);
  const [externalLinksOpen, setExternalLinksOpen] = useState(false);

  if (!mobileOpen && !mobileMenuClosing) return null;
  return (
    <div className={classNames(
      "lg:hidden fixed left-0 right-0 top-[72px] z-[60] bg-verde-master-dark-500 border-t border-verde-master-dark-700 h-[calc(100vh-72px)] overflow-y-auto",
      mobileMenuClosing ? "animate-mobileSlideUp" : "animate-mobileSlideDown"
    )}>
      <div className="min-h-full flex flex-col">
        <div className="py-4 bg-verde-master-medium-500 mb-4 flex-shrink-0">
          <ul className="mb-4">
            {(isLoading && navItemsState.length === 0) ? (
              <li className="px-4 py-3"><Spinner size={18} /></li>
            ) : navItemsState.map((item, idx) => {
              const open = openMobileIndex === idx;
              const hasChildren = !!item.children?.length;
              return (
                <li key={item.label} className={classNames(
                  "overflow-hidden transition-all duration-600",
                  open && hasChildren ? "bg-blanco" : ""
                )}>
                  {hasChildren ? (
                    <>
                      <button
                        type="button"
                        className={classNames(
                          "w-full px-4 py-3 flex items-center justify-between text-left font-semibold text-base transition-all duration-900",
                          open
                            ? "bg-verde-master-bright-500 text-verde-master-dark-900"
                            : "text-blanco hover:bg-verde-master-dark-700"
                        )}
                        onClick={() => setOpenMobileIndex((cur) => (cur === idx ? null : idx))}
                      >
                        <span>{item.label}</span>
                        <ExpandMoreIcon
                          className={classNames(
                            "transition-transform duration-600",
                            open && "rotate-180"
                          )}
                        />
                      </button>
                      <div
                        className={classNames(
                          "bg-blanco transition-all duration-600 ease-in-out overflow-hidden",
                          open ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
                        )}
                      >
                        <ul className="py-2 space-y-1">
                          {item.children!.map((child, childIdx) => (
                            <li key={child.label}>
                              <SmartLink
                                href={child.href}
                                className={classNames(
                                  "block px-6 py-3 text-verde-master-dark-900 font-medium transition-colors hover:bg-verde-master-dark-500",
                                  childIdx === 0
                                    ? "hover:bg-tono-grises-100 flex items-center justify-between"
                                    : "hover:bg-tono-grises-100"
                                )}
                                onClick={() => {
                                  closeMobileMenu();
                                }}
                              >
                                <span>{child.label}</span>
                                {childIdx === 0 && <ArrowForwardIcon style={{ fontSize: 20 }} />}
                              </SmartLink>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </>
                  ) : (
                    <SmartLink
                      href={item.href || "#"}
                      className="w-full px-4 py-3 flex items-center justify-between text-left text-blanco font-semibold hover:bg-verde-master-dark-700 transition-colors"
                      onClick={() => closeMobileMenu()}
                    >
                      <span>{item.label}</span>
                      <ArrowForwardIcon style={{ fontSize: 20 }} />
                    </SmartLink>
                  )}
                </li>
              );
            })}
          </ul>

          {(ctaState || cta) && (
            <div className="mb-4 px-4">
              <Button
                variant="primary"
                size="medium"
                segment={segment}
                href={(ctaState || cta)?.href}
                onClick={() => {
                  (ctaState || cta)?.onClick?.();
                  closeMobileMenu();
                }}
                iconRight={<ArrowRightDynIcon size={18} color="#002320" />}
              >
                {(ctaState || cta)?.label || t("cta")}
              </Button>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="mb-4 px-4">
            <div className="flex items-center text-base text-blanco">
              {(isLoading && languagesState.length === 0) ? (
                <Spinner size={16} />
              ) : languagesState.map((lang, idx) => (
                <span key={lang.value} className="flex items-center">
                  <button
                    type="button"
                    className={classNames(
                      "font-bold transition-colors px-1",
                      lang.value === locale
                        ? "text-blanco"
                        : "text-tono-grises-400 hover:text-verde-master-bright-500"
                    )}
                    onClick={() => handleLanguageSelect(lang)}
                  >
                    {lang.label}
                  </button>
                  {idx === 0 && languagesState.length > 1 && (
                    <span className="text-blanco mx-1">|</span>
                  )}
                </span>
              ))}
            </div>
          </div>

          <div className="border-t border-verde-master-dark-700 pt-4">
            <button
              type="button"
              className="w-full px-4 py-3 hover:bg-verde-master-dark-700 flex items-center justify-between text-left text-blanco font-semibold transition-all duration-600"
              onClick={() => setExternalLinksOpen(!externalLinksOpen)}
            >
              <span>{mobileSecondMenuTitle || "Acceso a Portales Externos"}</span>
              <ExpandMoreIcon
                className={classNames(
                  "transition-transform duration-300",
                  externalLinksOpen && "rotate-180"
                )}
              />
            </button>
            <div
              className={classNames(
                "transition-all duration-600 ease-in-out overflow-hidden",
                externalLinksOpen ? "max-h-[400px] opacity-100" : "max-h-0 opacity-0"
              )}
            >
              <div className="grid grid-cols-2 gap-4 px-4 py-4">
                {isLoading && topLinksState.length === 0 ? (
                  <Spinner size={18} />
                ) : (
                  topLinksState.map((l) => (
                    <SmartLink key={l.label} href={l.href} className="text-verde-master-bright-500 hover:text-blanco transition-colors font-semibold" onClick={() => closeMobileMenu()}>
                      {l.label}
                    </SmartLink>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function HeaderError({ errorMsg, onRetry }: { errorMsg: string; onRetry: () => void }) {
  return (
    <div className="bg-verde-master-dark-500 py-4">
      <div className="max-w-content mx-auto px-4">
        <ErrorState title="Error al cargar el header" message={errorMsg} onRetry={onRetry} />
      </div>
    </div>
  );
}

function PreHeaderBar({
  preHeaderCollapsed,
  topLinksState,
  languagesState,
  locale,
  handleLanguageSelect,
  searchOpen,
  searchClosing,
  query,
  setQuery,
  searchPlaceholderState,
  searchPlaceholder,
  searchIconName,
  openSearch,
  closeSearch,
  submitSearch,
  searchButtonRef,
  searchContainerRef,
}: {
  preHeaderCollapsed: boolean;
  topLinksState: Array<{ label: string; href: string }>;
  languagesState: HeaderLanguage[];
  locale: string;
  handleLanguageSelect: (lang: HeaderLanguage) => void;
  searchOpen: boolean;
  searchClosing: boolean;
  query: string;
  setQuery: (v: string) => void;
  searchPlaceholderState: string | null;
  searchPlaceholder: string;
  searchIconName: string | null;
  openSearch: () => void;
  closeSearch: () => void;
  submitSearch: () => void;
  searchButtonRef: RefObject<HTMLButtonElement | null>;
  searchContainerRef: RefObject<HTMLDivElement | null>;
}) {
  return (
    <div
      className={classNames(
        "hidden lg:block overflow-hidden transition-all duration-500",
        preHeaderCollapsed ? "max-h-0 opacity-0 -translate-y-2" : "max-h-14 opacity-100 translate-y-0"
      )}
    >
      <div className="lg:flex items-center justify-between h-14 bg-verde-master-dark-500 text-verde-master-bright-500 text-xs">
        <div className="w-full max-w-content mx-auto px-4 py-2 lg:px-10 flex items-center justify-between">
          <nav className="flex items-center gap-6">
            {topLinksState.map((l) => (
              <SmartLink key={l.label} href={l.href} className="hover:text-blanco text-sm font-bold">
                {l.label}
              </SmartLink>
            ))}
          </nav>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <span className="flex items-center">
                {languagesState.map((lang, idx) => (
                  <span key={lang.value} className="flex items-center">
                    <button
                      type="button"
                      className={classNames(
                        "text-sm font-bold px-1 transition-colors cursor-pointer",
                        lang.value === locale
                          ? "text-blanco"
                          : "text-tono-grises-400 hover:text-verde-master-bright-500"
                      )}
                      onClick={() => handleLanguageSelect(lang)}
                    >
                      {lang.label}
                    </button>
                    {idx === 0 && languagesState.length > 1 && (
                      <span className="text-verde-master-bright-500 mx-1">|</span>
                    )}
                  </span>
                ))}
              </span>
            </div>
            <div className="relative flex items-center">
              {!searchOpen ? (
                <button
                  type="button"
                  aria-label="Buscar"
                  onClick={() => !searchOpen && openSearch()}
                  ref={searchButtonRef}
                  className="hover:bg-verde-master-bright-500 bg-blanco rounded-full p-2 transition-all cursor-pointer"
                >
                  <SearchDynIcon iconName={(searchIconName || 'search')} size={20} color="#002320" />
                </button>
              ) : (
                <div ref={searchContainerRef} className={classNames(
                  "flex items-center bg-blanco rounded-sm border-verde-master-bright-500 border-2 px-4 py-2 overflow-hidden",
                  searchClosing ? "animate-collapseSearch" : "animate-expandSearch"
                )}>
                  <input
                    className="bg-transparent outline-none px-2 text-sm text-verde-master-dark-900 placeholder:text-tono-grises-400"
                    style={{ width: '160px' }}
                    placeholder={searchPlaceholderState || searchPlaceholder}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") submitSearch();
                      if (e.key === "Escape") closeSearch();
                    }}
                    autoFocus
                  />
                  <button
                    type="button"
                    aria-label="Buscar"
                    onClick={submitSearch}
                    disabled={query.trim().length < 3}
                    className="cursor-pointer flex-shrink-0 p-1 hover:bg-tono-grises-100 rounded-full transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <SearchDynIcon iconName={(searchIconName || 'search')} size={20} color="#002320" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function HeaderLogo({ logoUrl }: { logoUrl: string | null }) {
  const src = logoUrl || "/imagotipos/tecmilenio/tecmilenio2.svg";
  return (
    <Link href="/" className="flex items-center gap-2">
      <Image
        src={src}
        alt="Tecmilenio"
        width={203}
        height={40}
        priority
        className="h-8 w-auto lg:h-10"
        fetchPriority="high"
      />
    </Link>
  );
}

function DesktopNav({
  navItemsState,
  openDropdown,
  closingDropdown,
  setOpenDropdown,
  setClosingDropdown,
  handleDropdownClick,
  dropdownRefs,
  closeTimeoutRef,
}: {
  navItemsState: NavItem[];
  openDropdown: number | null;
  closingDropdown: number | null;
  setOpenDropdown: (v: number | null) => void;
  setClosingDropdown: (v: number | null) => void;
  handleDropdownClick: (idx: number) => void;
  dropdownRefs: RefObject<Array<HTMLDivElement | null>>;
  closeTimeoutRef: RefObject<NodeJS.Timeout | null>;
}) {
  return (
    <nav className="flex items-stretch h-full">
      {navItemsState.map((item, idx) => {
        const hasChildren = !!item.children?.length;
        const open = openDropdown === idx;
        return (
          <div
            key={item.label}
            className="relative flex items-stretch"
            ref={(el) => {
              dropdownRefs.current[idx] = el;
            }}
            onMouseEnter={() => {
              if (!hasChildren) return;
              if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
              setClosingDropdown(null);
              setOpenDropdown(idx);
            }}
            onMouseLeave={() => {
              if (!hasChildren) return;
              setClosingDropdown(idx);
              setOpenDropdown(null);
              if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
              closeTimeoutRef.current = setTimeout(() => {
                setClosingDropdown(null);
              }, 400);
            }}
          >
            {hasChildren ? (
              <button
                type="button"
                className={classNames(
                  "cursor-pointer h-full px-3 flex items-center gap-1 transition-colors",
                  open
                    ? "bg-verde-master-bright-500 text-verde-master-dark-900"
                    : "text-blanco hover:bg-verde-master-medium-500"
                )}
                aria-haspopup={hasChildren ? "menu" : undefined}
                aria-expanded={open}
                onClick={() => handleDropdownClick(idx)}
              >
                <span className="text-base font-semibold">{item.label}</span>
                <ExpandMoreIcon
                  className={classNames(
                    "transition-transform duration-200",
                    open && "rotate-180"
                  )}
                  style={{ fontSize: 18 }}
                />
              </button>
            ) : (
              <SmartLink
                href={item.href || '#'}
                className={classNames(
                  "h-full px-3 flex items-center gap-1 transition-colors text-blanco hover:bg-verde-master-medium-500"
                )}
              >
                <span className="text-base font-semibold">{item.label}</span>
              </SmartLink>
            )}
            {hasChildren && (open || closingDropdown === idx) && (
              <div
                role="menu"
                className={classNames(
                  "absolute left-0 top-full min-w-72 bg-blanco shadow-xl z-[60] overflow-hidden",
                  open ? "animate-fadeIn" : "animate-fadeOut"
                )}
              >
                <ul className="py-2">
                  {item.children!.map((child) => (
                    <li key={child.label}>
                      <SmartLink
                        href={child.href}
                        className="block px-4 py-3 text-base font-semibold text-verde-master-dark-900 hover:bg-tono-grises-50 transition-colors duration-600"
                      >
                        {child.label}
                      </SmartLink>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}

function HeaderCta({
  ctaState,
  cta,
  segment,
  t,
}: {
  ctaState: HeaderCta | undefined;
  cta: HeaderProps['cta'];
  segment: HeaderSegment;
  t: (key: string) => string;
}) {
  if (!ctaState && !cta) return null;
  return (
    <div className="hidden lg:flex items-center gap-2">
      <Button
        variant="primary"
        size="medium"
        segment={segment}
        focus="primary-a-dark"
        href={(ctaState || cta)?.href}
        onClick={(ctaState || cta)?.onClick}
        iconRight={<ArrowRightDynIcon size={24} />}
      >
        {(ctaState || cta)?.label || t("cta")}
      </Button>
    </div>
  );
}

function MobileMenuButtons({
  mobileSearchOpen,
  mobileOpen,
  searchIconName,
  mobileSearchButtonRef,
  handleMobileSearchClick,
  handleMobileMenuClick,
}: {
  mobileSearchOpen: boolean;
  mobileOpen: boolean;
  searchIconName: string | null;
  mobileSearchButtonRef: RefObject<HTMLButtonElement | null>;
  handleMobileSearchClick: () => void;
  handleMobileMenuClick: () => void;
}) {
  return (
    <div className="lg:hidden flex items-center gap-4 relative">
      <button
        type="button"
        ref={mobileSearchButtonRef}
        className={classNames(
          "p-2 rounded-full bg-blanco hover:bg-verde-master-bright-500 transition-all duration-900 absolute right-14",
          mobileOpen || mobileSearchOpen
            ? "opacity-0 pointer-events-none translate-x-14"
            : "opacity-100 translate-x-0"
        )}
        aria-label="Abrir búsqueda"
        onClick={handleMobileSearchClick}
      >
        <SearchDynIcon iconName={(searchIconName || 'search')} size={24} color="#002320" />
      </button>
      <button
        type="button"
        className="p-2 rounded-full bg-verde-master-bright-500 hover:bg-blanco transition-all relative z-10"
        aria-label={mobileOpen || mobileSearchOpen ? "Cerrar menú" : "Abrir menú"}
        onClick={handleMobileMenuClick}
      >
        {mobileOpen || mobileSearchOpen ? (
          <CloseIcon style={{ fontSize: 24, color: '#002320' }} />
        ) : (
          <MenuIcon style={{ fontSize: 24, color: '#002320' }} />
        )}
      </button>
    </div>
  );
}

function MainBar({
  isGeneralSearchPage,
  logoUrl,
  navItemsState,
  openDropdown,
  closingDropdown,
  setOpenDropdown,
  setClosingDropdown,
  handleDropdownClick,
  dropdownRefs,
  closeTimeoutRef,
  ctaState,
  cta,
  segment,
  t,
  mobileSearchOpen,
  mobileOpen,
  searchIconName,
  mobileSearchButtonRef,
  handleMobileSearchClick,
  handleMobileMenuClick,
}: {
  isGeneralSearchPage: boolean;
  logoUrl: string | null;
  navItemsState: NavItem[];
  openDropdown: number | null;
  closingDropdown: number | null;
  setOpenDropdown: (v: number | null) => void;
  setClosingDropdown: (v: number | null) => void;
  handleDropdownClick: (idx: number) => void;
  dropdownRefs: RefObject<Array<HTMLDivElement | null>>;
  closeTimeoutRef: RefObject<NodeJS.Timeout | null>;
  ctaState: HeaderCta | undefined;
  cta: HeaderProps['cta'];
  segment: HeaderSegment;
  t: (key: string) => string;
  mobileSearchOpen: boolean;
  mobileOpen: boolean;
  searchIconName: string | null;
  mobileSearchButtonRef: RefObject<HTMLButtonElement | null>;
  handleMobileSearchClick: () => void;
  handleMobileMenuClick: () => void;
}) {
  return (
    <div
      className={
        isGeneralSearchPage
          ? "bg-verde-master-dark-500 lg:bg-verde-master-medium-500"
          : "bg-verde-master-dark-500 lg:bg-[rgba(0,35,32,0.5)] lg:backdrop-blur-[12px]"
      }
    >
      <div className="w-full max-w-content mx-auto px-4 lg:px-10 h-[72px] flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <HeaderLogo logoUrl={logoUrl} />
        </div>

        <div className="hidden lg:flex items-stretch h-full gap-0 flex-1 lg:justify-end">
          <DesktopNav
            navItemsState={navItemsState}
            openDropdown={openDropdown}
            closingDropdown={closingDropdown}
            setOpenDropdown={setOpenDropdown}
            setClosingDropdown={setClosingDropdown}
            handleDropdownClick={handleDropdownClick}
            dropdownRefs={dropdownRefs}
            closeTimeoutRef={closeTimeoutRef}
          />
        </div>

        <div className="flex items-center gap-2 lg:gap-3">
          <HeaderCta ctaState={ctaState} cta={cta} segment={segment} t={t} />
          <MobileMenuButtons
            mobileSearchOpen={mobileSearchOpen}
            mobileOpen={mobileOpen}
            searchIconName={searchIconName}
            mobileSearchButtonRef={mobileSearchButtonRef}
            handleMobileSearchClick={handleMobileSearchClick}
            handleMobileMenuClick={handleMobileMenuClick}
          />
        </div>
      </div>
    </div>
  );
}

export default function Header({
  topLinks = [], // eslint-disable-line @typescript-eslint/no-unused-vars
  navItems = [], // eslint-disable-line @typescript-eslint/no-unused-vars
  onLanguageChange,
  cta,
  onSearch,
  searchPlaceholder = "Busco",
  segment = "default",
  initialData,
}: HeaderProps) {
  const { locale, setLocale, t, ready } = useGeoLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  // Estado derivado del backend SIN fallback a props - solo mostrar cuando haya datos del servicio
  const [topLinksState, setTopLinksState] = useState<Array<{ label: string; href: string }>>([]);
  const [navItemsState, setNavItemsState] = useState<NavItem[]>([]);
  const [languagesState, setLanguagesState] = useState<Array<{ value: 'en' | 'es'; label: string }>>([]);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [searchIconName, setSearchIconName] = useState<string | null>(null);
  const [searchPlaceholderState, setSearchPlaceholderState] = useState<string | null>(null);
  const [ctaState, setCtaState] = useState<{ label: string; href?: string; onClick?: () => void } | undefined>(undefined);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [mobileMenuClosing, setMobileMenuClosing] = useState(false);
  const [mobileSearchClosing, setMobileSearchClosing] = useState(false);
  const mobileSearchContainerRef = useRef<HTMLDivElement | null>(null);
  const mobileSearchButtonRef = useRef<HTMLButtonElement | null>(null);
  const closeTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const searchCloseTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const mobileMenuCloseTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const mobileSearchCloseTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const dropdownRefs = useRef<Array<HTMLDivElement | null>>([]);
  const searchButtonRef = useRef<HTMLButtonElement | null>(null);
  const searchContainerRef = useRef<HTMLDivElement | null>(null);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchClosing, setSearchClosing] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<number | null>(null);
  const [closingDropdown, setClosingDropdown] = useState<number | null>(null);
  const [preHeaderCollapsed, setPreHeaderCollapsed] = useState(false);
  const [isGeneralSearchPage, setIsGeneralSearchPage] = useState(false);
  const [mobileSecondMenuTitle, setMobileSecondMenuTitle] = useState<string | null>(null);

  const onRetry = () => {
    setTopLinksState([]);
    setNavItemsState([]);
    setLanguagesState([]);
    setIsLoading(true);
    setErrorMsg(null);
  };

  const handleLanguageSelect = (lang: { value: 'en' | 'es'; label: string }) => {
    const loc = lang.value;
    persistLocale(loc);
    setLocale(loc);
    onLanguageChange?.(lang.label);
    try {
      window.location.href = buildLocaleTargetUrl(loc);
    } catch {
      router.refresh();
    }
  };

  const headerSetters: HeaderStateSetters = {
    setTopLinksState,
    setLanguagesState,
    setSearchIconName,
    setSearchPlaceholderState,
    setMobileSecondMenuTitle,
    setLogoUrl,
    setNavItemsState,
    setCtaState,
    setIsLoading,
  };
  const headerSettersRef = useRef(headerSetters);
  headerSettersRef.current = headerSetters;

  const didInitFromPropsRef = useRef(false);
  useEffect(() => {
    if (initialData && !didInitFromPropsRef.current) {
      applyHeaderData(initialData, headerSettersRef.current);
      didInitFromPropsRef.current = true;
    }
  }, [initialData]);

  useEffect(() => {
    const q = (searchParams?.get("q") || "").trim();
    if (q) setQuery(q);
  }, [searchParams]);

  const skipFirstFetchRef = useRef(Boolean(initialData));
  // Cargar datos del backend
  useEffect(() => {
    if (!ready) return;
    if (skipFirstFetchRef.current) {
      skipFirstFetchRef.current = false;
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        setIsLoading(true);
        setErrorMsg(null);
        const data = await getHeader(locale as 'en' | 'es');
        if (cancelled) return;
        applyHeaderData(data, headerSettersRef.current);
      } catch {
        if (!cancelled) {
          setErrorMsg('No pudimos cargar el header');
          setIsLoading(false);
        }
      }
    })();
    return () => { cancelled = true; };
  }, [locale, ready]);

  // actualizar lenguaje externo si se provee handler
  useEffect(() => {
    onLanguageChange?.(locale === "en" ? "English" : "Español");
  }, [locale, onLanguageChange]);

  // Manejar clic en búsqueda mobile
  const handleMobileSearchClick = () => {
    if (mobileSearchOpen) {
      // Cerrar búsqueda con animación
      setMobileSearchClosing(true);
      setMobileSearchOpen(false);
      setMobileSearchClosing(false);
    } else {
      // Abrir búsqueda, cerrar menú si está abierto
      if (mobileOpen) {
        setMobileMenuClosing(true);
        setMobileOpen(false);
        setMobileMenuClosing(false);
      }
      setMobileSearchOpen(true);
    }
  };

  // Manejar clic en menú hamburguesa mobile
  const handleMobileMenuClick = () => {
    if (mobileOpen || mobileSearchOpen) {
      // Cerrar todo con animación
      if (mobileOpen) {
        setMobileMenuClosing(true);
        mobileMenuCloseTimeoutRef.current = setTimeout(() => {
          setMobileOpen(false);
          setMobileMenuClosing(false);
        }, 500);
      }
      if (mobileSearchOpen) {
        setMobileSearchClosing(true);
        mobileSearchCloseTimeoutRef.current = setTimeout(() => {
          setMobileSearchOpen(false);
          setMobileSearchClosing(false);
        }, 500);
      }
    } else {
      // Abrir solo menú, cerrar búsqueda si está abierta
      if (mobileSearchOpen) {
        setMobileSearchClosing(true);
        mobileSearchCloseTimeoutRef.current = setTimeout(() => {
          setMobileSearchOpen(false);
          setMobileSearchClosing(false);
        }, 500);
      }
      setMobileOpen(true);
    }
  };

  const openSearch = () => setSearchOpen(true);
  const closeSearch = () => {
    setSearchClosing(true);
    searchCloseTimeoutRef.current = setTimeout(() => {
      setSearchOpen(false);
      setSearchClosing(false);
    }, 300);
  };

  // Cerrar búsqueda (desktop) al hacer clic fuera del buscador, pero NO al hacer clic en el ícono de la lupa
  useEffect(() => {
    if (!searchOpen) return;
    function onDocClick(e: MouseEvent) {
      const t = e.target as Node;
      if (searchContainerRef.current && searchContainerRef.current.contains(t)) return;
      if (searchButtonRef.current && searchButtonRef.current.contains(t)) return;
      closeSearch();
    }
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, [searchOpen]);

  // Cerrar búsqueda mobile al hacer clic fuera
  useEffect(() => {
    if (!mobileSearchOpen) return;
    function onDocClick(e: Event) {
      const t = e.target as Node;
      // No cerrar si se hace clic dentro del contenedor de búsqueda mobile
      if (mobileSearchContainerRef.current && mobileSearchContainerRef.current.contains(t)) return;
      // No cerrar si se hace clic en el botón de búsqueda mobile
      if (mobileSearchButtonRef.current && mobileSearchButtonRef.current.contains(t)) return;
      // Cerrar búsqueda mobile
      closeMobileSearch();
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("touchstart", onDocClick);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("touchstart", onDocClick);
    };
  }, [mobileSearchOpen]);

  // Función helper para cerrar menú mobile con animación
  const closeMobileMenu = () => {
    setMobileMenuClosing(true);
    mobileMenuCloseTimeoutRef.current = setTimeout(() => {
      setMobileOpen(false);
      setMobileMenuClosing(false);
    }, 500);
  };

  // Función helper para cerrar búsqueda mobile con animación
  const closeMobileSearch = () => {
    setMobileSearchClosing(true);
    mobileSearchCloseTimeoutRef.current = setTimeout(() => {
      setMobileSearchOpen(false);
      setMobileSearchClosing(false);
    }, 500);
  };

  const handleDropdownClick = (idx: number) => {
    if (openDropdown === idx) {
      // Cerrar el dropdown actual
      setClosingDropdown(idx);
      setOpenDropdown(null);
      closeTimeoutRef.current = setTimeout(() => {
        setClosingDropdown(null);
      }, 400); // Duración de la animación (0.9s)
    } else {
      // Cambiar de dropdown
      if (openDropdown !== null) {
        setClosingDropdown(openDropdown);
      }
      setOpenDropdown(idx);
      if (closeTimeoutRef.current) {
        clearTimeout(closeTimeoutRef.current);
      }
      closeTimeoutRef.current = setTimeout(() => {
        setClosingDropdown(null);
      }, 400);
    }
  };

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (openDropdown === null) return;
      const node = dropdownRefs.current[openDropdown];
      if (node && !node.contains(e.target as Node)) {
        setClosingDropdown(openDropdown);
        setOpenDropdown(null);
        closeTimeoutRef.current = setTimeout(() => {
          setClosingDropdown(null);
        }, 400);
      }
    }
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, [openDropdown]);

  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current) {
        clearTimeout(closeTimeoutRef.current);
      }
      if (searchCloseTimeoutRef.current) {
        clearTimeout(searchCloseTimeoutRef.current);
      }
      if (mobileMenuCloseTimeoutRef.current) {
        clearTimeout(mobileMenuCloseTimeoutRef.current);
      }
      if (mobileSearchCloseTimeoutRef.current) {
        clearTimeout(mobileSearchCloseTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const onTabsStickChange = (e: Event) => {
      const ce = e as CustomEvent<{ stuck: boolean }>;
      setPreHeaderCollapsed(Boolean(ce.detail?.stuck));
    };
    window.addEventListener("anchorTabsStickChange", onTabsStickChange);
    return () => {
      window.removeEventListener("anchorTabsStickChange", onTabsStickChange);
    };
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const update = () => {
      setIsGeneralSearchPage(document.documentElement.dataset.generalSearch === "1");
    };
    update();
    window.addEventListener("general-search-presence", update);
    return () => window.removeEventListener("general-search-presence", update);
  }, []);

  const submitSearch = () => {
    const q = (query || "").trim();
    if (q.length < 3) return;
    if (onSearch) {
      onSearch(q);
      return;
    }

    try {
      const path = typeof window !== "undefined" ? window.location.pathname : "/";
      const segments = path.split("/").filter(Boolean);
      const hasPrefix = segments[0] === "es" || segments[0] === "en";
      const loc = locale === "en" ? "en" : "es";
      const prefix = hasPrefix ? `/${segments[0]}` : `/${loc}`;
      const sp = new URLSearchParams();
      sp.set("q", q);
      router.push(`${prefix}/resultados-de-busqueda?${sp.toString()}`);
    } catch {
      router.push(`/resultados-de-busqueda?q=${encodeURIComponent(q)}`);
    }
  };

  return (
    <header className="w-full text-blanco shadow-md sticky top-0 z-50">
      {errorMsg ? (
        <HeaderError errorMsg={errorMsg} onRetry={onRetry} />
      ) : (
        <>
          <PreHeaderBar
            preHeaderCollapsed={preHeaderCollapsed}
            topLinksState={topLinksState}
            languagesState={languagesState}
            locale={locale}
            handleLanguageSelect={handleLanguageSelect}
            searchOpen={searchOpen}
            searchClosing={searchClosing}
            query={query}
            setQuery={setQuery}
            searchPlaceholderState={searchPlaceholderState}
            searchPlaceholder={searchPlaceholder}
            searchIconName={searchIconName}
            openSearch={openSearch}
            closeSearch={closeSearch}
            submitSearch={submitSearch}
            searchButtonRef={searchButtonRef}
            searchContainerRef={searchContainerRef}
          />

          <MainBar
            isGeneralSearchPage={isGeneralSearchPage}
            logoUrl={logoUrl}
            navItemsState={navItemsState}
            openDropdown={openDropdown}
            closingDropdown={closingDropdown}
            setOpenDropdown={setOpenDropdown}
            setClosingDropdown={setClosingDropdown}
            handleDropdownClick={handleDropdownClick}
            dropdownRefs={dropdownRefs}
            closeTimeoutRef={closeTimeoutRef}
            ctaState={ctaState}
            cta={cta}
            segment={segment}
            t={t}
            mobileSearchOpen={mobileSearchOpen}
            mobileOpen={mobileOpen}
            searchIconName={searchIconName}
            mobileSearchButtonRef={mobileSearchButtonRef}
            handleMobileSearchClick={handleMobileSearchClick}
            handleMobileMenuClick={handleMobileMenuClick}
          />

      <MobileSearchPanel
        mobileSearchOpen={mobileSearchOpen}
        mobileSearchClosing={mobileSearchClosing}
        query={query}
        setQuery={setQuery}
        searchPlaceholderState={searchPlaceholderState}
        searchPlaceholder={searchPlaceholder}
        t={t}
        searchIconName={searchIconName}
        submitSearch={submitSearch}
        closeMobileSearch={closeMobileSearch}
        segment={segment}
      />

      <MobileMenuPanel
        mobileOpen={mobileOpen}
        mobileMenuClosing={mobileMenuClosing}
        isLoading={isLoading}
        navItemsState={navItemsState}
        languagesState={languagesState}
        locale={locale}
        topLinksState={topLinksState}
        ctaState={ctaState}
        cta={cta}
        segment={segment}
        mobileSecondMenuTitle={mobileSecondMenuTitle}
        t={t}
        handleLanguageSelect={handleLanguageSelect}
        closeMobileMenu={closeMobileMenu}
      />
        </>
      )}
    </header>
  );
}
