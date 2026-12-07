# Changelog

All notable changes to **CS Course Atlas** are documented in this file.

## 2026-12-07

### Answers for every beginner self-check question
- The "Check yourself" questions in all 34 beginner-path modules open to a written answer in English and Spanish (102 answers), instead of only telling learners to re-read the lesson.
- Answers live in `data/self-check-answers.json`; `scripts/build-atlas-data.js` fails if a module's answer count does not match its questions or a beginner module has none.

## 2026-11-09

### Data Structures & Algorithms course published
- 21 modules, each with a full program and one run-verified example per topic (99 topics) in Java and Python with identical recorded output, plus English and Spanish explanations covering complexity, when to use each technique and common mistakes.
- Dropped the `intro-to-coding` career-advice module (the Python course covers getting started); `java-basics` now builds on `python-first-programs`.
- Rewrote the DSA module descriptions and fixed their Spanish titles; module pages show "Examples in Java and Python".
- `scripts/verify_course_examples.js` requires exactly Java and Python on the DSA track.

### Practice everywhere
- Auto-graded challenges in every beginner course (120 in total): Python (Pyodide), SQL (sql.js), HTML/CSS (DOM and computed-style checks), JavaScript (worker tests), and command line + Git in a practice terminal.
- `js/mini-shell.js`: a small Bash-like shell and Git over an in-memory home folder. `scripts/verify_challenges.js` runs every command-line and Git solution in the simulator **and** in real Bash/Git and fails on any difference in files, permissions, output or repository state.
- Playground: a Terminal language, a step-through visualizer for Python (also from any Python example), and share links that carry the code in the URL.
- Flashcards with spaced repetition (Leitner boxes: 1, 3, 7, 16, 35 days) and a *Due for review* deck; timed quizzes (30 s per question).
- Course certificates (every module done, every quiz ≥ 60%), printable or saved as PDF.
- Home: a daily challenge, due-card reminder and challenge count; new achievements.

### Review and practice, later the same night
- Java predict-the-output challenges (39): read a short program, type what it prints; every answer is proven by compiling and running it (CI sets up Java 21).
- A third challenge for most beginner modules and four per Python module: 159 verified challenges in total.
- Course cheat sheets (printable), whole-course review quizzes and term decks, retry-missed-questions rounds, a daily challenge, a next-challenge button, progress backup/restore, a keyboard-shortcuts dialog and Ctrl/Cmd+Enter to check a challenge.
- Accessibility: zero axe violations in light/dark mode (contrast, heading order, ARIA, focusable scroll regions); the logo is a real home link, so Lighthouse accessibility is 100.
- Performance: module pages paint their header from the index before the lessons arrive (live Lighthouse 94 → 97–99).

### Final stretch
- Plain-language tips for Python, SQL and JavaScript errors (challenges and playground), missing-`return` hints, Step through for your own challenge code, Guess first for example output.
- Notes inside every lesson, a course-complete celebration with next steps, a starter sample for every playground language (fixing Python/SQL starting with JavaScript code), profile shows unit progress only for started courses.
- Performance: per-module lesson files (a Java module page went from 296 KB to 23 KB of lesson data; live Lighthouse 81 → 99), single-module quizzes/flashcards load one module, search uses an 8 KB list instead of every course (~700 KB).
- Fixes: dialogs close on navigation, dialogs and the next-course button no longer overflow phones, search opens the right tab.

### Site
- Installable and offline-ready: service worker caching the app, opened lessons and the Python/SQL runtimes; real manifest icons.
- Skip-to-content link; search covers challenges and pages (and opens the right tab); notes download as Markdown.
- Validation: `npm run check:frontend`, `npm run check:examples` (includes `verify_challenges.js`), `npm run test:smoke` (24 tests, including offline, spaced repetition, certificates, timed quizzes, share links and terminal/Git challenges).

## 2026-03-27

### Mobile Left Menu Restored (Phone, 30-40 Commits Baseline)
- Restored the phone left-menu/sidebar behavior to match the proven implementation from commit `83286fe` (`Auto-open sidebar flashcards and quizzes routes`), which was in the requested 30-40 commit range.
- Reverted mobile sidebar shell/sidebar layout rules back to the compact rail + expandable overlay pattern that previously felt stable on mobile.
- Reverted mobile sidebar JS state handling to the same baseline logic used in that commit for drawer/backdrop behavior and route-link interaction.
- Kept all newer module content, localization, and backend/auth improvements untouched.
- Validation completed:
  - `npm run check:frontend`
  - `node scripts/verify_css_integrity.js`
  - `node scripts/verify_localization.js`
  - `node scripts/verify_catalog_integrity.js`
  - `node scripts/verify_module_examples.js`
  - `node scripts/verify_module_outputs.js`
  - `node scripts/verify_spanish_code_examples.js`

