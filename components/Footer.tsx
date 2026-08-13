"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import { ErrorState } from "./ui";
import { getFooter } from "@/services/footer";
import { getIcon } from "@/utils/icons";
import { useGeoLocale } from "@/lib/i18n/useGeoLocale";
import SmartLink from "@/helpers/SmartLink";
// Skeleton desactivado temporalmente

export type FooterLink = { label: string; href: string };

export interface FooterProps {
  logo?: { src?: string; alt?: string };
  phone?: string;
  email?: string;
  addressLines?: string[];
  privacyLinks?: Array<FooterLink>;
  accessLinks?: Array<FooterLink>;
  interestLinks?: Array<FooterLink>;
  social?: {
    facebook?: string;
    instagram?: string;
    twitter?: string; // X/Twitter
    youtube?: string;
  };
  initialData?: import("@/services/footer").FooterData;
}

type FooterData = import("@/services/footer").FooterData;

type FooterStateSetters = {
  setLogoUrl: (v: string | null) => void;
  setLogoAlt: (v: string) => void;
  setSocialLinks: (v: Array<{ icon: string; url: string }>) => void;
  setPhoneState: (v: { label: string; text: string; url: string } | null) => void;
  setEmailState: (v: { label: string; text: string; url: string } | null) => void;
  setAddressHtml: (v: string | null) => void;
  setPrivacyLinksState: (v: Array<{ label: string; href: string }>) => void;
  setAccessTitle: (v: string) => void;
  setAccessLinksState: (v: Array<{ label: string; href: string; icon?: string }>) => void;
  setInterestTitle: (v: string) => void;
  setInterestLinksState: (v: Array<{ label: string; href: string; icon?: string }>) => void;
  setIsLoading: (v: boolean) => void;
};

const buildLogoUrl = (uri?: string): string | null => {
  if (!uri) return null;
  const base = process.env.NEXT_PUBLIC_SERVER_URL || "";
  const baseClean = base.endsWith("/") ? base.slice(0, -1) : base;
  const path = uri.startsWith("/") ? uri : `/${uri}`;
  return `${baseClean}${path}`;
};

const applyFooterData = (data: FooterData, setters: FooterStateSetters): void => {
  const logo = buildLogoUrl(data.siteLogo?.uri);
  if (logo) {
    setters.setLogoUrl(logo);
    setters.setLogoAlt(data.siteLogo?.alt || "Tecmilenio");
  }
  setters.setSocialLinks(data.social);
  setters.setPhoneState(data.phone);
  setters.setEmailState(data.email);
  setters.setAddressHtml(data.addressHtml);
  setters.setPrivacyLinksState(data.privacyLinks.map((l) => ({ label: l.text, href: l.url })));
  setters.setAccessTitle(data.col1Title || "");
  setters.setAccessLinksState(data.col1Links.map((l) => ({ label: l.text, href: l.url, icon: l.icon })));
  setters.setInterestTitle(data.col2Title || "");
  setters.setInterestLinksState(data.col2Links.map((l) => ({ label: l.text, href: l.url, icon: l.icon })));
  setters.setIsLoading(false);
};

// Helper para obtener el tamaño del icono (X necesita 21px, otros 26px)
const getIconSize = (iconName: string, defaultSize = 26): number => {
  const normalizedIcon = iconName.toLowerCase().trim();
  if (normalizedIcon === "x" || normalizedIcon === "line-md:twitter-x" || normalizedIcon === "simple-icons:x") {
    return 21;
  }
  return defaultSize;
};

const LinkIcon = ({
  icon,
  style,
  className,
}: {
  icon: string | undefined;
  style: React.CSSProperties;
  className?: string;
}) => {
  const Icon = getIcon(icon || "arrow-top-right");
  return <Icon className={className} style={style} />;
};

function FooterSocialLinks({
  links,
  className,
  linkClassName,
}: {
  links: Array<{ icon: string; url: string }>;
  className?: string;
  linkClassName?: string;
}) {
  return (
    <div className={className}>
      {links.map((s) => {
        const Icon = getIcon(s.icon);
        const iconSize = getIconSize(s.icon, 26);
        return (
          <SmartLink key={s.icon + s.url} href={s.url} aria-label={s.icon} className={linkClassName}>
            <Icon style={{ fontSize: iconSize }} />
          </SmartLink>
        );
      })}
    </div>
  );
}

