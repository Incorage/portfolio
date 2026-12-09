"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { FranchiseMockup } from "@/components/franchise-mockup";
import { Reveal } from "@/components/reveal";
import type { Language } from "@/lib/portfolio";

const demoUrl = `${process.env.NEXT_PUBLIC_PORTFOLIO_BASE_PATH ?? ""}/franchise-demo/index.html?embed=1#/home`;

const demoCopy = {
  ru: {
    title: "Демо кабинета АУТ", open: "Открыть демо", close: "Закрыть демо", loading: "Открываем кабинет…",
    error: "Кабинет не загрузился", retry: "Попробовать снова"
  },
  en: {
    title: "AUT workspace demo in Russian", open: "Open demo", close: "Close demo", loading: "Opening the workspace…",
    error: "The workspace didn’t load", retry: "Try again"
  }
};

export function FranchiseDemo({ language }: { language: Language }) {
  const copy = demoCopy[language];
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const section = useRef<HTMLElement>(null);
  const toggleButton = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    if (open) section.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [open]);

  useEffect(() => {
    if (!open || status !== "loading") return;
    const timeout = window.setTimeout(() => setStatus("error"), 12000);
    return () => window.clearTimeout(timeout);
  }, [open, status]);

  return (
    <section className="portfolio-width franchise-demo" aria-label={copy.title} data-open={open} ref={section}>
      <div className="franchise-demo-actions">
        <button className="portfolio-button" type="button" aria-expanded={open} aria-controls="franchise-demo-content" ref={toggleButton} onClick={() => {
          setStatus("loading");
          setOpen(!open);
        }}>
          {open ? copy.close : copy.open}
        </button>
      </div>
      <div id="franchise-demo-content">
        {open ? (
          <div className="franchise-live">
            {status !== "ready" && (
              <div className="franchise-demo-message">
                <p role="status">{status === "error" ? copy.error : copy.loading}</p>
                {status === "error" && <button className="portfolio-button" type="button" onClick={() => {
                  toggleButton.current?.focus({ preventScroll: true });
                  setStatus("loading");
                }}>{copy.retry}</button>}
              </div>
            )}
            {status !== "error" && (
              <iframe
                allow="microphone 'none'; camera 'none'; geolocation 'none'"
                src={demoUrl}
                title={copy.title}
                tabIndex={status === "ready" ? undefined : -1}
                onLoad={event => setStatus(event.currentTarget.contentDocument?.querySelector("#app #main") ? "ready" : "error")}
              />
            )}
          </div>
        ) : (
          <Reveal><FranchiseMockup /></Reveal>
        )}
      </div>
    </section>
  );
}
