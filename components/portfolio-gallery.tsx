"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatedWords } from "@/components/animated-words";
import { Reveal } from "@/components/reveal";
import { portfolioLabels } from "@/lib/portfolio-navigation";
import { siteCopy, type Language, type Project } from "@/lib/portfolio";

export function PortfolioGallery({ language, project }: { language: Language; project: Project }) {
  const labels = portfolioLabels[language];
  const copy = siteCopy[language].projectLabels;
  const dialog = useRef<HTMLDialogElement>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const count = project.images.length;

  useEffect(() => {
    const viewer = dialog.current;
    if (activeIndex !== null && viewer && !viewer.open) viewer.showModal();
  }, [activeIndex]);

  function step(direction: number) {
    setActiveIndex(index => index === null ? null : (index + direction + count) % count);
  }

  return (
    <section className="portfolio-width portfolio-gallery" aria-labelledby="gallery-title">
      <Reveal className="reveal--words">
        <h2 className="portfolio-section-title" id="gallery-title"><AnimatedWords text={labels.gallery} /></h2>
        {project.note ? <p className="portfolio-meta portfolio-text-enter">{project.note}</p> : null}
      </Reveal>
      <Reveal className={`portfolio-gallery-grid portfolio-gallery-grid--${project.imageKind}`}>
        {project.images.map((image, index) => (
          <button
            aria-label={copy.openImage(index + 1, project.title)}
            className="portfolio-gallery-thumbnail"
            key={image}
            type="button"
            onClick={() => setActiveIndex(index)}
          >
            <img alt="" decoding="async" loading="lazy" src={project.previewImages[index] ?? image} />
          </button>
        ))}
      </Reveal>
      <dialog
        aria-label={labels.gallery}
        className="portfolio-gallery-dialog"
        ref={dialog}
        onClose={() => setActiveIndex(null)}
        onClick={event => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        onKeyDown={event => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            step(event.key === "ArrowLeft" ? -1 : 1);
          }
        }}
      >
        {activeIndex !== null && (
          <div className="portfolio-gallery-view">
            <div className="portfolio-gallery-controls">
              <button aria-label={labels.previousImage} type="button" onClick={() => step(-1)}>←</button>
              <span aria-live="polite">{activeIndex + 1} / {count}</span>
              <button aria-label={labels.nextImage} type="button" onClick={() => step(1)}>→</button>
              <button aria-label={copy.closeImage} type="button" onClick={() => dialog.current?.close()}>×</button>
            </div>
            <img alt={copy.fullImage(project.title)} src={project.images[activeIndex]} />
          </div>
        )}
      </dialog>
    </section>
  );
}
