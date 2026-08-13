"use client";

import { useCallback, useEffect, useMemo, useState, type ComponentType, type FormEvent, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { useTurnstile } from "@/hooks/useTurnstile";
import { SendOutlined } from "@mui/icons-material";
import { MultiSelect, Button, Spinner, SafeHtml, type MultiSelectOption } from "@/components/ui";
import { getIcon } from "@/utils/icons";
import { formatMXN } from "@/utils/format";
import EmailInput, { isValidEmail } from "@/components/ui/EmailInput";
import { useGeoLocale } from "@/lib/i18n/useGeoLocale";
import {
  getAmount,
  getCampusOptions,
  getEducationalLevelOptions,
  getPeriodOptions,
  getPlanningEntities,
  getProgramOptions,
  submitPlanningNotification,
} from "@/services/planning/planning";
import { trackGenerateLead } from "@/lib/analytics";

export interface PlanningFormProps {
  lang?: "es" | "en";
  hiddenH1Text?: string;
  title?: string;
  descriptionHtml?: string;
  nivelPlaceholder?: string;
  programPlaceholder?: string;
  campusPlaceholder?: string;
  periodPlaceholder?: string;
  successMessage?: string;
  errorMessage?: string;
  contactInformation?: string;
  emailPlaceholder?: string;
  contactText?: string;
  contactIconName?: string;
  contactHref?: string;
  className?: string;
}

type FormPhase = "filling" | "submitting" | "success" | "error";

const getDefaultCopy = (lang: "es" | "en") => {
  if (lang === "en") {
    return {
      title: "We help you plan",
      description: "Choose the following options to receive a tuition estimate in your email.",
      nivelPlaceholder: "Educational level",
      programPlaceholder: "Program type",
      campusPlaceholder: "Campus",
      periodPlaceholder: "Period",
      emailPlaceholder: "Your email",
      buttonText: "Request your plan",
      newPlanningText: "New planning",
      successMessage: "We sent the estimate to your email.",
      errorMessage: "We couldn't send your estimate. Please try again.",
      loadError: "We couldn't load planning options. Please try again.",
      contactInformation: "Contact Information",
      contactText: "Contact us",
    };
  }

  return {
    title: "Te ayudamos a planificar",
    description: "Elige las siguientes opciones para recibir una estimación de colegiatura a tu correo.",
    nivelPlaceholder: "Nivel educativo",
    programPlaceholder: "Tipo de programa",
    campusPlaceholder: "Campus",
    periodPlaceholder: "Período",
    emailPlaceholder: "Tu correo",
    buttonText: "Solicita tu plan",
    newPlanningText: "Nueva planificación",
    successMessage: "Te enviamos la estimación a tu correo.",
    errorMessage: "No pudimos enviar tu estimación. Intenta de nuevo.",
    loadError: "No pudimos cargar las opciones de planificación. Intenta de nuevo.",
    contactInformation: "Información de Contacto",
    contactText: "Contáctanos",
  };
};

interface UsePlanningOptionsArgs {
  lang: "es" | "en";
  resetKey: number;
  tLoadError: string;
  nivelValue: string;
  programValue: string;
  campusValue: string;
}

function usePlanningOptions({
  lang,
  resetKey,
  tLoadError,
  nivelValue,
  programValue,
  campusValue,
}: UsePlanningOptionsArgs) {
  const [nivelOptions, setNivelOptions] = useState<MultiSelectOption[]>([]);
  const [programOptions, setProgramOptions] = useState<MultiSelectOption[]>([]);
  const [campusOptions, setCampusOptions] = useState<MultiSelectOption[]>([]);
  const [periodOptions, setPeriodOptions] = useState<MultiSelectOption[]>([]);

  const [loadingNivel, setLoadingNivel] = useState(false);
  const [loadingProgram, setLoadingProgram] = useState(false);
  const [loadingCampus, setLoadingCampus] = useState(false);
  const [loadingPeriod, setLoadingPeriod] = useState(false);

  const [loadError, setLoadError] = useState<string | null>(null);
  const [amountValue, setAmountValue] = useState<number>(0);

  const loadNivelOptions = useCallback(async () => {
    setLoadingNivel(true);
    setLoadError(null);
    setAmountValue(0);
    try {
      const entities = await getPlanningEntities(lang);
      setNivelOptions(getEducationalLevelOptions(entities, lang));
    } catch {
      setNivelOptions([]);
      setLoadError(tLoadError);
    } finally {
      setLoadingNivel(false);
    }
  }, [lang, tLoadError]);

  useEffect(() => {
    loadNivelOptions();
  }, [loadNivelOptions, resetKey]);

  useEffect(() => {
    if (!nivelValue) {
      setProgramOptions([]);
      return;
    }

    let alive = true;
    setLoadingProgram(true);
    getPlanningEntities(lang, { educationalLevel: nivelValue })
      .then((entities) => {
        if (!alive) return;
        setProgramOptions(getProgramOptions(entities, lang));
      })
      .catch(() => {
        if (!alive) return;
        setProgramOptions([]);
        setLoadError(tLoadError);
      })
      .finally(() => {
        if (!alive) return;
        setLoadingProgram(false);
      });

    return () => {
      alive = false;
    };
  }, [lang, nivelValue, tLoadError]);

  useEffect(() => {
    if (!nivelValue || !programValue) {
      setCampusOptions([]);
      return;
    }

    let alive = true;
    setLoadingCampus(true);
    getPlanningEntities(lang, { educationalLevel: nivelValue, program: programValue })
      .then((entities) => {
        if (!alive) return;
        setCampusOptions(getCampusOptions(entities));
      })
      .catch(() => {
        if (!alive) return;
        setCampusOptions([]);
        setLoadError(tLoadError);
      })
      .finally(() => {
        if (!alive) return;
        setLoadingCampus(false);
      });

    return () => {
      alive = false;
    };
  }, [lang, nivelValue, programValue, tLoadError]);

  useEffect(() => {
    if (!nivelValue || !programValue || !campusValue) {
      setPeriodOptions([]);
      return;
    }

    let alive = true;
    setLoadingPeriod(true);
    getPlanningEntities(lang, {
      educationalLevel: nivelValue,
      program: programValue,
      campus: campusValue,
    })
      .then((entities) => {
        if (!alive) return;
        setPeriodOptions(getPeriodOptions(entities));
        setAmountValue(getAmount(entities));
      })
      .catch(() => {
        if (!alive) return;
        setPeriodOptions([]);
        setLoadError(tLoadError);
      })
      .finally(() => {
        if (!alive) return;
        setLoadingPeriod(false);
      });

    return () => {
      alive = false;
    };
  }, [lang, nivelValue, programValue, campusValue, tLoadError]);

  return {
    nivelOptions,
    programOptions,
    campusOptions,
    periodOptions,
    loadingNivel,
    loadingProgram,
    loadingCampus,
    loadingPeriod,
    loadError,
    amountValue,
  };
}

function resolveHrefWithLocale(href: string, pathname: string | null | undefined): string {
  const seg = (pathname?.split("/")[1] || "").toLowerCase();
  const prefix = seg === "en" ? "/en" : "/es";

  if (/^(https?:\/\/|\/\/|mailto:|tel:)/i.test(href)) return href;
  if (href.startsWith("/en/") || href === "/en") return href;
  if (href.startsWith("/es/") || href === "/es") return href;
  if (!href.startsWith("/")) return `${prefix}/${href}`;
  if (href === "/") return prefix;
  return `${prefix}${href}`;
}

interface UsePlanningSubmitArgs {
  lang: "es" | "en";
  email: string;
  nivelValue: string;
  programValue: string;
  campusValue: string;
  periodValue: string;
  amountValue: number;
  resolvedErrorMessage: string;
  getTurnstileToken: () => Promise<string | null | undefined>;
  setEmailTouched: (v: boolean) => void;
  setFormPhase: (phase: FormPhase) => void;
  setSubmitError: (error: string | null) => void;
  isFormComplete: boolean;
  isLocked: boolean;
}

function usePlanningSubmit({
  lang,
  email,
  nivelValue,
  programValue,
  campusValue,
  periodValue,
  amountValue,
  resolvedErrorMessage,
  getTurnstileToken,
  setEmailTouched,
  setFormPhase,
  setSubmitError,
  isFormComplete,
  isLocked,
}: UsePlanningSubmitArgs) {
  const handleSubmit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      setEmailTouched(true);
      if (!isFormComplete || isLocked) return;

      setFormPhase("submitting");
      setSubmitError(null);

      try {
        const token = await getTurnstileToken();

        if (!token) {
          setFormPhase("error");
          setSubmitError(resolvedErrorMessage);
          return;
        }

        await submitPlanningNotification({
          lang,
          email: email.trim(),
          educational_level: nivelValue,
          program_type: programValue,
          campus: campusValue,
          period: periodValue,
          amount: formatMXN(amountValue),
          turnstile_token: token,
        });

        setFormPhase("success");
        trackGenerateLead({
          form_id: "planning",
          form_name: "Planning Form",
          extra: {
            educational_level: nivelValue,
            program_type: programValue,
            campus: campusValue,
            period: periodValue,
            lang,
          },
        });
      } catch {
        setFormPhase("error");
        setSubmitError(resolvedErrorMessage);
      }
    },
    [
      lang,
      email,
      nivelValue,
      programValue,
      campusValue,
      periodValue,
      amountValue,
      resolvedErrorMessage,
      getTurnstileToken,
      setEmailTouched,
      setFormPhase,
      setSubmitError,
      isFormComplete,
      isLocked,
    ]
  );

  return { handleSubmit };
}

