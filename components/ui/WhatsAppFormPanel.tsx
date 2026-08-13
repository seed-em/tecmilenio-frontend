'use client';

import { useEffect, useState } from 'react';
import CloseIcon from '@mui/icons-material/Close';

interface ParsedConfig {
  htmlContent: string;
  externalScripts: { src: string; charset?: string }[];
  inlineScripts: string[];
  styles: string[];
}

const ALLOWED_SCRIPT_HOSTS = new Set([
  "js.hsforms.net",
  "forms.hsforms.com",
  "forms-na1.hsforms.com",
  "forms-eu1.hsforms.com",
  "static.hsappstatic.net",
  "static.hsforms.net",
  "js.usemessages.com",
  "widget.usemessages.com",
]);

const isAllowedExternalScriptSrc = (src: string): boolean => {
  try {
    const url = src.startsWith("//") ? new URL(`https:${src}`) : new URL(src);
    return ALLOWED_SCRIPT_HOSTS.has(url.host);
  } catch {
    return false;
  }
};

const parseConfigHtml = (html: string): ParsedConfig => {
  const temp = document.createElement('div');
  temp.innerHTML = html;
  const externalScripts: { src: string; charset?: string }[] = [];
  const inlineScripts: string[] = [];
  const styles: string[] = [];

  temp.querySelectorAll('style').forEach((el) => {
    const css = el.textContent?.trim();
    if (css) styles.push(css);
    el.remove();
  });

  temp.querySelectorAll('script').forEach((el) => {
    const src = el.getAttribute('src');
    const content = el.textContent?.trim();
    if (src) {
      externalScripts.push({ src, charset: el.getAttribute('charset') ?? undefined });
    } else if (content) {
      inlineScripts.push(content);
    }
    el.remove();
  });

  return { htmlContent: temp.innerHTML, externalScripts, inlineScripts, styles };
};

const loadExternalScript = (src: string, charset?: string): Promise<void> =>
  new Promise((resolve) => {
    const normalized = src.replace(/^https?:/, '');
    const exists = Array.from(document.scripts).some(
      (s) => s.src.replace(/^https?:/, '') === normalized,
    );
    if (exists) {
      resolve();
      return;
    }
    const el = document.createElement('script');
    el.src = src.startsWith('//') ? `https:${src}` : src;
    if (charset) el.charset = charset;
    el.onload = () => resolve();
    el.onerror = () => resolve();
    document.head.appendChild(el);
  });

export interface WhatsAppFormPanelProps {
  isOpen: boolean;
  onClose: () => void;
  configHtml: string;
  title?: string;
  description?: string;
}

export default function WhatsAppFormPanel({ isOpen, onClose, configHtml, title, description }: WhatsAppFormPanelProps) {
  const [parsed, setParsed] = useState<ParsedConfig | null>(null);

  useEffect(() => {
    if (!configHtml) return;
    setParsed(parseConfigHtml(configHtml));
  }, [configHtml]);

  useEffect(() => {
    if (!parsed) return;

    if (!isOpen) {
      const formTarget = document.getElementById('hubspot-form');
      if (formTarget) formTarget.innerHTML = '';
      return;
    }

    let cancelled = false;

    parsed.styles.forEach((css) => {
      if (
        Array.from(document.head.querySelectorAll('style[data-hsf]')).some(
          (s) => s.textContent === css,
        )
      )
        return;
      const style = document.createElement('style');
      style.dataset.hsf = '1';
      style.textContent = css;
      document.head.appendChild(style);
    });

    const allowedExternalScripts = parsed.externalScripts.filter((s) => isAllowedExternalScriptSrc(s.src));
    Promise.all(allowedExternalScripts.map((s) => loadExternalScript(s.src, s.charset))).then(
      () => {
        if (cancelled) return;
        parsed.inlineScripts.forEach((code) => {
          try {
            const script = document.createElement('script');
            script.type = 'text/javascript';
            script.text = code;
            document.body.appendChild(script);
            script.remove();
          } catch (err) {
            console.error('[WhatsAppFormPanel] Script error:', err);
          }
        });
      },
    );

    return () => {
      cancelled = true;
    };
  }, [isOpen, parsed]);

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-[1040] bg-black/40 transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      {/* Panel: desliza desde abajo en mobile, desde la derecha en desktop */}
      <div
        className={`fixed bottom-0 right-0 z-[1050] flex flex-col shadow-2xl overflow-hidden
          w-full md:w-[420px] md:right-14
          rounded-tl-2xl rounded-tr-2xl md:rounded-tr-none
          transition-all duration-500 ease-out
          ${isOpen
            ? 'translate-y-0 md:translate-x-0 opacity-100 pointer-events-auto'
            : 'translate-y-full md:translate-x-full md:translate-y-0 opacity-0 pointer-events-none'
          }`}
        style={{ maxHeight: '85dvh' }}
      >
        {/* Header */}
        <div className="bg-verde-master-dark-500 px-5 py-4 flex items-start justify-between gap-3 flex-shrink-0">
          <div>
            <p className="text-white font-bold text-base leading-tight">
              {title}
            </p>
            <p className="text-white/80 text-sm mt-1 leading-snug">
              {(description || '')
                .split(/\r?\n/)
                .map((line, idx, arr) => (
                  <span key={`wa-desc-${idx}`}>
                    {line}
                    {idx < arr.length - 1 ? <br /> : null}
                  </span>
                ))}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:text-white/70 transition-colors flex-shrink-0 cursor-pointer"
            aria-label="Cerrar"
          >
            <CloseIcon style={{ fontSize: 22 }} />
          </button>
        </div>

        {/* Cuerpo del formulario */}
        {parsed && (
          <div
            className="bg-white overflow-y-auto flex-1"
            dangerouslySetInnerHTML={{ __html: parsed.htmlContent }}
          />
        )}
      </div>
    </>
  );
}
