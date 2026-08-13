export type VariantRule<K extends string> = readonly [boolean | undefined, K];

export const resolveVariant = <K extends string>(
  rules: ReadonlyArray<VariantRule<K>>,
  fallback: K
): K => rules.find(([active]) => Boolean(active))?.[1] ?? fallback;

export const variantValue = <K extends string, V>(map: Record<K, V>, variant: K): V => map[variant];