interface PlanningFormResultProps {
  formPhase: FormPhase;
  resolvedSuccessMessage: string;
  submitError: string | null;
  resolvedContactInformacionMessage: string;
  contactInformation?: string;
  resolvedContactText: string;
  contactHref?: string;
  handleContactClick: () => void;
  ContactIcon: ComponentType<{ style?: { fontSize?: number | string } }>;
  handleReset: () => void;
  newPlanningText: string;
}

function PlanningFormResult({
  formPhase,
  resolvedSuccessMessage,
  submitError,
  resolvedContactInformacionMessage,
  contactInformation,
  resolvedContactText,
  contactHref,
  handleContactClick,
  ContactIcon,
  handleReset,
  newPlanningText,
}: PlanningFormResultProps) {
  return (
    <>
      <div
        className="text-blanco text-base py-4 mb-6"
        style={{ fontFamily: "var(--font-mulish)" }}
      >
        {formPhase === "success" ? (
          <p className="text-verde-master-bright-500 font-bold">{resolvedSuccessMessage}</p>
        ) : null}

        {formPhase === "error" && submitError ? (
          <p style={{ color: "#F88A8A", fontWeight: "bold" }}>{submitError}</p>
        ) : null}

        <br />

        {resolvedContactInformacionMessage ? (
          contactInformation ? (
            <SafeHtml
              as="div"
              className={
                formPhase === "error"
                  ? "tecmi-link-dark [&_a]:!text-[#F88A8A] [&_a]:hover:!text-[#F88A8A] [&_a]:!underline"
                  : "tecmi-link-dark"
              }
              html={resolvedContactInformacionMessage}
            />
          ) : (
            <p>{resolvedContactInformacionMessage}</p>
          )
        ) : null}
      </div>

      <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
        {resolvedContactText && contactHref ? (
          <Button
            type="button"
            variant="outline-inverse"
            size="medium"
            segment="form"
            focus="secondary-a-dark"
            onClick={handleContactClick}
            iconRight={<ContactIcon style={{ fontSize: 24 }} />}
            className="text-blanco"
            iconCircleClassName="w-12 h-12"
          >
            {resolvedContactText}
          </Button>
        ) : null}

        <Button
          type="button"
          variant="primary"
          size="medium"
          segment="default"
          focus="secondary-a-dark"
          onClick={handleReset}
          iconRight={<ArrowForwardIcon style={{ fontSize: 24 }} />}
          className="text-verde-master-dark-900! border-verde-master-bright-500!"
          iconCircleClassName="w-12 h-12"
        >
          {newPlanningText}
        </Button>
      </div>
    </>
  );
}

