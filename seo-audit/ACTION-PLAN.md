# Action plan: davidanchieta.com/site

## Before the merge to main
1. Fill `og:description` (same text as meta description). Verify: view-source shows non-empty `og:description`.
2. Make canonical use the final URL with trailing slash (`/site/`). Verify: `curl -sI https://davidanchieta.com/site/` returns 200 and canonical equals the request URL.
3. Confirm ld+json is in the built `dist/site/index.html` (it is in the branch source).

## At publish time
4. Remove `noindex,nofollow` from `/site` and the `/site/*` pages (set `indexable: true` in `vite.config.js` if that flag controls them).
5. Add `/site/`, `/site/servicos/`, `/site/projetos/` to `sitemap.xml`, with trailing slashes. Fix the existing entries to the final URLs.
6. Submit the sitemap in Search Console and request indexing of `/site/`.
   Failure check: `site:davidanchieta.com/site` shows nothing after 2 weeks.

## After publish
7. Run PageSpeed with an API key; target LCP under 2.5 s on mobile. If the hero image is the LCP, add a smaller `srcset` variant.
8. Add `Strict-Transport-Security` in hPanel / `.htaccess`.
9. Add ProfessionalService schema with `areaServed` once the service area is confirmed.
10. 30-day recheck: impressions and clicks for the "criação de sites para empresas" query family in Search Console.