### Mobile Menu Overlay + Pages Button Removal (Phone)
- Updated phone navigation so the left menu overlays content instead of occupying layout width, preventing module/content squeeze.
- Kept backdrop blur behavior during menu expansion for clear focus.
- Removed the top `Pages` header button on phones (`max-width: 640px`); menu control remains in the left rail toggle.
- Added automatic close of expanded mobile rail after selecting a route link for cleaner navigation flow.
- Smoothed sidebar position/height transitions while header compacts on scroll to reduce visual jump.

### Mobile Pages Menu Reverted + Smoother Scroll Transition
- Restored the previous mobile Pages-menu behavior/style (compact icon-rail pattern) while keeping the `Pages` button available on phones.
- Updated sidebar toggle logic so `Pages` now opens/closes the mobile rail expansion state directly on small screens.
- Improved mobile sidebar motion while scrolling by smoothing top/max-height transitions tied to header compacting, plus smoother shell/menu transition timing.
- Kept existing desktop/tablet sidebar behavior unchanged.

### Module Topic Explanations Coverage
- Added guaranteed deep code-explanation fallback generation for module topic example sets.
- Every normalized `codeExampleSets` entry now receives a non-empty `deepExplanation` value, even when no manual override is present.
- Added normalization support for object-form explanations (`{ en, es }`) so partial localized entries still keep complete explanation coverage.
- Updated verification (`scripts/verify_module_examples.js`) to fail if any topic-level example set is missing a deep explanation.

### Mobile Navigation and Auth Boot Stability
- Restored the left Pages menu to a proper mobile drawer on phones:
  - sidebar toggle (`Pages`) is visible again on mobile
  - sidebar now stays off-canvas by default and opens/closes as an overlay drawer
  - removed the persistent icon-rail behavior on mobile that caused broken layout/spacing
  - restored normal wrapped header controls on mobile so top actions no longer collapse into a broken grid.
- Fixed an initialization-order runtime bug that could throw during startup:
  - guarded auth-scoped storage checks so `safeGetItem(...)` no longer crashes when auth state is not initialized yet
  - hardened `hasAuthenticatedInsightsAccess()` to safely return `false` during early boot instead of throwing.
- Updated cache-busting query versions for `css/styles.css` (route pages) and `js/script.js` (`index.html`) so clients pick up the mobile/menu/runtime hotfix immediately.
- Validation and smoke checks completed:
  - `npm run check:frontend`
  - `node scripts/verify_localization.js`
  - `node scripts/verify_catalog_integrity.js`
  - `node scripts/verify_module_examples.js`
  - `node scripts/verify_module_outputs.js`
  - `node scripts/verify_spanish_code_examples.js`
  - `node scripts/verify_css_integrity.js`
  - mobile/desktop Playwright smoke pass on key pages with viewport screenshots.

### First Five Modules Learning Quality Upgrade
- Upgraded the first 5 modules in learning order (`intro-to-coding`, `java-basics`, `java-memory-jvm`, `git-basics-workflow`, `git-branching-merging`) with stronger lecture-style explanations, clearer outcomes, and more practice guidance.
- Replaced weaker module-level samples with more realistic, instruction-focused code for Java and Git workflows.
- Added textbook-quality free learning resource links (for example Think Java, Pro Git, Software Carpentry, Oracle/OpenJDK references, VisualVM) to improve depth and self-study quality.
- Added curated topic-level code example sets with deep explanations for:
  - `git-branching-merging`
  - `java-memory-jvm`
  to replace generic generated snippets with concrete, teachable scenarios.
- Refreshed crawlable pages and sitemap assets so the improved module content is reflected in public/static pages.
- Validation pass (all green):
  - `npm run check:frontend`
  - `node scripts/verify_localization.js`
  - `node scripts/verify_catalog_integrity.js`
  - `node scripts/verify_module_examples.js`
  - `node scripts/verify_module_outputs.js`
  - `node scripts/verify_spanish_code_examples.js`
  - `node scripts/verify_css_integrity.js`

### Bug Fixes and UX Improvements
- Added known-resource URL resolution in frontend resource normalization so legacy string-only module resources (for example `Official Git Book`, `Java Documentation`, `Atlassian Git Tutorials`) now render as clickable links instead of plain text.
- Expanded repository ignore rules for translation cache artifacts (`scripts/translation-cache-es.cache*`) to prevent accidental commit noise from duplicate/generated cache filenames.
- Fixed Spanish module example-set fallback so detailed example titles/descriptions now prefer real Spanish base content when localized overlay entries are stale or still English.
- Updated local persistence policy to be account-only:
  - guest sessions no longer persist settings/progress/notes across reloads
  - auth-scoped local keys are cleared on sign-out/session-expired paths
  - guest writes to auth-scoped local storage are dropped