interface PlanningFormFieldsProps {
  resolvedDescription: string;
  descriptionHtml?: string;
  loadError: string | null;
  nivelOptions: MultiSelectOption[];
  selectedNivel: string[];
  setSelectedNivel: (v: string[]) => void;
  programOptions: MultiSelectOption[];
  selectedProgram: string[];
  setSelectedProgram: (v: string[]) => void;
  campusOptions: MultiSelectOption[];
  selectedCampus: string[];
  setSelectedCampus: (v: string[]) => void;
  periodOptions: MultiSelectOption[];
  selectedPeriod: string[];
  setSelectedPeriod: (v: string[]) => void;
  setSubmitError: (v: string | null) => void;
  phNivel: string;
  phProgram: string;
  phCampus: string;
  phPeriod: string;
  nivelValue: string;
  programValue: string;
  campusValue: string;
  periodValue: string;
  isLocked: boolean;
  loadingNivel: boolean;
  loadingProgram: boolean;
  loadingCampus: boolean;
  loadingPeriod: boolean;
  email: string;
  setEmail: (v: string) => void;
  setEmailTouched: (v: boolean) => void;
  phEmail: string;
  emailTouched: boolean;
  TurnstileWidget: ReactNode;
  isFormComplete: boolean;
  formPhase: FormPhase;
  turnstileToken: string | null;
  handleSubmit: (e: FormEvent) => Promise<void>;
  buttonText: string;
}

