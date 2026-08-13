import { type AnchorMenuSection } from "@/components/AnchorMenu";
import { ColumnsScroller, type ColumnItem, Button, Tags, TabsNested, Accordion, SafeHtml, type PrimaryTabItem, type SecondaryTabItem } from "@/components/ui";
import CardsGroupDefault, { type CardsGroupCard } from "@/components/cards-group/CardsGroupDefault";
import type { AccordionItem } from "@/components/ui";
import { getIcon } from "@/utils/icons";
import Image from 'next/image';

// Utilidad para extraer texto plano del primer item de un campo tipo string/text/text_long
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

const getFieldDisplayMode = (obj: UnknownRecord | undefined, key: string): string | undefined => {
  const field = getField(obj, key);
  if (!isRecord(field)) return undefined;
  const dm = field.display_mode;
  return typeof dm === 'string' ? dm : undefined;
};

const getFirstScalarValue = (field: unknown): string | number | boolean | undefined => {
  if (!isRecord(field)) return undefined;
  const arr = field.data;
  if (!Array.isArray(arr) || !arr[0] || !isRecord(arr[0])) return undefined;
  const v = (arr[0] as UnknownRecord).value;
  return typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean' ? v : undefined;
};

type DrupalEntry = {
  id?: unknown;
  bundle?: string;
  display_mode?: string;
  data?: UnknownRecord;
};

const hasBundle = (v: unknown, bundle: string): v is DrupalEntry & { bundle: string } => {
  const e = asDrupalEntry(v);
  return Boolean(e && e.bundle === bundle);
};

const asDrupalEntry = (v: unknown): DrupalEntry | null => {
  if (!isRecord(v)) return null;
  const bundle = typeof v.bundle === 'string' ? v.bundle : undefined;
  const display_mode = typeof v.display_mode === 'string' ? v.display_mode : undefined;
  const data = isRecord(v.data) ? v.data : undefined;
  const id = v.id;
  return { id, bundle, display_mode, data };
};

const getFirstValue = (field: unknown): string | undefined => {
  if (!isRecord(field)) return undefined;
  const arr = field.data;
  if (!Array.isArray(arr) || !arr[0] || !isRecord(arr[0])) return undefined;
  const v = (arr[0] as UnknownRecord).value;
  return typeof v === 'string' ? v : undefined;
};

const getFirstBooleanString = (field: unknown): string | undefined => {
  if (!isRecord(field)) return undefined;
  const arr = field.data;
  if (!Array.isArray(arr) || !arr[0] || !isRecord(arr[0])) return undefined;
  const v = (arr[0] as UnknownRecord).value;
  if (typeof v === 'string') return v;
  if (typeof v === 'number') return String(v);
  if (typeof v === 'boolean') return v ? '1' : '0';
  return undefined;
};

export function shouldCreateInAnchorMenu(accordionEntry: unknown): boolean {
  const e = asDrupalEntry(accordionEntry);
  const v = getFirstBooleanString(getField(e?.data, 'field_create_in_menu_ancla'));
  return v === '1';
}

// Normaliza el color de fondo proveniente del servicio.
// Regla: si viene '#000000' usar '#F3F3F3' como fondo por defecto.
const normalizeBgColor = (hex?: string): string | undefined => {
  if (!hex) return undefined;
  const val = hex.trim().toLowerCase();
  return val === '#000000' ? '#F3F3F3' : hex;
};

const toAbsoluteUrl = (uri?: string): string | undefined => {
  if (!uri) return undefined;
  const base = (process.env.NEXT_PUBLIC_SERVER_URL || "").replace(/\/$/, "");
  const path = uri.startsWith("/") ? uri : `/${uri}`;
  return `${base}${path}`;
};

export type MenuAnclaConfig = {
  backgroundColor?: string;
};

export function processMenuAnclaConfig(contentItems: unknown[]): MenuAnclaConfig | null {
  const menuAncla = Array.isArray(contentItems)
    ? contentItems.find((entry) => hasBundle(entry, 'menu_ancla'))
    : undefined;

  if (!menuAncla) return null;
  const e = asDrupalEntry(menuAncla);
  const bg = normalizeBgColor(getFirstValue(getField(e?.data, 'field_bg_color')));
  return { backgroundColor: bg };
}