- Improved Spanish module rendering fallback for release polish:
  - localized module resources now translate label text in ES mode when only EN labels exist
  - example-set fallback now uses localized module topics to generate Spanish titles/descriptions when overlay localization is incomplete
  - deep explanation fallback now prefers Spanish longform content and avoids stale EN overrides
- Visual/security hardening for module cards:
  - escaped module title/description/explanation rendering to avoid unsafe HTML injection
  - added word-break handling for long localized content to prevent mobile overflow in module cards
- Re-ran validation checks after fixes:
  - `npm run check:frontend`
  - `node scripts/verify_localization.js`
  - `node scripts/verify_catalog_integrity.js`
  - `node scripts/verify_module_examples.js`
  - `node scripts/verify_module_outputs.js`
  - `node scripts/verify_spanish_code_examples.js`
  - `node scripts/verify_css_integrity.js`

### Language-Only Guest Persistence + Slightly Darker Palette
- Added a dedicated non-auth localStorage key (`atlasLanguagePreference`) and language normalization helpers so EN/ES preference persists consistently even when signed out.
- Updated `setLanguage(...)` to persist language immediately through that dedicated key.
- Updated `loadFromLocalStorage()` precedence so:
  - dedicated language preference is applied first,
  - legacy `javaDSAHub.language` is migrated into the dedicated key when needed,
  - guests continue to reset all other saved state while keeping only language across reloads.
- Synced remote user-state apply flow to also refresh the dedicated language preference key after profile pulls.
- Slightly darkened the unified site palette (`css/styles.css`) by tuning base surface tokens, global background gradients, header gradients, card/modal surfaces, and form control tones while preserving existing layout and theme structure.

## 2026-03-26

### New DSA Class: Matrix and Grid Problem Solving
- Added a new class/module `matrix-grid-problems` to the DSA catalog with:
  - category + learning sequence integration
  - module content (topics, explanation, resources, runnable Java sample)
  - quiz coverage in `quizData`
  - Spanish localization for module + quiz data
- Regenerated crawlable route/module pages and sitemap assets so the new class is discoverable and consistent across public pages.

### Startup Environment Validation (Backend)
- Added a fail-fast server environment validator in `server/env-validation.js` to catch unsafe or malformed runtime configuration before serving traffic.
- Validation now enforces critical production rules (cookie security, OAuth state secret, host allowlist, cross-origin cookie policy compatibility) and validates OAuth provider env pairing/redirect URL formats.
- `server/index.js` now blocks startup on invalid configuration and prints structured environment warnings for non-fatal misconfigurations.

### Frontend Runtime Modularization (Phase 1)
- Split shared runtime utilities out of `js/script.js` into dedicated modules:
  - `js/runtime/path-utils.js` for app base-path and route-safe URL resolution
  - `js/runtime/asset-loader.js` for reusable lazy script/stylesheet loading
- Updated `index.html` to load runtime modules before `js/script.js`.

### Route-Safe Lazy Asset Loading
- Updated lazy loader paths to resolve through app base-path utilities so assets load correctly across routed pages and subpaths.
- Wired DS external asset loading to the shared runtime loader with path-safe URL resolution and shared promise caching.
- Kept existing fallback logic in `js/script.js` for runtime safety if external helpers are unavailable.

## 2026-03-25

### Module Code Translation + Playground UX
- Updated module code comment toggle label to `Comment (Emoji) 💬` (with Spanish equivalent `Comentario (Emoji) 💬`) for clearer emoji affordance.
- Improved Spanish translation coverage for code string literals by adding targeted fallback phrase translation in module code examples.
- Removed scaffold/layout-style preambles from generated module code examples and replaced them with direct, runnable teaching samples.
- Added scaffold-snippet detection so legacy verbose layouts are regenerated into cleaner examples across module/example-set normalization.
- Prioritized canonical module code sources over localized wrapper variants to keep displayed examples consistent and runnable.
- Hardened playground run control setup by ensuring localized `Run Code ▶`/`Run DS Code ▶` labels are always applied and a fallback run button is injected if missing in the code playground DOM.

### Spanish Module Topic Loading Reliability
- Fixed lazy Spanish localization script loading to resolve from `APP_BASE_PATH` so module content translations (including `topics`) work correctly on client-side routes like `/home`, `/flashcards`, and `/quizzes`.
- Added resilience for failed localization loads by tracking script load state (`loading/loaded/failed`) and recreating the script tag when prior attempts fail.
- Added immediate success handling when the localization payload is already present to avoid stale English fallback after route transitions.

### Launch Placeholder Cleanup
- Removed hardcoded Search Console placeholder meta tag from `index.html` so placeholder text no longer ships in the public app shell.
- Updated SEO page generator to emit `google-site-verification` only when `GOOGLE_SITE_VERIFICATION_TOKEN` is provided.
- Updated launch docs (`README.md`, `docs/SEARCH_CONSOLE_SETUP.md`, `.env.example`) with explicit token-based build instructions.
- Added `OAUTH_POST_LOGIN_FALLBACK_PATH` to Render Blueprint/docs so OAuth fallback redirects land on the public frontend instead of the API domain.

