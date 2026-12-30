# falola.is-a.dev

Personal portfolio for Falola Olufemi Adedeji — full-stack engineer moving into
AI engineering. Next.js 16 (App Router), TypeScript, Tailwind CSS.

Live at **[falola.is-a.dev](https://falola.is-a.dev)**.

## Editorial rules

These are the constraints the site is built to. They matter more than the code.

1. **Six sections, no more.** Hero, Selected work, Experience, Focus, About,
   Contact. Every addition has to displace something, not append to it.
2. **No unverifiable numbers.** Every metric names the engagement it came from
   (see `headlineMetrics` and `CaseStudy.metrics` in `data/portfolio-data.ts`,
   where `source` is a required field). No aggregate satisfaction scores, no
   self-rated skill percentages, nothing that can't be defended in an interview.
3. **In-progress work is labelled in-progress.** The Focus section states what's
   being learned rather than implying it's mastered.
4. **Nothing ships that only exists as a placeholder.** No "coming soon" posts.

## Running it

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

```bash
npm run build      # production build
npm run start      # serve the production build
npm run typecheck  # tsc --noEmit
npm run lint       # eslint (flat config; `next lint` was removed in Next 16)
npm run resume:pdf # build, render all three PDFs, check them for ATS-safety
```

## Editing content

Content is edited at [/admin](https://falola.is-a.dev/admin), a Keystatic admin
that commits to `content/*.json`. A GitHub Action then rebuilds and checks all three résumé PDFs. The shared experience and project facts are in content/roles.json and content/projects.json; tailored summaries, project selections and skill ordering are in content/resume-variants.json.
Setup, permissions, and the ATS check are in [docs/ADMIN.md](docs/ADMIN.md).

## Environment

The contact form posts to [Web3Forms](https://web3forms.com) directly from the
browser.

```
NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY=your_key_here
```

This has to be a `NEXT_PUBLIC_` variable, and that is deliberate rather than an
oversight. Web3Forms sits behind Cloudflare and serves a bot challenge to
server-side requests from some networks — proxying through an API route
reliably came back as a 403 HTML page instead of JSON, so the form silently
failed. Direct browser submission is the vendor's documented design, and their
access key is public by design; a hidden `botcheck` honeypot handles the spam
exposure that comes with it.

Set the same variable on the host, or the deployed form will report that it
isn't configured. The page always offers a direct mailto as a fallback.

The admin needs four Keystatic GitHub App variables in production; see
[docs/ADMIN.md](docs/ADMIN.md). The build does not depend on them.

## Structure

```
app/
├── layout.tsx            # Metadata, fonts, JSON-LD, blocking theme script
├── page.tsx              # Section composition
├── globals.css           # Design tokens + component/utility layers
├── icon.tsx              # Favicon, generated via next/og
├── favicon.ico           # Static fallback so /favicon.ico doesn't 404
├── opengraph-image.tsx   # Social card, generated at build time
├── resume/page.tsx       # The résumé, laid out for ATS parsing; source of the PDF
├── keystatic/            # The admin UI (/admin redirects here)
├── api/keystatic/        # The admin's API; built lazily so builds don't need its secrets
└── sitemap.ts, robots.ts
components/
├── Nav, Hero, Work, Experience, Focus, About, Contact, Footer
├── Section.tsx           # Shared section chrome (eyebrow, heading, rule)
├── Reveal.tsx            # Scroll reveal — fails open, respects reduced motion
├── ThemeToggle.tsx       # Stateless; reads/writes the html.dark class
└── icons.tsx             # Inlined brand marks (lucide-react dropped them)
content/*.json            # All copy and content; edited through the admin
data/portfolio-data.ts    # Typed layer over content/; components import from here
types/index.ts            # Content types
keystatic.config.ts       # Admin schema; editorial rules appear as field help text
scripts/
├── resume-pdf.mjs        # Renders the three résumé routes to PDFs
└── check-resume-pdf.mjs  # Checks the PDF the way an ATS reads it
public/resume*.pdf        # Generated; never edit by hand
.github/workflows/
└── resume-pdf.yml        # Rebuilds and checks the PDF when résumé content changes
```

## Notable implementation details

- **No theme flash.** The `dark` class is set by a blocking inline script in
  `<head>` before first paint, not in an effect. `ThemeToggle` holds no state and
  swaps its icon with `dark:` variants, so it can't disagree with the DOM.
- **Reveals fail open.** `Reveal` uses CSS transitions rather than keyframes (a
  transition that never runs lands on its end value; a keyframe starting at
  `opacity: 0` freezes there), hides only under `motion-safe`, and has a 1.2s
  failsafe. Content can't get stranded invisible.
- **Content is data, not markup.** Copy lives in `content/*.json`, edited
  through the admin, so editing the site doesn't mean editing components. There
  is no database: the admin commits to the repo, so content stays versioned and
  the site, the résumé page, and the PDF share one source of truth.
- **Public pages are static.** Every page a visitor sees prerenders. The only
  server routes are the admin's (`/keystatic`, `/api/keystatic`), which is why
  this now needs a Node host (Vercel) rather than any static host.
- **Three tailored résumés.** The selection page is `/resume`; frontend and applied-AI views are at `/resume/frontend` and `/resume/ai`. CI renders all three PDFs from the same content and rejects ATS extraction or page-count failures. The original `/resume.pdf` remains the full-stack download.
- **Generated OG card.** `app/opengraph-image.tsx` builds the social card from
  the same data as the page, so the two can't drift. No remote fonts, so it
  builds offline.

## Contact

- Email: femi.deji0@gmail.com
- GitHub: [github.com/falola13](https://github.com/falola13)
- LinkedIn: [falola-olufemi](https://www.linkedin.com/in/falola-olufemi-87292625b)
