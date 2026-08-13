"use client";

import { useCallback, useEffect, useMemo, useState, type ComponentType, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import {
  CloseOutlined,
  ErrorOutlineOutlined,
  SendOutlined,
} from "@mui/icons-material";
import { useTurnstile } from "@/hooks/useTurnstile";
import { MultiSelect, Button, Spinner, SafeHtml, type MultiSelectOption } from "@/components/ui";
import { getIcon } from "@/utils/icons";
import { formatMXN } from "@/utils/format";
import EmailInput, { areAllEmailsValid } from "@/components/ui/EmailInput";
import { trackGenerateLead } from "@/lib/analytics";
import { useGeoLocale } from "@/lib/i18n/useGeoLocale";
import {
  getQuoteEntities,
  getQuoteEducationalLevelOptions,
  getQuoteLevelInfo,
  calculateQuoteForLevel,
  submitQuoteEmail,
  type QuoteCalculation,
  type QuoteEntity,
} from "@/services/planning/quoteCalculator";


export interface QuoteCalculatorFormProps {
  lang?: "es" | "en";
  hiddenH1Text?: string;
  title?: string;
  descriptionHtml?: string;
  nivelPlaceholder?: string;
  materiaPlaceholder?: string;
  emailPlaceholder?: string;
  materiaErrorMessage?: string;
  successMessage?: string;
  errorMessage?: string;
  contactInformation?: string;
  contactText?: string;
  contactIconName?: string;
  contactHref?: string;
  className?: string;
}

type FormStep = "cotizacion" | "resultado" | "email" | "success" | "error";

const getDefaultCopy = (lang: "es" | "en") => {
  if (lang === "en") {
    return {
      title: "Quote our study levels at today's cost and plan your future",
      nivelPlaceholder: "Choose educational level",
      materiaPlaceholder: "Num. of subjects",
      materiaErrorMessage: "Too many credits or courses",
      emailPlaceholder: "Your email",
      buttonText: "Calculate quote",
      newQuoteText: "New quote",
      successMessage: "We sent the quote to your email.",
      errorMessage: "We couldn't send your quote. Please try again.",
      loadError: "We couldn't load quote options. Please try again.",
      contactInformation: "Contact Information",
      contactText: "Contact us",
      sendByEmailText: "Send quote",
      cancelText: "Cancel",
      sendByEmailPlaceholder: "Send by email",
      unitCostLabel: "Unit cost:",
      totalLabel: "Total amount:",
      levelLabel: "Educational level",
      subjectsLabel: "Num. of subjects",
      validityLabel: "Validity:",
      tooManyError: "Too many subjects or credits",
      levelInfo: "This level has approximately",
      limitText: "The quote limit is",
      notesTitle: "NOTE:",
    };
  }

  return {
    title: "Cotiza nuestros niveles de estudios al costo de hoy y planifica tu futuro",
    nivelPlaceholder: "Elige nivel educativo",
    materiaPlaceholder: "Núm. de materias",
    emailPlaceholder: "Tu correo",
    materiaErrorMessage: "Demasiados créditos o materias",
    buttonText: "Calcular cotización",
    newQuoteText: "Nueva cotización",
    successMessage: "Te enviamos la cotización a tu correo.",
    errorMessage: "No pudimos enviar tu cotización. Intenta de nuevo.",
    loadError: "No pudimos cargar las opciones de cotización. Intenta de nuevo.",
    contactInformation: "Información de Contacto",
    contactText: "Contáctanos",
    sendByEmailText: "Enviar cotización",
    cancelText: "Cancelar",
    sendByEmailPlaceholder: "Enviar por correo",
    unitCostLabel: "Costo unitario:",
    totalLabel: "Total a pagar:",
    levelLabel: "Nivel educativo",
    subjectsLabel: "Núm. de materias",
    validityLabel: "Vigencia:",
    tooManyError: "Demasiados créditos o materias",
    levelInfo: "Este nivel de estudios cuenta aproximadamente con",
    limitText: "El límite a cotizar es de",
    notesTitle: "NOTA:",
  };
};

interface UseQuoteOptionsArgs {
  lang: "es" | "en";
  resetKey: number;
  tLoadError: string;
}

function useQuoteOptions({ lang, resetKey, tLoadError }: UseQuoteOptionsArgs) {
  const [nivelOptions, setNivelOptions] = useState<MultiSelectOption[]>([]);
  const [quoteEntities, setQuoteEntities] = useState<QuoteEntity[]>([]);
  const [loadingNivel, setLoadingNivel] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadNivelOptions = useCallback(async () => {
    setLoadingNivel(true);
    setLoadError(null);
    try {
      const entities = await getQuoteEntities(lang);
      setQuoteEntities(entities);
      setNivelOptions(getQuoteEducationalLevelOptions(entities, lang));
    } catch {
      setNivelOptions([]);
      setQuoteEntities([]);
      setLoadError(tLoadError);
    } finally {
      setLoadingNivel(false);
    }
  }, [lang, tLoadError]);

  useEffect(() => {
    loadNivelOptions();
  }, [loadNivelOptions, resetKey]);

  return { nivelOptions, quoteEntities, loadingNivel, loadError };
}

interface QuoteCalculatorResultProps {
  formStep: FormStep;
  resolvedSuccessMessage: string;
  submitError: string | null;
  resolvedContactInfo: string;
  contactInformation: string | undefined;
  resolvedContactText: string;
  contactHref: string | undefined;
  handleContactClick: () => void;
  ContactIcon: ComponentType<{ style?: { fontSize?: number | string } }>;
  newQuoteText: string;
  handleReset: () => void;
}

function QuoteCalculatorResult({
  formStep,
  resolvedSuccessMessage,
  submitError,
  resolvedContactInfo,
  contactInformation,
  resolvedContactText,
  contactHref,
  handleContactClick,
  ContactIcon,
  newQuoteText,
  handleReset,
}: QuoteCalculatorResultProps) {
  return (
    <div>
      <div
        className="text-blanco text-sm lg:text-base mb-4 lg:mb-6"
        style={{ fontFamily: "var(--font-mulish)" }}
      >
        {formStep === "success" ? (
          <p className="text-verde-master-bright-500 font-bold">{resolvedSuccessMessage}</p>
        ) : null}

        {formStep === "error" && submitError ? (
          <p style={{ color: "#F88A8A", fontWeight: "bold" }}>{submitError}</p>
        ) : null}

        <br />

        {resolvedContactInfo ? (
          contactInformation ? (
            <SafeHtml
              as="div"
              className={
                formStep === "error"
                  ? "tecmi-link-dark [&_a]:!text-[#F88A8A] [&_a]:hover:!text-[#F88A8A] [&_a]:!underline"
                  : "tecmi-link-dark"
              }
              html={resolvedContactInfo}
            />
          ) : (
            <p>{resolvedContactInfo}</p>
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
          {newQuoteText}
        </Button>
      </div>
    </div>
  );
}

interface QuoteCalculatorResultadoProps {
  nivelOptions: MultiSelectOption[];
  selectedNivel: string[];
  nivelValue: string;
  numMaterias: string;
  phNivel: string;
  phMateria: string;
  levelInfo: ReturnType<typeof getQuoteLevelInfo>;
  calculation: QuoteCalculation;
  resolvedContactInfo: string;
  contactInformation: string | undefined;
  unitCostLabel: string;
  totalLabel: string;
  notesTitle: string;
  sendByEmailPlaceholder: string;
  newQuoteText: string;
  handleGoToEmail: () => void;
  handleNewQuote: () => void;
}

function QuoteCalculatorResultado({
  nivelOptions,
  selectedNivel,
  nivelValue,
  numMaterias,
  phNivel,
  phMateria,
  levelInfo,
  calculation,
  resolvedContactInfo,
  contactInformation,
  unitCostLabel,
  totalLabel,
  notesTitle,
  sendByEmailPlaceholder,
  newQuoteText,
  handleGoToEmail,
  handleNewQuote,
}: QuoteCalculatorResultadoProps) {
  return (
    <div>
      {/* Step 1 fields - visible but disabled */}
      <form noValidate>
        <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 mb-4 lg:mb-6 justify-start">
          <div className="relative w-full lg:max-w-[320px]">
            <MultiSelect
              checkboxIconAfterSelecting={true}
              options={nivelOptions}
              value={selectedNivel}
              onChange={() => {}}
              placeholder={phNivel}
              className="max-w-none! lg:max-w-none!"
              buttonClassName="rounded-[8px] h-12"
              success={Boolean(nivelValue)}
              disabled={true}
            />
          </div>

          <div className="relative w-full lg:max-w-[250px]">
            <input
              type="number"
              value={numMaterias}
              placeholder={phMateria}
              disabled={true}
              className="w-full bg-blanco rounded-[8px] h-12 px-4 border-2 border-transparent text-sm lg:text-base [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              style={{ fontFamily: "var(--font-mulish)" }}
            />
          </div>

          {nivelValue && levelInfo.unitCost > 0 ? (
            <div
              className="flex items-center text-blanco shrink-0 whitespace-nowrap"
              style={{ fontFamily: "var(--font-mulish)" }}
            >
              <span className="pr-2 py-0 lg:py-3 text-sm lg:text-base">{unitCostLabel}</span>
              <span className="font-bold ml-1 lg:text-lg">
                {formatMXN(levelInfo.unitCost)} mxn
              </span>
            </div>
          ) : null}
        </div>
      </form>

      {/* Validity term */}
      {calculation.term ? (
        <div
          className="text-verde-master-bright-500 lg:text-lg mb-6 font-bold"
          style={{ fontFamily: "var(--font-mulish)" }}
        >
          {calculation.term}
        </div>
      ) : null}

      {/* Responsive cards - NOT using table */}
      <div
        className="text-blanco mb-4 lg:mb-6 border-2 p-4 lg:p-5"
        style={{ fontFamily: "var(--font-mulish)" }}
      >
        {/* First card: Total */}
        <div className="flex items-center gap-3 pb-3 mb-3 border-b-2 border-blanco">
          <span className="text-blanco text-sm lg:text-base">
            {totalLabel}
          </span>
          <span className="font-bold text-verde-master-bright-500 text-base lg:text-xl">
            {formatMXN(calculation.total) + ` MXN`}
          </span>
        </div>

        {/* Second card: Level and Subjects side by side */}
        <div className="flex flex-row items-center justify-around text-sm lg:text-base text-blanco font-black">
          <span >{nivelValue}</span>
          <span className="shrink-0">{numMaterias} {levelInfo.unitType}</span>
        </div>
      </div>

      {/* Notes */}
      {calculation.rows[0]?.notes ? (
        <div
          className="text-blanco mb-4 lg:mb-6 text-sm lg:text-base"
          style={{ fontFamily: "var(--font-mulish)" }}
        >
          <p className="font-bold">{notesTitle}</p>
          {calculation.rows[0].notes}
        </div>
      ) : null}

      {/* Contact Information */}
      {resolvedContactInfo ? (
        <div
          className="text-blanco mb-6 text-sm lg:text-base tecmi-link-dark"
          style={{ fontFamily: "var(--font-mulish)" }}
        >
          {contactInformation ? (
            <SafeHtml as="div" html={resolvedContactInfo} />
          ) : (
            <p>{resolvedContactInfo}</p>
          )}
        </div>
      ) : null}

      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <Button
          type="button"
          variant="outline-inverse"
          size="medium"
          segment="form"
          focus="secondary-a-dark"
          onClick={handleGoToEmail}
          iconRight={
            <SendOutlined style={{ fontSize: 22 }} />
          }
          className="text-blanco pl-0!"
          iconCircleClassName="w-12 h-12"
        >
          {sendByEmailPlaceholder}
        </Button>

        <Button
          type="button"
          variant="primary"
          size="medium"
          segment="default"
          focus="secondary-a-dark"
          onClick={handleNewQuote}
          iconRight={<ArrowForwardIcon style={{ fontSize: 24 }} />}
          className="text-verde-master-dark-900! border-verde-master-bright-500!"
          iconCircleClassName="w-12 h-12"
        >
          {newQuoteText}
        </Button>
      </div>
    </div>
  );
}

interface QuoteCalculatorEmailProps {
  resolvedDescription: string;
  descriptionHtml: string | undefined;
  submitError: string | null;
  email: string;
  setEmail: (v: string) => void;
  setEmailTouched: (v: boolean) => void;
  setSubmitError: (v: string | null) => void;
  phEmail: string;
  isLocked: boolean;
  emailTouched: boolean;
  TurnstileWidget: ReactNode;
  isEmailValid: boolean;
  isSubmitting: boolean;
  turnstileToken: string | null;
  handleCancelEmail: () => void;
  handleSubmitEmail: () => Promise<void> | void;
  cancelText: string;
  sendByEmailText: string;
}

function QuoteCalculatorEmail({
  resolvedDescription,
  descriptionHtml,
  submitError,
  email,
  setEmail,
  setEmailTouched,
  setSubmitError,
  phEmail,
  isLocked,
  emailTouched,
  TurnstileWidget,
  isEmailValid,
  isSubmitting,
  turnstileToken,
  handleCancelEmail,
  handleSubmitEmail,
  cancelText,
  sendByEmailText,
}: QuoteCalculatorEmailProps) {
  return (
    <div>
      <div
        className="text-blanco mb-6"
        style={{ fontFamily: "var(--font-mulish)" }}
      >
        {resolvedDescription ? (
          descriptionHtml ? (
            <SafeHtml
              as="div"
              style={{ fontFamily: "var(--font-mulish)" }}
              html={resolvedDescription}
            />
          ) : (
            <p style={{ fontFamily: "var(--font-mulish)" }}>
              {resolvedDescription}
            </p>
          )
        ) : null}
      </div>

      {submitError ? (
        <p
          className="text-rojo-error-500 text-sm mb-4"
          style={{ fontFamily: "var(--font-mulish)" }}
        >
          {submitError}
        </p>
      ) : null}

      <div className="flex flex-col items-center gap-4 lg:gap-6">
        <div className="w-full lg:max-w-[400px]">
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
            allowMultiple
          />
        </div>

        <div className="w-fit lg:max-w-[400px]">
          {TurnstileWidget}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button
            type="button"
            variant="outline-inverse"
            size="medium"
            segment="form"
            focus="secondary-a-dark"
            onClick={handleCancelEmail}
            disabled={isLocked}
            iconRight={<CloseOutlined style={{ fontSize: 22 }} />}
            className="text-blanco pl-0!"
            iconCircleClassName="w-12 h-12"
          >
            {cancelText}
          </Button>

          <Button
            type="button"
            variant="primary"
            size="medium"
            segment="default"
            focus="secondary-a-dark"
            onClick={handleSubmitEmail}
            disabled={!isEmailValid || isLocked || !turnstileToken}
            iconRight={
              isSubmitting ? (
                <Spinner size={16} />
              ) : (
                <SendOutlined style={{ fontSize: 22 }} />
              )
            }
            className={
              isEmailValid && !isLocked
                ? "text-verde-master-dark-900! border-verde-master-bright-500!"
                : ""
            }
            iconCircleClassName="w-12 h-12"
          >
            {sendByEmailText}
          </Button>
        </div>
      </div>
    </div>
  );
}

interface QuoteCalculatorCotizacionProps {
  loadError: string | null;
  nivelOptions: MultiSelectOption[];
  selectedNivel: string[];
  setSelectedNivel: (v: string[]) => void;
  setNumMaterias: (v: string) => void;
  setSubmitError: (v: string | null) => void;
  phNivel: string;
  nivelValue: string;
  isLocked: boolean;
  loadingNivel: boolean;
  numMaterias: string;
  phMateria: string;
  isMateriaDisabled: boolean;
  exceedsLimit: boolean;
  resolverMateriaErrorMessage: string;
  unitCostLabel: string;
  levelInfo: ReturnType<typeof getQuoteLevelInfo>;
  isFormValid: boolean;
  buttonText: string;
  levelInfoText: string;
  limitText: string;
  handleCalculate: () => void;
}

function QuoteCalculatorCotizacion({
  loadError,
  nivelOptions,
  selectedNivel,
  setSelectedNivel,
  setNumMaterias,
  setSubmitError,
  phNivel,
  nivelValue,
  isLocked,
  loadingNivel,
  numMaterias,
  phMateria,
  isMateriaDisabled,
  exceedsLimit,
  resolverMateriaErrorMessage,
  unitCostLabel,
  levelInfo,
  isFormValid,
  buttonText,
  levelInfoText,
  limitText,
  handleCalculate,
}: QuoteCalculatorCotizacionProps) {
  return (
    <>
      {loadError ? (
        <p
          className="text-blanco text-sm mb-4 opacity-90"
          style={{ fontFamily: "var(--font-mulish)" }}
        >
          {loadError}
        </p>
      ) : null}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleCalculate();
        }}
        noValidate
      >
        <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 mb-4 lg:mb-6 justify-start items-start">
          <div className="relative w-full lg:max-w-[320px]">
            <MultiSelect
              checkboxIconAfterSelecting={true}
              options={nivelOptions}
              value={selectedNivel}
              onChange={(v) => {
                setSelectedNivel(v.slice(-1));
                setNumMaterias("");
                setSubmitError(null);
              }}
              placeholder={phNivel}
              className="max-w-none! lg:max-w-none!"
              buttonClassName="rounded-[8px] h-12"
              success={Boolean(nivelValue)}
              disabled={isLocked || loadingNivel}
            />
            {loadingNivel ? (
              <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                <Spinner size={16} />
              </div>
            ) : null}
          </div>

          <div className="relative w-full lg:max-w-[250px]">
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={numMaterias}
              onChange={(e) => {
                const raw = e.target.value;
                const sanitized = raw.replace(/\D/g, "");
                setNumMaterias(sanitized);
                setSubmitError(null);
              }}
              placeholder={phMateria}
              disabled={isMateriaDisabled}
              className={`w-full bg-blanco rounded-[8px] h-12 px-4 border-2 ${
                exceedsLimit ? "border-rojo-error-500 text-rojo-error-500" : "border-transparent"
              } hover:border-verde-master-bright-500 focus:outline-none focus:ring-2 focus:ring-verde-master-medium-500 text-sm lg:text-base placeholder-almost-black-200 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
              style={{ fontFamily: "var(--font-mulish)" }}
            />
            {exceedsLimit ? (
              <ErrorOutlineOutlined
                className="absolute right-3 top-6 -translate-y-1/2 pointer-events-none text-rojo-error-500"
                fontSize="small"
              />
            ) : null}

            {exceedsLimit ? (
              <p className="text-blanco text-xs mt-1 italic flex gap-1 items-center">
                <ErrorOutlineOutlined className="text-xs!"/>
                {resolverMateriaErrorMessage}
              </p>
            ) : null}
          </div>

          <div
            className="flex items-center text-blanco shrink-0 whitespace-nowrap"
            style={{ fontFamily: "var(--font-mulish)" }}
          >
            <span className="pr-2 py-0 lg:py-3 text-sm lg:text-base">{unitCostLabel}</span>
            <span className="font-bold ml-1 lg:text-lg">
              {nivelValue && levelInfo.unitCost > 0 ? (
                formatMXN(levelInfo.unitCost) + ` mxn`
              ) : null}
            </span>
          </div>
        </div>

        {nivelValue && levelInfo.estimatedLevel ? (
          <ul className="list-disc pl-8 text-blanco">
            <li>
              <div
                className="text-blanco mb-9 text-sm lg:text-base"
                style={{ fontFamily: "var(--font-mulish)" }}
              >
                {levelInfoText} <span className="font-black">{levelInfo.estimatedLevel} {levelInfo.unitType}.</span>{" "}
                {limitText} <span className="font-black">{levelInfo.limitPerLineRaw} {levelInfo.unitType}.</span>
              </div>
            </li>
          </ul>
        ) : null}

        <div className="flex justify-center">
          <Button
            type="submit"
            disabled={!isFormValid || isLocked}
            variant="primary"
            size="medium"
            segment="default"
            iconRight={<ArrowForwardIcon style={{ fontSize: 24 }} />}
          >
            {buttonText}
          </Button>
        </div>
      </form>
    </>
  );
}

export default function QuoteCalculatorForm({
  lang: propLang,
  hiddenH1Text,
  title,
  descriptionHtml,
  nivelPlaceholder,
  materiaPlaceholder,
  materiaErrorMessage,
  emailPlaceholder,
  contactInformation,
  successMessage: successMessageProp,
  errorMessage: errorMessageProp,
  contactText,
  contactIconName,
  contactHref,
  className = "",
}: QuoteCalculatorFormProps) {
  const { locale } = useGeoLocale();
  const pathname = usePathname();
  const router = useRouter();
  const langFromPath =
    ((pathname?.split("/")[1] || "") as string).toLowerCase() === "en"
      ? "en"
      : "es";
  const lang = propLang || langFromPath || (locale === "en" ? "en" : "es");
  const t = getDefaultCopy(lang);

  const [selectedNivel, setSelectedNivel] = useState<string[]>([]);
  const [numMaterias, setNumMaterias] = useState("");
  const [email, setEmail] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);

  const [calculation, setCalculation] = useState<QuoteCalculation | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [formStep, setFormStep] = useState<FormStep>("cotizacion");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  // Turnstile
  const { getToken: getTurnstileToken, resetToken: resetTurnstileToken, token: turnstileToken, TurnstileWidget } = useTurnstile({
    action: "submit-quote-calculator",
  });

  const { nivelOptions, quoteEntities, loadingNivel, loadError } = useQuoteOptions({
    lang,
    resetKey,
    tLoadError: t.loadError,
  });

  const nivelValue = selectedNivel[0] ?? "";
  const emailValid = areAllEmailsValid(email);

  // Derived info from the selected level
  const levelInfo = useMemo(() => {
    if (!nivelValue || quoteEntities.length === 0) {
      return { unitCost: 0, unitCostRaw: "0", estimatedLevel: "", unitType: "", limitPerLine: 0, limitPerLineRaw: "0" };
    }
    return getQuoteLevelInfo(quoteEntities, lang, nivelValue);
  }, [quoteEntities, lang, nivelValue]);

  // Validate materia count against limit
  const numMateriasNum = Number(numMaterias);
  const exceedsLimit = levelInfo.limitPerLine > 0 && numMateriasNum > levelInfo.limitPerLine;
  const isFormValid = Boolean(nivelValue && numMaterias && numMateriasNum >= 1 && !exceedsLimit);
  const isEmailValid = emailValid;
  const isLocked = isSubmitting || formStep === "success";
  const isMateriaDisabled = !nivelValue || isLocked;

  // Resolve icon components from CMS icon names
  const ContactIcon = useMemo(() => {
    return contactIconName ? getIcon(contactIconName, ArrowForwardIcon) : ArrowForwardIcon;
  }, [contactIconName]);

  // Resolve texts from props or copy
  const resolvedTitle = (title || t.title).trim();
  const resolvedDescription = descriptionHtml?.trim() || "";
  const phNivel = (nivelPlaceholder || t.nivelPlaceholder).trim();
  const phMateria = (materiaPlaceholder || t.materiaPlaceholder).trim();
  const resolverMateriaErrorMessage = (materiaErrorMessage || t.materiaErrorMessage).trim();
  const phEmail = (emailPlaceholder || t.emailPlaceholder).trim();
  const resolvedSuccessMessage = (successMessageProp || t.successMessage).trim();
  const resolvedContactInfo = (contactInformation || t.contactInformation).trim();
  const resolvedErrorMessage = (errorMessageProp || t.errorMessage).trim();
  const resolvedContactText = (contactText || t.contactText).trim();

  // Reset form to initial step
  const handleReset = () => {
    setSelectedNivel([]);
    setNumMaterias("");
    setEmail("");
    setEmailTouched(false);
    setCalculation(null);
    setFormStep("cotizacion");
    setSubmitError(null);
    setIsSubmitting(false);
    resetTurnstileToken();
    setResetKey((k) => k + 1);
  };

  // Step 2: Go back to cotizacion (alternative reset)
  const handleNewQuote = () => {
    handleReset();
  };

  // Step 1: Handle calculate
  const handleCalculate = () => {
    if (!isFormValid) return;
    const calc = calculateQuoteForLevel(
      quoteEntities,
      lang,
      nivelValue,
      numMateriasNum,
    );
    setCalculation(calc);
    setFormStep("resultado");
  };

  // Step 2: Go to email step
  const handleGoToEmail = () => {
    setFormStep("email");
  };

  // Step 3: Go back to result step
  const handleCancelEmail = () => {
    setFormStep("resultado");
  };

  // Step 3: Handle email submit
  const handleSubmitEmail = async () => {
    setEmailTouched(true);
    if (!isEmailValid || isLocked) return;

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const token = await getTurnstileToken();

      if (!token) {
        setFormStep("error");
        setSubmitError(resolvedErrorMessage);
        setIsSubmitting(false);
        return;
      }

      await submitQuoteEmail({
        lang,
        email: email.trim(),
        level: nivelValue,
        numMaterias: numMateriasNum,
        cost: calculation?.rows[0].unitCost !== undefined ? formatMXN(calculation.rows[0].unitCost) : '0',
        term: calculation?.rows[0].term,
        notes: calculation?.rows[0].notes,
        total: formatMXN(calculation?.total || 0),
        turnstile_token: token,
      });

      setFormStep("success");
      trackGenerateLead({
        form_id: "quote_calculator",
        form_name: "Quote Calculator",
        value: calculation?.total || 0,
        extra: {
          educational_level: nivelValue,
          num_subjects: numMateriasNum,
          lang,
        },
      });
    } catch {
      setFormStep("error");
      setSubmitError(resolvedErrorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleContactClick = () => {
    const href = (contactHref || "").trim();
    if (!href) return;
    const finalHref = resolveHrefWithLocale(href);
    if (/^(https?:\/\/|\/\/|mailto:|tel:)/i.test(finalHref)) {
      window.location.href = finalHref;
      return;
    }
    router.push(finalHref);
  };

  // Resolve href with locale
  const resolveHrefWithLocale = (href: string): string => {
    const seg = (pathname?.split("/")[1] || "").toLowerCase();
    const prefix = seg === "en" ? "/en" : "/es";

    if (/^(https?:\/\/|\/\/|mailto:|tel:)/i.test(href)) return href;
    if (href.startsWith("/en/") || href === "/en") return href;
    if (href.startsWith("/es/") || href === "/es") return href;
    if (!href.startsWith("/")) return `${prefix}/${href}`;
    if (href === "/") return prefix;
    return `${prefix}${href}`;
  };

  const showResultScreen = formStep === "success" || formStep === "error";

  return (
    <section className={`w-full ${className}`.trim()} id="quote-tool">
      {hiddenH1Text ? <h1 className="sr-only">{hiddenH1Text}</h1> : null}

      <div className="w-full max-w-content mx-auto px-4 lg:px-10">
        <div className="relative mt-8 md:mt-12">
          {resolvedTitle ? (
            <div className="absolute left-0 top-0 -translate-y-1/2 z-20 max-w-[900px] inline-flex bg-white rounded-br-[32px] lg:rounded-br-[56px] pl-4 lg:pl-8 pr-8 lg:pr-10 py-4 lg:py-6">
              <h4 className="text-verde-master-dark-500 font-extrabold leading-[0.95] text-[28px] lg:text-[32px]">
                {resolvedTitle}
              </h4>
            </div>
          ) : null}

          <div>
            <div className="bg-verde-master-dark-500 rounded-tr-[32px] lg:rounded-tr-[56px] rounded-bl-[32px] lg:rounded-bl-[56px] pt-[56px] lg:pt-15">
              <div className="px-4 lg:px-[104px] py-6 lg:pb-10">
                {/* RESULT SCREEN: success or error */}
                {showResultScreen ? (
                  <QuoteCalculatorResult
                    formStep={formStep}
                    resolvedSuccessMessage={resolvedSuccessMessage}
                    submitError={submitError}
                    resolvedContactInfo={resolvedContactInfo}
                    contactInformation={contactInformation}
                    resolvedContactText={resolvedContactText}
                    contactHref={contactHref}
                    handleContactClick={handleContactClick}
                    ContactIcon={ContactIcon}
                    newQuoteText={t.newQuoteText}
                    handleReset={handleReset}
                  />
                ) : formStep === "resultado" && calculation ? (
                  <QuoteCalculatorResultado
                    nivelOptions={nivelOptions}
                    selectedNivel={selectedNivel}
                    nivelValue={nivelValue}
                    numMaterias={numMaterias}
                    phNivel={phNivel}
                    phMateria={phMateria}
                    levelInfo={levelInfo}
                    calculation={calculation}
                    resolvedContactInfo={resolvedContactInfo}
                    contactInformation={contactInformation}
                    unitCostLabel={t.unitCostLabel}
                    totalLabel={t.totalLabel}
                    notesTitle={t.notesTitle}
                    sendByEmailPlaceholder={t.sendByEmailPlaceholder}
                    newQuoteText={t.newQuoteText}
                    handleGoToEmail={handleGoToEmail}
                    handleNewQuote={handleNewQuote}
                  />
                ) : formStep === "email" ? (
                  <QuoteCalculatorEmail
                    resolvedDescription={resolvedDescription}
                    descriptionHtml={descriptionHtml}
                    submitError={submitError}
                    email={email}
                    setEmail={setEmail}
                    setEmailTouched={setEmailTouched}
                    setSubmitError={setSubmitError}
                    phEmail={phEmail}
                    isLocked={isLocked}
                    emailTouched={emailTouched}
                    TurnstileWidget={TurnstileWidget}
                    isEmailValid={isEmailValid}
                    isSubmitting={isSubmitting}
                    turnstileToken={turnstileToken}
                    handleCancelEmail={handleCancelEmail}
                    handleSubmitEmail={handleSubmitEmail}
                    cancelText={t.cancelText}
                    sendByEmailText={t.sendByEmailText}
                  />
                ) : (
                  <QuoteCalculatorCotizacion
                    loadError={loadError}
                    nivelOptions={nivelOptions}
                    selectedNivel={selectedNivel}
                    setSelectedNivel={setSelectedNivel}
                    setNumMaterias={setNumMaterias}
                    setSubmitError={setSubmitError}
                    phNivel={phNivel}
                    nivelValue={nivelValue}
                    isLocked={isLocked}
                    loadingNivel={loadingNivel}
                    numMaterias={numMaterias}
                    phMateria={phMateria}
                    isMateriaDisabled={isMateriaDisabled}
                    exceedsLimit={exceedsLimit}
                    resolverMateriaErrorMessage={resolverMateriaErrorMessage}
                    unitCostLabel={t.unitCostLabel}
                    levelInfo={levelInfo}
                    isFormValid={isFormValid}
                    buttonText={t.buttonText}
                    levelInfoText={t.levelInfo}
                    limitText={t.limitText}
                    handleCalculate={handleCalculate}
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
