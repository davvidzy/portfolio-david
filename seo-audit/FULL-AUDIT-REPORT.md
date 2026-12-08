# SEO Audit: https://davidanchieta.com/site

Date: 2026-12-08. Method: inline fetch of the live page (no subagents). Business type: agency / freelance web studio (service business, WhatsApp as the contact channel).

## Scope warning

The live `/site` is the `main` build. The local `site-landing` branch is ahead of it (it has ld+json and 6 projects). This audit covers what is published, not the branch.

## Findings

### Critical (blocks indexing, but intentional)
- `<meta name="robots" content="noindex,nofollow">` on `/site`, `/site/projetos`, `/site/servicos` and the other `/site/*` pages. `site-landing.md` confirms this is on purpose until the prices are real. Google will not index the page until it is removed.
- `/site` is not in `sitemap.xml` (12 URLs, none under `/site`). Also intentional for now.

### High
- `og:description` is empty on the live page (`content=""`). Shares on WhatsApp, LinkedIn and Instagram show no description. Fix: reuse the meta description.
- No structured data live. The `site-landing` branch has ld+json; the `main` build does not. It arrives with the merge. Check it after the merge.
- Canonical mismatch: canonical is `https://davidanchieta.com/site`, but the server 301-redirects `/site` to `/site/`. The canonical should be the final URL (`/site/`).

### Medium
- Same trailing-slash issue in `sitemap.xml`: `/servicos`, `/portfolio` and the others 301 to a `/`-suffixed URL. List the final URLs.
- Hero image `/site/david.webp` is 171 KB and it is the LCP candidate (`fetchpriority="high"`). A narrower variant for mobile (`srcset`) should cut it by roughly half. Not measured.
- JS: `common-*.js` is 77.5 KB (brotli). Acceptable, but it is the largest cost after the image.
- Title is 38 characters ("Criação de sites para empresas | David"). There is room to add a qualifier (city or "landing pages").

### Low
- No `Strict-Transport-Security` header.
- `llms.txt` returns 404. Optional; Google Search ignores it.
- No LocalBusiness / ProfessionalService schema. If you serve a region, add `areaServed`. Confirm the service area first.
- The 7-question FAQ is good content. Do not add FAQPage schema for SERP benefit: Google retired FAQ rich results.

### Good
- HTTPS enforced, http and www both 301 to the canonical host.
- `lang="pt-BR"`, viewport, a single H1 with a clear promise, logical H2/H3 order.
- Brotli on assets, `Cache-Control: max-age=31536000` on hashed assets, preload of the font.
- Alt text present on the content image; the decorative fallback image has `alt=""`.
- Security headers present: `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`.
- About 865 words on the landing page; enough for this page type.

## Not measured
- Core Web Vitals / Lighthouse: PageSpeed Insights returned a rate-limit error (no API key). Run `/seo google setup` and retry.
- Backlinks, keyword volumes, SERP position, Search Console data.
- Parallel subagents (visual, GEO, SXO, cluster) were not run.

## Score
No numeric score. With `noindex` active, the number would be misleading. Re-run after the merge.
