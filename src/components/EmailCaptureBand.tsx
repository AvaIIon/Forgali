import { useState } from "react";
import { Loader2, Mail } from "lucide-react";
import { subscribeEmail } from "@/services/shopifyService";
import { useLocale } from "@/i18n/LocaleContext";
import { HolidayDivider, HolidayLights } from "@/components/HolidayLights";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Pre-footer newsletter email capture. Submitting the form is the express
// consent (CASL): the copy states exactly what the signup is.
export const EmailCaptureBand = () => {
  const { t } = useLocale();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "already" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!EMAIL_RE.test(trimmed)) {
      setState("error");
      setErrorMsg(t("newsletter.invalidEmail"));
      return;
    }
    setState("loading");
    try {
      const res = await subscribeEmail(trimmed);
      if (res.ok) {
        setState(res.alreadySubscribed ? "already" : "done");
      } else {
        setState("error");
        setErrorMsg(res.message || t("common.somethingWrong"));
      }
    } catch {
      setState("error");
      setErrorMsg(t("common.somethingWrong"));
    }
  };

  return (
    <section aria-label={t("newsletter.aria")} className="relative overflow-hidden bg-brand px-4 pt-16 pb-14 text-white">
      <HolidayLights />
      <div className="relative mx-auto max-w-2xl text-center">
        <h2 className="text-2xl font-bold md:text-3xl">
          {t("newsletter.title")}
        </h2>
        <HolidayDivider onDark className="mt-3" />
        <p className="mx-auto mt-3 max-w-xl text-white/85">
          {t("newsletter.lead")}
        </p>

        {state === "done" || state === "already" ? (
          <p role="status" className="mt-6 rounded-full bg-white/15 px-6 py-3 text-sm font-medium">
            {state === "done" ? t("newsletter.done") : t("newsletter.already")}
          </p>
        ) : (
          <form onSubmit={submit} className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row">
            <label htmlFor="newsletter-email" className="sr-only">
              {t("newsletter.emailLabel")}
            </label>
            <div className="relative flex-1">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/60" />
              <input
                id="newsletter-email"
                type="email"
                autoComplete="email"
                placeholder={t("newsletter.placeholder")}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (state === "error") setState("idle");
                }}
                className="h-12 w-full rounded-full border border-white/30 bg-white/10 pl-11 pr-4 text-sm text-white placeholder:text-white/60 outline-none transition-colors focus:border-white focus:bg-white/15"
              />
            </div>
            <button
              type="submit"
              disabled={state === "loading"}
              className="h-12 shrink-0 rounded-full bg-white px-8 text-sm font-semibold text-brand-accent transition-colors hover:bg-brand-tint disabled:opacity-70"
            >
              {state === "loading" ? (
                <Loader2 className="mx-auto h-4 w-4 animate-spin" />
              ) : (
                t("newsletter.subscribe")
              )}
            </button>
          </form>
        )}

        {state === "error" && (
          <p role="alert" className="mt-3 text-sm text-red-200">{errorMsg}</p>
        )}
      </div>
    </section>
  );
};

export default EmailCaptureBand;
