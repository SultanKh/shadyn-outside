import { useEffect, useState } from "react";

import { requestTripSpot } from "../../lib/api/trip-signup.functions";
import { tripOptionsFor, type Trip } from "../../lib/trips";
import type { MessageKey } from "../../lib/i18n";
import { useLocale } from "./locale-provider";

const serverErrors: Record<string, MessageKey> = {
  "The waiting list is offline right now.": "signupOffline",
  "That did not send. Try it once more.": "signupSendFail",
  "Pick a trip from the list.": "signupPick",
};

type Status = "idle" | "sending" | "sent" | "error";

const fieldClass =
  "w-full border-b border-mist/30 bg-transparent py-3 text-ivory outline-none transition-colors focus:border-ivory";

export function SignupModal({
  tripId,
  trips,
  onClose,
}: {
  tripId: string | null;
  trips: Trip[];
  onClose: () => void;
}) {
  const { t } = useLocale();
  const open = tripId !== null;
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<{ name?: string; city?: string; age?: string; email?: string; phone?: string }>({});
  const [savedName, setSavedName] = useState("");
  const [savedTrip, setSavedTrip] = useState("");

  useEffect(() => {
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) {
      setStatus("idle");
      setError(null);
      setFieldError({});
    }
  }, [open]);

  if (!open) return null;

  const activeTrip = trips.find((trip) => trip.id === tripId);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const city = String(form.get("city") ?? "").trim();
    const age = String(form.get("age") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const phone = String(form.get("phone") ?? "").trim();
    const trip = String(form.get("trip") ?? "either");

    const nextErrors: { name?: string; city?: string; age?: string; email?: string; phone?: string } = {};
    if (name.length < 2) nextErrors.name = t("errorName");
    if (city.length < 2) nextErrors.city = t("errorCity");
    if (!/^\d{1,3}$/.test(age) || Number(age) < 1 || Number(age) > 120) nextErrors.age = t("errorAge");
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = t("errorEmail");
    if (phone.replace(/[^\d]/g, "").length < 6) nextErrors.phone = t("errorPhone");
    setFieldError(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setStatus("sending");
    setError(null);

    try {
      const result = await requestTripSpot({
        data: {
          name,
          city,
          age,
          email,
          phone,
          trip,
          note: "",
        },
      });

      if (result.ok) {
        setSavedName(name.split(" ")[0]);
        setSavedTrip(trips.find((item) => item.id === trip)?.name ?? t("signupFallbackTrip"));
        setStatus("sent");
      } else {
        setError(result.error ? (serverErrors[result.error] ? t(serverErrors[result.error]) : result.error) : t("signupSendFail"));
        setStatus("error");
      }
    } catch {
      setError(t("signupOffline"));
      setStatus("error");
    }
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-navy/85 p-0 sm:items-center sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="signup-title"
        className="relative max-h-[92dvh] w-full max-w-lg overflow-y-auto border border-mist/25 bg-navy px-6 py-8 sm:px-10 sm:py-10"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t("close")}
          className="absolute end-4 top-4 face-mono text-mist transition-colors hover:text-ivory"
        >
          {t("close")}
        </button>

        {status === "sent" ? (
          <div className="pt-4">
            <p className="face-mono text-mist">{t("signupReceived")}</p>
            <h2 id="signup-title" className="face-display mt-4 text-[clamp(1.6rem,4vw,2.3rem)] text-ivory">
              {t("signupOnList", { name: savedName })}
            </h2>
            <p className="mt-4 text-mist">{t("signupReply", { trip: savedTrip })}</p>
            <button
              type="button"
              onClick={onClose}
              className="face-mono mt-8 bg-ivory px-6 py-3 text-navy transition-colors hover:bg-clay"
            >
              {t("signupBack")}
            </button>
          </div>
        ) : (
          <>
            <p className="face-mono text-mist">{t("signUp")}</p>
            <h2 id="signup-title" className="face-display mt-4 pe-14 text-[clamp(1.5rem,4vw,2.2rem)] text-ivory">
              {activeTrip ? `${activeTrip.name}, ${activeTrip.route}` : t("signupHeadingFallback")}
            </h2>

            <form onSubmit={handleSubmit} className="mt-8">
              <label className="flex flex-col gap-1">
                <span className="face-mono text-mist">{t("fieldName")}</span>
                <input name="name" type="text" autoComplete="name" required className={fieldClass} />
                {fieldError.name ? (
                  <span className="text-[0.85rem] text-sand">{fieldError.name}</span>
                ) : null}
              </label>

              <label className="mt-6 flex flex-col gap-1">
                <span className="face-mono text-mist">{t("fieldCity")}</span>
                <input name="city" type="text" autoComplete="address-level2" required className={fieldClass} />
                {fieldError.city ? <span className="text-[0.85rem] text-sand">{fieldError.city}</span> : null}
              </label>

              <label className="mt-6 flex flex-col gap-1">
                <span className="face-mono text-mist">{t("fieldAge")}</span>
                <input name="age" type="text" inputMode="numeric" required className={fieldClass} />
                {fieldError.age ? <span className="text-[0.85rem] text-sand">{fieldError.age}</span> : null}
              </label>

              <label className="mt-6 flex flex-col gap-1">
                <span className="face-mono text-mist">{t("fieldEmail")}</span>
                <input name="email" type="email" autoComplete="email" className={fieldClass} />
                {fieldError.email ? <span className="text-[0.85rem] text-sand">{fieldError.email}</span> : null}
              </label>

              <label className="mt-6 flex flex-col gap-1">
                <span className="face-mono text-mist">{t("fieldPhone")}</span>
                <input
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  className={fieldClass}
                />
                {fieldError.phone ? (
                  <span className="text-[0.85rem] text-sand">{fieldError.phone}</span>
                ) : null}
              </label>

              <label className="mt-6 flex flex-col gap-1">
                <span className="face-mono text-mist">{t("fieldTrip")}</span>
                <select
                  name="trip"
                  defaultValue={tripId ?? "either"}
                  className={`${fieldClass} appearance-none`}
                >
                  {tripOptionsFor(trips).map((option) => (
                    <option key={option.value} value={option.value} className="bg-navy">
                      {option.label}
                    </option>
                  ))}
                  <option value="either" className="bg-navy">
                    {t("tripEither")}
                  </option>
                </select>
              </label>

              {error ? (
                <p role="alert" className="mt-6 border-l-2 border-sand pl-4 text-[0.95rem] text-sand">
                  {error}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={status === "sending"}
                className="face-mono mt-9 w-full bg-ivory px-6 py-4 text-navy transition-colors hover:bg-clay disabled:opacity-60"
              >
                {status === "sending" ? t("sending") : t("sendDetails")}
              </button>
              <p className="face-mono mt-4 text-steel">{t("signupNote")}</p>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
