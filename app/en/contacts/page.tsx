import type { Metadata } from "next";
import { PortfolioContacts } from "@/components/portfolio-contacts";

export const metadata: Metadata = { title: "Contact | Roman Ushakov" };

export default function ContactsPage() {
  return <PortfolioContacts language="en" />;
}
