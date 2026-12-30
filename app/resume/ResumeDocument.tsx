import variantData from "@/content/resume-variants.json";
import {
  contact,
  credentials,
  education,
  openSourceProjects,
  profile,
  roles,
  stack,
} from "@/data/portfolio-data";

/**
 * The résumé, generated from the same data as the site.
 *
 * It exists as a route rather than a checked-in PDF because the two drifted
 * badly once already — the site closed out Scholé and led with the B.Sc. while
 * the PDF still showed five concurrent roles. public/resume.pdf is rendered
 * from this page by scripts/resume-pdf.mjs, so the file cannot disagree with
 * the site either.
 *
 * Laid out for applicant tracking systems first. What a parser gets is the PDF's
 * extracted text, not the page a person sees, and scripts/check-resume-pdf.mjs
 * checks exactly that. The rules it enforces, and why this page follows them:
 *
 * - Standard section headings, no letter-spacing. pdf.js extracts a
 *   letter-spaced "SKILLS" as "S K I L L S", and the section is never found.
 * - Location on the contact line, and alone. The working-hours note names
 *   European cities; on the same line as "Lagos", a parser can take one of
 *   them as where you live.
 * - Title and dates on one line, company on the next, date ranges split by a
 *   plain hyphen.
 * - One column, real text, every URL written out.
 *
 * noindex: this page carries a phone number, which has no business in
 * crawlable HTML. It's linked from the site but kept out of search and the
 * sitemap.
 */
const bareUrl = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "");

/**
 * "Jan 2024 — Present" → "Jan 2024 - Present". The site keeps its em dashes;
 * the résumé normalizes, because some ATS date parsers only split a range on a
 * plain hyphen. Done here rather than in the content so an edit in the admin
 * can't reintroduce the problem.
 */
const dateRange = (period: string) => period.replace(/\s*[–—-]\s*/g, " - ");

/**
 * The public repos — the work a reader can actually inspect. Derived from the
 * same data as the site rather than restated here: this list was hard-coded
 * once and immediately became the thing most likely to drift, which is the
 * exact failure this page exists to prevent.
 */
export type ResumeVariant = keyof typeof variantData;
export const resumeVariants = variantData;

const projectData = openSourceProjects.map((project) => ({
  name: project.name,
  stack: project.stack.join(", "),
  url: bareUrl(project.repoUrl),
  liveUrl: project.liveUrl ? bareUrl(project.liveUrl) : undefined,
  description: project.resumeDescription,
}));

/** Joined with a plain separator that every parser tokenizes on. */
const joined = (parts: (string | undefined)[]) =>
  parts.filter(Boolean).join(" | ");

function Rule({ children }: { children: string }) {
  // No tracking-*: letter-spacing is what makes headings extract as "S K I L L S".
  return (
    <h2 className="mt-6 border-b print:mt-4 border-neutral-400 pb-1 text-[0.72rem] font-semibold uppercase text-neutral-900">
      {children}
    </h2>
  );
}