### Performance and Runtime Refactor
- Removed eager loading of `js/spanish-localization.js` from `index.html`; Spanish localization is now loaded on demand when users switch to Spanish.
- Added resilient lazy-loader logic for Spanish localization in `js/script.js` with post-load rerender so language switching remains correct without first-load bloat.
- Removed eager loading of D3/Cytoscape/vis-network assets from `index.html`.
- Added on-demand data-visualization asset loading in the DS playground (`js/script.js`) so graph/array/tree libraries only load when those views are opened.
- Kept DS playground functional while assets load by preserving existing fallback render paths.

### Module Code Example Quality
- Fixed Spanish localized code example placeholders that were translated into invalid identifiers (`{tema}`, `{línea}`) and restored runnable placeholder names (`{topic}`, `{line}`) in `js/spanish-localization.js`.

### Crawlable Pages Mobile + Theme Refresh
- Reworked SEO/crawlable page generator styling to better match the primary site visual language (gradient brand header, stronger card styling, branded chips, and denser information layout).
- Improved mobile formatting across generated route pages, module directory pages, module detail pages, and sitemap pages:
  - horizontal-scroll-safe nav chips on narrow screens
  - larger touch targets
  - single-column CTA stacking
  - tighter spacing and typography for readability
- Upgraded crawlable module cards with track/difficulty chips and explicit action links.
- Added richer module detail snapshot cards and improved continue-learning navigation on module pages.
- Refreshed `sitemap.html` and `sitemap.xsl` for consistent branded appearance and mobile-friendly table scrolling.

### Module Learning Plan + Reliability Pass
- Added an auto-generated `Learning Plan` section to each module card with:
  - estimated focused study time
  - track position (current module index in-track)
  - prerequisite module and next recommended module
  - 3 tailored learning goals and a targeted practice prompt
- Derived learning-plan metadata directly from module difficulty, topic depth, resources, and the canonical module learning sequence so cards stay consistent as content evolves.
- Hardened module resource rendering by normalizing once per module and showing a translated fallback message when no resources are available.
- Hardened quiz button logic by using safe optional checks for quiz question arrays (prevents runtime edge cases when quiz payloads are missing or partial).

### Spanish Localization Encoding + Coverage Fix
- Repaired `js/spanish-localization.js` from mojibake/corrupted text encoding so accented characters, punctuation, and translated copy render correctly after switching to Spanish.
- Eliminated corrupted literal-map text artifacts (garbled symbols and malformed punctuation) affecting dynamic UI labels, toasts, prompts, and module content.
- Normalized translated placeholder tokens back to canonical runtime placeholders (for example `{line}`, `{score}`, `${context}`) to prevent broken interpolation and Python f-string/runtime issues.
- Updated `scripts/verify_localization.js` to support the current translation block layout in `js/script.js` (`INITIAL_SPANISH_LOCALIZATION` marker).
- Added encoding-corruption detection in localization verification to fail fast if mojibake (`Ã`, `Â`, replacement chars) reappears in Spanish payloads.
- Expanded `scripts/verify_spanish_code_examples.js` to fail on mojibake markers and invalid/non-canonical placeholder tokens inside Spanish code snippets.

## 2026-03-12

### Mobile Auth Reliability
- Hardened auth fetch behavior by defaulting Neon API requests to `cache: no-store` (unless explicitly overridden) to reduce stale session reads on mobile browsers.
- Added race-safe session state updates so older in-flight session checks cannot overwrite newer auth state.
- Added session recheck retry logic for login/OAuth/modal-open initialization paths to stabilize cross-site cookie/session propagation timing on mobile.

### Sidebar Route Tool Launch
- Updated left-sidebar route navigation for `/flashcards` and `/quizzes` to auto-launch their tools immediately, removing the extra "open" click step.
- Preserved top-menu behavior (header buttons still open the same modal overlays directly).
- Added route-launch safeguards so direct quiz-open flows (global search and guest sample quiz) can still open module-specific quizzes without interference.
- Updated EN/ES route copy to clarify that sidebar pages open these tools automatically.

### Introduction Module Stability
- Fixed the `Introduction to Coding` module normalization path so detailed topic example sets are generated/merged consistently instead of running intro-only restricted overrides.
- Restored full language/output parity for intro detailed examples (Java/C++/Python/JavaScript + expected outputs) so module cards and checks render reliably.
- Fixed a broken quoted Java command inside the intro setup lecture snippet (`git commit -m "Initial learning baseline"`), preventing malformed sample output behavior.
- Re-ran integrity checks: `check:frontend`, `verify_module_examples`, `verify_module_outputs`, and `verify_spanish_code_examples` (all pass).