function PlanningFormFields({
  resolvedDescription,
  descriptionHtml,
  loadError,
  nivelOptions,
  selectedNivel,
  setSelectedNivel,
  programOptions,
  selectedProgram,
  setSelectedProgram,
  campusOptions,
  selectedCampus,
  setSelectedCampus,
  periodOptions,
  selectedPeriod,
  setSelectedPeriod,
  setSubmitError,
  phNivel,
  phProgram,
  phCampus,
  phPeriod,
  nivelValue,
  programValue,
  campusValue,
  periodValue,
  isLocked,
  loadingNivel,
  loadingProgram,
  loadingCampus,
  loadingPeriod,
  email,
  setEmail,
  setEmailTouched,
  phEmail,
  emailTouched,
  TurnstileWidget,
  isFormComplete,
  formPhase,
  turnstileToken,
  handleSubmit,
  buttonText,
}: PlanningFormFieldsProps) {
  return (
    <>
      {resolvedDescription ? (
        descriptionHtml ? (
          <SafeHtml
            as="div"
            className="text-blanco text-base py-4 mb-6 opacity-80"
            style={{ fontFamily: "var(--font-mulish)" }}
            html={resolvedDescription}
          />
        ) : (
          <p
            className="text-blanco text-base py-4 mb-6 opacity-80"
            style={{ fontFamily: "var(--font-mulish)" }}
          >
            {resolvedDescription}
          </p>
        )
      ) : null}

      {loadError ? (
        <p className="text-blanco text-sm mb-4 opacity-90" style={{ fontFamily: "var(--font-mulish)" }}>
          {loadError}
        </p>
      ) : null}

      <form onSubmit={handleSubmit} noValidate>
        <div className="flex flex-col lg:flex-row gap-6 mb-6 justify-center">
          <div className="relative w-full lg:max-w-[320px]">
            <MultiSelect
              checkboxIconAfterSelecting={true}
              options={nivelOptions}
              value={selectedNivel}
              onChange={(v) => {
                setSelectedNivel(v.slice(-1));
                setSelectedProgram([]);
                setSelectedCampus([]);
                setSelectedPeriod([]);
                setSubmitError(null);
              }}
              placeholder={phNivel}
              className="max-w-none! lg:max-w-none!"
              buttonClassName="rounded-[8px] h-12"
              success={Boolean(nivelValue)}
              disabled={isLocked || loadingNivel}
              loading={loadingNivel}
            />
          </div>

          <div className="relative w-full lg:max-w-[320px]">
            <MultiSelect
              checkboxIconAfterSelecting={true}
              options={programOptions}
              value={selectedProgram}
              onChange={(v) => {
                setSelectedProgram(v.slice(-1));
                setSelectedCampus([]);
                setSelectedPeriod([]);
                setSubmitError(null);
              }}
              placeholder={phProgram}
              className="max-w-none! lg:max-w-none!"
              buttonClassName="rounded-[8px] h-12"
              success={Boolean(programValue)}
              disabled={isLocked || !nivelValue || loadingProgram || programOptions.length === 0}
              loading={loadingProgram}
            />
          </div>

          <div className="relative w-full lg:max-w-[320px]">
            <MultiSelect
              checkboxIconAfterSelecting={true}
              options={campusOptions}
              value={selectedCampus}
              onChange={(v) => {
                setSelectedCampus(v.slice(-1));
                setSelectedPeriod([]);
                setSubmitError(null);
              }}
              placeholder={phCampus}
              className="max-w-none! lg:max-w-none!"
              buttonClassName="rounded-[8px] h-12"
              success={Boolean(campusValue)}
              disabled={isLocked || !programValue || loadingCampus || campusOptions.length === 0}
              loading={loadingCampus}
            />
          </div>

          <div className="relative w-full lg:max-w-[320px]">
            <MultiSelect
              checkboxIconAfterSelecting={true}
              options={periodOptions}
              value={selectedPeriod}
              onChange={(v) => {
                setSelectedPeriod(v.slice(-1));
                setSubmitError(null);
              }}
              placeholder={phPeriod}
              className="max-w-none! lg:max-w-none!"
              buttonClassName="rounded-[8px] h-12"
              success={Boolean(periodValue)}
              disabled={isLocked || !campusValue || loadingPeriod || periodOptions.length === 0}
              loading={loadingPeriod}
            />
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:justify-center gap-4 lg:gap-6">
          <div className="relative w-full lg:max-w-[320px]">
            <EmailInput
              value={email}
              onChange={(v) => {
                setEmail(v);
                setSubmitError(null);
              }}
              onBlur={() => setEmailTouched(true)}
              placeholder={phEmail}
              disabled={isLocked}
              touched={emailTouched}
            />
          </div>

          <div className="relative w-full lg:max-w-[320px] lg:w-fit">
            {TurnstileWidget}
          </div>

          <Button
            type="submit"
            disabled={!isFormComplete || formPhase === "submitting" || !turnstileToken}
            variant="primary"
            size="medium"
            segment="default"
            iconRight={
              !isFormComplete
                ? <ArrowForwardIcon />
                : formPhase === "submitting"
                  ? <Spinner size={16} />
                  : <SendOutlined />
            }
            className={
              isFormComplete && formPhase !== "submitting"
                ? "text-verde-master-dark-900! border-verde-master-bright-500!"
                : ""
            }
          >
            {buttonText}
          </Button>
        </div>
      </form>
    </>
  );
}