// Sección superior (sin tab) para AnchorMenu: procesa un cards_group top-level
export function processTopCardsGroup(contentItems: unknown[]): React.ReactNode | null {
  const topCardsGroup = Array.isArray(contentItems)
    ? contentItems.find((entry) => hasBundle(entry, 'cards_group'))
    : undefined;
  if (!topCardsGroup) return null;

  const gEntry = asDrupalEntry(topCardsGroup);
  const gData = gEntry?.data || {};
  const columnsRaw = getFirstScalarValue(getField(gData, 'field_colums_number'));
  const columns = Number(columnsRaw || 3);
  const cardsArr = getFieldData(gData, 'field_cards_list');

  const getFirst = (f: unknown) => getFirstValue(f);

  // Only process default variant for AnchorMenu (grid variant is handled in ContentPageRenderer)
  const cards: CardsGroupCard[] = cardsArr.map((c) => {
    const cEntry = asDrupalEntry(c);
    const cd = cEntry?.data || {};
    const sepRaw = getFirst(getField(cd, 'field_title_separator'));
    const separator = sepRaw === 'horizontal_line' || sepRaw === 'none' ? sepRaw : undefined;
    return {
      title: getFirst(getField(cd, 'field_title_card')),
      separator,
      separatorColor: getFirst(getField(cd, 'field_title_separator_color')),
      descriptionHtml: getFirst(getField(cd, 'field_description_card')),
      longDescriptionHtml: getFirst(getField(cd, 'field_description_long_card')),
    };
  });

  return <CardsGroupDefault columns={columns} cards={cards} />;
}

// Slugify simple para IDs de secciones
const slugify = (s?: string): string => {
  const base = (s || "section").toLowerCase();
  return base
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "section";
};

/**
 * Procesa los bundles "accordion" del backend y construye las secciones para AnchorMenu
 */
export function processAccordions(contentItems: unknown[]): AnchorMenuSection[] {
  const sections: AnchorMenuSection[] = [];

  contentItems.forEach((entry, idx: number) => {
    // Solo procesar acordeones
    if (!hasBundle(entry, 'accordion')) return;

    if (!shouldCreateInAnchorMenu(entry)) return;
    const section = buildAccordionSection(entry, idx);
    if (section) sections.push(section);
  });

  return sections;
}

export function buildSimpleSection(entry: unknown, idx: number): AnchorMenuSection | null {
  const e = asDrupalEntry(entry);
  if (!e?.bundle) return null;
  if (!shouldCreateInAnchorMenu(entry)) return null;

  let titleRaw: string | undefined;
  if (e.bundle === 'slider') {
    titleRaw = getFirstValue(getField(e.data, 'field_principal_title_slider'));
  } else if (e.bundle === 'content_view') {
    titleRaw = getFirstValue(getField(e.data, 'field_campus_principal_title'));
  } else if (e.bundle === 'cards_group') {
    titleRaw = getFirstValue(getField(e.data, 'field_title_card_group'));
  } else {
    return null;
  }

  const sectionLabel = titleRaw ? titleRaw.replace(/<[^>]*>/g, ' ').trim() : `Sección ${idx + 1}`;
  const sectionId = slugify(sectionLabel);

  return { id: sectionId, label: sectionLabel, items: [] };
}

export function processAnchorMenuSections(contentItems: unknown[]): AnchorMenuSection[] {
  const sections: AnchorMenuSection[] = [];

  contentItems.forEach((entry, idx) => {
    const e = asDrupalEntry(entry);
    if (!e?.bundle) return;
    if (!shouldCreateInAnchorMenu(entry)) return;

    if (e.bundle === 'accordion') {
      const section = buildAccordionSection(entry, idx);
      if (section) sections.push(section);
      return;
    }

    const simple = buildSimpleSection(entry, idx);
    if (simple) sections.push(simple);
  });

  return sections;
}


type CardLink = { label: string; href?: string; icon?: string };

const getCardKey = (entry: DrupalEntry | null, fallbackIdx: number): string | number => {
  const keyVal = entry?.id;
  return typeof keyVal === 'string' || typeof keyVal === 'number' ? keyVal : fallbackIdx;
};

