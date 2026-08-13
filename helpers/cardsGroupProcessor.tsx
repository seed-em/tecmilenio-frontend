import React from "react";
import CardsGroupDefault from "@/components/cards-group/CardsGroupDefault";
import CardsGroupGrid from "@/components/cards-group/CardsGroupGrid";
import CardsGroupComplete from "@/components/cards-group/CardsGroupComplete";
import CardsGroupFlex from "@/components/cards-group/CardsGroupFlex";
import CardsGroupFlexInterleavedTopBottom from "@/components/cards-group/CardsGroupFlexInterleavedTopBottom";
import CardsGroupKeyConcepts from "@/components/cards-group/CardsGroupKeyConcepts";
import CardsGroupEducationPlan from "@/components/cards-group/CardsGroupEducationPlan";
import CardsGroupKeyPillars from "@/components/cards-group/CardsGroupKeyPillars";
import CardsGroupOutstanding from "@/components/cards-group/CardsGroupOutstanding";
import CardsGroupTecmiblog from "@/components/cards-group/CardsGroupTecmiblog";
import Calendar from "@/components/Calendar";
import TraceYourRoute from "@/components/TraceYourRoute";
import MoreCourses from "@/components/MoreCourses";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type CMSPayload = any;

const getFirstValue = (field: CMSPayload): string | undefined => {
  const arr = field?.data;
  if (Array.isArray(arr) && arr[0] && typeof arr[0].value === "string") {
    return arr[0].value as string;
  }
  return undefined;
};

const toAbsoluteUrl = (uri?: string): string | undefined => {
  if (!uri) return undefined;
  const base = (process.env.NEXT_PUBLIC_SERVER_URL || "").replace(/\/$/, "");
  const path = uri.startsWith("/") ? uri : `/${uri}`;
  return `${base}${path}`;
};

const getFirstPaletteName = (field: CMSPayload): string | undefined => {
  const arr = field?.data;
  if (Array.isArray(arr) && arr[0] && typeof arr[0].name === "string") {
    return arr[0].name as string;
  }
  return undefined;
};

const getPaletteColors = (paletteName?: string): { color1?: string; color2?: string } => {
  const key = String(paletteName || "").trim().toLowerCase();
  if (key === "profesional" || key === "undergraduate programs" || key === "undergraduate program") {
    return { color1: "var(--color-verde-profesional-500)", color2: "var(--color-verde-profesional-100)" };
  }
  if (key === "posgrados" || key === "posgrado" || key === "postgraduate programs" || key === "postgraduate program") {
    return { color1: "var(--color-verde-posgrados-500)", color2: "var(--color-verde-posgrados-100)" };
  }
  if (key === "preparatoria" || key === "prepatoria" || key === "high school" || key === "highschool") {
    return { color1: "var(--color-naranja-preparatoria-500)", color2: "var(--color-naranja-preparatoria-100)" };
  }
  if (key === "skilling center" || key === "skilling-center" || key === "skillingcenter") {
    return { color1: "var(--color-azul-skilling-center-500)", color2: "var(--color-azul-skilling-center-100)" };
  }
  return {};
};

const stripHtml = (s?: string): string | undefined =>
  s ? s.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() : undefined;

const renderKnowModeCardsGroup = (payload: CMSPayload) => <MoreCourses payload={payload} />;

const renderIntroGalleryCardsGroup = (data: CMSPayload): React.ReactNode | null => {
  const groupTitle = getFirstValue(data.field_title_card_group) || "";
  const groupDescription = stripHtml(getFirstValue(data.field_description_card_group));

  const imageCardsArr = Array.isArray(data.field_image_cards?.data) ? data.field_image_cards.data : [];
  const cards = imageCardsArr
    .map((c: CMSPayload) => {
      const cd = c?.data || {};
      const title = getFirstValue(cd.field_title_card);
      const imageData = cd.field_image?.data;
      const firstKey = imageData ? Object.keys(imageData)[0] : undefined;
      const file = firstKey ? imageData[firstKey]?.file : undefined;
      const imageUrl = toAbsoluteUrl(file?.uri);
      const alt = file?.alt;
      const href = getFirstValue(cd.field_redirect_url);
      if (!title || !imageUrl) return null;
      return { title, imageUrl, alt, href };
    })
    .filter(Boolean) as Array<{ title: string; imageUrl: string; alt?: string; href?: string }>;

  const topRight = cards[0];
  const bottomLeft = cards[1];
  const bottomRight = cards[2];

  if (!groupTitle || !topRight || !bottomLeft || !bottomRight) return null;

  return (
    <TraceYourRoute
      heading={groupTitle}
      description={groupDescription}
      topRight={topRight}
      bottomLeft={bottomLeft}
      bottomRight={bottomRight}
    />
  );
};

