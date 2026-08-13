import TabsWithSecondaryPanel from "./tabs-panel/TabsWithSecondaryPanel";
import TabsWithAccordionPanel from "./tabs-panel/TabsWithAccordionPanel";
import type { TabsWithSecondaryPanelProps } from "./tabs-panel/TabsWithSecondaryPanel";
import type { TabsWithAccordionPanelProps } from "./tabs-panel/TabsWithAccordionPanel";

export type TabsPanelProps =
  | ({ display_mode: "secondary" } & TabsWithSecondaryPanelProps)
  | ({ display_mode: "accordion" } & TabsWithAccordionPanelProps);

export default function TabsPanel({ display_mode, ...rest }: TabsPanelProps) {
  if (display_mode === "accordion") {
    return <TabsWithAccordionPanel {...(rest as TabsWithAccordionPanelProps)} />;
  }

  return <TabsWithSecondaryPanel {...(rest as TabsWithSecondaryPanelProps)} />;
}
