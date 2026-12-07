# The Silent Observer

A personal space for learning, writing, philosophy, reading, engineering, and sharing knowledge.

The [Figma design](https://www.figma.com/design/oWVa0UPbF5Xu3guZEf9rRR) is the visual source of truth. The site will be text-first, with an identity header and navigation in the footer.

## Current scope

Phases 1–10 establish Astro, strict TypeScript, Figma design foundations, shared layouts, five validated Markdown collections, and all six pages in the footer directory. The build also produces an RSS feed, search metadata, and a sitemap.

The `/writings/`, `/library/`, `/notes/`, and `/experiments/` archives, their detail pages, and `/about/` and `/now/` are generated from Markdown during the build.

## Local development

Use Node.js 24 and npm. If you use nvm, run `nvm install` followed by `nvm use` from this directory; `.nvmrc` selects the Node major version.

```sh
npm ci
npm run dev
```

Astro prints the local development URL in the terminal.

| Command | Purpose |
| --- | --- |
| `npm ci` | Install the exact dependency versions recorded in the lockfile. |
| `npm run dev` | Start the development server with live updates. |
| `npm run check` | Validate types in Astro and TypeScript files. |
| `npm test` | Validate content and public routes using isolated Astro builds. |
| `npm run build` | Check types, then generate static output in `dist/`. |
| `npm run preview` | Serve the latest production build locally. |

`preview` requires a successful build first. It is a local verification tool, not a production hosting service.

## Configuration and dependencies

| File | Responsibility |
| --- | --- |
| `package.json` | Project metadata, commands, Node requirement, and direct dependencies. |
| `package-lock.json` | Exact resolved dependencies for reproducible installs; keep it in Git. |
| `astro.config.mjs` | Selects static output, reads the optional `SITE_URL` origin, configures Markdown, and generates a sitemap after the build. |
| `tsconfig.json` | Extends Astro's strict preset, includes generated Astro types, and excludes build output. |
| `.nvmrc` | Selects Node.js 24 for nvm users. |
| `.gitignore` | Excludes installed dependencies, generated output, logs, and local environment files. |

There are four direct dependencies:

- **Astro 7.4.14** builds pages into static HTML. Markdown support is included.
- **TypeScript 6.0.3** supplies the type system and compiler used by development tools.
- **@astrojs/check 0.9.12** checks both `.astro` and TypeScript files. Its supported TypeScript versions currently include 5 and 6, so this project uses 6.
- **@astrojs/markdown-satteri 0.4.10** configures Astro's existing Markdown processor for keyboard access to code blocks.

TypeScript, the checker, and the Markdown processor configuration are used at build time. The build command runs the checker before generating static HTML. See the [Astro TypeScript guide](https://docs.astro.build/en/guides/typescript/).

## Directory structure

```text
public/
└── fonts/              Local WOFF2 fonts, original licenses, and source documentation.
src/
├── components/
│   ├── Header.astro        Identity wordmark and hairline.
│   ├── Footer.astro        One responsive subscription/contact and navigation footer.
│   ├── ContentEntry.astro  Title link, excerpt, metadata, and decorative separator.
│   └── ReadingIntro.astro  Back link, metadata, title, and description for notes and experiments.
├── layouts/
│   ├── SiteLayout.astro     Shared HTML document, landmarks, and default content slot.
│   ├── ArchiveLayout.astro  Introduction, grouped entries, and optional closing section.
│   └── ReadingLayout.astro  Narrow reading column with slots for the introduction, prose, and navigation.
├── pages/
│   ├── index.astro     Markdown-backed introduction and recent published writings.
│   ├── writings/
│   │   ├── index.astro      Year-by-year archive of published writings.
│   │   └── [...slug].astro  Static page for each published writing.
│   ├── library/
│   │   ├── index.astro      Books grouped by reading status.
│   │   └── [...slug].astro  Book details and Markdown reading notes.
│   ├── notes/
│   │   ├── index.astro      Notes grouped by month.
│   │   └── [...slug].astro  Individual note pages.
│   ├── experiments/
│   │   ├── index.astro      Explorations and longer projects.
│   │   └── [...slug].astro  Experiment details and optional project links.
│   ├── about.astro     About prose and contact link.
│   ├── now.astro       Current snapshot or empty state.
│   └── rss.xml.ts      RSS feed of published writings.
├── content.config.ts  Native collection loaders and validated front matter schemas.
├── integrations/
│   ├── code-block-focus.mjs Makes rendered code blocks keyboard-focusable.
│   └── static-sitemap.mjs   Generates the sitemap from Astro's built pages.
├── lib/
│   ├── content.ts       Public retrieval, draft filtering, sorting, grouping, reading-time estimate.
│   ├── writing-path.ts  Builds article URLs from stable writing IDs.
│   └── xml.mjs          Escapes feed and sitemap text.
├── styles/
│   ├── tokens.css      Semantic design variables and responsive overrides.
│   ├── global.css      Font faces, document defaults, type roles, columns, and focus states.
│   └── prose.css       Typography for standard Markdown elements.
└── content/
    ├── writings/       Articles.
    ├── notes/          Short notes.
    ├── library/        Book metadata and reading journals.
    ├── experiments/    Experiments and longer projects.
    └── personal/
        ├── site.md     Shared identity, footer copy, links, and accessibility labels.
        ├── home.md     Homepage copy, metadata labels, archive link, and writing limit.
        ├── writings.md Archive copy, empty message, and article navigation labels.
        ├── library.md  Library copy, status labels, and book navigation labels.
        ├── notes.md    Notes archive copy and back link label.
        ├── experiments.md Experiment archive copy, group labels, and link labels.
        ├── about.md    About introduction, prose, and contact link.
        ├── now-page.md Now introduction, labels, and empty message.
        └── now.md      Current snapshot, kept as a draft until publication.
tests/
├── content.test.mjs    Native collection validation and Markdown rendering checks.
├── distribution.test.mjs  RSS, sitemap, canonical URLs, and draft exclusion.
├── homepage.test.mjs   Populated, limited, all-draft, and empty homepage checks.
├── library.test.mjs    Reading groups, book notes, explicit references, and draft exclusion.
├── notes-experiments.test.mjs Notes and experiment archives, detail pages, and draft exclusion.
├── personal-pages.test.mjs About content and draft or published Now snapshots.
├── writings.test.mjs   Archive and article generation, navigation, and draft exclusion.
├── helpers/           Isolated Astro builds and temporary homepage fixture publication.
└── fixtures/
    ├── content-check.astro.txt   Test page copied into a temporary project's pages directory.
    └── homepage/                Three draft writing fixtures matching Figma's homepage.
```

Every content directory has sample Markdown. The five article/book/note/experiment/Now samples are drafts. Published site copy lives in the personal collection.

`node_modules/`, `.astro/`, and `dist/` are generated locally and ignored by Git.

## Design foundations

Values were read through the Figma MCP server from [Visual foundations](https://www.figma.com/design/oWVa0UPbF5Xu3guZEf9rRR?node-id=2-103), [Home desktop](https://www.figma.com/design/oWVa0UPbF5Xu3guZEf9rRR?node-id=2-22), [Home mobile](https://www.figma.com/design/oWVa0UPbF5Xu3guZEf9rRR?node-id=2-52), and [Article desktop](https://www.figma.com/design/oWVa0UPbF5Xu3guZEf9rRR?node-id=2-81).

`tokens.css` is the source of semantic variables. `global.css` imports it, registers local fonts, and provides shared document styles. `prose.css` is opt-in through the `.prose` class; it does not generate articles or add page content.

| Figma color | CSS variable | Value |
| --- | --- | --- |
| bg | `--color-page` | `#171717` |
| surface | `--color-surface` | `#202020` |
| ink | `--color-text` | `#DCD9D0` |
| secondary | `--color-text-secondary` | `#A5A39B` |
| muted | `--color-text-muted` | `#929087` |
| line | `--color-separator` | `#303030` |

| Type role | Application | Font size / line height at the default 16px root size |
| --- | --- | --- |
| Display | `h1`, `.type-display` | Lora 38 / 46px; 56 / 66px on wide screens |
| Article title | `.type-article-title` | Lora 38 / 46px; 46 / 56px on wide screens |
| Section | `h2`–`h6`, `.type-section` | Lora 28 / 36px |
| Reading | `.prose` | Lora 21 / 34px |
| Supporting body | `.type-body` | Inter 17 / 28px |
| Small | `small`, `.type-small` | Inter 14 / 22px |
| Metadata | `.type-meta` | IBM Plex Mono 12 / 19px |

All Figma type styles use weight 400. The root font size is left at the reader's browser default. Font sizes and layout dimensions use `rem`; line heights are unitless ratios matching Figma. Font files and their original licenses are documented in [public/fonts/README.md](public/fonts/README.md).

The mobile article title adapts the existing mobile display style because Figma has no separate mobile article frame. Figma does not define additional heading levels; they reuse the section style. Lists and code use simple Markdown defaults and the existing type sizes and palette, without adding page-specific UI.

### Responsive strategy

The `.content-column` class centers content up to 680px. `.reading-column` narrows it to 640px. Both retain 26px minimum side gutters and shrink with the viewport. Shared layouts use these same classes for the identity header and the main content.

One mobile-first breakpoint at `48rem` (768px with the default font size) switches to the desktop type and spacing. This breakpoint is an implementation decision: the 680px content column plus two 26px gutters needs 732px, so it fits before the desktop styles activate. The media query is centralized in `tokens.css`; native CSS custom properties cannot be used as media query thresholds.

Page-start spacing changes from 28px to 48px, and section spacing from 40px to 56px. Reading blocks use the article's 22px text gap. Layout remains in natural flow, with no fixed heights or animations. Long text can wrap, and code blocks scroll internally.

### Accessibility

Links retain their native underline. Keyboard focus uses a 2px outline with a 4px offset in the primary text color; Figma does not specify interaction states, so these are accessibility additions. Native forced-color behavior is preserved.

On the page background, primary, secondary, and muted text have calculated contrast ratios of approximately 12.7:1, 7.1:1, and 5.6:1. These text colors also exceed 4.5:1 on the secondary surface. The low-contrast separator color is used only for decorative hairlines.

## Shared layouts and components

```text
Standard page → SiteLayout
                 ├── Header
                 ├── main → default slot
                 └── Footer

Reading page → ReadingLayout → SiteLayout
                               ├── Header
                               ├── main → article
                               │           ├── named "header" slot (optional)
                               │           ├── .prose → default slot
                               │           └── named "footer" slot (optional)
                               └── Footer
```

`SiteLayout.astro` owns the HTML document, language, page and sharing metadata, feed discovery, stylesheet import, skip link, and the header/main/footer landmarks. Its default slot receives page markup without prescribing the page's content. A named `head` slot accepts additional head elements when needed. On macOS, it uses grayscale font antialiasing to match Figma's text rendering.

`Header.astro` receives the wordmark and home destination as props. It renders one home link and the Figma hairline, with no navigation menu. The layout selects the standard or reading column width.

`Footer.astro` receives all visible copy and link groups as typed props. There is one DOM tree at every viewport width. A CSS grid changes from a single column to two columns using the shared breakpoint and token values. The site directory keeps the two Figma groups and can wrap them when enlarged text needs more room. Navigation uses lists and an accessible label. The active page receives `aria-current="page"` and the active section on a detail page receives `aria-current="location"`. The footer uses `--color-page`, matching the document background.

The footer follows [Figma desktop component 4:38](https://www.figma.com/design/oWVa0UPbF5Xu3guZEf9rRR?node-id=4-38) and [mobile component 4:57](https://www.figma.com/design/oWVa0UPbF5Xu3guZEf9rRR?node-id=4-57): 64px desktop insets, 40px mobile vertical insets with 26px horizontal gutters, 36px between mobile groups, 20px between subscription items, 48px between directory columns, and 14px between directory rows. These values are centralized in `tokens.css`, alongside the 24px RSS pill radius and 8px control padding. At the reference widths, the footer's content determines its 305px desktop and 405px mobile height; no fixed height is set.

`ReadingLayout.astro` wraps `SiteLayout`, using the 640px column for both identity and content. It accepts the same site props and an `article` (default) or `book` variant. The optional `header` slot holds the title and introductory metadata. The default slot becomes the reading body, and the optional `footer` slot holds navigation after the prose. The `head` slot is forwarded to `SiteLayout`.

The article variant uses Figma's 46px desktop gap around the main content and the 46 / 56px article title style. The book variant keeps the standard 56px desktop section gap and display title. Both use the established mobile sizes and spacing. These layouts do not query content collections or generate article/book pages.

### Shared content source

Pages retrieve `personal/site` through `getSiteSettings()`. It supplies identity and footer copy, navigation labels, link destinations, and the site title. Layouts and components receive these values through props. A missing, draft, or incorrectly shaped site-settings entry stops the build.

The footer's GitHub, LinkedIn, and email links come from `personal/site.md`. The directory opens all six section pages, and the RSS link opens the feed at `/rss.xml`.

The skip link is an accessibility addition. It becomes visible on keyboard focus and targets the focusable main landmark. It is outside `Header`, which still contains only the identity link.

## Content collections and Markdown

`src/content.config.ts` defines five native `glob()` loaders. Each reads `**/*.md` within its collection's directory. Astro validates front matter against the collection's Zod schema during content synchronization, which runs before checking and building. Unknown fields, missing required fields, and invalid values stop the build. See [Astro's content collection guide](https://docs.astro.build/en/guides/content-collections/).

The pipeline is:

```text
Markdown in Git → glob loader → schema validation → typed collection entry
                                                       ↓
                                      public retrieval and draft filtering
                                                       ↓
                                      sorting/grouping or native render()
                                                       ↓
                                              caller's page/layout
```

Rendering is separate from retrieval. Astro's `render(entry)` returns a `<Content />` component and heading metadata. The Markdown description supplies the excerpt directly; the system does not generate excerpts from the body. Standard Markdown headings, emphasis, lists, links, inline code, and fenced code work through Astro's built-in renderer. Syntax highlighting is disabled so `prose.css` controls the code font and background.

### Metadata contracts

All four dated collections require nonempty `title` and `description` strings and a `date`. Their optional shared fields are `slug`, `tags` (defaults to `[]`), and `draft` (defaults to `false`).

| Collection | Additional required fields | Additional optional fields |
| --- | --- | --- |
| `writings` | `category` | `updated` |
| `notes` | `category` | `updated` |
| `library` | `author`, `status`: `reading`, `finished`, or `to-read` | `publicationYear`: integer from 1 to 9999, `relatedWritings`: list of writing IDs (defaults to `[]`) |
| `experiments` | `category`, `kind`: `exploration` or `project` | `sourceUrl`, `demoUrl`: HTTP(S) URLs |

For a library entry, `date` is the date of the website entry; `publicationYear` describes the book.

The `personal` collection has ten schema variants:

| Kind | Required metadata | Optional metadata |
| --- | --- | --- |
| `site` | Existing title, language, identity, skip-link label, and complete footer configuration | `slug`, `draft`; omitted `kind` defaults to `site`, preserving the current file |
| `home` | `kind: home`, title, description, eyebrow, closing, `recentWritings` configuration | `slug`, `draft` |
| `writings` | `kind: writings`, title, description, `emptyMessage`, and `articleNavigation` labels | `slug`, `draft` |
| `library` | `kind: library`, title, description, `emptyMessage`, `statusLabels`, `readingNotesLabel`, and `bookLabels` | `slug`, `draft` |
| `notes` | `kind: notes`, title, description, `emptyMessage`, and `backLabel` | `slug`, `draft` |
| `experiments` | `kind: experiments`, title, description, `emptyMessage`, `backLabel`, `kindLabels`, `closing`, and `linkLabels` | `slug`, `draft` |
| `about` | `kind: about`, title, description, and a `contact` object with description, label, and destination | `slug`, `draft` |
| `now-page` | `kind: now-page`, title, description, eyebrow, `updatedLabel`, `emptyMessage`, and closing | `slug`, `draft` |
| `page` | `kind: page`, title, description | `slug`, `draft`, `updated` |
| `now` | `kind: now`, title, description, updated date | `slug`, `draft` |

Footer destinations accept root-relative paths, HTTP(S) URLs, or `mailto:` links. External labels without a destination render as text. Navigation retains the two Figma groups.

The homepage's `recentWritings` object requires `heading`, a nonnegative integer `limit`, `readingTimeLabel`, and an `archive` link containing `label` and `href`.

Write dates as quoted `YYYY-MM-DD` values for strict calendar validation. Valid native YAML dates are also accepted. Astro's YAML parser converts unquoted dates before schema validation and can normalize an impossible calendar date; quoting keeps the original value available for validation. Quoted dates become JavaScript `Date` objects at UTC midnight. Sorting and grouping use UTC consistently.

```yaml
---
title: On belief and identity
description: A short excerpt that invites the reader to explore.
date: "2026-12-06"
category: Philosophy
tags:
  - identity
  - belief
slug: on-belief-and-identity
draft: true
---
```

All five samples in this phase are drafts. Their text is validation material, not finished personal writing.

### Identifiers and TypeScript

Astro generates an entry's `id` from its path relative to its collection directory. An optional explicit `slug` overrides that ID. Set a slug when an identifier must survive file renames or moves. Slugs use lowercase words separated by hyphens and may include path segments. IDs are unique within a collection; the full identity is the pair `(collection, id)`. `prerenderConflictBehavior: 'error'` makes identifier collisions fail instead of silently replacing content.

Astro generates the collection names and `CollectionEntry<'writings'>`-style types in `.astro/content.d.ts`. Editor completion and the public helpers use these schema-derived types, including actual `Date` objects and literal status/kind values. `npm run dev`, `npm run check`, and `npm run build` synchronize the types. Generated files stay out of Git.

### Public content helpers

`src/lib/content.ts` provides the following helpers:

| Function | Responsibility |
| --- | --- |
| `isPublished(entry)` | Shared `draft: false` publication policy. |
| `getPublishedCollection(collection)` | Native `getCollection()` with the publication filter. |
| `getPublishedEntry(collection, id)` | Native `getEntry()` returning `undefined` for missing or draft entries. |
| `getSiteSettings()` and the archive settings helpers | Require published settings of the corresponding personal entry kind. |
| `sortByDate(entries)` | A new array ordered newest first, with ID ordering for date ties. |
| `groupByDate(entries, 'year' \| 'month')` | A chronological `Map` keyed by UTC year or `YYYY-MM`, containing sorted entries. |
| `estimateReadingMinutes(body)` | Approximate reading time from Markdown source words at 200 words per minute, rounded up to at least one minute. |

Public retrieval excludes drafts in development and production. Page generation, archives, and RSS use these helpers. The sitemap reads the paths Astro built. Raw Astro collection APIs expose authoring data, so pages and feeds use the public helpers. Sorting and grouping accept the dated collections. Personal settings and pages have a separate metadata shape.

```ts
import { getPublishedCollection, sortByDate, groupByDate } from './lib/content';

const writings = await getPublishedCollection('writings');
const chronological = sortByDate(writings);
const years = groupByDate(writings, 'year');
```

The helpers do not import layouts, format display labels, generate routes, cache results, or implement related-content algorithms. A caller retrieves entries, then chooses how to present them.

### Content validation tests

`npm test` uses Node's built-in test runner and the installed Astro CLI. It creates temporary projects containing copies of the real configuration, schemas, helpers, and content. The test fixture lives outside application routes and is copied into those temporary projects for rendering. Each build runs in its own process and temporary files are removed afterward. No testing dependencies are installed.

The suite checks required and invalid metadata across all five schemas, default fields, list and individual draft filtering, chronological order, stable ties, UTC groups and year boundaries, ID stability after renaming, duplicate-ID failures, native loader failures, and rendered Markdown. It also scans emitted test artifacts for a private draft marker.

## Homepage

The page follows the inspected desktop and mobile Figma home frames. It composes `SiteLayout` with an introduction and, when there are published writings to display, a recent-writings section. The existing column widths, typography, responsive breakpoint, header, and footer are reused. Two spacing tokens describe the entry's 8px detail gap and the list's 12px gap.

The data flow at build time is:

```text
personal/site.md → validated site settings → SiteLayout → Header and Footer
personal/home.md → validated homepage copy → introduction and section labels
writings/*.md   → public draft filter → newest-first sort → configured limit
                                                         ↓
                                     ContentEntry props → static HTML
```

`ContentEntry.astro` accepts `title`, `href`, `excerpt`, and `metadata` props. It renders an article with an `h3` title link, description, metadata, and a decorative separator hidden from assistive technology. It does not query collections. The page uses each writing's exact Markdown `description` as the excerpt and combines its category with a build-time reading estimate. The label `MIN READ` lives in `personal/home.md`; the estimate is approximate and counts Markdown source words.

Change `recentWritings.limit` in `src/content/personal/home.md` to control how many entries appear; the Figma default is three. A limit of zero, an all-draft collection, or an empty collection omits the entire recent section and its archive link. The introduction and footer retain their normal document flow. Required `site` and `home` entries must exist and be published, or the build fails with an explicit error.

All homepage editorial copy and labels come from Markdown front matter. Astro interpolates those values during static generation. Writing links open `/writings/<id>/` and the archive link opens `/writings/`.

`tests/fixtures/homepage/` holds three draft fixtures using the Figma titles and excerpts. Tests publish copies in isolated temporary projects, give those copies bodies with predictable reading estimates, and restore their draft status before checking the empty state. The repository's five original samples remain drafts. The homepage test also checks a newer excluded draft, sorting, limits of three/one/zero, editorial changes through Markdown, a genuinely empty collection, draft-marker exclusion, and the absence of emitted scripts.

Phase 5 browser validation used those temporary published copies at 320, 390, 731, 767, 768, 960, 1120, and 1440px. The populated 1120px and 390px pages matched Figma's content dimensions, line wrapping, and section positions. Keyboard focus, skip navigation, semantic headings and landmarks, local font loading, text contrast (minimum approximately 5.6:1), and 200%/400% enlarged text without horizontal overflow were checked. With the fixtures restored to drafts, the production homepage contains the introduction and footer until real writings are published.

## Writings

The archive uses the [desktop](https://www.figma.com/design/oWVa0UPbF5Xu3guZEf9rRR?node-id=6-107) and [mobile](https://www.figma.com/design/oWVa0UPbF5Xu3guZEf9rRR?node-id=6-165) Figma frames. It groups published writings by UTC year, newest first. Each entry shows the Markdown title and description, publication date, and category. Edit `src/content/personal/writings.md` to change the archive introduction, empty message, or article navigation labels.

Astro's `getStaticPaths()` creates one `/writings/<id>/` page per published entry. An explicit `slug` can preserve the URL when a Markdown file is renamed, including slugs with multiple path segments. `render()` turns the body into HTML for `ReadingLayout`. The article's header shows its category and publication date. The previous link opens the next older entry and the next link opens the next newer entry, where available. On mobile the article follows the site's existing gutters and type scale.

To preview a writing, start `npm run dev` and open `/writings/`. Add a Markdown file under `src/content/writings/` with valid front matter and `draft: false` to list it and generate its page. With all samples in draft, the archive displays its empty message. The integration test builds temporary published entries, checks their links and rendered HTML, and verifies that a rebuild after unpublishing removes the article pages.

## Library

`/library/` follows the [desktop](https://www.figma.com/design/oWVa0UPbF5Xu3guZEf9rRR?node-id=9-207) and [mobile](https://www.figma.com/design/oWVa0UPbF5Xu3guZEf9rRR?node-id=9-259) Figma frames. It shows Currently Reading, Finished Reading, and To Explore in that order, with the newest entries first within each group. Empty groups are omitted. When every group is empty, the archive displays the message in `personal/library.md`.

Keep the book's metadata and notes in one Markdown file under `src/content/library/`. The title opens `/library/<id>/` and the Reading notes link jumps to the body when it exists. Use `##` for notes, observations, or reflection sections and `>` for quoted passages. A section that begins with a blockquote uses the smaller heading style from the book detail design. A page reference can appear after a quotation as a plain paragraph or as `<p class="type-meta">Page 42</p>` to match Figma's metadata typography.

Add writing IDs under the optional `relatedWritings` field in the book's front matter. Use the writing's ID, such as `on-belief-and-identity`, without the `/writings/` prefix. The book page shows those published writings in the specified order. Draft and missing references are omitted. The Library test covers the archive, Markdown notes, the notes link, named references, and removing pages when books return to draft.

## Notes and Experiments

`/notes/` groups published notes by UTC month, newest first. `/experiments/` groups published entries by their validated `kind`, with explorations first and longer projects second. Entries are newest first within each group. Both use `ArchiveLayout` and `ContentEntry` to match the Notes and Experiments Figma archives. A group is shown when it has published entries. Archive copy, back links, and the closing note on Experiments are managed in `personal/notes.md` and `personal/experiments.md`.

Add individual Markdown files under `src/content/notes/` or `src/content/experiments/`. Astro generates `/notes/<id>/` and `/experiments/<id>/` from published entries. The shared reading layout renders the Markdown body and provides the narrow reading column. Experiment details show Source code and Live demo links when the validated `sourceUrl` and `demoUrl` fields are present.

## About and Now

`src/content/personal/about.md` contains the About introduction, contact details, and Markdown body. Use `##` headings for sections. The contact link uses the supplied public email address. Edit `contact.href` to change the destination.

`src/content/personal/now-page.md` contains the Now page's introduction, labels, and empty message. To publish an update, replace the sample in `src/content/personal/now.md`, set the quoted `updated` date, and set `draft: false`. A published snapshot supplies its own title and description, and Astro displays its `updated` date in UTC. Use `##` headings for topics and `---` after a section when you want a divider. If the snapshot is missing, empty, or a draft, `/now/` displays the introduction and empty message.

## RSS, search metadata, and accessibility

`/rss.xml` lists published writings newest first, with their Markdown descriptions, categories, and publication dates. Every HTML page advertises the feed in its document head. The build also writes `/sitemap.xml` from the generated page paths, including published details and excluding feed endpoints and error pages. Run `npm run build` and `npm run preview` to inspect both XML files through a local server. The sitemap follows the [Sitemaps protocol](https://www.sitemaps.org/protocol.html).

Set `SITE_URL` to the public site origin when building for deployment, for example `SITE_URL=https://example.com npm run build`. Use an origin without a path, query, fragment, or credentials. This supplies the absolute URLs in the RSS feed, sitemap, canonical tags, and Open Graph metadata. Without it, the local build uses Astro's local origin for XML and omits canonical URLs. Titles and descriptions come from Markdown, and dated reading pages also provide article publication metadata. See [Astro's site URL documentation](https://docs.astro.build/en/reference/api-reference/#site).

## CI and deployment

`.github/workflows/deploy.yml` runs `npm ci`, `npm run check`, `npm test`, and `npm run build` for pull requests and pushes to `main`. A successful push to `main` also deploys the generated `dist/` directory to GitHub Pages. The workflow uses Node.js 24 from `.nvmrc`.

This repository is deployed as a GitHub Pages project site at `https://aymanelfadl.github.io/MaCave/`. The workflow sets `GITHUB_PAGES=true` and `SITE_URL=https://aymanelfadl.github.io` for that build. `src/lib/site-path.ts` prefixes internal links with the project base while local development remains rooted at `/`.

To activate deployment, open the repository's **Settings → Pages** and choose **GitHub Actions** under **Build and deployment → Source**. After the workflow is committed and pushed to `main`, pull requests run the checks and each successful push to `main` publishes a new version. See [Astro's GitHub Pages deployment guide](https://docs.astro.build/en/guides/deploy/github/).

Markdown code blocks can be reached with Tab and scrolled with arrow keys when their lines overflow. The focusable block has an accessible name. The change happens during Markdown rendering, so no browser script is needed. See [MDN's guidance on keyboard access to scrolling content](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/overflow#accessibility).

## Agreed implementation decisions

- Use static generation, strict TypeScript, plain CSS, and validated Markdown collections.
- Keep editorial content in Markdown stored in Git, validated by the collection schemas.
- Use standard Markdown that can be edited in VS Code or Obsidian, without Obsidian-specific syntax.
- Follow Figma and self-host Lora, Inter, and IBM Plex Mono.
- Use the reading layout for individual articles, notes, and experiments. Adapt articles to mobile using the established responsive rules.
- Keep the 404 page minimal.
- Use the public content helpers for every page, archive, and feed so drafts remain excluded from production output.
- Defer category-specific routes and automatic related-content algorithms.
- Add abstractions and dependencies only when a current requirement justifies them.
- Add RSS, SEO metadata, and the sitemap in their planned phase. Choose hosting and a domain during deployment.

Each phase is reviewed before the next begins. Commits and pushes require explicit permission.
