import type { Language, ProjectId } from "@/lib/portfolio";

export const portfolioLabels = {
  ru: {
    about: "Обо мне",
    contacts: "Контакты",
    resume: "Резюме",
    copyEmail: "Скопировать почту",
    copyError: "Не удалось скопировать. Адрес можно выделить и скопировать вручную.",
    seeWork: "Смотреть кейсы",
    back: "Все кейсы",
    gallery: "Экраны проекта",
    nextProject: "Следующий кейс",
    previousImage: "Предыдущий экран",
    nextImage: "Следующий экран",
    language: "Read in English"
  },
  en: {
    about: "About",
    contacts: "Contact",
    resume: "Resume",
    copyEmail: "Copy email address",
    copyError: "Couldn’t copy the address. You can select and copy it manually.",
    seeWork: "View work",
    back: "All work",
    gallery: "Project screens",
    nextProject: "Next case study",
    previousImage: "Previous screen",
    nextImage: "Next screen",
    language: "Читать по-русски"
  }
} as const;

export function homeHref(language: Language, section?: "top" | "cases" | "about") {
  const query = language === "en" ? "?lang=en" : "";
  return `/${query}${section ? `#${section}` : ""}`;
}

export function contactsHref(language: Language) {
  return language === "en" ? "/en/contacts" : "/contacts";
}

export function caseHref(language: Language, id: ProjectId) {
  return `${language === "en" ? "/en" : ""}/cases/${id}`;
}
