"use client";

import { useEffect, useMemo, useState, type ComponentProps } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useGeoLocale } from "@/lib/i18n/useGeoLocale";
import { getContentPage, type ContentType } from "@/services/contentPage";
import HeroProgram from "@/services/components/HeroProgram";
import AnchorMenu from "@/components/AnchorMenu";
import Slider from "@/components/Slider";
import DynamicSlider from "@/components/DynamicSlider";
import VerticalStack from "@/components/layout/VerticalStack";
import { processSlider } from "@/helpers/sliderProcessor";
import { processContentViewCampus } from "@/helpers/dynamicSliderProcessor";
import { buildAccordionSection, buildSimpleSection, processAnchorMenuSections } from "@/helpers/anchorMenuProcessor";
import PreFooter from "@/components/PreFooter";
import LinksGroup from "@/components/LinksGroup";
import HeroSkeleton from "@/components/skeleton/HeroSkeleton";
import AnchorMenuSkeleton from "@/components/skeleton/AnchorMenuSkeleton";
import Banner from "@/components/Banner";
import { processCardsGroup } from "@/helpers/cardsGroupProcessor";
import { Breadcrumb } from "@/components/ui";
import GeneralSearch from "@/components/GeneralSearch";
import HomeSearchForm from "@/components/HomeSearchForm";
import ProgramSearch from "@/components/ProgramSearch";
import CampusSearch from "@/components/CampusSearch";
import PressRedirectSearchForm from "@/components/PressRedirectSearchForm";
import RedirectToCampusForm from "@/components/RedirectToCampusForm";
import FaqSearchForm from "@/components/FaqSearchForm";
import PlanningForm from "@/components/PlanningForm";
import QuoteCalculatorForm from "@/components/QuoteCalculatorForm";
import CardModuleInfo from "@/components/CardModuleInfo";
import Accordion from "@/components/Accordion";
import StudyFormatAccordion from "@/components/StudyFormatAccordion";
import Numeralia from "@/components/Numeralia";
import GeneralGallery from "@/components/GeneralGallery";
import { processGeneralGallery } from "@/helpers/generalGalleryProcessor";
import { renderFaqAccordion } from "@/helpers/faqAccordionProcessor";
import { processMenuAnclaConfig } from "@/helpers/anchorMenuProcessor";
import Carousel from "@/components/Carousel";
import { buildCarouselProps } from "@/helpers/carouselProcessor";
import ProgramsAccordionClient from "@/components/ProgramsAccordionClient";
import { renderTabsPanel } from "@/helpers/tabsPanelProcessor";
import Contact from "@/components/Contact";
import Meeting from "@/components/Meeting";
import Maps from "@/components/Maps";
import HeroNotFound from "@/components/HeroNotFound";
import { renderFaqCategory } from "@/helpers/faqCategoryProcessor";
import { renderEmbeddedForm } from "@/helpers/embeddedFormProcessor";
import { renderDownloadableTabs } from "@/helpers/downloadableTabsProcessor";

type UnknownRecord = Record<string, unknown>;

const isRecord = (v: unknown): v is UnknownRecord => Boolean(v) && typeof v === 'object';

const getField = (obj: UnknownRecord | undefined, key: string): unknown => {
  return obj ? obj[key] : undefined;
};

const getFieldData = (obj: UnknownRecord | undefined, key: string): unknown[] => {
  const field = getField(obj, key);
  if (!isRecord(field)) return [];
  const data = field.data;
  return Array.isArray(data) ? (data as unknown[]) : [];
};

const getFirstValue = (field: unknown): string | undefined => {
  if (!isRecord(field)) return undefined;
  const arr = field.data;
  if (!Array.isArray(arr) || !arr[0] || !isRecord(arr[0])) return undefined;
  const v = (arr[0] as UnknownRecord).value;
  return typeof v === 'string' ? v : undefined;
};