### API Security Hardening
- Added API request-surface guards to block risky HTTP methods (`TRACE`/`TRACK`/`CONNECT`), overlong request URIs, and oversized header values.
- Added null-byte payload rejection for mutating JSON requests.
- Hardened login identifier validation with strict length/format checks before database lookup.
- Added rate-limiter key-cap safeguards to reduce memory-pressure risk during high-cardinality IP abuse bursts.
- Added user-agent truncation when storing session metadata to prevent oversized header persistence abuse.

### Module Topics UX
- Updated module cards so `Topics Covered` shows the first 3 topics by default.
- Added per-module `Show all topics` / `Show fewer topics` toggle controls.
- Persisted topic expansion state in local storage, synced user-state snapshots, and progress export/import metadata.

### Detailed Topic Examples UX
- Updated module detailed topic code examples to show the first 4 items by default.
- Added per-module expand/collapse control directly under the visible example list to reveal or hide the remaining detailed examples.
- Persisted detailed-example-list expansion state in local storage, synced user-state snapshots, and progress export/import metadata.

### Books Library Reliability
- Updated backend book resolution to support prioritized path candidates for the Liang Java PDF (env path + fallback list + local defaults).
- Added support for `LIANG_JAVA_BOOK_PATHS` (comma/semicolon/newline-separated) for flexible multi-path server deployment.
- Added safer file-existence checks and candidate-based filename resolution for `/api/books`, read, and download flows.

### Accessibility
- Added a skip link for keyboard users and a persistent screen-reader announcer.
- Converted the primary content wrapper to a semantic `<main>` landmark.
- Fixed Quick Guide accessible naming mismatch so visible label and accessible name align.
- Added/expanded live-region announcements for dynamic status areas (progress, achievements, insights, DS status, playground status).

### Forms and Controls
- Added explicit ARIA labeling for glossary search.
- Upgraded settings toggle controls with switch semantics (`role="switch"`, `aria-checked`).
- Synced language toggle state with `aria-pressed` for EN/ES controls.
- Improved toast messaging accessibility with status/alert semantics and SR announcements.

### Validation
- Ran frontend syntax check: `npm run check:frontend` (pass).
- Ran Lighthouse accessibility audit and reached score **100** with zero failing audits.

### Search
- Added a new global search input in the learning-path panel with grouped results across:
  - terms
  - modules
  - quizzes
  - flashcards
  - notes (including personal draft)
  - playground topics (DS topics + code snippet samples)
- Implemented keyboard navigation for global search results (up/down, enter, escape) with combobox/listbox ARIA wiring.
- Wired each result type to the right destination action:
  - modules focus the target card in its track
  - terms open glossary with the searched term
  - quizzes open module quiz flows
  - flashcards open and select the matched deck
  - notes route to notes and highlight the target
  - playground topics route to playground and load the selected topic/snippet
- Added dedicated global-search styling for desktop/mobile and preserved existing module-only filter search below it.

### Public Roadmap
- Added a visible roadmap section on the interactive home view with three clear statuses: live now, in progress, and planned next.
- Added the same roadmap framing to the standalone crawlable home.html page so public visitors see intentional progress before logging in.
- Added roadmap localization keys for both English and Spanish.

### Upcoming Tracks
- Expanded the `Coming Soon Tracks` panel to include:
  - Operating Systems
  - Computer Networks
  - Advanced Algorithms
  - Programming Languages
  - Software Engineering
  - Computer Architecture
  - Cybersecurity
- Added EN/ES localization keys and subtitles for all new upcoming tracks.
- Updated homepage metadata summary to reflect the expanded upcoming-track lineup.

### Security Hardening
- Fixed static file exposure of internal project paths by blocking direct public access to:
  - `/server`
  - `/scripts`
  - `/node_modules`
  - repository/meta file targets such as `package.json`
- Added path normalization checks before static serving to reduce encoded-path bypass attempts.
- Hardened email PIN behavior for production:
  - forced `EMAIL_PIN_DELIVERY_MODE=log` to `disabled` in production
  - blocked debug PIN response behavior in production
  - added a production warning event if log mode was requested
- Reduced health endpoint metadata leakage (`/api/health` now returns generic service status).
- Added a full audit report at `docs/reports/security_best_practices_report.md`.
### Navigation and UX Fixes
- Fixed the pseudocode mode badge/icon in module controls (`📝`).
- Removed the injected `"Program finished."` line from Java wrapper execution output.
- Added a bottom-left page jump button that flips between down/up behavior based on scroll position and jumps to bottom/top.
- Added safe visibility handling for the page jump button during modal overlays.
- Fixed mobile sidebar alignment so it no longer jumps upward when the header compacts.

### Guest Insights and Account Gating
- Enabled guest study-plan personalization in preview mode (without forced login prompt).
- Updated guest insights CTA copy to clarify preview behavior.
- Added authenticated-only notification persistence for module completion + achievement unlock events.
- Added explicit privacy/support messaging: personalized profile and achievement-notification persistence is account-only.

