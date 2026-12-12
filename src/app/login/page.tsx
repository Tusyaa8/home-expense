"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Lock,
  Eye,
  EyeOff,
  LogIn,
  Languages,
  WalletCards,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import { usePreferences } from "@/components/PreferencesProvider";

const LOGIN_TEXT = {
  en: {
    brand: "HomeExpense",
    subtitle: "Family Household & Daily Milk Ledger",
    heading: "Enter Family PIN",
    description: "Sign in once to stay logged in on this device for 30 days.",
    pinLabel: "Family PIN / Passcode",
    pinPlaceholder: "Enter PIN",
    show: "Show",
    hide: "Hide",
    signInBtn: "Sign In (Stay logged in for 30 days)",
    signingIn: "Signing In...",
    errorIncorrect: "Incorrect PIN. Please try again.",
    errorEmpty: "Please enter the family PIN.",
    errorNetwork: "Unable to sign in. Please try again.",
    trustNote: "30-day secure device session enabled",
  },
  ta: {
    brand: "வீட்டுக் கணக்கு",
    subtitle: "குடும்ப செலவுகள் & தினசரி பால் கணக்கு",
    heading: "குடும்ப பின் எண்ணை உள்ளிடவும்",
    description: "ஒருமுறை உள்நுழைந்தால் இந்த சாதனத்தில் 30 நாட்கள் தொடர்ந்து பயன்படுத்தலாம்.",
    pinLabel: "குடும்ப பின் எண் (PIN)",
    pinPlaceholder: "பின் எண்",
    show: "காட்டு",
    hide: "மறை",
    signInBtn: "உள்நுழையவும் (30 நாட்கள் உள்நுழைந்திருக்க)",
    signingIn: "உள்நுழைகிறது...",
    errorIncorrect: "தவறான பின் எண். மீண்டும் முயற்சிக்கவும்.",
    errorEmpty: "குடும்ப பின் எண்ணை உள்ளிடவும்.",
    errorNetwork: "உள்நுழைய முடியவில்லை. மீண்டும் முயற்சிக்கவும்.",
    trustNote: "30 நாட்கள் பாதுகாப்பான உள்நுழைவு வசதி",
  },
} as const;

export default function LoginPage() {
  const router = useRouter();
  const { lang, setLang } = usePreferences();
  const t = LOGIN_TEXT[lang];

  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!pin.trim()) {
      setError(t.errorEmpty);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });

      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(res.status === 401 ? t.errorIncorrect : data.error ?? t.errorNetwork);
        setSubmitting(false);
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setError(t.errorNetwork);
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-md space-y-5">
        {/* Language Toggle Bar */}
        <div className="flex justify-center">
          <div
            role="group"
            aria-label="Language toggle"
            className="inline-flex min-h-[48px] items-center rounded-xl border-2 border-slate-300 bg-white p-1 shadow-sm dark:border-white/15 dark:bg-slate-900"
          >
            <Languages className="mx-2 h-5 w-5 text-indigo-700 dark:text-indigo-400" />
            <button
              type="button"
              onClick={() => setLang("en")}
              className={`min-h-[40px] rounded-lg px-4 text-sm font-bold transition ${
                lang === "en"
                  ? "bg-indigo-700 text-white shadow-sm"
                  : "text-slate-800 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLang("ta")}
              className={`min-h-[40px] rounded-lg px-4 text-sm font-bold transition ${
                lang === "ta"
                  ? "bg-indigo-700 text-white shadow-sm"
                  : "text-slate-800 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
              }`}
            >
              தமிழ்
            </button>
          </div>
        </div>

        {/* High-Contrast Login Card */}
        <section className="glass-card p-6 sm:p-8">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-700 via-blue-700 to-emerald-600 text-white shadow-md">
              <WalletCards className="h-7 w-7" />
            </div>
            <h1 className="mt-4 text-2xl font-extrabold text-slate-950 dark:text-white">
              {t.brand}
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-600 dark:text-slate-300">
              {t.subtitle}
            </p>
          </div>

          <div className="mt-6 border-t-2 border-slate-200 pt-6 dark:border-white/10">
            <h2 className="flex items-center gap-2 text-xl font-bold text-slate-950 dark:text-white">
              <Lock className="h-5 w-5 text-indigo-700 dark:text-indigo-400" />
              <span>{t.heading}</span>
            </h2>
            <p className="mt-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
              {t.description}
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="family-pin-input"
                  className="mb-2 block text-base font-bold text-slate-900 dark:text-slate-100"
                >
                  {t.pinLabel}
                </label>

                <div className="flex min-h-[56px] items-center gap-2 rounded-xl border-2 border-slate-300 bg-white px-3.5 transition focus-within:border-indigo-700 focus-within:ring-2 focus-within:ring-indigo-700/20 dark:border-white/15 dark:bg-slate-950/80">
                  <input
                    id="family-pin-input"
                    type={showPin ? "text" : "password"}
                    inputMode="numeric"
                    autoComplete="current-password"
                    autoFocus
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    placeholder={t.pinPlaceholder}
                    className="min-w-0 flex-1 bg-transparent py-2 font-mono text-xl font-bold tracking-widest text-slate-950 placeholder:font-sans placeholder:text-base placeholder:tracking-normal placeholder:text-slate-500 focus:outline-none dark:text-white dark:placeholder:text-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPin((v) => !v)}
                    className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-100 px-3 text-sm font-bold text-slate-900 hover:bg-slate-200 dark:border-white/15 dark:bg-white/10 dark:text-white"
                  >
                    {showPin ? (
                      <>
                        <EyeOff className="h-4 w-4" />
                        <span>{t.hide}</span>
                      </>
                    ) : (
                      <>
                        <Eye className="h-4 w-4" />
                        <span>{t.show}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border-2 border-rose-400 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-950 dark:border-rose-500/40 dark:bg-rose-950/30 dark:text-rose-200"
                >
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex min-h-[56px] w-full items-center justify-center gap-2 rounded-xl bg-indigo-700 px-5 py-3 text-base font-bold text-white shadow-md transition hover:bg-indigo-800 active:scale-[0.99] disabled:opacity-50"
              >
                <LogIn className="h-5 w-5" />
                <span>{submitting ? t.signingIn : t.signInBtn}</span>
              </button>
            </form>

            <p className="mt-4 flex items-center justify-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
              <ShieldCheck className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
              <span>{t.trustNote}</span>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
