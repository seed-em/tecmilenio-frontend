import Button from "@/components/ui/Button";
import { getIcon } from "@/utils/icons";

type LinkField = {
  id: number;
  bundle: string; // "link_extendido"
  data: {
    field_icono?: {
      type: string; // iconify_field_icon
      data?: { value: string }[];
      weight?: number;
    };
    field_texto_de_link?: {
      type: string; // string
      data?: { value: string }[];
      weight?: number;
    };
    field_url?: {
      type: string; // string
      data?: { value: string }[];
      weight?: number;
    };
  };
};

export type LinksGroupPayload = {
  id: number;
  bundle: "links_group";
  data: {
    field_links: {
      type: string; // entity_reference_revisions
      display_mode?: string; // prefooter_basico, etc.
      data: LinkField[];
      weight?: number;
    };
  };
};

export interface LinksGroupProps {
  payload: LinksGroupPayload;
  className?: string;
}

function safeGet<T>(arr: { value: T }[] | undefined, fallback: T): T {
  if (Array.isArray(arr) && arr.length > 0 && arr[0] && typeof arr[0].value !== "undefined") {
    return arr[0].value as T;
  }
  return fallback;
}

export default function LinksGroup({ payload, className }: LinksGroupProps) {
  const items = Array.isArray(payload?.data?.field_links?.data)
    ? payload.data.field_links.data
    : [];

  // Tomamos máximo 2 links, con segmentos fijos por requerimiento
  const first = items[0];
  const second = items[1];

  if (!first && !second) return null;

  const parseItem = (item: LinkField | undefined) => {
    if (!item) return null;
    const iconName = safeGet<string>(item.data.field_icono?.data, "ic:baseline-arrow-forward");
    const text = safeGet<string>(item.data.field_texto_de_link?.data, "");
    const href = safeGet<string>(item.data.field_url?.data, "#");
    const Icon = getIcon(iconName);
    return { text, href, Icon };
  };

  const firstParsed = parseItem(first);
  const secondParsed = parseItem(second);

  return (
    <section className="w-full">
        <div className={"flex flex-col lg:flex-row gap-6 justify-center max-w-content mx-auto px-4 lg:px-10" + (className ?? "")}> 
        {firstParsed && (
            <Button
            href={firstParsed.href}
            segment="professional"
            variant="primary"
            size="medium"
            iconRight={<firstParsed.Icon fontSize="small" />}
            >
            {firstParsed.text}
            </Button>
        )}

        {secondParsed && (
            <Button
            href={secondParsed.href}
            segment="postgraduates"
            variant="primary"
            size="medium"
            iconRight={<secondParsed.Icon fontSize="small" />}
            >
            {secondParsed.text}
            </Button>
        )}
        </div>
    </section>
  );
}