### Guest Insights UX Patch
- Fixed guest-mode study-plan preview flow so personalization controls are reachable without login:
  - added dedicated guest preview button in the insights lock card
  - bound guest preview button to open the study-plan modal directly
- Updated guest insights summary rendering to reflect selected preview plan choices (pace/focus/style) instead of always showing static defaults.
- Kept account-only sync behavior unchanged while improving immediate feedback for guest selections.

### Learning Content Expansion
- Expanded the `Introduction to Coding` module with deeper topics, richer explanation flow, and additional beginner resources.
- Added new modules for current tracks:
  - `git-branching-merging`
  - `java-memory-jvm`
  - `discrete-graph-theory`
  - `assembly-addressing-modes`
  - `backtracking-patterns`
- Updated module sequencing/category maps (including discrete/assembly defaults) so new modules route and render correctly.

### Validation
- Frontend syntax check: `node --check js/script.js` (pass).
- Backend syntax checks: `node --check server/index.js`, `server/security.js`, `server/db.js` (pass).

### Refactor and Stability Sweep
- Refactored module code-example-set override merging to prioritize stable set IDs and prevent ID collisions when topic counts change.
- Fixed duplicate set-id and coverage regressions in `intro-to-coding` code example sets.
- Added missing quiz coverage for new modules:
  - `git-branching-merging`
  - `java-memory-jvm`
  - `discrete-graph-theory`
  - `assembly-addressing-modes`
  - `backtracking-patterns`
- Rebuilt Spanish localization with full module/quiz parity, including localized module `codeExamples` and preserved resource URL objects.
- Hardened localization generation for iCloud/workspace compatibility:
  - cache path fallback when root dotfile is not writable
  - serialized cache writes to prevent duplicate/conflict cache files
  - block-comment translation support
  - whitespace-tolerant literal translation lookup
  - C/C++ preprocessor directive guard (prevents `#include` corruption)
- Updated localization verifier function-boundary detection to remain stable with updated function signatures.
- Added ignore rules for localization cache artifacts:
  - `.translation-cache-es.json`
  - `scripts/translation-cache-es.cache*.json`
- Validation pass (all green):
  - `node scripts/verify_catalog_integrity.js`
  - `node scripts/verify_module_examples.js`
  - `node scripts/verify_localization.js`
  - `node scripts/verify_css_integrity.js`
  - `node scripts/verify_module_outputs.js`
  - `node scripts/verify_spanish_code_examples.js`

### Neon Public Access Hardening
- Added secure cross-origin API support for public frontend + separate API hosting:
  - explicit `ALLOWED_ORIGINS` allowlist
  - credentialed CORS headers with preflight handling on `/api/*`
  - origin trust evaluation shared across CORS and same-origin protections
  - fetch-metadata cross-site block now permits configured trusted origins
- Updated origin checks so authenticated mutating routes still enforce strict origin trust while allowing configured public frontend domains.
- Added production warnings for cross-origin cookie misconfiguration:
  - warns if `ALLOWED_ORIGINS` is set without `SESSION_COOKIE_SAME_SITE=none`
  - warns if `ALLOWED_ORIGINS` is set while `SESSION_COOKIE_SECURE=false`
- Added public runtime API config file: `js/app-config.js`.
- Added `csatlas-api-base-url` meta config fallback and loaded `js/app-config.js` before app boot.
- Updated docs and env template for Neon public deployment flow:
  - `.env.example` includes `ALLOWED_ORIGINS` guidance
  - `README.md` includes GitHub Pages + external Node API release path
  - `server/README.md` includes required cross-origin cookie/env settings

### Neon Diagnostics
- Added `npm run db:doctor` command (`scripts/neon-doctor.js`) to verify:
  - Neon connection handshake (version/database/role)
  - required schema table presence
  - basic user table query health
- Updated setup docs to include `db:doctor` immediately after migrations for faster production validation.

### Homepage Content Flow
- Repositioned the `Public Roadmap` section lower in the interactive home layout so onboarding and track discovery content stays first.
- Kept roadmap IDs/classes and localization hooks unchanged while moving its rendered placement.

### Auth Provider UI
- Replaced placeholder social login prefixes (`G`, `A`, `GH`) with proper provider icons for Google, Apple, and GitHub.
- Updated auth provider button markup and styling for consistent icon + label alignment across desktop/mobile.

### DB Connection Hardening
- Added strict `DATABASE_URL` validation in backend DB bootstrap:
  - protocol/host/database checks
  - placeholder URL rejection
  - `sslmode` and Neon `channel_binding` enforcement (strict in production)
