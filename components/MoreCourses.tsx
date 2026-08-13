"use client";

import React from "react";
import { Button, Paginator } from "@/components/ui";
import { getIcon } from "@/utils/icons";
import { isRecord, UnknownRecord, getFirstValue } from "@/helpers/cmsRecords";
import { useMoreCourses } from "./useMoreCourses";

function classNames(...parts: Array<string | false | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export function MoreCoursesContent({
  className = "",
  data,
  simple = false,
}: {
  className?: string;
  data: UnknownRecord | undefined;
  simple?: boolean;
}) {
  const {
    sectionTitle,
    categories,
    desktopRows,
    mobileVisibleItems,
    mobilePage,
    setMobilePage,
    mobileTotalPages,
    conclusionTitle,
    conclusionCtaText,
    conclusionHref,
    conclusionIconName,
    desktopPage,
    setDesktopPage,
    desktopTotalPages,
  } = useMoreCourses(data);

  return (
    <section className={`w-full ${className}`.trim()}>
      <div className="w-full max-w-content mx-auto px-4 lg:px-10">
        <div className="flex items-end lg:border-b-4 border-verde-master-dark-500">
          <h2
            className={classNames(
              simple
                ? "text-verde-master-dark-500 font-extrabold text-3xl lg:text-4xl leading-[1] w-fit lg:max-w-full lg:pb-10 p-4 lg:px-8 lg:py-6"
                : "bg-verde-master-dark-500 text-blanco leading-[1] w-fit max-w-[269px] lg:max-w-full pl-6 pr-8 lg:pl-8 lg:pr-10 py-4 lg:py-6 rounded-tr-[32px] lg:rounded-tr-[56px]"
            )}
          >
            {sectionTitle}
          </h2>
        </div>

        <div className="hidden lg:block">
          <div className="flex flex-col">
            {desktopRows.map((row, rowIdx) => {
              const isLastRow = rowIdx === desktopRows.length - 1;
              return (
                <div key={`row-${rowIdx}`} className={isLastRow ? "py-4" : "py-4 border-b-4 border-verde-master-dark-500"}>
                  <div className="grid grid-cols-4 gap-6">
                    {row.map((c) => {
                      const isSkilling = c.id === "skilling-center";
                      const cardDescription = "description" in c ? c.description : undefined;
                      return (
                        <div key={c.id} className={isSkilling ? "min-w-[282px] self-end" : "min-w-[282px]"}>
                          <div className="h-full px-6 py-6 flex flex-col">
                            <h6 className={classNames("text-verde-master-dark-500 font-extrabold", simple ? "mb-2" : "mb-4")}>
                              {c.title}
                            </h6>

                            {cardDescription ? (
                              <p
                                className="text-verde-master-dark-500 text-lg leading-relaxed"
                                style={{
                                  fontFamily: "var(--font-mulish)",
                                  display: "-webkit-box",
                                  WebkitLineClamp: 10,
                                  WebkitBoxOrient: "vertical",
                                  overflow: "hidden",
                                }}
                              >
                                {cardDescription}
                              </p>
                            ) : (
                              <div className="flex-1" />
                            )}

                            {(!simple || isSkilling) ? (
                              <div className={cardDescription ? "pt-4 flex justify-end mt-auto" : "pt-4 mt-auto"}>
                                {(() => {
                                  const iconName = ("iconName" in c && c.iconName ? c.iconName : "ic:baseline-arrow-outward") as string;
                                  const Icon = getIcon(iconName);
                                  return (
                                    <Button
                                      variant="primary"
                                      segment={isSkilling ? "default" : "professional"}
                                      size="medium"
                                      href={c.href}
                                      iconRight={<Icon style={{ fontSize: 24 }} />}
                                      textClassName="!px-5 !py-3 whitespace-nowrap"
                                      focus="primary-a"
                                      iconCircleClassName="!h-12 !w-12"
                                    >
                                      {c.ctaText}
                                    </Button>
                                  );
                                })()}
                              </div>
                            ) : null}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {categories.length > 11 ? (
              <div className="flex flex-col items-center gap-2 mt-6 mb-8">
                <Paginator
                  currentPage={desktopPage}
                  totalPages={desktopTotalPages}
                  onPageChange={(p) => setDesktopPage(p)}
                  showMoreIndicator={desktopTotalPages > 4}
                />
              </div>
            ) : null}
          </div>
        </div>

        <div className="lg:hidden">
          <div className="border-t-4 border-verde-master-dark-500">
            {mobileVisibleItems.map((c) => (
              <div key={c.id} className="border-b-4 border-verde-master-dark-500 py-6 px-6 lg:px-0 flex flex-col">
                <h6 className="text-verde-master-dark-500 font-extrabold mb-3">{c.title}</h6>
                <p
                  className="text-verde-master-dark-500 text-base leading-relaxed"
                  style={{
                    fontFamily: "var(--font-mulish)",
                    display: "-webkit-box",
                    WebkitLineClamp: 10,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                >
                  {c.description}
                </p>

                {!simple && (
                  <div className="pt-4 mt-auto flex justify-end">
                    {(() => {
                      const Icon = getIcon(c.iconName || "ic:baseline-arrow-outward");
                      return (
                        <Button
                          variant="primary"
                          segment="professional"
                          size="small"
                          href={c.href}
                          iconRight={<Icon style={{ fontSize: 24 }} />}
                          textClassName="!px-5 !py-3 whitespace-nowrap !text-base"
                          focus="primary-a"
                          iconCircleClassName="w-12 h-12"
                        >
                          {`Explorar ${c.title}`}
                        </Button>
                      );
                    })()}
                  </div>
                )}
              </div>
            ))}

            {!simple && conclusionTitle && conclusionCtaText ? (
              <div className="py-6">
                <h6 className="text-verde-master-dark-500 font-extrabold mb-3">{conclusionTitle}</h6>
                <div className="pt-2 flex justify-end">
                  {(() => {
                    const Icon = getIcon(conclusionIconName || "ic:baseline-arrow-outward");
                    return (
                      <Button
                        variant="primary"
                        segment="default"
                        size="small"
                        href={conclusionHref}
                        iconRight={<Icon style={{ fontSize: 24 }} />}
                        textClassName="!px-5 !py-3 whitespace-nowrap !text-base"
                        focus="primary-a"
                        iconCircleClassName="w-12 h-12"
                      >
                        {conclusionCtaText}
                      </Button>
                    );
                  })()}
                </div>
              </div>
            ) : null}

            {categories.length > 5 ? (
              <div className="flex flex-col items-center gap-2 mt-6 mb-6">
                <Paginator
                  currentPage={mobilePage}
                  totalPages={mobileTotalPages}
                  onPageChange={(p) => setMobilePage(p)}
                  showMoreIndicator={mobileTotalPages > 4}
                />
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function MoreCourses({ className = "", payload }: { className?: string; payload?: unknown }) {
  const payloadObj = isRecord(payload) ? (payload as UnknownRecord) : undefined;
  const data = payloadObj && isRecord(payloadObj.data) ? (payloadObj.data as UnknownRecord) : undefined;

  const enableSimpleStyle = getFirstValue(data?.field_enable_simple_style) === "1";
  return <MoreCoursesContent className={className} data={data} simple={enableSimpleStyle} />;
}
