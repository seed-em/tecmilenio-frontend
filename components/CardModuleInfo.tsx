"use client";

import CardModuleInfoSimple from "@/components/CardModuleInfo/CardModuleInfoSimple";
import CardModuleInfoModule from "@/components/CardModuleInfo/CardModuleInfoModule";
import CardModuleInfoDownloadsCard from "@/components/CardModuleInfo/CardModuleInfoDownloadsCard";
import CardModuleInfoBiographyCard from "@/components/CardModuleInfo/CardModuleInfoBiographyCard";
import CardModuleInfoMiniGalleryCard from "@/components/CardModuleInfo/CardModuleInfoMiniGalleryCard";
import CardModuleInfoVideoCard from "@/components/CardModuleInfo/CardModuleInfoVideoCard";
import CardKeyMessage from "@/components/CardModuleInfo/CardKeyMessage";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type CMSPayload = any;

export interface CardModuleInfoProps {
  payload: CMSPayload;
}

export default function CardModuleInfo({ payload }: CardModuleInfoProps) {
  const displayMode = payload?.display_mode as string | undefined;

  if (displayMode === "card_sencilla") {
    return <CardModuleInfoSimple payload={payload} />;
  }

  if (displayMode === "card_module_info") {
    return <CardModuleInfoModule payload={payload} />;
  }

  if (displayMode === "downloads_card") {
    return <CardModuleInfoDownloadsCard payload={payload} />;
  }

  if (displayMode === "biography_card") {
    return <CardModuleInfoBiographyCard payload={payload} />;
  }

  if (displayMode === "mini_gallery_card") {
    return <CardModuleInfoMiniGalleryCard payload={payload} />;
  }

  if (displayMode === "video_card") {
    return <CardModuleInfoVideoCard payload={payload} />;
  }

  if (displayMode === "key_message_card") {
    return <CardKeyMessage payload={payload} />;
  }

  return null;
}
