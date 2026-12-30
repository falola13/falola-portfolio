import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { profile } from "@/data/portfolio-data";
import { ResumeDocument, resumeVariants, type ResumeVariant } from "../ResumeDocument";

export function generateStaticParams() {
  return [{ variant: "frontend" }, { variant: "ai" }, { variant: "full-stack" }];
}
function resolve(variant: string): ResumeVariant {
  if (Object.prototype.hasOwnProperty.call(resumeVariants, variant)) return variant as ResumeVariant;
  notFound();
}
export async function generateMetadata({ params }: { params: Promise<{ variant: string }> }): Promise<Metadata> {
  const variant = resolve((await params).variant);
  return { title: { absolute: `${profile.name} — ${resumeVariants[variant].label} Résumé` }, robots: { index: false, follow: false } };
}
export default async function ResumeVariantPage({ params }: { params: Promise<{ variant: string }> }) {
  return <ResumeDocument variant={resolve((await params).variant)} />;
}
