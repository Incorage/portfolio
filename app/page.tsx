"use client";

import { useEffect, useState } from "react";
import { AnimatedWords } from "@/components/animated-words";
import { PortfolioCard } from "@/components/portfolio-cards";
import { PortfolioFooter, PortfolioHeader } from "@/components/portfolio-frame";
import { Reveal } from "@/components/reveal";
import { assets } from "@/lib/assets";
import { portfolioLabels } from "@/lib/portfolio-navigation";
import { profile, projects, siteCopy, type Language } from "@/lib/portfolio";

const introduction = {
  ru: {
    title: "Продуктовый и UX/UI-дизайнер",
    description: "Проектирую CRM, корпоративные сервисы и мобильные приложения.",
    about: "Больше двух лет проектирую B2B-продукты. Разбираюсь, как пользователи работают с заявками, табелями и данными сотрудников, чтобы спроектировать интерфейсы под их повседневные задачи. Веду работу от анализа сценариев и структуры продукта до UI и сопровождения разработки.",
    experience: "Опыт работы",
    company: "ООО «ЦУП „Знание“»",
    role: "UX/UI-дизайнер",
    period: "Апрель 2024 — настоящее время",
    responsibilities: [
      "С нуля спроектировал мобильную версию корпоративной CRM и разработал адаптивную десктопную версию существующего продукта.",
      "Спроектировал разделы для работы с табелями, начислениями, документами, тарифами, назначениями сотрудников и объектами.",
      "Унифицировал интерфейсы для больших объёмов данных, ввёл общие паттерны для форм, фильтров, журналов действий и ошибок. Развивал компоненты, состояния и правила дизайн-системы."
    ]
  },
  en: {
    title: "Product and UX/UI designer",
    description: "I design CRM systems, enterprise tools and mobile apps.",
    about: "I’ve spent over two years designing B2B products. I study how people work with requests, timesheets and employee data so I can design around their day-to-day tasks. I work from user flows and product structure through interface design and implementation with engineers.",
    experience: "Experience",
    company: "CUP «Znanie» LLC",
    role: "UX/UI Designer",
    period: "April 2024 — present",
    responsibilities: [
      "Designed the mobile version of the company CRM from scratch and created a responsive desktop version of the existing product.",
      "Designed interfaces for timesheets, pay calculations, documents, rates, staff assignments and work sites.",
      "Standardized interfaces for large datasets and established patterns for forms, filters, activity logs and errors. Developed design system components, states and guidelines."
    ]
  }
};

export default function Home() {
  const [language, setLanguage] = useState<Language>("ru");
  const copy = siteCopy[language];
  const labels = portfolioLabels[language];
  const intro = introduction[language];
  const [franchise] = projects[language];

  useEffect(() => {
    const nextLanguage = new URLSearchParams(window.location.search).get("lang") === "en" ? "en" : "ru";
    setLanguage(nextLanguage);
  }, []);

  function toggleLanguage() {
    const nextLanguage = language === "ru" ? "en" : "ru";
    const url = new URL(window.location.href);
    if (nextLanguage === "en") url.searchParams.set("lang", "en");
    else url.searchParams.delete("lang");
    window.history.replaceState(window.history.state, "", url);
    setLanguage(nextLanguage);
  }

  return (
    <div className="portfolio-page" lang={language}>
      <PortfolioHeader language={language} onLanguageChange={toggleLanguage} />
      <main>
        <section className="portfolio-width portfolio-intro" aria-labelledby="intro-title">
          <img alt={profile.name[language]} className="portfolio-avatar portfolio-enter" src={assets.avatar} width={100} height={144} />
          <h1 id="intro-title"><AnimatedWords key={language} text={intro.title} /></h1>
          <p className="portfolio-enter" key={language}>{intro.description}</p>
          <a className="portfolio-button portfolio-enter" href={profile.telegram}>{copy.telegramCta}</a>
        </section>

        <section className="portfolio-width portfolio-work" id="cases" aria-labelledby="work-title">
          <h2 className="sr-only" id="work-title">{copy.portfolioTitle}</h2>
          <Reveal><PortfolioCard language={language} project={franchise} /></Reveal>
        </section>

        <section className="portfolio-copy-width portfolio-about" id="about" aria-labelledby="about-title">
          <Reveal className="reveal--words">
            <h2 id="about-title"><AnimatedWords text={labels.about} /></h2>
            <p className="portfolio-about-intro portfolio-enter portfolio-text-enter">{intro.about}</p>
          </Reveal>
          <Reveal className="portfolio-experience reveal--words">
            <h3><AnimatedWords text={intro.experience} /></h3>
            <article className="portfolio-enter portfolio-text-enter">
              <header className="portfolio-experience-heading">
                <div>
                  <h4><AnimatedWords text={intro.role} /></h4>
                  <p>{intro.company}</p>
                </div>
                <p><time dateTime="2024-04">{intro.period}</time></p>
              </header>
              <ul>
                {intro.responsibilities.map(responsibility => <li key={responsibility}>{responsibility}</li>)}
              </ul>
            </article>
          </Reveal>
        </section>
      </main>
      <PortfolioFooter language={language} />
    </div>
  );
}
