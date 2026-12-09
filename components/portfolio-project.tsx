import Link from "next/link";
import { AnimatedWords } from "@/components/animated-words";
import { Reveal } from "@/components/reveal";
import { FranchiseCase } from "@/components/franchise-case";
import { ProjectCover } from "@/components/portfolio-cards";
import { PortfolioFooter, PortfolioHeader } from "@/components/portfolio-frame";
import { PortfolioGallery } from "@/components/portfolio-gallery";
import { caseHref, homeHref, portfolioLabels } from "@/lib/portfolio-navigation";
import { projects, siteCopy, type Language, type Project } from "@/lib/portfolio";

export function PortfolioProject({ language, project }: { language: Language; project: Project }) {
  if (project.id === "franchise") return <FranchiseCase language={language} project={project} />;

  const labels = portfolioLabels[language];
  const copy = siteCopy[language].projectLabels;
  const nextLanguage = language === "ru" ? "en" : "ru";
  const localizedProjects = projects[language];
  const currentIndex = localizedProjects.findIndex(candidate => candidate.id === project.id);
  const nextProject = localizedProjects[(currentIndex + 1) % localizedProjects.length];

  return (
    <div className="portfolio-page" lang={language}>
      <PortfolioHeader language={language} languageHref={caseHref(nextLanguage, project.id)} />
      <main className="portfolio-project">
        <header className="portfolio-width portfolio-project-heading">
          <Link className="portfolio-text-link portfolio-enter" href={homeHref(language, "cases")}><span aria-hidden="true">←</span> {labels.back}</Link>
          <div className="portfolio-project-brand portfolio-enter">
            <img alt={project.logoAlt} src={project.logo} />
            <p className="portfolio-meta">{project.year}</p>
          </div>
          <h1><AnimatedWords text={project.title} /></h1>
        </header>

        <Reveal className="portfolio-width">
          <ProjectCover project={project} />
        </Reveal>

        <Reveal as="section" className="portfolio-width portfolio-project-result reveal--words" aria-labelledby="result-title">
          <h2 className="portfolio-section-title" id="result-title"><AnimatedWords text={copy.result} /></h2>
          <p className="portfolio-text-enter">{project.result}</p>
        </Reveal>

        <Reveal as="dl" className="portfolio-width portfolio-project-facts">
          <div>
            <dt>{copy.role}</dt>
            <dd>{project.role.title}</dd>
            <dd>{project.role.details}</dd>
          </div>
          <div>
            <dt>{copy.team}</dt>
            <dd>{project.team.join(" · ")}</dd>
          </div>
          <div>
            <dt>{copy.skills}</dt>
            <dd>
              <ul role="list">
                {project.skills.map(skill => <li key={skill}>{skill}</li>)}
              </ul>
            </dd>
          </div>
        </Reveal>

        <PortfolioGallery language={language} project={project} />

        <Reveal as="section" className="portfolio-width portfolio-next reveal--words" aria-labelledby="next-title">
          <h2 className="portfolio-meta" id="next-title"><AnimatedWords text={labels.nextProject} /></h2>
          <Link className="portfolio-enter" href={caseHref(language, nextProject.id)}>
            {nextProject.title} <span aria-hidden="true">→</span>
          </Link>
        </Reveal>
      </main>
      <PortfolioFooter language={language} />
    </div>
  );
}
