"use client";

import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { Button, SafeHtml } from "@/components/ui";
import { addTargetBlankToExternalLinks, wrapTablesWithScroll } from "@/helpers/htmlContent";

export type FaqItem = {
  question: string;
  answerHtml: string;
};

export type FaqCta = {
  label: string;
  href?: string;
  isOutline?: boolean;
};

export type FrequentlyAskedQuestionsProps = {
  title?: string;
  items: FaqItem[];
  ctas?: FaqCta[];
  footerQuestion?: string;
  footerTextHtml?: string;
  footerCta?: { label: string; href?: string };
  className?: string;
};

export default function FrequentlyAskedQuestions({
  title,
  items = [],
  ctas = [],
  footerQuestion,
  footerTextHtml,
  footerCta,
  className = "",
}: FrequentlyAskedQuestionsProps) {
  if (!items.length) return null;

  return (
    <section className={`w-full ${className}`}>
      <div className="w-full max-w-content mx-auto px-4 lg:px-10">
        {title && (
          <h4 className="text-verde-master-dark-500 mb-6 lg:px-8">
            {title}
          </h4>
        )}

        {/* Content block: dark bg on mobile, transparent on desktop */}
        <div className="px-4 lg:px-[104px] py-4 lg:py-6">

            <div className="flex flex-col gap-6 lg:gap-12">
              {items.map((item, idx) => (
                <div key={idx}>
                  <h6 className="text-verde-master-dark-500 mb-4">
                    {idx + 1}. {item.question}
                  </h6>
                  <SafeHtml
                    as="div"
                    className="prose text-verde-master-dark-500 text-base [&_strong]:font-bold [&_b]:font-bold [&_p]:mb-3 [&_p:last-child]:mb-0"
                    style={{ fontFamily: "var(--font-mulish)" }}
                    html={addTargetBlankToExternalLinks(wrapTablesWithScroll(item.answerHtml))}
                  />
                </div>
              ))}
            

            {ctas.length > 0 && (
              <div className="flex flex-col lg:flex-row items-start lg:items-center gap-6 lg:gap-12">
                {ctas.map((cta, idx) =>
                  cta.isOutline ? (
                    <Button
                      key={idx}
                      href={cta.href}
                      variant="outline-inverse"
                      focus="secondary-b"
                      className="focus:!ring-transparent lg:w-fit !pl-5 !py-1 !gap-5"
                      textClassName="text-verde-master-medium-500 group-hover:text-verde-master-dark-500 !ml-0 w-full text-center"
                      iconCircleClassName="border-verde-master-medium-500 group-hover:border-verde-master-dark-500 text-verde-master-medium-500 min-w-12 !bg-transparent"
                      segment="banner"
                      size="medium"
                      iconRight={<OpenInNewIcon style={{ fontSize: 24 }} />}
                      fullWidth
                    >
                      {cta.label}
                    </Button>
                  ) : (
                    <Button
                      key={idx}
                      href={cta.href}
                      variant="primary"
                      focus="primary-a"
                      segment="professional"
                      iconCircleClassName="w-12 h-12"
                      className="lg:w-fit"
                      size="medium"
                      iconRight={<ArrowForwardIcon style={{ fontSize: 24 }} />}
                      fullWidth
                    >
                      {cta.label}
                    </Button>
                  )
                )}
              </div>
            )}
          </div>

          {(footerQuestion || footerTextHtml || footerCta) && (
            <>
              <hr className="border-t border-verde-master-medium-500 border-2 my-6 lg:my-12" />
              <div className="flex flex-col gap-4">
                {footerQuestion && (
                  <h6 className="text-verde-master-dark-500">
                    {footerQuestion}
                  </h6>
                )}
                {footerTextHtml && (
                  <SafeHtml
                    as="div"
                    className="text-verde-master-dark-500 text-base [&_strong]:font-bold [&_b]:font-bold"
                    style={{ fontFamily: "var(--font-mulish)" }}
                    html={addTargetBlankToExternalLinks(footerTextHtml)}
                  />
                )}
                {footerCta && (
                  <div>
                    <Button
                      href={footerCta.href}
                      variant="primary"
                      focus="primary-b"
                      segment="postgraduates"
                      size="medium"
                      iconRight={<ArrowForwardIcon />}
                      iconCircleClassName="w-12 h-12"
                    >
                      {footerCta.label}
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
