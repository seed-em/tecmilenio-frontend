"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import CloseIcon from "@mui/icons-material/Close";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { Button, Tags } from "@/components/ui";
import { addTargetBlankToExternalLinks, wrapTablesWithScroll } from "@/helpers/htmlContent";

export type FaqItem = {
  id: string;
  categoryId: string;
  categoryLabel: string;
  question: string;
  answerHtml: string;
  tags?: string[];
  accordionActions?: {
    primary?: { text: string; href: string };
    secondary?: { text: string; href: string };
  };
};

function normalize(s: string): string {
  return (s || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function countOccurrences(haystack: string, needle: string): number {
  const h = haystack || "";
  const n = needle.trim();
  if (!n) return 0;
  const re = new RegExp(escapeRegExp(n), "gi");
  return (h.match(re) || []).length;
}

function highlightHtmlSafe(html: string, q: string): string {
  const term = q.trim();
  if (!term) return html;
  if (typeof window === "undefined") return html;

  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(String(html || ""), "text/html");
    const escaped = escapeRegExp(term);
    const re = new RegExp(escaped, "gi");

    const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
    const textNodes: Text[] = [];
    let node = walker.nextNode();
    while (node) {
      if (node.nodeType === Node.TEXT_NODE) textNodes.push(node as Text);
      node = walker.nextNode();
    }

    textNodes.forEach((t) => {
      const v = t.nodeValue || "";
      if (!v || !re.test(v)) return;

      const frag = doc.createDocumentFragment();
      let last = 0;
      v.replace(re, (match, offset) => {
        const idx = typeof offset === "number" ? offset : v.toLowerCase().indexOf(String(match).toLowerCase(), last);
        if (idx > last) frag.appendChild(doc.createTextNode(v.slice(last, idx)));
        const span = doc.createElement("span");
        span.className = "bg-verde-master-bright-500 font-extrabold";
        span.textContent = v.slice(idx, idx + match.length);
        frag.appendChild(span);
        last = idx + match.length;
        return match;
      });
      if (last < v.length) frag.appendChild(doc.createTextNode(v.slice(last)));
      t.parentNode?.replaceChild(frag, t);
    });

    return doc.body.innerHTML;
  } catch {
    return html;
  }
}

function highlightTextParts(text: string, q: string): Array<string | { k: string; v: string }> {
  const term = q.trim();
  if (!term) return [text];
  const re = new RegExp(`(${escapeRegExp(term)})`, "gi");
  const parts = text.split(re);
  if (parts.length <= 1) return [text];
  return parts.map((p, idx) => (idx % 2 === 1 ? { k: `hl-${idx}`, v: p } : p));
}

export default function FaqResultsAccordion({
  items,
  query,
  className = "",
  onClear,
  foundNumberMessage,
  noResultsText,
  clearResultsText,
  restartText,
}: {
  items: FaqItem[];
  query: string;
  className?: string;
  onClear: () => void;
  foundNumberMessage?: string;
  noResultsText?: string;
  clearResultsText?: string;
  restartText?: string;
}) {
  const qNorm = normalize(query);

  const filtered = useMemo(() => {
    if (!qNorm) return items;
    return items.filter((it) => {
      const inQ = normalize(it.question).includes(qNorm);
      const inA = normalize(it.answerHtml).includes(qNorm);
      const inCat = normalize(it.categoryLabel).includes(qNorm);
      return inQ || inA || inCat;
    });
  }, [items, qNorm]);

  const hasAppliedQuery = Boolean(query.trim());
  const resultsCount = useMemo(() => {
    if (!qNorm) return filtered.length;

    const categorySeen = new Map<string, string>();
    let total = 0;

    filtered.forEach((it) => {
      if (!categorySeen.has(it.categoryId)) categorySeen.set(it.categoryId, it.categoryLabel);
      total += countOccurrences(normalize(it.question), qNorm);
      total += countOccurrences(normalize(it.answerHtml), qNorm);
    });

    categorySeen.forEach((label) => {
      total += countOccurrences(normalize(label), qNorm);
    });

    return total;
  }, [filtered, qNorm]);
  const showEmpty = hasAppliedQuery && resultsCount === 0;
  const showHeader = hasAppliedQuery;

  const [openId, setOpenId] = useState<string | null>(null);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  const groups = useMemo(() => {
    const map = new Map<
      string,
      {
        id: string;
        label: string;
        faqs: FaqItem[];
        actions?: { primary?: { text: string; href: string }; secondary?: { text: string; href: string } };
      }
    >();
    filtered.forEach((it) => {
      const g =
        map.get(it.categoryId) ||
        ({
          id: it.categoryId,
          label: it.categoryLabel,
          faqs: [],
          actions: undefined,
        } as {
          id: string;
          label: string;
          faqs: FaqItem[];
          actions?: { primary?: { text: string; href: string }; secondary?: { text: string; href: string } };
        });
      g.faqs.push(it);

      if (it.accordionActions) {
        g.actions = {
          primary: g.actions?.primary ?? it.accordionActions.primary,
          secondary: g.actions?.secondary ?? it.accordionActions.secondary,
        };
      }
      map.set(it.categoryId, g);
    });
    return Array.from(map.values());
  }, [filtered]);

  const faqGroups = useMemo(() => {
    return groups.map((g) => ({
      id: g.id,
      label: g.label,
      faqs: g.faqs,
      actions: g.actions,
    }));
  }, [groups]);

  const didInitOpenRef = useRef(false);
  useEffect(() => {
    if (didInitOpenRef.current) return;
    if (faqGroups.length === 0) return;
    didInitOpenRef.current = true;
    setOpenId(faqGroups[0].id);
  }, [faqGroups]);

  return (
    <div className={`w-full max-w-content mx-auto lg:px-10 ${className}`.trim()}>
      {showHeader ? (
        <div className="flex items-center justify-between mb-6 px-4 lg:px-0">
          <div className="text-verde-master-dark-500 lg:text-[20px]" style={{ fontFamily: "var(--font-mulish)" }}>
            <strong>{resultsCount}</strong> {foundNumberMessage || "resultados encontrados"}
          </div>
          <Button
            variant="primary"
            segment="view-more-alt"
            size="medium"
            focus="secondary-b"
            onClick={onClear}
            iconRight={<CloseIcon style={{ fontSize: 22 }} />}
            className="gap-3"
            textClassName="!px-0 !py-0 !bg-transparent !shadow-none font-bold"
            iconCircleClassName="!border-3 !bg-transparent"
          >
            {showEmpty ? restartText : clearResultsText}
          </Button>
        </div>
      ) : null}

      {showEmpty ? (
        <div className="my-6 flex justify-center">
          <p className="text-tono-grises-500 font-bold lg:text-[40px] text-center">
            {noResultsText || (
              <>
                No hay resultados encontrados. 
                <br />
                Intenta de nuevo.
              </>
            )}
          </p>
        </div>
      ) : (
        <div className="bg-blanco">
          {faqGroups.map((g) => {
            const effectiveOpen = openId === g.id;

            return (
              <div
                key={g.id}
                id={g.id}
                className={
                  `border-t-4 transition-all duration-300 ` +
                  (effectiveOpen ? "border-verde-master-medium-500" : "border-verde-master-dark-900")
                }
              >
                <div className={effectiveOpen ? "relative bg-tono-grises-50" : "relative"}>
                  <button
                    type="button"
                    onClick={() => toggleItem(g.id)}
                    className="w-full cursor-pointer px-4 lg:px-8 py-6 lg:py-6 pr-20 text-left transition-all duration-200"
                    aria-expanded={effectiveOpen}
                    aria-controls={`content-${g.id}`}
                  >
                    <h4 className="text-verde-master-dark-500 text-[28px] lg:text-[32px] font-extrabold">
                      {highlightTextParts(g.label, query).map((p, i) =>
                        typeof p === "string" ? (
                          <span key={`cat-${g.id}-${i}`}>{p}</span>
                        ) : (
                          <span key={p.k} className="bg-verde-master-bright-500 font-extrabold">
                            {p.v}
                          </span>
                        )
                      )}
                    </h4>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleItem(g.id)}
                    className={
                      "absolute top-1/2 -translate-y-1/2 cursor-pointer right-6 lg:right-8 flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center border-3 transition-all duration-300 " +
                      (effectiveOpen
                        ? "bg-verde-master-medium-500 border-verde-master-medium-500 text-blanco"
                        : "bg-blanco border-verde-master-dark-500 text-verde-master-dark-500")
                    }
                    aria-label={effectiveOpen ? "Cerrar" : "Abrir"}
                  >
                    <ArrowDownwardIcon
                      className={
                        "text-[28px] transition-transform duration-500 ease-in-out " +
                        (effectiveOpen ? "rotate-180" : "rotate-0")
                      }
                    />
                  </button>
                </div>

                <div
                  id={`content-${g.id}`}
                  className={
                    "transition-all duration-500 ease-in-out overflow-hidden " +
                    (effectiveOpen ? "max-h-[5000px] opacity-100" : "max-h-0 opacity-0 pointer-events-none")
                  }
                  aria-hidden={!effectiveOpen}
                >
                  <div className="bg-tono-grises-50 px-6 lg:px-[104px] pt-[6px] pb-10 rounded-br-[56px]">
                    <div className="flex flex-col gap-10">
                      {g.faqs.map((faq) => (
                        <div key={faq.id} className="flex flex-col gap-3">
                          <h6 className="text-verde-master-dark-500 font-extrabold">
                            {highlightTextParts(faq.question, query).map((p, i) =>
                              typeof p === "string" ? (
                                <span key={`t-${faq.id}-${i}`}>{p}</span>
                              ) : (
                                <span key={p.k} className="bg-verde-master-bright-500 font-extrabold">
                                  {p.v}
                                </span>
                              )
                            )}
                          </h6>

                          <div
                            className="text-verde-master-dark-500 prose text-base lg:text-lg tecmi-link-light tecmi-accordion-desc"
                            style={{ fontFamily: "var(--font-mulish)" }}
                            dangerouslySetInnerHTML={{
                              __html: addTargetBlankToExternalLinks(
                                wrapTablesWithScroll(highlightHtmlSafe(faq.answerHtml, query))
                              ),
                            }}
                          />

                          {faq.tags && faq.tags.length > 0 ? (
                            <Tags items={faq.tags} className="pt-2" />
                          ) : null}
                        </div>
                      ))}
                    </div>

                    {(() => {
                      const actions = [
                        g.actions?.primary?.href ? { kind: "primary" as const, ...g.actions.primary } : null,
                        g.actions?.secondary?.href ? { kind: "secondary" as const, ...g.actions.secondary } : null,
                      ].filter(Boolean) as Array<{ kind: "primary" | "secondary"; text: string; href: string }>;

                      if (actions.length === 0) return null;
                      const hasTwo = actions.length === 2;

                      return (
                        <div className="pt-10 flex flex-col lg:flex-row gap-4 justify-start items-start">
                          {actions.map((a, actionIdx) => {
                            const useSecondaryStyle = hasTwo && actionIdx === 1;

                            return useSecondaryStyle ? (
                              <Button
                                key={`${g.id}-action-${actionIdx}`}
                                href={a.href}
                                variant="primary"
                                segment="view-more-alt"
                                size="medium"
                                focus="secondary-b"
                                iconRight={<ArrowForwardIcon style={{ fontSize: 24 }} />}
                                className="gap-5 pl-5"
                                textClassName="!px-0 !bg-transparent !shadow-none font-bold py-3"
                                iconCircleClassName="!border-3 !bg-transparent w-12 h-12"
                              >
                                {a.text}
                              </Button>
                            ) : (
                              <Button
                                key={`${g.id}-action-${actionIdx}`}
                                href={a.href}
                                variant="primary"
                                segment="professional"
                                size="medium"
                                iconRight={<ArrowForwardIcon style={{ fontSize: 24 }} />}
                                iconCircleClassName="w-12 h-12"
                              >
                                {a.text}
                              </Button>
                            );
                          })}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
