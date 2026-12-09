"use client";

import Link from "next/link";
import { Activity, Menu, Moon, Sun, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Reveal } from "@/components/reveal";
import { assets, publicAsset } from "@/lib/assets";
import { contactsHref, homeHref, portfolioLabels } from "@/lib/portfolio-navigation";
import { profile, siteCopy, type Language } from "@/lib/portfolio";

type Section = "cases" | "about";

export function PortfolioHeader({ language, languageHref, onLanguageChange, currentPage = "work" }: {
  language: Language;
  languageHref?: string;
  onLanguageChange?: () => void;
  currentPage?: "work" | "contacts";
}) {
  const labels = portfolioLabels[language];
  const homeTopHref = publicAsset(homeHref(language, "top"));
  const nextLanguage = language === "ru" ? "en" : "ru";
  const [compact, setCompact] = useState(false);
  const [active, setActive] = useState<Section>("cases");
  const [light, setLight] = useState(false);
  const [fullMotion, setFullMotion] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    function updateOnScroll() {
      setCompact(window.scrollY > 36);
      const threshold = window.innerHeight * 0.4;
      const about = document.getElementById("about");
      setActive(about && about.getBoundingClientRect().top <= threshold ? "about" : "cases");
    }

    const settings = document.documentElement.dataset;
    setLight(settings.portfolioTheme === "light");
    setFullMotion(settings.portfolioMotion === "full");
    updateOnScroll();
    window.addEventListener("scroll", updateOnScroll, { passive: true });
    window.addEventListener("resize", updateOnScroll);
    return () => {
      window.removeEventListener("scroll", updateOnScroll);
      window.removeEventListener("resize", updateOnScroll);
    };
  }, []);

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 680px)");
    function closeOnDesktop(event: MediaQueryListEvent) {
      if (!event.matches) menu.current?.close();
    }
    mobile.addEventListener("change", closeOnDesktop);
    return () => mobile.removeEventListener("change", closeOnDesktop);
  }, []);

  function toggleTheme() {
    const theme = light ? "dark" : "light";
    document.documentElement.dataset.portfolioTheme = theme;
    try { localStorage.setItem("portfolio-theme", theme); } catch {}
    setLight(!light);
  }

  function toggleMotion() {
    const next = !fullMotion;
    const settings = document.documentElement.dataset;
    if (next) settings.portfolioMotion = "full";
    else delete settings.portfolioMotion;
    try { localStorage.setItem("portfolio-motion", next ? "full" : "system"); } catch {}
    setFullMotion(next);
  }

  const themeLabel = language === "ru"
    ? light ? "Включить тёмную тему" : "Включить светлую тему"
    : light ? "Use dark theme" : "Use light theme";

  const copy = siteCopy[language];
  const mobileTheme = language === "ru" ? "Тёмная тема" : "Dark theme";
  const motionLabel = language === "ru" ? "Полная анимация" : "Full animations";
  const languageBadge = (
    <>
      <img className="portfolio-language-flag" alt="" width={18} height={18} src={nextLanguage === "ru" ? assets.languageRu : assets.languageEn} />
      {nextLanguage.toUpperCase()}
    </>
  );
  const languageControl = languageHref ? (
    <Link className="portfolio-language" aria-label={labels.language} href={languageHref} hrefLang={nextLanguage} lang={nextLanguage} onClick={() => menu.current?.close()}>
      {languageBadge}
    </Link>
  ) : (
    <button className="portfolio-language" aria-label={labels.language} type="button" onClick={onLanguageChange}>
      {languageBadge}
    </button>
  );
  const nav = [
    { href: publicAsset(homeHref(language, "cases")), label: copy.portfolioTitle, current: currentPage === "work" && active === "cases" ? "location" : undefined },
    { href: publicAsset(homeHref(language, "about")), label: labels.about, current: currentPage === "work" && active === "about" ? "location" : undefined },
    { href: contactsHref(language), label: labels.contacts, current: currentPage === "contacts" ? "page" : undefined }
  ] as const;

  function closeMenu() {
    menu.current?.close();
  }

  return (
    <>
      <header className="portfolio-header" data-compact={compact}>
        <nav className="portfolio-header-inner portfolio-enter" aria-label={copy.mainNav}>
          <div className="portfolio-nav portfolio-nav--sections">
            {nav.slice(0, 2).map(item => (
              <a key={item.href} href={item.href} aria-current={item.current}>{item.label}</a>
            ))}
          </div>
          <a className="portfolio-name" href={homeTopHref}>{profile.name[language]}</a>
          <div className="portfolio-nav portfolio-nav--tools">
            <Link className="portfolio-desktop-control" href={nav[2].href} aria-current={nav[2].current}>{nav[2].label}</Link>
            {languageControl}
            <button className="portfolio-theme portfolio-desktop-control" aria-label={themeLabel} type="button" onClick={toggleTheme}>
              {light ? <Moon size={18} aria-hidden="true" /> : <Sun size={18} aria-hidden="true" />}
            </button>
            <button className="portfolio-motion-toggle portfolio-desktop-control" aria-label={motionLabel} aria-pressed={fullMotion} title={motionLabel} type="button" onClick={toggleMotion}>
              <Activity size={18} aria-hidden="true" />
            </button>
            <button
              aria-controls="portfolio-mobile-menu"
              aria-expanded={menuOpen}
              aria-haspopup="dialog"
              aria-label={copy.openMenu}
              className="portfolio-menu-trigger"
              type="button"
              onClick={event => {
                const dialog = menu.current;
                if (!dialog) return;
                dialog.toggleAttribute("data-pointer-open", event.detail > 0);
                dialog.showModal();
                setMenuOpen(true);
              }}
            >
              <Menu size={21} aria-hidden="true" />
            </button>
          </div>
        </nav>
      </header>
      <dialog
        aria-label={copy.mobileNav}
        className="portfolio-mobile-menu"
        id="portfolio-mobile-menu"
        ref={menu}
        onClose={() => setMenuOpen(false)}
        onKeyDown={event => {
          if (event.key === "Tab") event.currentTarget.removeAttribute("data-pointer-open");
        }}
        onClick={event => {
          if (event.target === event.currentTarget) closeMenu();
        }}
      >
        <div className="portfolio-mobile-menu-bar">
          <a className="portfolio-name" href={homeTopHref} onClick={closeMenu}>{profile.name[language]}</a>
          <div className="portfolio-nav">
            {languageControl}
            <button className="portfolio-menu-close" aria-label={copy.closeMenu} autoFocus type="button" onClick={closeMenu}><X size={21} aria-hidden="true" /></button>
          </div>
        </div>
        <nav className="portfolio-mobile-menu-links" aria-label={copy.mobileNav}>
          {nav.slice(0, 2).map(item => (
            <a key={item.href} href={item.href} aria-current={item.current} onClick={closeMenu}>{item.label}</a>
          ))}
          <Link href={nav[2].href} aria-current={nav[2].current} onClick={closeMenu}>{nav[2].label}</Link>
          <button aria-checked={!light} role="switch" type="button" onClick={toggleTheme}>
            <span>{mobileTheme}</span>
            <span className="portfolio-switch-track" aria-hidden="true">
              <span className="portfolio-switch-thumb" />
            </span>
          </button>
          <button className="portfolio-motion-toggle" aria-checked={fullMotion} role="switch" type="button" onClick={toggleMotion}>
            <span>{motionLabel}</span>
            <span className="portfolio-switch-track" aria-hidden="true">
              <span className="portfolio-switch-thumb" />
            </span>
          </button>
        </nav>
      </dialog>
    </>
  );
}

export function PortfolioFooter({ language }: { language: Language }) {
  return (
    <Reveal as="footer" className="portfolio-footer portfolio-width">
      <a className="portfolio-name" href={publicAsset(homeHref(language, "top"))}>{profile.name[language]}</a>
      <div className="portfolio-footer-links">
        <Link href={contactsHref(language)}>{portfolioLabels[language].contacts}</Link>
      </div>
    </Reveal>
  );
}