export default function PlanningForm({
  lang: propLang,
  hiddenH1Text,
  title,
  descriptionHtml,
  nivelPlaceholder,
  programPlaceholder,
  campusPlaceholder,
  periodPlaceholder,
  emailPlaceholder,
  contactInformation,
  successMessage: successMessageProp,
  errorMessage: errorMessageProp,
  contactText,
  contactIconName,
  contactHref,
  className = "",
}: PlanningFormProps) {
  const { locale } = useGeoLocale();
  const pathname = usePathname();
  const router = useRouter();
  const langFromPath = ((pathname?.split("/")[1] || "") as string).toLowerCase() === "en" ? "en" : "es";
  const lang = propLang || langFromPath || (locale === "en" ? "en" : "es");
  const t = getDefaultCopy(lang);

  const [selectedNivel, setSelectedNivel] = useState<string[]>([]);
  const [selectedProgram, setSelectedProgram] = useState<string[]>([]);
  const [selectedCampus, setSelectedCampus] = useState<string[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState<string[]>([]);
  const [email, setEmail] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);

  const [formPhase, setFormPhase] = useState<FormPhase>("filling");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const { getToken: getTurnstileToken, resetToken: resetTurnstileToken, token: turnstileToken, TurnstileWidget } = useTurnstile({
    action: "submit-planning-form",
  });

  const nivelValue = selectedNivel[0] ?? "";
  const programValue = selectedProgram[0] ?? "";
  const campusValue = selectedCampus[0] ?? "";
  const periodValue = selectedPeriod[0] ?? "";

  const {
    nivelOptions,
    programOptions,
    campusOptions,
    periodOptions,
    loadingNivel,
    loadingProgram,
    loadingCampus,
    loadingPeriod,
    loadError,
    amountValue,
  } = usePlanningOptions({
    lang,
    resetKey,
    tLoadError: t.loadError,
    nivelValue,
    programValue,
    campusValue,
  });

  const emailValid = isValidEmail(email);

  const isFormComplete = Boolean(nivelValue && programValue && campusValue && periodValue && emailValid);
  const isLocked = formPhase === "submitting" || formPhase === "success";

  const ContactIcon = useMemo(() => {
    return contactIconName ? getIcon(contactIconName, ArrowForwardIcon) : ArrowForwardIcon;
  }, [contactIconName]);

  const resolvedTitle = (title || t.title).trim();
  const resolvedDescription = descriptionHtml?.trim() || t.description;
  const phNivel = (nivelPlaceholder || t.nivelPlaceholder).trim();
  const phProgram = (programPlaceholder || t.programPlaceholder).trim();
  const phCampus = (campusPlaceholder || t.campusPlaceholder).trim();
  const phPeriod = (periodPlaceholder || t.periodPlaceholder).trim();
  const phEmail = (emailPlaceholder || t.emailPlaceholder).trim();
  const resolvedSuccessMessage = (successMessageProp || t.successMessage).trim();
  const resolvedContactInformacionMessage = (contactInformation || t.contactInformation).trim();
  const resolvedErrorMessage = (errorMessageProp || t.errorMessage).trim();
  const resolvedContactText = (contactText || t.contactText).trim();

  const showResultScreen = formPhase === "success" || formPhase === "error";

  const handleReset = () => {
    setSelectedNivel([]);
    setSelectedProgram([]);
    setSelectedCampus([]);
    setSelectedPeriod([]);
    setEmail("");
    setEmailTouched(false);
    setFormPhase("filling");
    setSubmitError(null);
    resetTurnstileToken();
    setResetKey((k) => k + 1);
  };

  const handleContactClick = () => {
    const href = (contactHref || "").trim();
    if (!href) return;
    const finalHref = resolveHrefWithLocale(href, pathname);
    if (/^(https?:\/\/|\/\/|mailto:|tel:)/i.test(finalHref)) {
      window.location.href = finalHref;
      return;
    }
    router.push(finalHref);
  };

  const { handleSubmit } = usePlanningSubmit({
    lang,
    email,
    nivelValue,
    programValue,
    campusValue,
    periodValue,
    amountValue,
    resolvedErrorMessage,
    getTurnstileToken,
    setEmailTouched,
    setFormPhase,
    setSubmitError,
    isFormComplete,
    isLocked,
  });

  return (
    <section className={`w-full ${className}`.trim()}>
      {hiddenH1Text ? <h1 className="sr-only">{hiddenH1Text}</h1> : null}

      <div className="w-full max-w-content mx-auto px-4 lg:px-10">
        <div className="relative mt-8 md:mt-12">
          {resolvedTitle ? (
            <div className="absolute left-0 top-0 -translate-y-1/2 z-20 max-w-[594px] inline-flex bg-white rounded-br-[32px] lg:rounded-br-[56px] pl-4 lg:pl-8 pr-8 lg:pr-10 py-4 lg:py-6">
              <h4 className="text-verde-master-dark-500 font-extrabold leading-[0.95] text-[28px] lg:text-[32px]">
                {resolvedTitle}
              </h4>
            </div>
          ) : null}

          <div>
            <div className="bg-verde-master-dark-500 rounded-tr-[32px] lg:rounded-tr-[56px] rounded-bl-[32px] lg:rounded-bl-[56px] pt-[40px] lg:pt-10">
              <div className="px-4 lg:px-[104px] py-6 lg:pb-10">
                {showResultScreen ? (
                  <PlanningFormResult
                    formPhase={formPhase}
                    resolvedSuccessMessage={resolvedSuccessMessage}
                    submitError={submitError}
                    resolvedContactInformacionMessage={resolvedContactInformacionMessage}
                    contactInformation={contactInformation}
                    resolvedContactText={resolvedContactText}
                    contactHref={contactHref}
                    handleContactClick={handleContactClick}
                    ContactIcon={ContactIcon}
                    handleReset={handleReset}
                    newPlanningText={t.newPlanningText}
                  />
                ) : (
                  <PlanningFormFields
                    resolvedDescription={resolvedDescription}
                    descriptionHtml={descriptionHtml}
                    loadError={loadError}
                    nivelOptions={nivelOptions}
                    selectedNivel={selectedNivel}
                    setSelectedNivel={setSelectedNivel}
                    programOptions={programOptions}
                    selectedProgram={selectedProgram}
                    setSelectedProgram={setSelectedProgram}
                    campusOptions={campusOptions}
                    selectedCampus={selectedCampus}
                    setSelectedCampus={setSelectedCampus}
                    periodOptions={periodOptions}
                    selectedPeriod={selectedPeriod}
                    setSelectedPeriod={setSelectedPeriod}
                    setSubmitError={setSubmitError}
                    phNivel={phNivel}
                    phProgram={phProgram}
                    phCampus={phCampus}
                    phPeriod={phPeriod}
                    nivelValue={nivelValue}
                    programValue={programValue}
                    campusValue={campusValue}
                    periodValue={periodValue}
                    isLocked={isLocked}
                    loadingNivel={loadingNivel}
                    loadingProgram={loadingProgram}
                    loadingCampus={loadingCampus}
                    loadingPeriod={loadingPeriod}
                    email={email}
                    setEmail={setEmail}
                    setEmailTouched={setEmailTouched}
                    phEmail={phEmail}
                    emailTouched={emailTouched}
                    TurnstileWidget={TurnstileWidget}
                    isFormComplete={isFormComplete}
                    formPhase={formPhase}
                    turnstileToken={turnstileToken}
                    handleSubmit={handleSubmit}
                    buttonText={t.buttonText}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