const renderCalendarCardsGroup = (data: CMSPayload): React.ReactNode | null => {
  const groupTitle = getFirstValue(data.field_title_card_group);
  const bgColor = getFirstValue(data.field_bg_color);

  const categoryArr = Array.isArray(data.field_category_cards?.data) ? data.field_category_cards.data : [];

  const categoryItems = categoryArr
    .map((c: CMSPayload) => {
      const cd = c?.data || {};
      const label = getFirstValue(cd.field_title_card);
      const sublabel = stripHtml(getFirstValue(cd.field_description_card));
      if (!label) return null;
      return { label, sublabel };
    })
    .filter(Boolean) as Array<{ label: string; sublabel?: string }>;

  const redirArr = Array.isArray(data.field_redirection_link?.data) ? data.field_redirection_link.data : [];
  const redirData = redirArr[0]?.data || {};
  const redirLabel = getFirstValue(redirData.field_texto_de_link);
  const redirHref = getFirstValue(redirData.field_url);
  const redirIconName = getFirstValue(redirData.field_icono);

  const items = [
    ...(groupTitle ? [{ label: groupTitle }] : []),
    ...categoryItems,
    ...(redirLabel && redirHref ? [{ label: redirLabel, href: redirHref, iconName: redirIconName }] : []),
  ];

  return (
    <div className="relative z-[1] w-full max-w-content mx-auto">
      <Calendar items={items} bgColor={bgColor} />
    </div>
  );
};

const renderNewsCardsGroup = (data: CMSPayload): React.ReactNode | null => {
  const groupTitle = getFirstValue(data.field_title_card_group);

  const linkArr = Array.isArray(data.field_redirection_link?.data) ? data.field_redirection_link.data : [];
  const ld = linkArr[0]?.data || {};
  const ctaText = getFirstValue(ld.field_texto_de_link);
  const ctaIconName = getFirstValue(ld.field_icono);

  return (
    <CardsGroupTecmiblog
      title={groupTitle}
      ctaText={ctaText}
      ctaIconName={ctaIconName}
    />
  );
};

const renderOutstandingCardsGroup = (data: CMSPayload): React.ReactNode | null => {
  const groupTitle = getFirstValue(data.field_title_card_group);
  const outstandingArr = Array.isArray(data.field_outstanding_cards?.data) ? data.field_outstanding_cards.data : [];

  const cards = outstandingArr
    .map((c: CMSPayload) => {
      const cd = c?.data || {};
      const keyId = c?.id;
      const title = getFirstValue(cd.field_title_card) || "";
      if (!title) return null;

      const tags: string[] = (Array.isArray(cd.field_tags_card?.data) ? cd.field_tags_card.data : [])
        .map((t: CMSPayload) => (t && typeof t.value === "string" ? t.value : ""))
        .filter(Boolean);

      const imageData = cd.field_image?.data;
      const firstKey = imageData ? Object.keys(imageData)[0] : undefined;
      const file = firstKey ? imageData[firstKey]?.file : undefined;
      const imageSrc = toAbsoluteUrl(file?.uri);

      const descriptionHtml = getFirstValue(cd.field_description_card);

      const linkArr = Array.isArray(cd.field_link_card?.data) ? cd.field_link_card.data : [];
      const firstLink = linkArr[0];
      const ld = firstLink?.data || {};
      const href = getFirstValue(ld.field_url);
      const ctaText = getFirstValue(ld.field_texto_de_link);
      const ctaIconName = getFirstValue(ld.field_icono);

      if (!imageSrc) return null;

      return {
        keyId,
        imageSrc,
        imageAlt: file?.alt,
        tags,
        title,
        descriptionHtml,
        href,
        ctaText,
        ctaIconName,
      };
    })
    .filter(Boolean);

  return <CardsGroupOutstanding title={groupTitle} cards={cards} />;
};

const renderPilaresClaveCardsGroup = (data: CMSPayload): React.ReactNode | null => {
  const groupTitle = getFirstValue(data.field_title_card_group);
  const pilaresArr = Array.isArray(data.field_cards_pilares_clave?.data)
    ? data.field_cards_pilares_clave.data
    : [];

  const cards = pilaresArr
    .map((c: CMSPayload) => {
      const cd = c?.data || {};
      const title = getFirstValue(cd.field_title_card) || "";
      if (!title) return null;
      const description = getFirstValue(cd.field_description_card);
      return { title, description };
    })
    .filter(Boolean);

  return <CardsGroupKeyPillars title={groupTitle} cards={cards} />;
};