const getCardImageFile = (cd: UnknownRecord): UnknownRecord | undefined => {
  const imageField = getField(cd, 'field_image');
  const imageData = isRecord(imageField) ? imageField.data : undefined;
  if (!imageData || typeof imageData !== 'object') return undefined;
  const rec = imageData as Record<string, unknown>;
  const firstKey = Object.keys(rec)[0];
  if (!firstKey) return undefined;
  const first = rec[firstKey];
  if (!isRecord(first)) return undefined;
  const file = first.file;
  return isRecord(file) ? file : undefined;
};

const extractCardTags = (cd: UnknownRecord): string[] =>
  getFieldData(cd, 'field_tags_card')
    .map((t) => (isRecord(t) ? String(t.value || "") : ""))
    .filter(Boolean);

const mapCardLink = (l: unknown): CardLink => {
  const lEntry = asDrupalEntry(l);
  return {
    label: getFirstValue(getField(lEntry?.data, 'field_texto_de_link')) || "",
    href: getFirstValue(getField(lEntry?.data, 'field_url')),
    icon: getFirstValue(getField(lEntry?.data, 'field_icono')),
  };
};

const extractCardLinks = (cd: UnknownRecord): CardLink[] =>
  getFieldData(cd, 'field_links_card')
    .map(mapCardLink)
    .filter((x) => Boolean(x.label));

const CardLinkButton = ({ link, size }: { link: CardLink; size?: 'small' }) => {
  const IconComponent = link.icon ? getIcon(link.icon) : undefined;
  return (
    <Button
      href={link.href}
      size={size}
      segment="professional"
      iconRight={IconComponent ? <IconComponent /> : undefined}
    >
      {link.label}
    </Button>
  );
};

const CardLinksRow = ({
  links,
  className,
  size,
}: {
  links: CardLink[];
  className: string;
  size?: 'small';
}) => (
  <div className={className}>
    {links.map((lnk, i) => (
      <CardLinkButton key={i} link={lnk} size={size} />
    ))}
  </div>
);

const CardTagPills = ({ tags }: { tags: string[] }) => (
  <div className="flex flex-wrap gap-2 mt-4">
    {tags.map((t: string, i: number) => (
      <span
        key={i}
        className="inline-flex items-center px-3 py-1 rounded-full bg-verde-master-bright-500 text-verde-master-dark-900 text-xs font-bold"
      >
        {t}
      </span>
    ))}
  </div>
);

const ImageCard = ({ card, groupBgHex }: { card: unknown; groupBgHex?: string }) => {
  const cEntry = asDrupalEntry(card);
  const cd = cEntry?.data || {};
  const cardTitle = getFirstValue(getField(cd, 'field_title_card'));
  const descHtml = getFirstValue(getField(cd, 'field_description_card'));
  const file = getCardImageFile(cd);
  const imageSrc = toAbsoluteUrl(typeof file?.uri === 'string' ? file.uri : undefined);
  const imageAlt = typeof file?.alt === 'string' ? file.alt : "";

  return (
    <div
      className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10 px-6 lg:px-12 py-8 lg:pt-8 lg:pb-[56px] rounded-tr-[48px]"
      style={{ backgroundColor: groupBgHex || "#F6B48F" }}
    >
      <div className="flex flex-col">
        {cardTitle && <h6 className="text-verde-master-dark-500 font-extrabold">{cardTitle}</h6>}

        {descHtml && (
          <SafeHtml
            as="div"
            className="mt-6 prose max-w-none text-verde-master-dark-500 text-[24px] font-extrabold"
            style={{ fontFamily: 'var(--font-mulish)' }}
            html={descHtml}
          />
        )}
      </div>

      <div className="w-full flex items-center justify-end">
        {imageSrc && (
          <Image
            src={imageSrc}
            alt={imageAlt}
            width={426}
            height={240}
            sizes="(max-width: 1024px) 100vw, 426px"
            className="w-full h-auto max-h-[240px] max-w-[426px] object-cover rounded-br-[56px]"
          />
        )}
      </div>
    </div>
  );
};

const renderImageCardsList = (cardsList: unknown[], groupBgHex?: string): React.ReactNode => (
  <div className="space-y-6">
    {cardsList.map((c, cIdx: number) => (
      <ImageCard key={getCardKey(asDrupalEntry(c), cIdx)} card={c} groupBgHex={groupBgHex} />
    ))}
  </div>
);

