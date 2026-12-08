import type { Metadata } from "next";
import { PortfolioContacts } from "@/components/portfolio-contacts";

export const metadata: Metadata = { title: "Контакты | Роман Ушаков" };

export default function ContactsPage() {
  return <PortfolioContacts language="ru" />;
}
