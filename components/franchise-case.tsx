import { AnimatedWords } from "@/components/animated-words";
import { FranchiseDemo } from "@/components/franchise-demo";
import { PortfolioFooter, PortfolioHeader } from "@/components/portfolio-frame";
import { Reveal } from "@/components/reveal";
import { assets } from "@/lib/assets";
import { franchiseStory } from "@/lib/franchise-story";
import { caseHref } from "@/lib/portfolio-navigation";
import { type Language, type Project } from "@/lib/portfolio";

const screenshotDimensions = {
  schedule: { width: 1366, height: 900 },
  form: { width: 500, height: 600 },
  result: { width: 500, height: 590 },
  objects: { width: 1280, height: 800 },
  chat: { width: 1280, height: 800 },
  dashboard: { width: 1366, height: 768 },
  phone: { width: 390, height: 844 }
};

export function FranchiseCase({ language, project }: { language: Language; project: Project }) {
  const russian = language === "ru";
  const name = russian ? "АУТ · Франшиза" : "AUT · Franchise";
  const description = russian ? "Рабочий день директора магазина в одном кабинете" : "A store manager’s working day in one workspace";
  const alt = russian
    ? { schedule: "Табель со сменами на месяц", objects: "Магазины и секторы", chat: "Переписка о графике смен", form: "Заявка на две даты и две должности", result: "Четыре отклонённые заявки с причинами", dashboard: "Главная кабинета", phone: "Табель на телефоне" }
    : { schedule: "Monthly shift timesheet", objects: "Store and sector directory", chat: "Conversation about a shift schedule", form: "Two roles and two dates in a staffing request", result: "Reasons for four failed requests", dashboard: "Store dashboard", phone: "Mobile timesheet" };

  return (
    <div className="portfolio-page" lang={language}>
      <PortfolioHeader language={language} languageHref={caseHref(russian ? "en" : "ru", project.id)} />
      <main className="portfolio-project portfolio-project--franchise">
        <header className="portfolio-copy-width franchise-heading">
          <h1><AnimatedWords text={name} /></h1>
          <p className="portfolio-text-enter">{description}</p>
          <dl className="franchise-role portfolio-enter">
            <dt>{russian ? "Роль" : "Role"}</dt><dd>{project.role.title}</dd>
            <dt>{russian ? "Год" : "Year"}</dt><dd>{project.year}</dd>
          </dl>
        </header>
        <FranchiseDemo language={language} />
        <article className="aut-story">
          {franchiseStory[language].map(chapter => (
            <section key={chapter.title} className="aut-chapter">
              <Reveal className="portfolio-copy-width reveal--words">
                <h2 className="aut-chapter-heading"><AnimatedWords text={chapter.title} /></h2>
                <div className="portfolio-text-enter">
                  {chapter.body.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                </div>
              </Reveal>
              {chapter.images && (
                <figure className="portfolio-width aut-figure">
                  <Reveal className={chapter.images.length > 1 ? "aut-plates aut-plates--pair" : "aut-plates"}>
                    {chapter.images.map(key => (
                      <a key={key} href={assets.franchise[key]} aria-label={`${russian ? "Увеличить" : "Enlarge"} · ${alt[key]}`}>
                        <img alt={alt[key]} src={assets.franchise[key]} loading="lazy" decoding="async" {...screenshotDimensions[key]} />
                      </a>
                    ))}
                  </Reveal>
                  {chapter.caption && <Reveal as="figcaption">{chapter.caption}</Reveal>}
                </figure>
              )}
            </section>
          ))}
        </article>
      </main>
      <PortfolioFooter language={language} />
    </div>
  );
}
