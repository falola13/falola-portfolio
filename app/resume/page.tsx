import type { Metadata } from "next";
import { profile } from "@/data/portfolio-data";
import { ResumeDocument } from "./ResumeDocument";

export const metadata: Metadata = {
  // absolute: the root layout appends the site name, which would print as
  // "Falola Olufemi Adedeji — Résumé — Falola Olufemi Adedeji" in the header.
  title: { absolute: `${profile.name} — Résumé` },
  robots: { index: false, follow: false },
};

export default function ResumePage() {
  return <ResumeDocument />;
}