- Added DB error-message sanitization to avoid leaking credentials in logs.
- Added safer transaction rollback error handling and idle pool error logging.
- Added matching secure URL validation to `scripts/neon-doctor.js`.
- Updated `.env.example`, root `README.md`, and `server/README.md` to document secure Neon URL requirements (`sslmode=require&channel_binding=require`).

### Auth and SQL Reliability
- Fixed local frontend-to-backend auth blocking when frontend runs on a different localhost port (for example `localhost:5500` -> `localhost:3000`) by allowing loopback-only dev origins in non-production.
- Kept hostile non-local origins blocked for mutating auth routes.
- Improved session cookie behavior in development:
  - secure cookies now remain enabled only when the incoming request is actually HTTPS
  - HTTP localhost development no longer receives unusable secure-only cookies
  - automatic SameSite fallback remains in place when `SESSION_COOKIE_SAME_SITE=none` is used without secure transport
- Added local API base auto-detection in frontend runtime:
  - when no API base is configured and app runs on localhost (non-3000 port), API calls now target `http://localhost:3000` (or `https://localhost:3000` when applicable).

### SEO Pages and Sitemap Refresh
- Restyled generated route pages (`home`, `tracks`, track pages, and tool landing pages) to better match the main site visual system with consistent gradient navigation, pill actions, and surface cards.
- Refreshed generated module pages and `modules/index.html` so directory/track navigation and CTA patterns are consistent across desktop/mobile.
- Added a human-readable sitemap page (`sitemap.html`) and linked route/module pages to it.
- Added XML sitemap styling via `sitemap.xsl` and connected it using the `<?xml-stylesheet ...?>` directive in `sitemap.xml`.
- Extended sitemap generation with `changefreq` and `priority` metadata and kept `robots.txt` pointed at the XML sitemap.

### Production Auth Cleanup
- Removed the offline demo/sample auth fallback (`example / example`) from the account flow.
- Removed the corresponding demo hint text from the account modal.
- Removed local demo-session bootstrap logic so auth state now comes only from real backend session checks.
- Connected the `Forgot password` action to a real support request flow by auto-opening/prefilling the Support form instead of showing a “coming soon” placeholder message.


### Account Deletion
- Added a secure account deletion endpoint: `POST /api/profile/delete-account`.
- Enforced authenticated same-origin + CSRF protection and current-password verification before deletion.
- Added permanent account deletion controls in Profile Settings with a required `DELETE` confirmation phrase and clear danger-state messaging.
- Wired frontend cleanup after deletion to clear local profile/auth/session state and return the modal to logged-out mode.
### Backend Hosting and Public Auth Wiring
- Added a Render Blueprint (`render.yaml`) for production API hosting as `cs-course-atlas-api` with Node runtime, health checks, and secure auth/session env defaults.
- Added OAuth secret placeholders in Blueprint (`GOOGLE_*`, `APPLE_*`, `GITHUB_*`) and generated `OAUTH_STATE_SECRET` support.
- Updated frontend runtime config (`js/app-config.js`) to target `https://cs-course-atlas-api.onrender.com` on public hosts (`eddyarriaga00.github.io`, `cscourseatlas.com`, `www.cscourseatlas.com`).
- Updated deployment docs (`README.md`, `server/README.md`) with direct Render Blueprint import URL and exact OAuth callback URLs.
### Repository Organization
- Kept `index.html` at the project root as requested.
- Moved root documentation files into `docs/`:
  - `docs/SEARCH_CONSOLE_SETUP.md`
  - `docs/reports/security_best_practices_report.md`
- Moved archived script snapshot into `backups/js/script.js.bak_interview_patch`.
- Added `docs/README.md` and a new `Project Layout` section in `README.md`.
- Updated GitHub Pages deploy workflow to exclude `docs/` and `backups/` from published site artifacts.

### Render Deploy Reliability
- Updated `render.yaml` so OAuth provider env vars default to `__disabled__`, allowing first deploy with only `DATABASE_URL`.
- Added OAuth placeholder normalization in backend env parsing so placeholder values are treated as not configured (provider remains disabled).
- Updated deployment docs (`README.md`, `server/README.md`) to separate required (`DATABASE_URL`) vs optional OAuth setup.

### Runtime Cleanup
- Removed deprecated `expires` usage from `res.clearCookie(...)` calls for session and OAuth-state cookie clearing.

### OAuth Provider Scope
- Removed Apple sign-in from the public auth UX for now:
  - removed Apple provider button from `index.html`
  - removed Apple provider mapping from frontend auth provider helpers
  - changed backend `SUPPORTED_OAUTH_PROVIDERS` to only `google` and `github` so `/api/auth/oauth/providers` no longer advertises Apple
- Removed Apple OAuth env entries from `render.yaml` and `.env.example`.
- Updated deployment docs (`README.md`, `server/README.md`) to document Google/GitHub-only OAuth setup.