const renderCardsGroupKeyCencepts = (data: CMSPayload): React.ReactNode | null => {
  const color1 = getFirstValue(data.field_card_color_1) || "#E3F7D9";
  const color2 = getFirstValue(data.field_card_color_2) || "#A5E486";
  const isEducationPlan = getFirstValue(data.field_education_plan) === "1";
  const groupTitle = getFirstValue(data.field_title_card_group);
  const groupDescription = getFirstValue(data.field_description_card_group);
  const keyConceptsArr = Array.isArray(data.field_key_concepts_cards?.data) ? data.field_key_concepts_cards.data : [];

  const cards = keyConceptsArr
    .map((c: CMSPayload, idx: number) => {
      const cd = c?.data || {};
      const title = getFirstValue(cd.field_title_card) || "";
      if (!title) return null;
      const descriptionHtml = getFirstValue(cd.field_description_card);
      const bgColor = idx % 2 === 0 ? color1 : color2;
      return { title, descriptionHtml, bgColor };
    })
    .filter(Boolean);

  if (isEducationPlan) {
    return <CardsGroupEducationPlan title={groupTitle} description={groupDescription} cards={cards} />;
  }

  return <CardsGroupKeyConcepts cards={cards} />;
};

const renderFlexCardsGroup = (data: CMSPayload, cardsArr: CMSPayload[]): React.ReactNode | null => {
  const groupTitle = getFirstValue(data.field_title_card_group);
  const groupDescription = getFirstValue(data.field_description_card_group);
  const imageFlexPositionRaw = getFirstValue(data.field_image_flex_position);
  const imageFlexPosition = imageFlexPositionRaw === "always_top" ? "always_top" : "interleaved_top_bottom";

  const cards = cardsArr
    .map((c: CMSPayload) => {
      const cd = c?.data || {};
      const keyId = c?.id;
      const title = getFirstValue(cd.field_title_card) || "";
      if (!title) return null;

      const imageData = cd.field_image?.data;
      const firstKey = imageData ? Object.keys(imageData)[0] : undefined;
      const file = firstKey ? imageData[firstKey]?.file : undefined;
      const imageSrc = toAbsoluteUrl(file?.uri);

      const bgColor = getFirstValue(cd.field_bg_color) || "#E3F7D9";
      const descriptionHtml = getFirstValue(cd.field_description_card);

      const linksArr = Array.isArray(cd.field_links_card?.data) ? cd.field_links_card.data : [];
      const firstLink = linksArr[0];
      const ld = firstLink?.data || {};
      const href = getFirstValue(ld.field_url);
      const ctaText = getFirstValue(ld.field_texto_de_link);

      if (!imageSrc) return null;

      return {
        keyId,
        imageSrc,
        imageAlt: file?.alt,
        title,
        descriptionHtml,
        bgColor,
        href,
        ctaText,
      };
    })
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .filter(Boolean) as any[];

  if (imageFlexPosition === "always_top") {
    return (
      <CardsGroupFlex
        title={groupTitle}
        descriptionHtml={groupDescription}
        imageFlexPosition="always_top"
        cards={cards}
      />
    );
  }

  return <CardsGroupFlexInterleavedTopBottom title={groupTitle} descriptionHtml={groupDescription} cards={cards} />;
};

const renderGridCardsGroup = (data: CMSPayload, cardsArr: CMSPayload[], columns: number): React.ReactNode | null => {
  const groupTitle = getFirstValue(data.field_title_card_group);
  const groupDescription = getFirstValue(data.field_description_card_group);
  const paletteName = getFirstPaletteName(data.field_color_palette);
  const paletteColors = getPaletteColors(paletteName);
  const legacyColor1 = getFirstValue(data.field_card_color_1);
  const legacyColor2 = getFirstValue(data.field_card_color_2);
  const color1 = paletteColors.color1 || legacyColor1;
  const color2 = paletteColors.color2 || legacyColor2;
  const cardSize = getFirstValue(data.field_card_size) as "small" | "medium" | "big" | undefined;

  const gridCards = cardsArr.map((c: CMSPayload) => {
    const cd = c?.data || {};
    const imageData = cd.field_image?.data;
    const firstKey = imageData ? Object.keys(imageData)[0] : undefined;
    const file = firstKey ? imageData[firstKey]?.file : undefined;

    return {
      imageSrc: toAbsoluteUrl(file?.uri),
      imageAlt: file?.alt,
      title: getFirstValue(cd.field_title_card),
      descriptionHtml: getFirstValue(cd.field_description_card),
      color1,
      color2,
    };
  });

  return (
    <CardsGroupGrid
      title={groupTitle}
      descriptionHtml={groupDescription}
      columns={columns}
      cards={gridCards}
      cardSize={cardSize}
    />
  );
};

