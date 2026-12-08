import { AnimatedWords } from "@/components/animated-words";
import { FranchiseMockup } from "@/components/franchise-mockup";
import Link from "next/link";
import { caseHref } from "@/lib/portfolio-navigation";
import type { Language, Project } from "@/lib/portfolio";

export function ProjectCover({ project }: { project: Project }) {
  if (project.id === "franchise") return <FranchiseMockup cover />;
  const images = project.previewImages.slice(0, project.imageKind === "desktop" ? 1 : 2);
  return (
    <div className={`portfolio-cover portfolio-cover--${project.id}`} aria-hidden="true">
      <div className="portfolio-cover-screens">
        {images.map((image) => (
          <img
            alt=""
            className="portfolio-cover-image"
            decoding="async"
            key={image}
            loading="lazy"
            src={image}
            width={project.imageKind === "phone" ? 960 : undefined}
            height={project.imageKind === "phone" ? 2027 : undefined}
          />
        ))}
      </div>
    </div>
  );
}

export function PortfolioCard({ project, language }: { project: Project; language: Language }) {
  const featured = project.id === "franchise";
  const name = featured ? language === "ru" ? "Франшиза" : "Franchise" : project.title;
  const description = language === "ru" ? "Управление сменами и работой магазинов в одном кабинете" : "One workspace for store operations and shift management";

  return (
    <article className="portfolio-card">
      <Link className="portfolio-card-link" href={caseHref(language, project.id)}>
        <ProjectCover project={project} />
        <div className="portfolio-card-body">
          <h3><AnimatedWords text={name} /></h3>
          {featured && <p>{description}</p>}
        </div>
      </Link>
    </article>
  );
}