### Auth Status Messaging
- Replaced `Guest mode active` account-status copy with a signed-out message that directs users to log in or create an account.
- Updated unauthenticated session-check status text from `Guest mode active.` to `Not signed in.`
- Updated insights lock status label from `Guest mode active` to `Preview mode active` (EN/ES).

### Motion Enhancements
- Added a progressive scroll-reveal animation system for key route sections, cards, launchpad actions, and module cards.
- Added route-aware animation refresh hooks so new route/module renders animate smoothly without removing existing UI.
- Added subtle ambient panel drift and CTA glow animations for core home/insights surfaces.
- Integrated reduced-motion safeguards so all new effects automatically disable when motion reduction is enabled.

### OAuth Redirect Fix
- Fixed Google OAuth post-login redirect behavior for split frontend/backend hosting:
  - frontend now sends an absolute `returnTo` URL during OAuth start
  - backend now safely accepts absolute callback return URLs only when origin is trusted via `ALLOWED_ORIGINS`
  - OAuth callback now redirects users back to the public frontend origin instead of the API host page

### Quiz Submission and Auth-Gated Progress
- Updated quiz practice last-question behavior to use an explicit `Submit Quiz` action before scoring.
- Added clearer final results copy showing `Overall percentage` in the completion view.
- Added full submit/results flow to the Interactive Quiz Library:
  - final-question `Submit Quiz` button
  - overall percentage summary on completion
  - per-question review with retake option
- Restricted quiz progress persistence to authenticated users only:
  - quiz completion/save now runs only when signed in
  - guest users still see scores but get a sign-in prompt toast instead of saved progress
- Added quiz stats to serialized user-state sync payload so saved signed-in quiz history can sync through Neon user-state endpoints.

### Intro Module Lecture Rewrite
- Rewrote `Introduction to Coding` base code examples into lecture-style walkthroughs with stronger data-flow framing (`Input -> Process -> Output`), workflow structure, and concrete execution steps.
- Expanded the module explanation text into a longer instructional format with:
  - learning outcomes
  - common beginner mistakes
  - workshop-style practice guidance
- Replaced the intro module example-set collection with focused lecture sets that include longer deep explanations and more readable Java teaching snippets:
  - input/process/output mental model
  - source-to-runtime pipeline
  - career-path and first-language strategy
  - environment setup + Git bootstrap
  - debugging loop practicum
  - 30-day execution plan
- Updated code-example normalization for `intro-to-coding` so:
  - curated override sets are used directly (instead of generated filler sets)
  - missing language mirrors are no longer auto-generated for intro sets (prevents low-quality mirrored snippets)

### Mobile Performance and Auth UI Stability
- Improved mobile scroll responsiveness by moving header/page-jump updates into a single `requestAnimationFrame` scheduler and enabling passive scroll handling.
- Reduced mobile home rendering overhead with targeted CSS performance trims:
  - disabled high-cost ambient/background animations on compact screens
  - removed expensive mobile `backdrop-filter` usage on key home surfaces
  - kept visual styling intact while lowering GPU/scroll pressure
- Hardened OAuth return handling (especially mobile browsers) with stronger post-login session reconciliation retries and delayed follow-up refresh logic.
- Added foreground auth refresh hooks (`visibilitychange`, `focus`, `pageshow`) with cooldown guarding to keep login/logout state synchronized across devices.
- Fixed quiz and account icon rendering regressions:
  - normalized account chip icon rendering
  - restored clear quiz result correctness icons
  - standardized quiz title/retake icon labels through shared UI icon constants

### Runtime Hardening and UX Polish
- Added a core app-shell guard during startup so the interactive app boot is skipped safely when required DOM nodes are missing (prevents hard runtime crashes on non-app pages).
- Corrected motion enhancement selector targets to match real section IDs:
  - `#interview-examples`
  - `#books-library-section`
  - `#ds-playground`
  - `#public-roadmap-section`
- Kept existing route behavior intact while improving polish consistency and startup reliability.

### Quiz Rendering Hardening
- Hardened both quiz renderers (standard quiz + interactive quiz library) by escaping question text, options, selected answers, correct answers, and explanations before injecting into HTML.
- Added safer fallback handling for missing/undefined quiz options and unselected-answer states so result views remain stable instead of rendering `undefined`.
- Preserved existing scoring/submission behavior while improving runtime resilience and injection safety.

### Formatting Consistency Refinements
- Improved quiz-view formatting for long content by adding reliable wrapping classes to interactive quiz review text.
- Hardened quiz runtime guards with safer question/options parsing and score calculation fallbacks to prevent edge-case rendering breaks.
- Added defensive checks in `renderQuiz()` so missing modal content nodes fail gracefully instead of throwing runtime errors.
- Added a CSS readability consistency pass:
  - improved long-text wrapping across panels/cards
  - standardized quiz/result line-height for cleaner paragraph spacing
  - narrowed `.quiz-option` transition scope to relevant properties for smoother, more consistent rendering