const renderCompleteCardsGroup = (data: CMSPayload, cardsArr: CMSPayload[], columns: number): React.ReactNode | null => {
  const groupTitle = getFirstValue(data.field_title_card_group);
  const groupDescription = getFirstValue(data.field_description_card_group);
  const bgColor = getFirstValue(data.field_bg_color);
  const conclusionText = getFirstValue(data.field_conclusion_card_group);
  const linkTitle = getFirstValue(data.field_link_conclusion_title);

  const linkData = Array.isArray(data.field_conclusion_link_card_group?.data)
    ? data.field_conclusion_link_card_group.data[0]
    : null;
  const linkDataFields = linkData?.data || {};
  const linkText = getFirstValue(linkDataFields.field_texto_de_link);
  const linkUrl = getFirstValue(linkDataFields.field_url);
  const linkIcon = getFirstValue(linkDataFields.field_icono);

  const completeCards = cardsArr.map((c: CMSPayload) => {
    const cd = c?.data || {};
    return {
      title: getFirstValue(cd.field_title_card),
      separator: getFirstValue(cd.field_title_separator) as "horizontal_line" | "none",
      separatorColor: getFirstValue(cd.field_title_separator_color),
      descriptionHtml: getFirstValue(cd.field_description_card),
    };
  });

  return (
    <CardsGroupComplete
      title={groupTitle}
      description={groupDescription}
      bgColor={bgColor}
      columns={columns}
      cards={completeCards}
      conclusionText={conclusionText}
      linkTitle={linkTitle}
      linkText={linkText}
      linkUrl={linkUrl}
      linkIcon={linkIcon}
    />
  );
};

const renderSimpleCardsGroup = (data: CMSPayload, cardsArr: CMSPayload[], columns: number): React.ReactNode | null => {
  const groupTitle = getFirstValue(data.field_title_card_group);
  const groupDescription = getFirstValue(data.field_description_card_group);

  const cards = cardsArr.map((c: CMSPayload) => {
    const cd = c?.data || {};
    return {
      title: getFirstValue(cd.field_title_card),
      separator: getFirstValue(cd.field_title_separator) as "horizontal_line" | "none",
      separatorColor: getFirstValue(cd.field_title_separator_color),
      descriptionHtml: getFirstValue(cd.field_description_card),
      longDescriptionHtml: getFirstValue(cd.field_description_long_card),
    };
  });

  return <CardsGroupDefault title={groupTitle} descriptionHtml={groupDescription} columns={columns} cards={cards} />;
};

const renderDefaultCardsGroup = (cardsArr: CMSPayload[], columns: number): React.ReactNode | null => {
  const cards = cardsArr.map((c: CMSPayload) => {
    const cd = c?.data || {};
    return {
      title: getFirstValue(cd.field_title_card),
      separator: getFirstValue(cd.field_title_separator) as "horizontal_line" | "none",
      separatorColor: getFirstValue(cd.field_title_separator_color),
      descriptionHtml: getFirstValue(cd.field_description_card),
      longDescriptionHtml: getFirstValue(cd.field_description_long_card),
    };
  });

  return <CardsGroupDefault columns={columns} cards={cards} />;
};

export function processCardsGroup(payload: CMSPayload): React.ReactNode | null {
  if (!payload) return null;

  const displayMode = payload?.display_mode as string | undefined;
  const data = payload?.data || {};

  const columnsRaw = Array.isArray(data.field_colums_number?.data)
    ? data.field_colums_number.data[0]?.value
    : undefined;
  const columns = Number(columnsRaw || 3);
  const cardsArr = Array.isArray(data.field_cards_list?.data) ? data.field_cards_list.data : [];

  if (displayMode === "know_mode_cards_group") return renderKnowModeCardsGroup(payload);
  if (displayMode === "intro_gallery_cards_group") return renderIntroGalleryCardsGroup(data);
  if (displayMode === "calendar_cards_group") return renderCalendarCardsGroup(data);
  if (displayMode === "news_cards_group") return renderNewsCardsGroup(data);
  if (displayMode === "outstanding_cards_group") return renderOutstandingCardsGroup(data);
  if (displayMode === "pilares_clave_cards_group") return renderPilaresClaveCardsGroup(data);
  if (displayMode === "cards_group_key_cencepts") return renderCardsGroupKeyCencepts(data);
  if (displayMode === "flex_cards_group") return renderFlexCardsGroup(data, cardsArr);
  if (displayMode === "grupo_de_cards_grilla") return renderGridCardsGroup(data, cardsArr, columns);
  if (displayMode === "grupo_de_cards_completo") return renderCompleteCardsGroup(data, cardsArr, columns);
  if (displayMode === "grupo_cards_sencillo") return renderSimpleCardsGroup(data, cardsArr, columns);
  return renderDefaultCardsGroup(cardsArr, columns);
}