const getFirstAddressLine1 = (field: unknown): string | undefined => {
  if (!isRecord(field)) return undefined;
  const arr = field.data;
  if (!Array.isArray(arr) || !arr[0] || !isRecord(arr[0])) return undefined;
  const v = (arr[0] as UnknownRecord).address_line1;
  return typeof v === 'string' ? v : undefined;
};

const getFirstGeo = (field: unknown): { lat: number; lng: number } | undefined => {
  if (!isRecord(field)) return undefined;
  const arr = field.data;
  if (!Array.isArray(arr) || !arr[0] || !isRecord(arr[0])) return undefined;
  const lat = (arr[0] as UnknownRecord).latitude;
  const lng = (arr[0] as UnknownRecord).longitude;
  if (typeof lat !== 'number' || typeof lng !== 'number') return undefined;
  return { lat, lng };
};

const toAbsoluteUrl = (uri?: string): string | undefined => {
  if (!uri) return undefined;
  const base = (process.env.NEXT_PUBLIC_SERVER_URL || "").replace(/\/$/, "");
  const path = uri.startsWith("/") ? uri : `/${uri}`;
  return base ? `${base}${path}` : path;
};

type ContentEntry = {
  bundle?: string;
  id?: string | number;
  display_mode?: string;
  data?: UnknownRecord;
};

export default function ContentPageRenderer({ title, lang, type = 'tecmilenio_page', prefetchedNode }: { title: string; lang?: "en" | "es"; type?: ContentType; prefetchedNode?: unknown }) {
  const { locale } = useGeoLocale();
  const finalLang = (lang || (locale === "en" ? "en" : "es")) as "en" | "es";
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [node, setNode] = useState<unknown | null>(prefetchedNode ?? null);

  const nodeTitle = useMemo(() => {
    const nodeObj = isRecord(node) ? (node as UnknownRecord) : {};
    return typeof nodeObj.node_title === 'string' ? nodeObj.node_title : undefined;
  }, [node]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (!nodeTitle) return;
    document.title = nodeTitle;
  }, [nodeTitle]);

  useEffect(() => {
    if (prefetchedNode) return; // skip fetch if server provided
    let cancelled = false;
    (async () => {
      try {
        const fetched = await getContentPage({ title, lang: finalLang, type });
        if (cancelled) return;
        setNode(Array.isArray(fetched) && fetched.length > 0 ? fetched[0] : null);
      } catch {
        if (!cancelled) setNode(null);
      }
    })();
    return () => { cancelled = true; };
  }, [title, finalLang, type, prefetchedNode]);

  if (!node) return <>
    <HeroSkeleton />
    <AnchorMenuSkeleton />
  </>;

  const nodeObj = isRecord(node) ? (node as UnknownRecord) : {};
  const data = isRecord(nodeObj.data) ? (nodeObj.data as UnknownRecord) : {};
  const fieldHero = getField(data, 'field_hero');
  const fieldContent = getField(data, 'field_content_page') ?? getField(data, 'field_contenido');

  const fieldContentObj = isRecord(fieldContent) ? (fieldContent as UnknownRecord) : undefined;
  const rawContentItems = Array.isArray(fieldContentObj?.data) ? (fieldContentObj!.data as unknown[]) : [];
  const contentItems: ContentEntry[] = rawContentItems.filter((e): e is ContentEntry => isRecord(e));

  const sections = processAnchorMenuSections(contentItems);
  const menuAnclaConfig = processMenuAnclaConfig(contentItems);
  const cardsGroupNode = null;
  const shouldRenderHero = Boolean(fieldHero) || type === 'campus';
  const shouldRenderAnchorMenu = Boolean(menuAnclaConfig) && sections.length > 0;
  const shouldHideBreadcrumb = contentItems.some((entry) => {
    if (!entry || typeof entry !== 'object') return false;
    if (entry.bundle !== 'search_form') return false;
    const f = entry.data || {};
    const displayMode = entry.display_mode;
    const legacyTipo = getFirstValue(getField(f, 'field_tipo_de_busqueda'));
    const mode = typeof displayMode === 'string' && displayMode.length > 0 ? displayMode : legacyTipo;
    return !mode || mode === 'general_search_form' || mode === 'general';
  });
  const hideBreadcrumb = type === 'home' || type === 'error_page' || shouldHideBreadcrumb;

  const faqQuery = (searchParams?.get('q') || '').trim();

  const faqUiCopy = (() => {
    const faqEntry = contentItems.find((entry) => {
      if (!entry || typeof entry !== 'object') return false;
      if (entry.bundle !== 'search_form') return false;
      const f = entry.data || {};
      const legacyTipo = getFirstValue(getField(f, 'field_tipo_de_busqueda'));
      const displayMode = entry.display_mode;
      const mode = typeof displayMode === 'string' && displayMode.length > 0 ? displayMode : legacyTipo;
      return mode === 'freq_questions_search_form';
    });

    const f = faqEntry?.data || {};
    const foundNumberMessage = getFirstValue(getField(f, 'field_found_number_message'));
    const noResultsText = getFirstValue(getField(f, 'field_no_results_text'));

    const clearArr = getFieldData(f, 'field_clear_filters_button') as Array<{ data?: UnknownRecord }>;
    const clearData = clearArr[0]?.data || {};
    const clearResultsText = getFirstValue(getField(clearData, 'field_texto_de_link'));
    const restartText = getFirstValue(getField(clearData, 'field_alt_text'));

    return {
      foundNumberMessage,
      noResultsText,
      clearResultsText,
      restartText,
    };
  })();

  const clearFaqQuery = () => {
    const sp = new URLSearchParams(searchParams?.toString() || '');
    sp.delete('q');
    const next = `${pathname || ''}${sp.toString() ? `?${sp.toString()}` : ''}`;
    router.push(next, { scroll: false });
  };