const renderSingleCard = (card: unknown): React.ReactNode => {
  const cEntry = asDrupalEntry(card);
  const cd = cEntry?.data || {};
  const cardTitle = getFirstValue(getField(cd, 'field_title_card'));
  const descHtml = getFirstValue(getField(cd, 'field_description_card'));
  const tags = extractCardTags(cd);
  const links = extractCardLinks(cd);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-1 gap-6 px-4 lg:px-[72px]">
      <div className="relative px-0 lg:px-8 pt-[8px] pb-4 group mb-6 lg:mb-10">
        {cardTitle && <h6 className="font-bold mb-4 text-verde-master-dark-500">{cardTitle}</h6>}
        {descHtml && (
          <div>
            <SafeHtml
              as="div"
              className="prose max-w-none text-base lg:text-lg text-verde-master-dark-500"
              style={{ fontFamily: 'var(--font-mulish)' }}
              html={descHtml}
            />
          </div>
        )}
        {tags.length > 0 && (
          <div className="mt-12">
            <Tags items={tags} segment="professional" />
          </div>
        )}
        {links.length > 0 && <CardLinksRow links={links} className="flex flex-wrap gap-4 mt-12" />}
      </div>
    </div>
  );
};

const CardColumnContent = ({ card, idxCard }: { card: unknown; idxCard: number }) => {
  const cEntry = asDrupalEntry(card);
  const cd = cEntry?.data || {};
  const cardTitle = getFirstValue(getField(cd, 'field_title_card')) || "";
  const descHtml = getFirstValue(getField(cd, 'field_description_card')) || "";
  const tags = extractCardTags(cd);
  const links = extractCardLinks(cd);

  return (
    <div className="px-4 lg:px-8 p-4 group" key={`col-react-${idxCard}`}>
      {cardTitle ? (
        <h6 className="font-bold mb-4 text-verde-master-dark-500 h-[72px] lg:h-[90px] line-clamp-3">{cardTitle}</h6>
      ) : null}
      {descHtml ? (
        <>
          <SafeHtml
            as="div"
            className="prose max-w-none text-base text-verde-master-dark-500"
            style={{ fontFamily: 'var(--font-mulish)' }}
            html={descHtml}
          />
        </>
      ) : null}
      {tags.length > 0 ? <CardTagPills tags={tags} /> : null}
      {links.length > 0 ? (
        <CardLinksRow links={links} className="flex flex-wrap gap-3 mt-4" size="small" />
      ) : null}
    </div>
  );
};

const buildCardColumn = (card: unknown, idxCard: number): ColumnItem =>
  ({ react: <CardColumnContent card={card} idxCard={idxCard} /> } as ColumnItem);

// Renderiza una lista de cards usando grid o scroller
const renderCardsList = (cardsList: unknown[], groupBgHex?: string): React.ReactNode => {
  const firstDisplayMode = asDrupalEntry(cardsList?.[0])?.display_mode;

  if (firstDisplayMode === "card_con_imagen" && cardsList.length > 0) {
    return renderImageCardsList(cardsList, groupBgHex);
  }

  // Si hay 1 tarjeta: grid simple sin scroll
  if (cardsList.length === 1) {
    return renderSingleCard(cardsList[0]);
  }

  // Si hay 2 o más tarjetas: usar ColumnsScroller
  // - Mobile: scroll cuando hay 2+
  // - Desktop: grid hasta 3, scroll cuando hay 4+
  const columns: ColumnItem[] = cardsList.map((c, idxCard: number) => buildCardColumn(c, idxCard));
  return <ColumnsScroller columns={columns} mobileScrollMinColumns={2} />;
};

const buildRedirectionAction = (entryData: UnknownRecord | undefined): { text?: unknown; href?: unknown } | undefined => {
  const redirArr = getFieldData(entryData, 'field_redirection_link') as Array<{ data?: UnknownRecord }>;
  if (!redirArr.length) return undefined;
  const redirData = redirArr[0]?.data || {};
  return {
    text: getFirstValue(getField(redirData, 'field_texto_de_link')),
    href: getFirstValue(getField(redirData, 'field_url')),
  };
};

