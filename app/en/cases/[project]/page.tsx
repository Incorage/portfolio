import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PortfolioProject } from "@/components/portfolio-project";
import { profile, projects } from "@/lib/portfolio";

type PageProps = { params: Promise<{ project: string }> };

export function generateStaticParams() {
  return projects.en.map(({ id }) => ({ project: id }));
}

async function getProject(params: PageProps["params"]) {
  const { project } = await params;
  return projects.en.find(candidate => candidate.id === project) ?? notFound();
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const project = await getProject(params);
  return { title: `${project.title} | ${profile.name.en}`, description: project.result };
}

export default async function ProjectPage({ params }: PageProps) {
  return <PortfolioProject language="en" project={await getProject(params)} />;
}