const bundleRenderers: Record<string, (entry: ContentEntry, idx: number) => React.ReactNode | null> = {
  'accordion': (entry: ContentEntry, idx: number) => {

              const faqAcc = renderFaqAccordion({
                entry,
                idx,
                query: faqQuery,
                onClear: clearFaqQuery,
                foundNumberMessage: faqUiCopy.foundNumberMessage,
                noResultsText: faqUiCopy.noResultsText,
                clearResultsText: faqUiCopy.clearResultsText,
                restartText: faqUiCopy.restartText,
              });
              if (faqAcc) return faqAcc;

              if (entry.display_mode === 'study_format_acordion') {
                return (
                  <StudyFormatAccordion
                    key={entry.id ?? `study-format-accordion-${idx}`}
                    entry={entry as unknown as Record<string, unknown>}
                  />
                );
              }

              const section = buildAccordionSection(entry, idx);
              if (!section) return null;
              const isSubAccordion = getFirstValue(getField(entry.data, 'field_is_sub_acordeon')) === '1';
              const isInterculturalStyle = getFirstValue(getField(entry.data, 'field_intercultural_style')) === '1';
              const redirFromAccordionArr = getFieldData(entry.data, 'field_redirection_link') as Array<{ data?: UnknownRecord }>;
              const tagsOrCardsArr = getFieldData(entry.data, 'field_tags_or_cards');
              const firstCardsGroup = tagsOrCardsArr.find((x) => isRecord(x) && x.bundle === 'cards_group');
              const firstCardsGroupData = isRecord(firstCardsGroup) && isRecord(firstCardsGroup.data) ? (firstCardsGroup.data as UnknownRecord) : undefined;
              const redirFromCardsGroupArr = getFieldData(firstCardsGroupData, 'field_redirection_link') as Array<{ data?: UnknownRecord }>;

              const redirArr = redirFromCardsGroupArr.length > 0 ? redirFromCardsGroupArr : redirFromAccordionArr;
              const redirData = redirArr[0]?.data || {};
              const redirectionLink = redirArr.length
                ? {
                    text: getFirstValue(getField(redirData, 'field_texto_de_link')),
                    href: getFirstValue(getField(redirData, 'field_url')),
                  }
                : undefined;
              const redirectionLinkProp = redirectionLink?.text && redirectionLink?.href
                ? { text: String(redirectionLink.text), href: String(redirectionLink.href) }
                : undefined;
              return (
                <Accordion
                  key={entry.id ?? `accordion-${idx}`}
                  section={section}
                  redirectionLink={redirectionLinkProp}
                  isSubAccordion={!redirectionLinkProp && isSubAccordion}
                  interculturalStyle={isInterculturalStyle}
                />
              );
            
  },
  'search_form': (entry: ContentEntry, idx: number) => {

              const f = entry.data || {};
              const legacyTipo = getFirstValue(getField(f, 'field_tipo_de_busqueda'));
              const displayMode = entry.display_mode;
              const mode = typeof displayMode === 'string' && displayMode.length > 0 ? displayMode : legacyTipo;

              const h1Text = getFirstValue(getField(f, 'field_h1'));
              const titleText = getFirstValue(getField(f, 'field_titulo_slide'));
              const descriptionText = getFirstValue(getField(f, 'field_description_search'));
              const placeholder1 = getFirstValue(getField(f, 'field_placeholder_1'));
              const fieldMessage1 = getFirstValue(getField(f, 'field_message_1'));
              const placeholder2 = getFirstValue(getField(f, 'field_placeholder_2'));
              const placeholder3 = getFirstValue(getField(f, 'field_placeholder_3'));
              const placeholder4 = getFirstValue(getField(f, 'field_placeholder_4'));
              const placeholder5 = getFirstValue(getField(f, 'field_placeholder_5'));
              const placeholder6 = getFirstValue(getField(f, 'field_placeholder_6'));
              const placeholder7 = getFirstValue(getField(f, 'field_placeholder_7'));
              const placeholder8 = getFirstValue(getField(f, 'field_placeholder_8'));
              const noResultsText = getFirstValue(getField(f, 'field_no_results_text'));
              const noFiltersMessage = getFirstValue(getField(f, 'field_no_filters_message'));
              const foundNumberMessage = getFirstValue(getField(f, 'field_found_number_message'));
              const filterTitle = getFirstValue(getField(f, 'field_filter_title'));
              const confirmationMessages = getFieldData(f, 'field_confirmation_message') as Array<{first: string, second: string}>;
              const contactInformation = getFirstValue(getField(f, 'field_contact_information'));

              const btnArr = getFieldData(f, 'field_search_button') as Array<{ data?: UnknownRecord }>;
              const btnData = btnArr[0]?.data || {};
              const btnText = getFirstValue(getField(btnData, 'field_texto_de_link'));
              const btnIcon = getFirstValue(getField(btnData, 'field_icono'));
              const btnHref = getFirstValue(getField(btnData, 'field_url'));

              const clearArr = getFieldData(f, 'field_clear_filters_button') as Array<{ data?: UnknownRecord }>;
              const clearData = clearArr[0]?.data || {};
              const clearText = getFirstValue(getField(clearData, 'field_texto_de_link'));
              const clearAriaLabel = getFirstValue(getField(clearData, 'field_alt_text'));
              const clearIcon = getFirstValue(getField(clearData, 'field_icono'));

              if (!mode || mode === 'general_search_form' || mode === 'general') {
                return (
                  <GeneralSearch
                    key={entry.id ?? `search-form-${idx}`}
                    lang={finalLang}
                    hiddenH1Text={h1Text}
                    title={titleText}
                    placeholder={placeholder1}
                    offerTypePlaceholder={placeholder2}
                    programTypePlaceholder={placeholder3}
                    estadoPlaceholder={placeholder4}
                    campusPlaceholder={placeholder5}
                    resultTypePlaceholder={placeholder6}
                    contentTypePlaceholder={placeholder7}
                    datePlaceholder={placeholder8}
                    clearFiltersText={clearText}
                    clearFiltersAriaLabel={clearAriaLabel}
                    clearFiltersIconName={clearIcon}
                    searchButtonText={btnText}
                    searchButtonIconName={btnIcon}
                    noResultsText={noResultsText}
                    foundNumberMessage={foundNumberMessage}
                    noFiltersMessage={noFiltersMessage}
                    filterTitle={filterTitle}
                  />
                );
              }

              if (mode === 'programs_search_form' || mode === 'programa') {
                return (
                  <ProgramSearch
                    key={entry.id ?? `search-form-${idx}`}
                    lang={finalLang}
                    title={titleText}
                    campusPlaceholder={placeholder1}
                    schoolDisabledText={placeholder2}
                    searchButtonText={btnText}
                    noResultsText={noResultsText}
                  />
                );
              }

              if (mode === 'campus_search_form' || mode === 'campus') {
                return (
                  <CampusSearch
                    key={entry.id ?? `search-form-${idx}`}
                    lang={finalLang}
                    title={titleText}
                    regionPlaceholder={placeholder1}
                    estadoDisabledText={placeholder2}
                    espacioPlaceholder={placeholder3}
                    searchButtonText={btnText}
                    noResultsText={noResultsText}
                  />
                );
              }

              if (mode === 'redirect_to_general_form' || mode === 'prensa_redirect') {
                return (
                  <PressRedirectSearchForm
                    key={entry.id ?? `search-form-${idx}`}
                    lang={finalLang}
                    title={titleText}
                    descriptionHtml={descriptionText}
                    datePlaceholder={placeholder1}
                    contentTypePlaceholder={placeholder2}
                    keywordPlaceholder={placeholder3}
                    searchButtonText={btnText}
                    searchButtonIconName={btnIcon}
                    searchButtonHref={btnHref}
                    clearText={clearText}
                    clearAriaLabel={clearAriaLabel}
                    clearIconName={clearIcon}
                  />
                );
              }

              if (mode === 'redirect_to_compus_form') {
                const viewAllArr = getFieldData(f, 'field_link_multiuso') as Array<{ data?: UnknownRecord }>;
                const viewAllData = viewAllArr[0]?.data || {};
                const viewAllText = getFirstValue(getField(viewAllData, 'field_texto_de_link'));
                const viewAllIcon = getFirstValue(getField(viewAllData, 'field_icono'));
                const viewAllHref = getFirstValue(getField(viewAllData, 'field_url'));

                return (
                  <RedirectToCampusForm
                    key={entry.id ?? `search-form-${idx}`}
                    lang={finalLang}
                    title={titleText}
                    descriptionHtml={descriptionText}
                    regionPlaceholder={placeholder1}
                    estadoPlaceholder={placeholder2}
                    searchButtonText={btnText}
                    searchButtonIconName={btnIcon}
                    searchButtonHref={btnHref}
                    viewAllText={viewAllText}
                    viewAllIconName={viewAllIcon}
                    viewAllHref={viewAllHref}
                  />
                );
              }

              if (mode === 'home_search_form') {
                return (
                  <HomeSearchForm
                    key={entry.id ?? `search-form-${idx}`}
                    lang={finalLang}
                    title={titleText}
                    placeholder1={placeholder1}
                    placeholder2={placeholder2}
                    placeholder3={placeholder3}
                    buttonText={btnText}
                    buttonHref={btnHref}
                    buttonIconName={btnIcon}
                  />
                );
              }

              if (mode === 'freq_questions_search_form') {
                return (
                  <FaqSearchForm
                    key={entry.id ?? `search-form-${idx}`}
                    placeholder={placeholder1}
                    buttonText={btnText}
                  />
                );
              }

              if (mode === 'planning_form') {
                const contactArr = getFieldData(f, 'field_contact_button') as Array<{ data?: UnknownRecord }>;
                const contactData = contactArr[0]?.data || {};
                const contactText = getFirstValue(getField(contactData, 'field_texto_de_link'));
                const contactIconName = getFirstValue(getField(contactData, 'field_icono'));
                const contactHref = getFirstValue(getField(contactData, 'field_url'));

                return (
                  <PlanningForm
                    key={entry.id ?? `search-form-${idx}`}
                    lang={finalLang}
                    hiddenH1Text={h1Text}
                    title={titleText}
                    descriptionHtml={descriptionText}
                    nivelPlaceholder={placeholder1}
                    programPlaceholder={placeholder2}
                    campusPlaceholder={placeholder3}
                    periodPlaceholder={placeholder4}
                    emailPlaceholder={placeholder5}
                    successMessage={confirmationMessages[0]?.first}
                    errorMessage={confirmationMessages[0]?.second}
                    contactInformation={contactInformation}
                    contactText={contactText}
                    contactIconName={contactIconName}
                    contactHref={contactHref}
                  />
                );
              }

              if (mode === 'quote_form') {
                const contactArr = getFieldData(f, 'field_contact_button') as Array<{ data?: UnknownRecord }>;
                const contactData = contactArr[0]?.data || {};
                const contactText = getFirstValue(getField(contactData, 'field_texto_de_link'));
                const contactIconName = getFirstValue(getField(contactData, 'field_icono'));
                const contactHref = getFirstValue(getField(contactData, 'field_url'));

                return (
                  <QuoteCalculatorForm
                    key={entry.id ?? `search-form-${idx}`}
                    lang={finalLang}
                    hiddenH1Text={h1Text}
                    title={titleText}
                    descriptionHtml={descriptionText}
                    nivelPlaceholder={placeholder1}
                    materiaPlaceholder={placeholder2}
                    materiaErrorMessage={fieldMessage1}
                    emailPlaceholder={placeholder3}
                    successMessage={confirmationMessages[0]?.first}
                    errorMessage={confirmationMessages[0]?.second}
                    contactInformation={contactInformation}
                    contactText={contactText}
                    contactIconName={contactIconName}
                    contactHref={contactHref}
                  />
                );
              }

              return null;
            
  },
  'slider': (entry: ContentEntry, idx: number) => {

              const processed = processSlider(entry);
              if (!processed) return null;
              const sectionMeta = buildSimpleSection(entry, idx);
              return (
                <section id={sectionMeta?.id} className="w-full" key={processed.id}>
                  {processed.variant === 'testimonials' ? (
                    <Slider
                      variant="testimonials"
                      items={processed.items}
                      sectionTitle={processed.title}
                      autoPlay={false}
                      autoPlayMs={6000}
                    />
                  ) : (
                    <Slider
                      variant="campus"
                      items={processed.items}
                      sectionTitle={processed.title}
                      principalButtonText={processed.principalButtonText}
                      principalButtonHref={processed.principalButtonHref}
                      principalButtonIcon={processed.principalButtonIcon}
                      autoPlay={false}
                      autoPlayMs={6000}
                    />
                  )}
                </section>
              );
            
  },
  'content_view': (entry: ContentEntry, idx: number) => {

              const sectionMeta = buildSimpleSection(entry, idx);

              if (entry.display_mode === 'freq_questions_category_view') {
                return renderFaqCategory(entry, idx);
              }

              if (entry.display_mode === 'downloadable_tabs') {
                return renderDownloadableTabs(entry, idx);
              }

              if (entry.display_mode === 'acordeon_de_programas') {
                const sectionId = sectionMeta?.id || `acordeon-de-programas-${idx}`;
                return (
                  <section className="w-full" key={entry.id ?? `content-view-acordeon-${idx}`}>
                    <ProgramsAccordionClient entry={entry as UnknownRecord} idx={idx} sectionId={sectionId} lang={finalLang} />
                  </section>
                );
              }

              const processed = processContentViewCampus(entry);
              if (!processed) return null;
              return (
                <section id={sectionMeta?.id} className="w-full" key={`content-view-${processed.id}`}>
                  <DynamicSlider
                    variant="campus"
                    items={processed.items}
                    sectionTitle={processed.title}
                    principalButtonText={processed.principalButtonText}
                    principalButtonHref={processed.principalButtonHref}
                    principalButtonIcon={processed.principalButtonIcon}
                    autoPlay={false}
                    autoPlayMs={6000}
                  />
                </section>
              );
            
  },
  'embedded_form': (entry: ContentEntry, idx: number) => {

              return renderEmbeddedForm(entry, idx);
            
  },
  'galeria_general': (entry: ContentEntry, idx: number) => {

              const processed = processGeneralGallery(entry);
              if (!processed) return null;
              return (
                <GeneralGallery
                  key={entry.id ?? `gallery-${idx}`}
                  title={processed.title}
                  topRow={processed.topRow}
                  bottomRow={processed.bottomRow}
                />
              );
            
  },
  'carrusel': (entry: ContentEntry, idx: number) => {

              const carouselProps = buildCarouselProps(entry);
              return carouselProps ? (
                <section className="w-full" key={entry.id ?? `carrusel-${idx}`}>
                  <Carousel {...carouselProps} />
                </section>
              ) : null;
            
  },
  'links_group': (entry: ContentEntry, idx: number) => {

              return <LinksGroup key={entry.id ?? `links-${idx}`} payload={entry as unknown as ComponentProps<typeof LinksGroup>['payload']} />;
            
  },
  'banner': (entry: ContentEntry, idx: number) => {

              return <section className="w-full" key={entry.id ?? `banner-${idx}`}><Banner payload={entry as unknown} /></section>;
            
  },
  'tabs_group': (entry: ContentEntry, idx: number) => {

              const rendered = renderTabsPanel(entry);
              return rendered ? <section className="w-full" key={entry.id ?? `tabs-group-${idx}`}>{rendered}</section> : null;
            
  },
  'cards_group': (entry: ContentEntry, idx: number) => {

              const processed = processCardsGroup(entry);
              const sectionMeta = buildSimpleSection(entry, idx);
              return processed ? <section id={sectionMeta?.id} className="w-full" key={entry.id ?? `cards-${idx}`}>{processed}</section> : null;
            
  },
  'numeralia': (entry: ContentEntry, idx: number) => {

              return <section className="w-full" key={entry.id ?? `numeralia-${idx}`}><Numeralia payload={entry as unknown as ComponentProps<typeof Numeralia>['payload']} /></section>;
            
  },
  'card': (entry: ContentEntry, idx: number) => {

              if (entry.display_mode === 'error_card') {
                const cd = entry.data || {};
                const heroTitle = getFirstValue(getField(cd, 'field_title_card'));
                const descriptionHtml = getFirstValue(getField(cd, 'field_description_card'));

                const imageField = getField(cd, 'field_image');
                const imageData = isRecord(imageField) ? imageField.data : undefined;
                const firstKey = imageData && typeof imageData === 'object' ? Object.keys(imageData as object)[0] : undefined;
                const file = (() => {
                  if (!firstKey || !imageData || typeof imageData !== 'object') return undefined;
                  const rec = imageData as Record<string, unknown>;
                  const first = rec[firstKey];
                  if (!isRecord(first)) return undefined;
                  const f = (first as UnknownRecord).file;
                  return isRecord(f) ? (f as UnknownRecord) : undefined;
                })();
                const imageSrc = toAbsoluteUrl(typeof file?.uri === 'string' ? (file.uri as string) : undefined);
                const imageAlt = typeof file?.alt === 'string' ? (file.alt as string) : undefined;

                const backArr = getFieldData(cd, 'field_link_secundario') as Array<{ data?: UnknownRecord }>;
                const backData = backArr[0]?.data || {};
                const backText = getFirstValue(getField(backData, 'field_texto_de_link'));
                const backAriaLabel = getFirstValue(getField(backData, 'field_alt_text'));
                const backIconName = getFirstValue(getField(backData, 'field_icono'));

                const ctaArr = getFieldData(cd, 'field_link_card') as Array<{ data?: UnknownRecord }>;
                const ctaData = ctaArr[0]?.data || {};
                const ctaText = getFirstValue(getField(ctaData, 'field_texto_de_link'));
                const ctaHref = getFirstValue(getField(ctaData, 'field_url'));
                const ctaIconName = getFirstValue(getField(ctaData, 'field_icono'));

                return (
                  <HeroNotFound
                    key={entry.id ?? `card-${idx}`}
                    title={heroTitle}
                    descriptionHtml={descriptionHtml}
                    imageSrc={imageSrc}
                    imageAlt={imageAlt}
                    backText={backText}
                    backAriaLabel={backAriaLabel}
                    backIconName={backIconName}
                    primaryCtaText={ctaText}
                    primaryCtaHref={ctaHref}
                    primaryCtaIconName={ctaIconName}
                  />
                );
              }

              return <section className="w-full" key={entry.id ?? `card-${idx}`}><CardModuleInfo payload={entry as unknown} /></section>;
            
  },
  'contact_section': (entry: ContentEntry, idx: number) => {

              return <Contact key={entry.id ?? `contact-${idx}`} payload={entry as unknown} />;
            
  },
  'meeting_secction': (entry: ContentEntry, idx: number) => {

              return <Meeting key={entry.id ?? `meeting-${idx}`} payload={entry as unknown} />;
            
  },
  'mapa': (entry: ContentEntry, idx: number) => {

              const f = entry.data || {};
              const sectionMeta = buildSimpleSection(entry, idx);

              const sectionTitle = getFirstValue(getField(f, 'field_title_section'));
              const addressFromBlock = getFirstAddressLine1(getField(f, 'field_direccion'));
              const addressFromNode = getFirstAddressLine1(getField(data, 'field_direccion'));
              const locationMetadata = addressFromBlock || addressFromNode;

              const coords = getFirstGeo(getField(f, 'field_coordenadas'));
              if (!coords) return null;

              const principalButtonText = getFirstValue(getField(f, 'field_texto_de_link'));
              const principalButtonIcon = getFirstValue(getField(f, 'field_icono'));

              return (
                <section id={sectionMeta?.id} className="w-full" key={entry.id ?? `mapa-${idx}`}>
                  <Maps
                    sectionTitle={sectionTitle}
                    principalButtonText={principalButtonText}
                    principalButtonIcon={principalButtonIcon}
                    locationTitle={nodeTitle || title}
                    locationMetadata={locationMetadata}
                    lat={coords.lat}
                    lng={coords.lng}
                  />
                </section>
              );
            
  },
};

const renderContentItem = (entry: ContentEntry, idx: number): React.ReactNode | null => {
  if (!entry || typeof entry !== 'object') return null;
  if (!entry.bundle || entry.bundle === 'prefooter') return null;
  const bundle = entry.bundle;
  const renderer = bundleRenderers[bundle];
  return renderer ? renderer(entry, idx) : null;
};

  return (
    <>
      {shouldRenderHero && <HeroProgram title={title} lang={finalLang} type={type} prefetchedNode={node as unknown} />}

      {/* Breadcrumb solo si NO hay AnchorMenu */}
      {!shouldRenderAnchorMenu && !hideBreadcrumb && <Breadcrumb />}

      {shouldRenderAnchorMenu && (
        <AnchorMenu
          sections={sections}
          className="w-full"
          topInfoSection={cardsGroupNode}
          showBreadcrumb={!hideBreadcrumb}
          backgroundColor={menuAnclaConfig?.backgroundColor}
        />
      )}

      {contentItems.length > 0 && (
        <VerticalStack>
          {contentItems.map((entry: ContentEntry, idx: number) => renderContentItem(entry, idx))}
        </VerticalStack>
      )}
      <PreFooter contentItems={contentItems} />
    </>
  );
}