const toActionIfValid = (action: { text?: unknown; href?: unknown } | undefined): { text: string; href: string } | undefined => {
  return action?.text && action?.href ? { text: String(action.text), href: String(action.href) } : undefined;
};

const buildCardsGroupAccordionItem = (
  args: {
    sectionId: string;
    gIdx: number;
    idxT?: number;
    idxS?: number;
    cgIdx: number;
    labelFallback: string;
    groupBgHex?: string;
    cardsGroup: unknown;
    idSuffix: string;
  },
): AccordionItem => {
  const cardsGroupEntry = asDrupalEntry(args.cardsGroup);
  const cardsList: unknown[] = getFieldData(cardsGroupEntry?.data, 'field_cards_list');
  const title = getFirstValue(getField(cardsGroupEntry?.data, 'field_title_card_group')) || `${args.labelFallback}`;
  const bgHex = normalizeBgColor(getFirstValue(getField(cardsGroupEntry?.data, 'field_bg_color')));
  const backgroundClass = bgHex ? `bg-[${bgHex}]` : undefined;
  const action = buildRedirectionAction(cardsGroupEntry?.data);

  return {
    id: `${args.sectionId}-acc-${args.gIdx + 1}-${args.idSuffix}-group-${args.cgIdx}`,
    title: title || "",
    content: renderCardsList(cardsList, args.groupBgHex),
    defaultOpen: args.cgIdx === 0,
    wrapperBorder: 'b' as const,
    background: backgroundClass,
    backgroundColor: bgHex,
    action: toActionIfValid(action),
  };
};

const buildPrimaryTabFromChildList = (args: {
  sectionId: string;
  gIdx: number;
  idxT: number;
  tLabel: string;
  childList: unknown[];
  groupBgHex?: string;
}): PrimaryTabItem => {
  const innerTabsGroup = args.childList.find((x) => hasBundle(x, 'tabs_group'));
  if (innerTabsGroup) {
    const innerTabsGroupEntry = asDrupalEntry(innerTabsGroup);
    const innerTabs = getFieldData(innerTabsGroupEntry?.data, 'field_tab');
    const secondary: SecondaryTabItem[] = innerTabs.map((it, idxS: number) => {
      const itEntry = asDrupalEntry(it);
      const sLabel = getFirstValue(getField(itEntry?.data, 'field_tab_label')) || `Tab ${idxS + 1}`;
      const sChildren = getFieldData(itEntry?.data, 'field_tabs_or_cards_goup_child');
      const sCardsGroups = sChildren.filter((x) => hasBundle(x, 'cards_group'));

      if (sCardsGroups.length === 0) {
        return {
          id: `${args.sectionId}-acc-${args.gIdx + 1}-tab-${args.idxT + 1}-sec-${idxS + 1}`,
          label: sLabel,
          content: null,
        };
      }

      const accordionItems = sCardsGroups.map((sCardsGroup, cgIdx: number) =>
        buildCardsGroupAccordionItem({
          sectionId: args.sectionId,
          gIdx: args.gIdx,
          idxT: args.idxT,
          idxS,
          cgIdx,
          labelFallback: sLabel,
          groupBgHex: args.groupBgHex,
          cardsGroup: sCardsGroup,
          idSuffix: `tab-${args.idxT + 1}-sec-${idxS + 1}`,
        }),
      );

      return {
        id: `${args.sectionId}-acc-${args.gIdx + 1}-tab-${args.idxT + 1}-sec-${idxS + 1}`,
        label: sLabel,
        content: <Accordion items={accordionItems} />, 
      } as SecondaryTabItem;
    });

    return {
      id: `${args.sectionId}-acc-${args.gIdx + 1}-tab-${args.idxT + 1}`,
      label: args.tLabel,
      secondary,
    };
  }

  const cardsGroups = args.childList.filter((x) => hasBundle(x, 'cards_group'));
  if (cardsGroups.length === 0) {
    return {
      id: `${args.sectionId}-acc-${args.gIdx + 1}-tab-${args.idxT + 1}`,
      label: args.tLabel,
      content: null,
    };
  }

  const accordionItems = cardsGroups.map((cardsGroup, cgIdx: number) =>
    buildCardsGroupAccordionItem({
      sectionId: args.sectionId,
      gIdx: args.gIdx,
      idxT: args.idxT,
      cgIdx,
      labelFallback: args.tLabel,
      groupBgHex: args.groupBgHex,
      cardsGroup,
      idSuffix: `tab-${args.idxT + 1}`,
    }),
  );

  return {
    id: `${args.sectionId}-acc-${args.gIdx + 1}-tab-${args.idxT + 1}`,
    label: args.tLabel,
    content: <Accordion items={accordionItems} />,
  };
};

