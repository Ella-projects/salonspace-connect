# Beauty Connect SEO audit

Date: 7 December 2026. Status: provisional (source code only). Owner: Ella.

## Scope and limits

- Checked: `index.html`, `public/robots.txt`, `public/sitemap.xml`, routes in `src/App.tsx`, public page components, `wrangler.jsonc`, the files in `dist/`.
- Not checked: a live site (no working address found), rendered pages, Core Web Vitals, Search Console, analytics, keywords, competitors, backlinks.

## Fix first

| # | Finding | Evidence | Fix |
|---|---|---|---|
| 1 | The domain in robots.txt and the sitemap does not resolve | `curl https://salonspace.app/` returns "Could not resolve host" | Use the real domain in both files. Needs the domain |
| 2 | Every page has the same title and description | Only `index.html` sets them. Nothing in `src` changes them | Give each public page its own title and description |
| 3 | The sitemap lists the wrong pages | Missing `/about-us`, `/contact`, `/privacy`, `/terms`. Includes `/auth/login`, `/auth/signup`, and `/list-salon`, which sends signed-out visitors to login | List `/`, `/search`, `/about-us`, `/contact`, `/privacy`, `/terms` |
| 4 | Salons have no pages of their own | `/search` shows details in a dialog. There is no salon or city route | Add `/salons/:id` and later city pages. This is the largest opportunity, and a feature rather than a tag change |

## Fix next

| Finding | Fix |
|---|---|
| Pages are built in the browser. The served HTML is an empty `<div id="root">`, so crawlers and link previews that skip JavaScript see no content | Pre-render the public pages at build time |
| No canonical link, `og:url`, `og:image` or Twitter card | Add them. A share image has to be made |
| Unknown addresses return the app with status 200 (`not_found_handling: single-page-application`), a soft 404. Inferred from config, not observed live | Add `noindex` to the Not found page, or return a real 404 once pages are pre-rendered |
| Login, signup, confirm, payment and dashboard pages have no `noindex` | Add `noindex`. Robots.txt blocking alone does not keep a URL out of results |
| No structured data | Add `Organization` and `WebSite` on the homepage. Add business data to salon pages once they exist |
| The title is just "Beauty Connect" | Say what it does, for example "Rent a salon chair by the day \| Beauty Connect" |

## Smaller

- One JavaScript file of 969 KB before compression. Split it by route.
- Google Fonts load through a CSS `@import`, which delays text. Move to `<link>` tags in `index.html`.
- `robots.txt` still says "SalonSpace".

## Already fine

`lang="en-GB"`, viewport tag, favicon, one `h1` on each public page checked, descriptive alt text on salon photos, footer links to the public pages.

## Markdown coverage

The suite's own delivery profile asks for `llms.txt` and a Markdown copy of each public page. None exist. Search engines do not require them, so they are left out of the priorities above.

## Update: fixes made 7 December 2026

The domain is `https://beautyconnect.uk`. The findings above describe the code and site before these changes.

Done in code, checked in a local build, not yet deployed: fixes 1 to 3, canonical links, `og:url`, `noindex` on non-public routes (including Not found), `WebSite` structured data, and removal of the robots.txt `Disallow` lines so that `noindex` can be read.

Seen on the live site: unknown addresses return 200, `http://` serves the page without redirecting to `https://`, and `www.beautyconnect.uk` does not resolve.

Still open: salon pages, pre-rendering, share image, bundle size, font loading.