export function ResumeDocument({ variant = "full-stack" }: { variant?: ResumeVariant }) {
  const config = variantData[variant];
  const skillRank = (label: string) => { const rank = config.skillOrder.indexOf(label); return rank === -1 ? Infinity : rank; };
  const projectRank = (name: string) => { const rank = config.projectOrder.indexOf(name); return rank === -1 ? Infinity : rank; };
  const skills = [...stack].sort((a, b) => skillRank(a.label) - skillRank(b.label));
  const projects = projectData.filter((project) => config.projectOrder.includes(project.name)).sort((a, b) => projectRank(a.name) - projectRank(b.name));
  const descriptions: Record<string, string> = config.projectDescriptions;
  const bulletOrder: Record<string, number[]> = config.roleBulletOrder ?? {};
  const orderedBullets = (company: string, bullets: string[]) => {
    const priority = bulletOrder[company] ?? [];
    const indices = [...new Set([...priority, ...bullets.map((_, i) => i)])];
    return indices.filter((i) => i >= 0 && i < bullets.length).map((i) => bullets[i]);
  };
  const links = [
    { label: contact.email, href: `mailto:${contact.email}` },
    contact.phone
      ? { label: contact.phone, href: `tel:${contact.phone.replace(/\s/g, "")}` }
      : undefined,
    { label: "falola.is-a.dev", href: "https://falola.is-a.dev" },
    { label: bareUrl(contact.github), href: contact.github },
    { label: bareUrl(contact.linkedin), href: contact.linkedin },
  ].filter((link) => link !== undefined);

  return (
    <main className="resume mx-auto max-w-[54rem] bg-white px-10 py-10 text-[0.82rem] leading-[1.45] text-neutral-800">
      <nav aria-label="Résumé versions" className="mb-8 space-y-3 rounded-lg border border-neutral-200 bg-neutral-50 p-4 print:hidden">
        <a href="/" className="text-xs text-neutral-600 underline">Back to portfolio</a>
        <p className="font-semibold text-neutral-900">Choose a tailored résumé</p>
        <div className="grid gap-2 sm:grid-cols-3">
          {Object.entries(variantData).map(([key, item]) => (
            <div key={key} className={`flex flex-col gap-2 rounded-md border p-3 ${key === variant ? "border-neutral-900 bg-white" : "border-neutral-200"}`}>
              <a href={item.route} aria-current={key === variant ? "page" : undefined} className="font-semibold text-neutral-900 hover:underline">{item.label}</a>
              <a href={item.pdf} download={`${profile.name.replace(/\s+/g, "-")}-${key}-Resume.pdf`} className="text-xs text-neutral-700 underline">Download PDF</a>
            </div>
          ))}
        </div>
      </nav>

      <header>
        <h1 className="text-[1.6rem] font-semibold tracking-tight text-neutral-900">
          {profile.name}
        </h1>
        <p className="mt-1 text-[0.9rem] font-medium text-neutral-800">
          {config.title}
        </p>
        <p className="mt-1 text-[0.78rem] text-neutral-700">
          {contact.location}
          {links.map((link) => (
            <span key={link.href}>
              {" | "}
              <a href={link.href}>{link.label}</a>
            </span>
          ))}
        </p>
        <p className="mt-1 text-[0.78rem] text-neutral-600">
          Working hours: {contact.timezone}. {contact.overlap}
        </p>
      </header>

      <Rule>Summary</Rule>
      <p className="mt-2">{config.summary ?? profile.resumeSummary}</p>

      <Rule>Skills</Rule>
      <dl className="mt-2 space-y-0.5">
        {skills.map((group) => (
          <div key={group.label} className="flex gap-2">
            <dt className="w-28 shrink-0 font-semibold text-neutral-900">
              {group.label}
            </dt>
            <dd>{group.items.join(", ")}</dd>
          </div>
        ))}
      </dl>

      <Rule>Experience</Rule>
      <div className="mt-2 space-y-4 print:space-y-3">
        {roles.map((role) => (
          <section key={`${role.company}-${role.period}`} className="role">
            <div className="role-header">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <h3 className="font-semibold text-neutral-900">{role.title}</h3>
                <p className="text-[0.75rem] text-neutral-600">{dateRange(role.period)}</p>
              </div>
              <p className="text-[0.78rem] text-neutral-700">
                {joined([role.company, role.location, role.commitment])}
              </p>
            </div>
            <ul className="mt-1 space-y-0.5">
              {orderedBullets(role.company, role.bullets).map((bullet) => (
                <li key={bullet} className="flex gap-2">
                  <span aria-hidden="true">•</span>
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <Rule>Projects</Rule>
      <div className="mt-2 space-y-3">
        {projects.map((project) => (
          <section key={project.name} className="break-inside-avoid">
            <h3 className="font-semibold text-neutral-900">
              {project.name}{" "}
              <span className="font-normal text-neutral-600">
                | {joined([project.stack, project.url, project.liveUrl])}
              </span>
            </h3>
            <p>{descriptions[project.name] ?? project.description}</p>
          </section>
        ))}

      </div>

      <Rule>Education</Rule>
      <ul className="mt-2 space-y-0.5">
        {education.map((item) => (
          <li key={item.qualification} className="flex justify-between gap-3">
            <span>
              <span className="font-semibold text-neutral-900">
                {item.qualification}
              </span>
              {item.institution ? `, ${item.institution}` : ""}
            </span>
            <span className="shrink-0 text-neutral-600">{item.year}</span>
          </li>
        ))}
      </ul>

      <Rule>Certifications</Rule>
      <ul className="mt-2 space-y-0.5">
        {credentials.map((credential) => (
          <li key={credential.name} className="flex justify-between gap-3">
            <span>
              <span className="font-semibold text-neutral-900">
                {credential.name}
              </span>
              , {credential.issuer}
            </span>
            <span className="shrink-0 text-neutral-600">{credential.year}</span>
          </li>
        ))}
      </ul>
    </main>
  );
}
