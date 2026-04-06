"use client";

import { useEffect, useState } from "react";

import { useI18n } from "@/components/I18nProvider";
import { SUPPORTED_LOCALES, type SupportedLocale } from "@/lib/i18n";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import { THEME_STORAGE_KEY } from "@/lib/theme";

type Theme = "light" | "dark";

function getSystemTheme(): Theme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function readStoredTheme(): Theme | null {
  try {
    const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);

    return storedTheme === "dark" || storedTheme === "light" ? storedTheme : null;
  } catch {
    return null;
  }
}

function storeTheme(theme: Theme) {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    return;
  }
}

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
}

function getCurrentTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function ThemeToggle() {
  const [isOpen, setIsOpen] = useState(false);
  const [isReportingBug, setIsReportingBug] = useState(false);
  const [bugTitle, setBugTitle] = useState("");
  const [bugBody, setBugBody] = useState("");
  const [bugReportStatus, setBugReportStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof document === "undefined") {
      return "light";
    }

    return getCurrentTheme();
  });
  const { locale, setLocale, t } = useI18n();

  useEffect(() => {
    const storedTheme = readStoredTheme();

    if (storedTheme) {
      applyTheme(storedTheme);
      return;
    }

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = (event: MediaQueryListEvent) => {
      const nextTheme = event.matches ? "dark" : "light";

      applyTheme(nextTheme);
      setTheme(nextTheme);
    };

    const systemTheme = getSystemTheme();

    applyTheme(systemTheme);
    mediaQuery.addEventListener("change", handleChange);

    return () => {
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  function handleToggle() {
    const currentTheme = getCurrentTheme();
    const nextTheme = currentTheme === "dark" ? "light" : "dark";

    applyTheme(nextTheme);
    setTheme(nextTheme);
    storeTheme(nextTheme);
  }

  function handleLocaleChange(nextLocale: SupportedLocale) {
    setLocale(nextLocale);
  }

  async function handleSubmitBugReport() {
    const title = bugTitle.trim();
    const body = bugBody.trim();

    if (!title || !body) {
      setBugReportStatus("error");
      return;
    }

    setBugReportStatus("submitting");

    try {
      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase.from("bug_reports").insert({
        title,
        body,
        page_url: typeof window === "undefined" ? null : window.location.href,
        locale,
        theme: getCurrentTheme(),
        user_agent: typeof navigator === "undefined" ? null : navigator.userAgent,
      });

      if (error) {
        throw error;
      }

      setBugTitle("");
      setBugBody("");
      setBugReportStatus("success");
      setIsReportingBug(false);
    } catch {
      setBugReportStatus("error");
    }
  }

  return (
    <>
      <button
        type="button"
        className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-panel)] text-[var(--foreground)] shadow-[var(--shadow-soft)] backdrop-blur-xl transition hover:-translate-y-px hover:border-[var(--accent-focus)]"
        onClick={() => setIsOpen(true)}
        aria-label={t("settings.open")}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path strokeLinecap="round" d="M5 6.5h14" />
          <path strokeLinecap="round" d="M5 12h14" />
          <path strokeLinecap="round" d="M5 17.5h14" />
          <circle cx="9" cy="6.5" r="1.75" fill="var(--surface-panel)" />
          <circle cx="15" cy="12" r="1.75" fill="var(--surface-panel)" />
          <circle cx="11" cy="17.5" r="1.75" fill="var(--surface-panel)" />
        </svg>
      </button>

      {isOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(15,19,24,0.42)] px-4 py-8 backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="settings-title"
            className="w-full max-w-md rounded-[28px] border border-[var(--border-strong)] bg-[var(--surface-panel)] p-6 shadow-[var(--shadow-panel)]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <p className="mb-2 text-[0.75rem] font-bold uppercase tracking-[0.12em] text-[var(--accent-strong)]">
                  {t("settings.preferences")}
                </p>
                <h2 id="settings-title" className="text-2xl font-semibold">
                  {t("settings.title")}
                </h2>
                {/* <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  Theme lives here now, and there&apos;s room to add more controls later.
                </p> */}
              </div>

              <button
                type="button"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--muted-strong)] transition hover:border-[var(--accent-focus)] hover:text-[var(--foreground)]"
                onClick={() => setIsOpen(false)}
                aria-label={t("settings.close")}
              >
                <span className="text-lg leading-none">×</span>
              </button>
            </div>

            <div className="grid gap-3 rounded-[22px] border border-[var(--border-soft)] bg-[var(--surface-elevated)] p-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-semibold">{t("settings.darkMode")}</h3>
                  <p className="text-sm text-[var(--muted)]">{t("settings.darkModeDescription")}</p>
                </div>

                <button
                  type="button"
                  className="inline-flex items-center rounded-full bg-[var(--accent-soft)] p-1 transition hover:bg-[var(--accent-soft-hover)]"
                  onClick={handleToggle}
                  aria-label={t("settings.toggleTheme")}
                >
                  <span className="sr-only">{t("settings.toggleTheme")}</span>
                  <span className={`flex h-6 w-11 items-center rounded-full ${theme === "dark" ? "justify-end" : "justify-start"}`}>
                    <span className="h-4 w-4 rounded-full bg-[var(--accent)] shadow-[var(--shadow-soft)]" />
                  </span>
                </button>
              </div>
            </div>

            <div className="mt-3 grid gap-3 rounded-[22px] border border-[var(--border-soft)] bg-[var(--surface-elevated)] p-4">
              <div className="grid gap-2">
                <div>
                  <h3 className="font-semibold">{t("settings.language")}</h3>
                  <p className="text-sm text-[var(--muted)]">{t("settings.languageDescription")}</p>
                </div>

                <label className="sr-only" htmlFor="settings-language">
                  {t("settings.language")}
                </label>
                <select
                  id="settings-language"
                  className="w-full rounded-[16px] border border-[var(--border-strong)] bg-[var(--surface-input)] px-4 py-3 text-[var(--foreground)] outline-none transition focus:border-[var(--accent-focus)] focus:ring-2 focus:ring-[var(--accent-ring)]"
                  value={locale}
                  onChange={(event) => handleLocaleChange(event.target.value as SupportedLocale)}
                >
                  {SUPPORTED_LOCALES.map((supportedLocale) => (
                    <option key={supportedLocale} value={supportedLocale}>
                      {supportedLocale === "pt-BR"
                        ? t("settings.languagePortugueseBrazil")
                        : t("settings.languageEnglish")}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-3 grid gap-3 rounded-[22px] border border-[var(--border-soft)] bg-[var(--surface-elevated)] p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-semibold">{t("settings.reportBug")}</h3>
                  <p className="text-sm text-[var(--muted)]">{t("settings.reportBugDescription")}</p>
                </div>

                {!isReportingBug ? (
                  <button
                    type="button"
                    className="rounded-[14px] bg-[var(--accent-soft)] px-4 py-2 text-sm font-semibold text-[var(--accent-strong)] transition hover:bg-[var(--accent-soft-hover)]"
                    onClick={() => {
                      setIsReportingBug(true);
                      setBugReportStatus("idle");
                    }}
                  >
                    {t("settings.reportBug")}
                  </button>
                ) : null}
              </div>

              {isReportingBug ? (
                <div className="grid gap-3">
                  <label className="grid gap-2">
                    <span className="text-sm text-[var(--muted)]">{t("settings.reportBugTitle")}</span>
                    <input
                      className="w-full rounded-[16px] border border-[var(--border-strong)] bg-[var(--surface-input)] px-4 py-3 text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent-focus)] focus:ring-2 focus:ring-[var(--accent-ring)]"
                      value={bugTitle}
                      onChange={(event) => setBugTitle(event.target.value)}
                      placeholder={t("settings.reportBugTitlePlaceholder")}
                    />
                  </label>

                  <label className="grid gap-2">
                    <span className="text-sm text-[var(--muted)]">{t("settings.reportBugBody")}</span>
                    <textarea
                      className="min-h-[132px] w-full rounded-[16px] border border-[var(--border-strong)] bg-[var(--surface-input)] px-4 py-3 text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent-focus)] focus:ring-2 focus:ring-[var(--accent-ring)]"
                      value={bugBody}
                      onChange={(event) => setBugBody(event.target.value)}
                      placeholder={t("settings.reportBugBodyPlaceholder")}
                    />
                  </label>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      className="rounded-[14px] bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white shadow-[var(--shadow-button)] transition hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-60"
                      onClick={() => void handleSubmitBugReport()}
                      disabled={bugReportStatus === "submitting" || !bugTitle.trim() || !bugBody.trim()}
                    >
                      {bugReportStatus === "submitting"
                        ? t("settings.reportBugSubmitting")
                        : t("settings.reportBugSubmit")}
                    </button>
                    <button
                      type="button"
                      className="rounded-[14px] bg-[var(--surface-input)] px-4 py-2 text-sm font-semibold text-[var(--muted-strong)] transition hover:border-[var(--accent-focus)]"
                      onClick={() => {
                        setIsReportingBug(false);
                        setBugReportStatus("idle");
                      }}
                    >
                      {t("settings.reportBugCancel")}
                    </button>
                  </div>
                </div>
              ) : null}

              {bugReportStatus === "success" ? (
                <p className="text-sm text-[var(--success-fg)]">{t("settings.reportBugSuccess")}</p>
              ) : null}
              {bugReportStatus === "error" ? (
                <p className="text-sm text-[var(--danger)]">{t("settings.reportBugError")}</p>
              ) : null}
            </div>

            <div className="mt-3 rounded-[22px] border border-[var(--border-soft)] bg-[var(--surface-elevated)] p-4">
              <p className="font-semibold">{t("settings.contact")}</p>
              <p className="mt-2 text-sm text-[var(--muted)]">
                {t("settings.contactDescription")}{" "}
                <a
                  href="mailto:felixlgq@gmail.com"
                  className="font-semibold text-[var(--accent-strong)] transition hover:text-[var(--accent)]"
                >
                  felixlgq@gmail.com
                </a>
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
