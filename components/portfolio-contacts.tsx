"use client";

import { ArrowUpRight, Check, Copy } from "lucide-react";
import { useState } from "react";
import { AnimatedWords } from "@/components/animated-words";
import { PortfolioHeader } from "@/components/portfolio-frame";
import { contactsHref, portfolioLabels } from "@/lib/portfolio-navigation";
import { profile, siteCopy, type Language } from "@/lib/portfolio";

export function PortfolioContacts({ language }: { language: Language }) {
  const labels = portfolioLabels[language];
  const copy = siteCopy[language];
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const links = [
    { label: labels.resume, href: profile.resume, detail: "PDF" },
    { label: language === "ru" ? "ВКонтакте" : "VK", href: profile.vk }
  ];

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  }

  return (
    <div className="portfolio-page" lang={language}>
      <PortfolioHeader language={language} languageHref={contactsHref(language === "ru" ? "en" : "ru")} currentPage="contacts" />
      <main className="portfolio-contact-page portfolio-copy-width" aria-labelledby="contact-title">
        <div className="portfolio-contact-content">
          <h1 id="contact-title"><AnimatedWords text={labels.contacts} /></h1>
          <ul className="portfolio-contact-list portfolio-enter">
            <li>
              <a href={profile.telegram} target="_blank" rel="noreferrer">
                <span>Telegram<span className="portfolio-contact-detail">@romashiro</span></span>
                <ArrowUpRight size={17} aria-hidden="true" />
              </a>
            </li>
            <li className="portfolio-contact-email">
              <a href={`mailto:${profile.email}`}>
                <span>{copy.mailCta}</span>
                <span className="portfolio-contact-detail">{profile.email}</span>
              </a>
              <button aria-label={labels.copyEmail} title={labels.copyEmail} type="button" onClick={copyEmail}>
                {copyState === "copied" ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
              </button>
            </li>
            {links.map(({ label, href, detail }) => (
              <li key={href}>
                <a href={href} target="_blank" rel="noreferrer">
                  <span>{label}{detail && <span className="portfolio-contact-detail">{detail}</span>}</span>
                  <ArrowUpRight size={17} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
          <p className="portfolio-copy-status" role="status">
            {copyState === "copied" ? copy.copiedMail : copyState === "error" ? labels.copyError : ""}
          </p>
        </div>
      </main>
    </div>
  );
}
