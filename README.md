# The Silent Observer

A personal space for learning, writing, philosophy, reading, engineering, and sharing knowledge.

The [Figma design](https://www.figma.com/design/oWVa0UPbF5Xu3guZEf9rRR) is the visual source of truth. The site will be text-first, with an identity header and navigation in the footer.

## Current scope

Phases 1–3 establish Astro, strict TypeScript, Figma design tokens, self-hosted fonts, responsive typography, shared layouts, the identity header, and the footer. The index remains a minimal scaffold using the shared layout; the homepage will be implemented in Phase 5.

Markdown collection schemas come in Phase 4.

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
| `npm run build` | Check types, then generate static output in `dist/`. |
| `npm run preview` | Serve the latest production build locally. |

`preview` requires a successful build first. It is a local verification tool, not a production hosting service.

## Configuration and dependencies

| File | Responsibility |
| --- | --- |
| `package.json` | Project metadata, commands, Node requirement, and direct dependencies. |
| `package-lock.json` | Exact resolved dependencies for reproducible installs; keep it in Git. |
| `astro.config.mjs` | Selects static output. Hosting and domain settings are deferred. |
| `tsconfig.json` | Extends Astro's strict preset, includes generated Astro types, and excludes build output. |
| `.nvmrc` | Selects Node.js 24 for nvm users. |
| `.gitignore` | Excludes installed dependencies, generated output, logs, and local environment files. |

There are three direct dependencies:

- **Astro 7.4.14** builds pages into static HTML. Markdown support is included.
- **TypeScript 6.0.3** supplies the type system and compiler used by development tools.
- **@astrojs/check 0.9.12** checks both `.astro` and TypeScript files. Its supported TypeScript versions currently include 5 and 6, so this project uses 6.

TypeScript and the checker are development dependencies. Astro's build alone does not check types, so the build command runs the checker first. See the [Astro TypeScript guide](https://docs.astro.build/en/guides/typescript/).

## Directory structure

```text
public/
└── fonts/              Local WOFF2 fonts, original licenses, and source documentation.
src/
├── components/
│   ├── Header.astro    Identity wordmark and hairline.
│   └── Footer.astro    One responsive subscription/contact and navigation footer.
├── layouts/
│   ├── SiteLayout.astro     Shared HTML document, landmarks, and default content slot.
│   └── ReadingLayout.astro  Narrow reading column, intro slot, and prose slot.
├── pages/
│   └── index.astro     Minimal scaffold passing Markdown-backed props to SiteLayout.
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
        └── site.md     Shared identity, footer copy, links, and accessibility labels.
```

Empty source directories contain `.gitkeep` placeholders so Git can preserve the initial structure. Remove a placeholder when the directory gains its first real file. `src/content.config.ts` will be added with the schemas in Phase 4; the directories are not active collections yet.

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
                               │           └── .prose → default slot
                               └── Footer
```

`SiteLayout.astro` owns the HTML document, language, title, optional description, stylesheet import, skip link, and the header/main/footer landmarks. Its default slot receives page markup without prescribing the page's content. A named `head` slot accepts additional head elements when needed. On macOS, it uses grayscale font antialiasing to match Figma's text rendering; font weights remain 400.

`Header.astro` receives the wordmark and home destination as props. It renders one home link and the Figma hairline, with no navigation menu. The layout selects the standard or reading column width.

`Footer.astro` receives all visible copy and link groups as typed props. There is one DOM tree at every viewport width. A CSS grid changes from a single column to two columns using the shared breakpoint and token values. The site directory keeps the two Figma groups and can wrap them when enlarged text needs more room. Navigation uses lists and an accessible label; the current page receives `aria-current="page"`. Links remain in the same tab. The footer uses `--color-page`, matching the document background.

The footer follows [Figma desktop component 4:38](https://www.figma.com/design/oWVa0UPbF5Xu3guZEf9rRR?node-id=4-38) and [mobile component 4:57](https://www.figma.com/design/oWVa0UPbF5Xu3guZEf9rRR?node-id=4-57): 64px desktop insets, 40px mobile vertical insets with 26px horizontal gutters, 36px between mobile groups, 20px between subscription items, 48px between directory columns, and 14px between directory rows. These values are centralized in `tokens.css`, alongside the 24px RSS pill radius and 8px control padding. At the reference widths, the footer's content determines its 305px desktop and 405px mobile height; no fixed height is set.

`ReadingLayout.astro` wraps `SiteLayout`, using the 640px column for both identity and content. It accepts the same site props and an `article` (default) or `book` variant. The optional `header` slot sits outside the prose wrapper, so a caller can provide its own title and introductory metadata. The default slot becomes the reading body. The `head` slot is forwarded to `SiteLayout`.

The article variant uses Figma's 46px desktop gap around the main content and the 46 / 56px article title style. The book variant keeps the standard 56px desktop section gap and display title. Both use the established mobile sizes and spacing. These layouts do not query content collections or generate article/book pages.

### Shared content source

The scaffold directly imports front matter from `src/content/personal/site.md` using Astro's built-in Markdown support. All identity/footer copy, navigation labels, link destinations, and the scaffold title live there. Components receive values through props; they do not import this file or depend on a content schema. The file will gain schema validation with the personal collection in Phase 4.

Figma contains labels but no hyperlink targets. GitHub points to the confirmed profile. LinkedIn and Email remain plain text until their public destinations are supplied; no placeholder URLs are used. Site-directory links point to the planned pages, and the RSS control points to `/rss.xml`; those destinations will be implemented in their scheduled phases. The Phase 3 scaffold is not a complete navigable site yet.

The skip link is an accessibility addition. It becomes visible on keyboard focus and targets the focusable main landmark. It is outside `Header`, which still contains only the identity link.

## Agreed implementation decisions

- Use static generation, strict TypeScript, plain CSS, and validated Markdown collections.
- Keep editorial content in Markdown stored in Git. The scaffold title and shared site copy already come from Markdown; collection schemas will be added in Phase 4.
- Use standard Markdown that can be edited in VS Code or Obsidian, without Obsidian-specific syntax.
- Follow Figma and self-host Lora, Inter, and IBM Plex Mono.
- Use the reading layout for individual articles, notes, and experiments. Adapt articles to mobile using the established responsive rules.
- Keep the 404 page minimal.
- Exclude drafts from every production page, archive, feed, and other generated output when the content system is implemented.
- Defer category-specific routes and automatic related-content algorithms.
- Add abstractions and dependencies only when a current requirement justifies them.
- Add RSS, SEO metadata, and the sitemap in their planned phase. Choose hosting and a domain during deployment.

Each phase is reviewed before the next begins. Commits and pushes require explicit permission.