const buildTabsGroupContent = (args: {
  sectionId: string;
  gIdx: number;
  gData: UnknownRecord;
  groupBgHex?: string;
}): React.ReactNode => {
  const tabs = getFieldData(args.gData, 'field_tab');
  const primary: PrimaryTabItem[] = tabs.map((t, idxT: number) => {
    const tEntry = asDrupalEntry(t);
    const tLabel = getFirstValue(getField(tEntry?.data, 'field_tab_label')) || `Tab ${idxT + 1}`;
    const childList = getFieldData(tEntry?.data, 'field_tabs_or_cards_goup_child');
    return buildPrimaryTabFromChildList({
      sectionId: args.sectionId,
      gIdx: args.gIdx,
      idxT,
      tLabel,
      childList,
      groupBgHex: args.groupBgHex,
    });
  });

  return <TabsNested primary={primary} />;
};

export function buildAccordionSection(entry: unknown, idx: number): AnchorMenuSection | null {
  if (!hasBundle(entry, 'accordion')) return null;

    const e = asDrupalEntry(entry);
    const f = e?.data || {};
    const titleRaw = getFirstValue(getField(f, 'field_accordeon_title'));
    const sectionLabel = titleRaw ? titleRaw.replace(/<[^>]*>/g, " ").trim() : `Sección ${idx + 1}`;
    const sectionId = slugify(sectionLabel);

  // Construir items del Accordion dentro de la sección
  const items: AccordionItem[] = [];

  // field_tags_or_cards -> cards_group
  const groups = getFieldData(f, 'field_tags_or_cards');
    
  groups.forEach((g, gIdx: number) => {
      const gEntry = asDrupalEntry(g);
      const gData = (gEntry?.data || {}) as UnknownRecord;
      const groupTitleRaw = getFirstValue(getField(gData, 'field_title_card_group')) || sectionLabel;
      const cards = getFieldData(gData, 'field_cards_list');
      const groupAction = buildRedirectionAction(gData);

      // Extraer posible fondo del cards_group (nivel g)
      const groupBgHex = normalizeBgColor(getFirstValue(getField(gData, 'field_bg_color')));
      const groupBackgroundClass = groupBgHex ? `bg-[${groupBgHex}]` : undefined;

      let content: React.ReactNode = null;
      const displayMode: string | undefined = getFieldDisplayMode(f, 'field_tags_or_cards');

      if (gEntry?.bundle === 'tabs_group') {
        content = buildTabsGroupContent({ sectionId, gIdx, gData, groupBgHex });
      }
      // Procesar grupo_cards_sencillo: usar la misma lógica que renderCardsList
      else if (displayMode === "grupo_cards_sencillo") {
        content = renderCardsList(cards, groupBgHex);
      } 
      // Fallback: usar renderCardsList para mantener consistencia (grid ≤3, scroller >3)
      else {
        content = renderCardsList(cards, groupBgHex);
      }

      items.push({
        id: `${sectionId}-acc-${gIdx + 1}`,
        title: gEntry?.bundle === 'tabs_group' ? "" : groupTitleRaw,
        hideHeader: gEntry?.bundle === 'tabs_group',
        wrapperBorder: gEntry?.bundle === 'tabs_group' ? 'none' : undefined,
        content,
        defaultOpen: gIdx === 0,
        background: groupBackgroundClass,
        backgroundColor: groupBgHex,
        action: toActionIfValid(groupAction),
      });
    });

  // Si no hubo grupos/cards, al menos crear un item vacío con el título
  if (items.length === 0) {
    items.push({ id: `${sectionId}-acc-1`, title: sectionLabel, content: null });
  }

  return { id: sectionId, label: sectionLabel, items };
}