function FooterContactInfo({
  phoneState,
  emailState,
  addressHtml,
  privacyLinksState,
  labelClassName,
  valueClassName,
  addressClassName,
}: {
  phoneState: { label: string; text: string; url: string } | null;
  emailState: { label: string; text: string; url: string } | null;
  addressHtml: string | null;
  privacyLinksState: Array<FooterLink>;
  labelClassName: string;
  valueClassName: string;
  addressClassName: string;
}) {
  return (
    <div className="space-y-6 text-sm">
      <div className="flex items-start gap-3">
        <div>
          <div className={labelClassName} style={{ fontFamily: 'var(--font-mulish)' }}>{phoneState?.label}</div>
          <div className={valueClassName}>
            {phoneState ? (
              <Link href={phoneState.url}>{phoneState.text}</Link>
            ) : null}
          </div>
        </div>
      </div>
      <div className="flex items-start gap-3">
        <div>
          <div className={labelClassName} style={{ fontFamily: 'var(--font-mulish)' }}>{emailState?.label || ""}</div>
          <div className={valueClassName}>
            {emailState ? (
              <Link href={emailState.url}>{emailState.text}</Link>
            ) : null}
          </div>
        </div>
      </div>
      <div className={`not-italic leading-relaxed text-white ${addressClassName}`} style={{ fontFamily: 'var(--font-mulish)' }} dangerouslySetInnerHTML={{ __html: addressHtml || '' }} />

      <ul className="space-y-2 pt-2">
        {privacyLinksState.map((l) => (
          <li key={l.label}>
            <SmartLink href={l.href} className="text-white hover:text-verde-master-bright-600 font-semibold">
              {l.label}
            </SmartLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

function FooterDesktopLinkColumn({
  title,
  links,
}: {
  title?: string;
  links: Array<{ label: string; href: string; icon?: string }>;
}) {
  if (links.length === 0) return null;
  return (
    <div>
      {title ? <h3 className="!text-[22px] font-bold mb-6">{title}</h3> : null}
      <ul className="space-y-6">
        {links.map((l) => (
          <li key={l.label}>
            <SmartLink
              href={l.href}
              className="group inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-verde-master-bright-600 transition-colors"
            >
              <LinkIcon
                icon={l.icon}
                className="group-hover:opacity-100"
                style={{ fontSize: 24, transform: 'rotate(-45deg)' }}
              />
              {l.label}
            </SmartLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

function FooterMobileAccordion({
  title,
  links,
  open,
  setOpen,
  id,
}: {
  title: string;
  links: Array<{ label: string; href: string; icon?: string }>;
  open: boolean;
  setOpen: (v: boolean) => void;
  id: string;
}) {
  if (links.length === 0) return null;
  return (
    <div className="border-t border-verde-master-bright-600 pt-3 mb-0">
      <button
        type="button"
        className="w-full px-2 py-3 flex items-center justify-between text-left font-semibold"
        aria-controls={id}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span>{title}</span>
        <ExpandMoreIcon className={open ? "rotate-180 transition-transform" : "transition-transform"} />
      </button>
      <div
        id={id}
        className={`${open ? "animate-mobileSlideDown pointer-events-auto" : "animate-mobileSlideUp pointer-events-none"} overflow-hidden`}
      >
        <ul className="py-2 space-y-1">
          {links.map((l) => (
            <li key={l.label} className="flex items-center">
              <LinkIcon
                icon={l.icon}
                style={{ fontSize: 18, transform: 'rotate(-45deg)', marginRight: 8 }}
              />
              <SmartLink
                href={l.href}
                className="block py-2 text-white hover:text-blanco font-medium text-sm"
              >
                {l.label}
              </SmartLink>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function FooterDesktop({
  logoUrl,
  logoAlt,
  socialLinks,
  phoneState,
  emailState,
  addressHtml,
  privacyLinksState,
  accessTitle,
  accessLinksState,
  interestTitle,
  interestLinksState,
}: {
  logoUrl: string | null;
  logoAlt: string;
  socialLinks: Array<{ icon: string; url: string }>;
  phoneState: { label: string; text: string; url: string } | null;
  emailState: { label: string; text: string; url: string } | null;
  addressHtml: string | null;
  privacyLinksState: Array<FooterLink>;
  accessTitle: string;
  accessLinksState: Array<{ label: string; href: string; icon?: string }>;
  interestTitle: string;
  interestLinksState: Array<{ label: string; href: string; icon?: string }>;
}) {
  return (
    <div className="hidden lg:block">
      <div className="mb-12">
        <Image
          src={logoUrl || "/imagotipos/tecmilenio/tecmilenio2.svg"}
          alt={logoAlt}
          width={203}
          height={40}
          className="h-10 w-auto"
          priority={false}
        />
      </div>

      <div className="flex gap-12">
        <div className="col-span-5 flex flex-col gap-6">
          <FooterSocialLinks
            links={socialLinks}
            className="flex items-center gap-6 text-white"
            linkClassName="hover:text-verde-master-bright-600"
          />
          <FooterContactInfo
            phoneState={phoneState}
            emailState={emailState}
            addressHtml={addressHtml}
            privacyLinksState={privacyLinksState}
            labelClassName="text-white text-base"
            valueClassName="text-xl font-bold"
            addressClassName="text-base"
          />
        </div>

        <div className="col-span-7 grid grid-cols-2 gap-12 border-l border-verde-master-bright-600 pl-12">
          <FooterDesktopLinkColumn title={accessTitle} links={accessLinksState} />
          <FooterDesktopLinkColumn title={interestTitle} links={interestLinksState} />
        </div>
      </div>
    </div>
  );
}

function FooterMobile({
  logoUrl,
  logoAlt,
  socialLinks,
  phoneState,
  emailState,
  addressHtml,
  privacyLinksState,
  accessTitle,
  accessLinksState,
  interestTitle,
  interestLinksState,
  openAccess,
  setOpenAccess,
  openInterest,
  setOpenInterest,
}: {
  logoUrl: string | null;
  logoAlt: string;
  socialLinks: Array<{ icon: string; url: string }>;
  phoneState: { label: string; text: string; url: string } | null;
  emailState: { label: string; text: string; url: string } | null;
  addressHtml: string | null;
  privacyLinksState: Array<FooterLink>;
  accessTitle: string;
  accessLinksState: Array<{ label: string; href: string; icon?: string }>;
  interestTitle: string;
  interestLinksState: Array<{ label: string; href: string; icon?: string }>;
  openAccess: boolean;
  setOpenAccess: (v: boolean) => void;
  openInterest: boolean;
  setOpenInterest: (v: boolean) => void;
}) {
  return (
    <div className="lg:hidden space-y-8">
      <div className="flex items-center gap-3">
        <Image
          src={logoUrl || "/imagotipos/tecmilenio/tecmilenio2.svg"}
          alt={logoAlt}
          width={160}
          height={32}
          className="h-8 w-auto"
        />
      </div>

      <FooterSocialLinks
        links={socialLinks}
        className="flex items-center gap-4 text-verde-master-bright-500 mb-6"
        linkClassName="text-blanco"
      />

      <FooterContactInfo
        phoneState={phoneState}
        emailState={emailState}
        addressHtml={addressHtml}
        privacyLinksState={privacyLinksState}
        labelClassName="text-white text-sm"
        valueClassName="text-lg font-bold text-blanco text-base"
        addressClassName="text-sm"
      />

      <FooterMobileAccordion
        title={accessTitle}
        links={accessLinksState}
        open={openAccess}
        setOpen={setOpenAccess}
        id="footer-acc-access"
      />

      <FooterMobileAccordion
        title={interestTitle}
        links={interestLinksState}
        open={openInterest}
        setOpen={setOpenInterest}
        id="footer-acc-interest"
      />
    </div>
  );
}

export default function Footer({
  initialData,
}: FooterProps) {
  const { locale } = useGeoLocale();
  const [, setIsLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [retryCounter, setRetryCounter] = useState<number>(0); // Para forzar re-fetch
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [logoAlt, setLogoAlt] = useState<string>("Tecmilenio");
  const [socialLinks, setSocialLinks] = useState<Array<{ icon: string; url: string }>>([]);
  const [phoneState, setPhoneState] = useState<{ label: string; text: string; url: string } | null>(null);
  const [emailState, setEmailState] = useState<{ label: string; text: string; url: string } | null>(null);
  const [addressHtml, setAddressHtml] = useState<string | null>(null);
  const [privacyLinksState, setPrivacyLinksState] = useState<Array<{ label: string; href: string }>>([]);
  const [accessTitle, setAccessTitle] = useState<string>("");
  const [accessLinksState, setAccessLinksState] = useState<Array<{ label: string; href: string; icon?: string }>>([]);
  const [interestTitle, setInterestTitle] = useState<string>("");
  const [interestLinksState, setInterestLinksState] = useState<Array<{ label: string; href: string; icon?: string }>>([]);
  const [openAccess, setOpenAccess] = useState(false);
  const [openInterest, setOpenInterest] = useState(false);

  const footerSetters: FooterStateSetters = {
    setLogoUrl,
    setLogoAlt,
    setSocialLinks,
    setPhoneState,
    setEmailState,
    setAddressHtml,
    setPrivacyLinksState,
    setAccessTitle,
    setAccessLinksState,
    setInterestTitle,
    setInterestLinksState,
    setIsLoading,
  };
  const footerSettersRef = useRef(footerSetters);
  footerSettersRef.current = footerSetters;

  // Hidratar desde SSR initialData
  const didInitFromPropsRef = useRef(false);
  useEffect(() => {
    if (initialData && !didInitFromPropsRef.current) {
      applyFooterData(initialData, footerSettersRef.current);
      didInitFromPropsRef.current = true;
    }
  }, [initialData]);

  const skipFirstFetchRef = useRef(Boolean(initialData));
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (skipFirstFetchRef.current) {
        skipFirstFetchRef.current = false;
        return;
      }
      try {
        setIsLoading(true);
        setErrorMsg(null);
        const data = await getFooter(locale as 'en' | 'es');
        if (cancelled) return;
        applyFooterData(data, footerSettersRef.current);
      } catch {
        if (!cancelled) {
          setErrorMsg("No pudimos cargar el footer");
          setIsLoading(false);
        }
      }
    })();
    return () => { cancelled = true; };
  }, [locale, retryCounter]);

  const scrollToTop = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const onRetry = () => {
    setSocialLinks([]);
    setPhoneState(null);
    setEmailState(null);
    setAddressHtml(null);
    setPrivacyLinksState([]);
    setAccessLinksState([]);
    setInterestLinksState([]);
    setLogoUrl(null);
    setIsLoading(true);
    setErrorMsg(null);
    setRetryCounter((prev) => prev + 1);
  };

  return (
    <footer className="w-full bg-verde-master-medium-500 text-blanco">
      <div className="w-full max-w-content mx-auto px-4 md:px-10 py-8 md:py-12 relative">
        {/* Botón scroll-to-top */}
        <button
          type="button"
          aria-label="Volver arriba"
          onClick={scrollToTop}
          className="absolute cursor-pointer right-8 lg:right-[92px] -top-5 lg:-top-6 z-10 w-10 h-10 lg:w-12 lg:h-12 rounded-full bg-verde-master-bright-600 text-verde-master-dark-500 flex items-center justify-center shadow-md hover:scale-105 transition-transform"
        >
          <ArrowUpwardIcon style={{ fontSize: 24 }} />
        </button>

        {/* Error global del footer */}
        {errorMsg ? (
        <div className="py-6">
          <ErrorState title="Error al cargar el footer" message={errorMsg} onRetry={onRetry} />
        </div>
      ) : (
        <>
          <FooterDesktop
            logoUrl={logoUrl}
            logoAlt={logoAlt}
            socialLinks={socialLinks}
            phoneState={phoneState}
            emailState={emailState}
            addressHtml={addressHtml}
            privacyLinksState={privacyLinksState}
            accessTitle={accessTitle}
            accessLinksState={accessLinksState}
            interestTitle={interestTitle}
            interestLinksState={interestLinksState}
          />
          <FooterMobile
            logoUrl={logoUrl}
            logoAlt={logoAlt}
            socialLinks={socialLinks}
            phoneState={phoneState}
            emailState={emailState}
            addressHtml={addressHtml}
            privacyLinksState={privacyLinksState}
            accessTitle={accessTitle}
            accessLinksState={accessLinksState}
            interestTitle={interestTitle}
            interestLinksState={interestLinksState}
            openAccess={openAccess}
            setOpenAccess={setOpenAccess}
            openInterest={openInterest}
            setOpenInterest={setOpenInterest}
          />
        </>
      )}
      </div>
    </footer>
  );
}
