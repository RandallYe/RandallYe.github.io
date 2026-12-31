# Redesign progress

## Phase 0 — audit and preserve

- [x] Read brief and contributor guide; inspect upstream and live site.
- [x] Work on `redesign/astro` in `astro-redesign/`, descended from upstream `4544eec` (clean local clone supplied by user).
- [x] Retain original HTML, Markdown and Git history; copy all 17 static assets byte-for-byte to original public paths.
- [x] Record asset digests, 37 fragment IDs, 175 href/src references, migration mapping and uncertain destinations.
- [x] Extract all 20 publication records from original Markdown, retaining authors, venues and years.
- [ ] Complete outbound HTTP/playback checks; network failures are recorded rather than treated as broken resources.

## Phase 1 — Astro foundation (implemented; acceptance pending)

- [x] Static Astro configuration, strict TypeScript, reusable layout/navigation/footer/hero/cards/publication/news components.
- [x] Home, research, tools, publications, talks, About and complete original-page archive.
- [x] Mobile CSS, keyboard menu with Escape, no-JavaScript navigation, skip link, visible focus, reduced-motion support, base-aware links and page metadata.
- [x] Existing portrait, CV, slides and archived post reused. Original root fragment links expose links to the corresponding archived sections.
- [ ] Build/type checks and actual 320px/desktop browser QA.

## Phase 2 — Security animation showcase (implemented; acceptance pending)

- [x] Schema-validated Markdown demo collection using current Astro loaders and Zod schema.
- [x] Featured demonstration directly after the homepage hero, and on Tools & Demos.
- [x] `/tools/security-protocol-animation/` with source-based explanation, formal scope, documented workflow, protocol examples and paper/source/slides links.
- [x] Generic FeaturedDemo, VideoEmbed and ResourceLinks components. Player contacts YouTube only after a button click, with no autoplay and an always-visible external watch link; link remains usable without JavaScript.
- [x] Missing video still/transcript and uncertain playback recorded in metadata; no invented imagery, results or public interactive service.
- [ ] Verify playback, embedding, page rendering and complete browser acceptance.


## Checks and environment

- `npm install --fetch-retries=0`: FAIL — EAI_AGAIN resolving registry.npmjs.org; no dependencies or lockfile produced.
- Phase 1 and Phase 2 `npm run build`: BLOCKED — astro executable not installed (exit 127).
- Phase 1 and Phase 2 `npm run check`: BLOCKED — astro executable not installed (exit 127).
- `npm test`: PASS — base-prefix behaviour and exact preservation of 17 assets, original Markdown and 20 publication records.
- `git diff --check`: PASS.
- Original source comparison against `4544eec`: PASS — no changes to index.html, index.md or original asset directories.
- `npm run check:links`: BLOCKED — correctly refuses to pass without built dist output. The checker validates generated routes, assets and fragments at the configured base; reports inherited archive issues separately.
- Registry metadata reports Astro 7.4.5 requires Node >=22.23.4; installed Node is 22.23.2. Upgrade Node before installing.

## Remaining acceptance checklist

On a supported, network-enabled environment: install and commit lockfile; run type checks, tests, root build/link checks and project-base build/link checks. Check 320px, 768px and desktop widths, menu keyboard behaviour, focus order, screen-reader labels, video load and fallback, no third-party requests before consent, portrait sizing, archived equations and all external resources. No browser checks have run yet.

## Next phases and release gate

Migrate the rest of the research detail/news/projects/activities into structured pages (currently preserved in full in the archive). Confirm preferred IOHK/IOG wording, bibliography date discrepancies and video availability in `content-review.md`. Production cutover, Pages settings, deployment workflows and pushes remain untouched; explicit approval is required before deployment.

## Known archive limitations

Original exported HTML includes a local `file://` KaTeX stylesheet path. The archive strips this unusable link but mathematical display still needs browser review/local styling. The original files and all content remain unchanged. Newly designed pages use plain text notation and do not depend on remote maths assets. Old archive files may contain inherited outbound/internal issues; link checks report these as explicit legacy warnings rather than silently treating them as validated.

## Local runtime fix — 4 November 2026

Fixed Vite resolving extensionless `lib/paths` imports to `paths.mjs` instead of `paths.ts`, causing `local is not a function`. Renamed the Astro wrapper to `site-paths.ts` and updated every component/page import. The pure base-path helper and preservation tests are unchanged. Replaced the archive's Node filesystem import with a build-time raw HTML import, resolving missing Node type declarations.

Using the user-installed Node 24.22.2 and dependencies: `npm run check` passes with zero errors/warnings; `npm test` passes; root and `/research-preview/` builds succeed; both built link checks report zero errors and one inherited legacy warning (`10.1109/CASE56687.2023.10260395` was a relative URL in the original homepage). Root build output is restored. These results supersede the earlier environment-blocked build/type/link status above. Browser and video verification remain outstanding.

## Theme toggle — 4 November 2026

Added a keyboard-accessible Dark toggle to the header on every redesigned page, including mobile. It sets dark/light CSS tokens, exposes pressed state and an action label, remembers the preference in localStorage, defaults to the system setting, and initialises before page paint. Storage failures do not prevent switching. Without JavaScript, CSS follows the system theme. The preserved original archive retains its original appearance.

Validation: build, Astro check (zero diagnostics), existing tests and built link check pass, with the previously documented legacy warning unchanged. Five scripted DOM scenarios cover system preference, saved overrides, invalid storage values, unavailable storage, toggling, persistence and accessible state. Actual browser visual/keyboard review remains pending.

## About career timeline — 4 November 2026

Replaced the Background prose with a reusable CareerTimeline component covering the four source-documented periods: IOHK from November 2025, York research (2016–2025), York PhD (2012–2016), and embedded engineering/team leadership (2004–2012). The newest-first timeline uses semantic list/time elements, an explicit current-role marker and existing IOHK/thesis links. Mobile stacks dates above descriptions; colours follow the light/dark tokens. CV and contact links remain intact. No additional JavaScript or dependencies.

Validation: Astro check reports zero diagnostics; static build and internal link checks pass, with the existing archive warning unchanged. Browser visual review remains outstanding.

## Mathematical visual identity — 4 November 2026

Added a code-native SVG/CSS ResearchVisual component featuring Hoare-style notation, an illustrative labelled transition system and a symmetric probability-mass diagram (binomial weights 1:4:6:4:1). The graphic is decorative and carries no verification results or executable-demo claims. The original portrait remains in the hero as an author signature. Added a subtle notebook dot grid, mathematical serif accents, formal notation on research cards, diagram-style borders and a stronger security feature panel. Existing light/dark themes, readable content, mobile stacking and reduced-motion behaviour are retained; no new dependencies or third-party assets/requests.

Validation: Astro check reports zero errors/warnings; build and built link checks pass with the existing archive warning. `git diff --check` passes. Browser visual verification could not run: this execution environment denies creation of a local HTTP server socket (PermissionError). Review at 320px and desktop in both themes remains pending.

## Expanded historical-source analysis and plan — 4 November 2026

The user requested analysis and a revised plan for old_entry, clarified that the GitHub homepage is the latest authority, and explicitly included all authored blogs in the migration scope.

Completed a read-only inventory of `/home/rye/workspace/web/old_entry`: 613 files (291.3 MB), 84 main-section leaf pages (75 substantive entries plus nine theme examples), nine local MP4s, 13 PDFs including a sample, 19 BibTeX files, five CSP examples and a source ZIP. Found four research demonstration recordings plus a line-following engineering case study, three poster pages, 14 talks, seven blogs, 21 news entries, seven projects and teaching material. Identified duplicate publication versions, date/status conflicts, malformed DOI destinations, a missing physical-model image and scientific-review questions in posts.

Added a reproducible audit script, file hashes/resource inventory, per-page merge map, analysis and `docs/homepage-plan-v2.md`. Latest GitHub facts take precedence; old content supplies missing resources and dated history. Plan includes all seven authored blogs and excludes three stock blog examples. All website changes are deferred to the revised implementation phases: no source, assets, UI or deployment was changed in this analysis step.

Validation: audit counts and classifications checked against the search index and actual leaf HTML files; every archive file has a SHA-256 record; all 84 leaf pages have a migration disposition. `git diff --check` passes. No application rebuild is needed for this documentation/audit-only change. Media playback, external links and scientific article corrections remain outstanding.

## Phase 3A and first recovered showcase — 4 November 2026

Completed the next increment on `redesign/astro`:

- Preserved **81 original authored resources plus one genuine lightweight preview** under `public/old_entry/` (274,825,826 bytes): all nine local videos, 12 non-template PDFs, 17 BibTeX records, five CSP examples, the C++ ZIP and selected original figures. `old-entry-assets.json` ties each file to its original audit hash and source-page consumers. Historical CV remains separate; examples, theme infrastructure and unselected generated image derivatives are excluded. Preservation is idempotent and refuses changed sources or conflicting destinations.
- Added stable identifiers to all 20 current publications and a validated publications collection. `canonical-content-map.json` merges old publication aliases into current records, retaining distinct conference/journal works. Earlier preprints and archived BibTeX are related resources, not duplicate publications. The 2018 working report is labelled as a companion to the later control-law chapter. Refreshing source metadata retains these IDs/resources.
- Added local-media/provenance/publication relationships to the demo schema and a reusable native LocalVideo component. It has controls, `preload="none"`, a genuine poster and a permanent download fallback; no autoplay, backend or new client framework.
- Implemented `/tools/probabilistic-relations/` with the original February 2023 recording, screenshot, source-based three-example summary, current theory link, related 2024 paper/preprint and June 2023 seminar slides. Distinguishes the historical walkthrough from later ProbURel results and versions. No captions/transcript were supplied by the archive; that limitation remains explicit.
- Replaced the source-only ProbURel card with the recovered showcase on Home and Tools, avoiding duplicate cards. Added links from Research and Publications, and a base-aware static redirect from `/old_entry/showcase/demonstration_of_probabilistic_relation/` on the new host.
- Removed hardcoded security-protocol assumptions from the generic demo page; its two original protocol examples still render correctly. Corrected the inherited relative DOI link in archived rendering without changing original HTML. Built link checks now have zero archive warnings.
- Committed the existing matching dependency lockfile. README records working commands and current verification limits.

Validation: Astro check has zero diagnostics. Tests verify preservation, canonical merging and distinct publication versions. Root and `/research-preview/` builds, internal links/fragments/posters/duplicate-ID checks, and built-demo markup checks all pass. Checks cover deferred local media, direct download, publication backlinks, exactly one showcase card and retention of the security YouTube fallback. Root build output is restored. Original latest-site files/assets have no diff against upstream `4544eec`.

Media headers identify an MP4 container, 227.478-second duration and `avc1`/`mp4a` sample entries (`probabilistic-relations-media-check.json`). **Actual decoding, browser playback, responsive layout and keyboard review remain unverified**; header inspection does not close these acceptance criteria. The older TCS-branch URL could not be fetched; it stays in provenance, while the primary link uses the current homepage's repository. The arXiv page was inspected and explicitly connects its version history to the existing journal DOI.

Next: add the RoboChart/PRISM, chemical-detector and patrol-robot showcases using their now-preserved recordings, then migrate all seven authored blogs. Talks/news/projects/teaching still require structured migration; their preserved files and inventory entries do not imply their pages are complete. No push, Pages setting change or deployment occurred.

## Portrait placement — 4 November 2026

Moved the original portrait from beneath the mathematical illustration into the first identity block at the upper-left of the homepage hero, beside the name. It is now larger, eagerly loaded with high fetch priority, and remains before the biography and illustration in mobile/source order. Added compact sizing for narrow screens; removed the old signature styles and duplicate placement. Build, Astro check and built internal-link checks pass. Actual browser visual review remains pending.

## Portrait clarification — 4 November 2026

Moved the portrait into the far-left brand/home link on the first navigation row, replacing the RY monogram on every redesigned page. Removed the hero portrait and its placement-specific CSS. The sticky header keeps it visible; compact sizing retains space for mobile menu/theme controls. Build, Astro check and internal-link checks pass; browser visual review remains pending.

## Preferred display name — 4 November 2026

Updated the navigation identity/home label, document/social titles, archive redirect title and About introduction to the user-preferred “Kangfeng (Randall) Ye”. Footer and hero already use that name. Added mobile wrapping space for the longer navigation name beside the portrait and controls. Original publications, URLs and historical source files are unchanged. Build and internal-link checks pass; browser visual review remains pending.

## Remaining three recovered research demos — 4 November 2026

Implemented `/tools/robochart-prism/`, `/tools/robochart-chemical-detector/` and `/tools/robochart-patrol-robot/` using the original January 2023 descriptions and distinct preserved MP4s. Each page includes the source screenshot, documented workflow, scope/limitations, original model/case-study links, related publication anchors and available slides/posters. The patrol page renders its two original model/corridor diagrams; PRISM includes the mail-delivery model diagram. No invented quantitative results, traces or live execution controls.

Added five audited lightweight preview/diagram derivatives (87 preserved resources total: 81 originals plus six selected derivatives). The generic demo template now renders image media with alt text and captions. Added three new-host legacy-route redirects and publication backlinks while keeping the existing bibliography at 20 canonical records. Conference and journal animation papers remain distinct. The Interaction Trees source-only card is represented by the recovered animation demos, keeping Home/Tools to four recorded walkthroughs plus the Circus source card; security remains the sole featured demo.

Validation: Astro check has zero diagnostics; preservation and canonical-merge tests pass. Root and `/research-preview/` builds, link/fragment/poster/duplicate-ID checks and expanded four-demo output checks all pass. Output checks confirm distinct local videos, native controls, preload none, no autoplay, genuine posters and model images, correct publication links, exactly one card per recovered demo, and retention of the security fallback. Root output restored. Browser playback, visual/keyboard review and external historical branch availability remain pending; captions/transcripts were not supplied and are not invented.

Phase 3B page implementation is complete; its browser acceptance remains open. The selected blog migration is now complete; five other authored blogs remain excluded by the user's narrowed scope.

## Line-following robot case study — 4 November 2026

Recovered `engineer_lfr` at `/tools/line-following-robot/`, with a static redirect from its original new-host old_entry path. Includes all three original recordings (sharp corners, physical map run, simulation), the robot photograph, mathematical-model and design-space-exploration figures, original C++ ZIP, INTO-CPS compendium and the cited controller reference. The borrowed controller paper is supporting literature, not a new publication by the site owner. The original missing physical-model image is explicitly recorded; the mathematical-model image is not substituted for it.

Added an engineering-case-study category to distinguish this work from theorem-proving demonstrations. Retained the explicit source statement that planned formal verification was not completed. Videos now have visible titles and spacing for multi-recording pages. The page is discoverable on Home and Tools; Home selects five showcase cards while Tools retains the complete source/tool list. Added four audited lightweight image derivatives (91 preserved resources in total).

Validation: zero Astro diagnostics; preservation/canonical tests pass; root and preview builds, internal-link checks and seven-video output checks pass. Output checks verify all three LFR videos, captions, figures, source download, absence of autoplay and explicit unfinished-verification scope. Root output restored. Browser playback, responsive visual/keyboard review and reproducing the hardware/controller remain unverified. No production deployment.

## Two selected historical posts — 4 November 2026

The user narrowed blog migration to **Temporal Logic** and **Steady State Probabilities**. This supersedes earlier seven-blog tasks; the other five authored posts are excluded unless requested later. Updated the parent AGENTS.md and remaining plan accordingly.

Added a validated posts collection, `/posts/` index and two detail pages: `/posts/temporal-logic/` and `/posts/steady-state-probabilities/`. Recovered complete article bodies from their article-content sections, with original dates (18 and 23 November 2022), source-page hashes, heading anchors, references, temporal-logic timeline and both probability diagrams. Removed theme wrappers, social-sharing widgets, generated-image dependencies and old navigation. Added Posts to the main navigation, using the existing logo as Home, and new-host legacy-path redirects for both articles. No other blog routes were generated.

Added pinned KaTeX 0.16.22 for build-time **native MathML only**. No client maths library, remote fonts or stylesheet is required. The original LaTeX `mbox` notation and encoded ellipsis are adapted only for rendering. Strict equation parsing, matrices and aligned derivations pass; original archived mathematical content is retained. A visible historical-working-notes review banner identifies known doubtful/unfinished statements rather than silently rewriting them or claiming scientific validation.

Initial executor npm access failed DNS; installation subsequently became available in the shared workspace, and the matching dependency lockfile is included. Build/type checks now pass. Tests cover the two requested old-entry articles plus the separately selected latest-site SEFM/DataMod report, source hashes/figures, retained references, MathML rendering and anchors. Root and preview-subpath builds, internal links and posts-output checks pass; demo-output regressions pass. Root output restored. Browser visual/screen-reader checks and external reference availability remain unverified. No deployment.

Talks and the canonical bibliography are now enriched; remaining archive work is projects/news/teaching, with no additional old-entry blogs in the current scope.

## Historical talks — 4 November 2026

Merged the current site's three talks with the old-entry archive. The rebuilt Talks page now lists 14 distinct presentations across both sources: 11 substantive archived presentations and three current-site entries. The three archive rehearsals are grouped under their matching RAMiCS, MODELS, and ICFEM presentations. Original archived dates, event labels, slides, the MODELS recording, ICFEM animation clip, and Pint of Science CSP files are linked. The two local videos use native controls with `preload="none"`, no autoplay, and a download fallback. Historical talk URLs on the new site resolve to canonical talk anchors. Talk metadata is schema-validated in `src/data/talks.json`; provenance and binary hashes remain in the archive inventory/manifests.

Validation: `npm run check`, `npm test`, root and `/research-preview/` builds, `check:links`, `check:demo`, `check:posts`, and `check:talks` pass. The built Talks route contains 14 source aliases, 11 archive records, three grouped rehearsals, and two deferred local recordings. External talk links and actual video playback remain unverified; browser/device acceptance is still outstanding.

## Remaining archive work

Next: reconcile and merge the seven project histories and 21 news entries against current site records, then add the documented teaching and tutorial history. Only the two user-selected blog posts remain in scope.

## SEFM and DataMod report migration — 4 November 2026

After the user reported the report link broken, traced the original homepage URL to a mixed-case `.html` path that was not emitted by the existing Astro directory route. Migrated the full latest-site report to `/posts/sefm-datamod-report/`, retaining both SEFM and DataMod sections, six original figures, attribution, paper and project links, and a SHA-256 reference to the untouched source file. The Talks resource and rendered legacy homepage now point to the new post. The exact historic `Posts/SEFM_DataMod/cheddar_updates.html` URL now has a matching `.html` redirect route. The two selected old-entry blogs remain the only old-entry blog migrations.

Validation: post tests verify source hash, all six figure files and paper links. Build and post/link checks verify the new route and exact legacy `.html` redirect at root and preview base paths. Browser validation remains pending.

## Canonical bibliography enrichment — 4 November 2026

Added archived abstracts to the nine matching canonical records where the old-entry publication page explicitly supplied one. Each abstract stores its source page and SHA-256; the duplicated CSP‖B text artifact in the old HTML export is normalized. No abstract was invented for records without a captured source abstract. Kept the 2018 working report as a labelled resource on the 2020 chapter rather than a second publication. Verified that all 17 archived BibTeX files are reachable from their canonical work/companion record. Added the security-paper and O-RAN arXiv versions referenced in the SEFM/DataMod report, without duplicating works. Abstracts are available in expandable details on Publications.

Validation: Astro check, all unit tests, root and `/research-preview/` builds, and internal links pass. Tests and `check:publications` verify nine rendered abstracts, 17 BibTeX links, the 2018 companion links, preprint versions, and unique canonical records. External abstract links and browser review are still pending.

## Project, news and teaching migration — 5 November 2026

Added six validated canonical project histories from all seven substantive archive project pages. RoboCalc/RoboTest share the latest homepage’s combined participation period; both old routes resolve to that history. Latest-source participation dates override obsolete archive dates, with discrepancies retained in `content-review.md`. Research lists the projects and links their detail pages to the recovered demonstrations. The VeTSS page retains its historical technical account and report reference. Every migrated record carries source paths and SHA-256 provenance.

Added `/news/` with 46 dated updates from both sources, accounting for all 21 archive announcements. The JLAMP final-version announcement is merged into the latest-source acceptance record; separate submission, acceptance, publication and presentation milestones are retained. Event-date ranges are separate from archive announcement dates. Recorded the contradictory July/November SEFM source dates without inventing a resolution. Home now shows the three newest merged updates, and Home/Footer link the news archive. All old project/news/teaching routes on the new host have base-aware redirects.

About now includes the historical CSAV teaching role/module resource and Chinese-language Isabelle/UTP tutorial, retaining Simon Foster’s attribution. A reproducible migration script reads both source trees without changing them. Tests cover all 29 project/news/teaching archive pages, provenance hashes, current project dates, canonical merging and announcement/event distinctions; a new built-output check verifies discoverability and redirects.

Also retained the pre-existing uncommitted Posts/Talks thumbnail work and its derivative manifest. Its existing tests and built-output checks are included in regression validation; no browser acceptance is inferred.

Validation: Node 24 Astro check reports zero diagnostics; all six test files pass. Root and `/research-preview/` builds, internal links, history, demos, posts, talks and bibliography output checks pass. Link checks cover 76 HTML pages and 720 internal references with zero errors/warnings at each base. The Talks output checker now also honours `ASTRO_BASE` while retaining `CHECK_BASE` compatibility. Re-running the migration produces byte-identical data/aliases. Original latest-site HTML/Markdown/assets have no diff against `4544eec`; root build output is restored. Browser layouts, keyboard use, media playback and external destinations remain unverified. No push, deployment or Pages setting change.

## News navigation — 5 November 2026

Added News to the shared main header navigation between Talks and About, including the mobile menu and current-page indicator. Astro check and root/preview builds and internal-link checks pass with zero diagnostics or link errors; root output restored. Browser visual review remains pending.

## Visitor-facing copy — 5 November 2026

Following the user's clarification, removed migration/source-comparison language from Research/projects, News, Publications, Posts, Talks and demonstrations, including homepage panels, captions and BibTeX labels. Pages now describe the work, dates and resources directly. Source paths, hashes, reconciliation details, missing-resource records and pending verification remain in documentation/metadata; scientific qualifications and attribution remain visible where relevant. Updated migration generators so regenerated copy follows the same convention.

Validation: Astro check has zero diagnostics; all six test files, root build, internal links and history/demo/post/talk/publication output checks pass. A text-only audit of generated redesigned pages found no remaining migration, preservation or homepage-comparison phrases. Original source pages, asset URLs and provenance hashes are unchanged. Browser acceptance remains pending; no deployment.

## Combined-site route QA and preview preparation — 5 November 2026

Completed the exact-path archive route audit. All 84 inventoried pages now have explicit dispositions in `docs/route-coverage.json`: 70 canonical destinations, nine excluded theme examples and five posts excluded by the user. Added the 17 publication and three poster aliases that were missing from the rendered site. Publication versions and the 2018 companion report resolve to their canonical work without duplicate entries. Poster aliases target a stable resources anchor on the corresponding demonstration. Reconciled the Markdown merge map with implemented routes and the selected-post scope.

The audit also found two preserved PDFs without visitor links: the October 2022 industry-exhibition poster and SoSyM award document. Both are now reachable; the exhibition talk also links its poster. Poster editions remain separately labelled by date. All 43 intended preserved video/PDF/BibTeX/CSP/ZIP downloads are linked. The superseded CV remains preservation-only while About promotes the current CV. No migration notes were added to visitor copy.

Added `npm run audit:routes`, `npm run check:routes` and `npm run verify`. The complete verifier runs diagnostics, tests, both base-path builds, link/route/history/demo/post/talk/publication checks, and restores root output even after a preview-stage failure. The route checker rejects unaccounted pages, stale reports, missing or wrong-case aliases, incorrect refresh/fallback targets, missing canonical fragments, accidentally generated excluded pages, and unlinked intended downloads.

Prepared a manual-only preview artifact workflow at `.github/workflows/preview.yml`, using the current official Astro/GitHub action documentation linked in `docs/preview-review.md`. It installs from the lockfile on Node 24, verifies both bases and packages root output with seven-day retention. It has read-only repository permission and no deployment step or automatic trigger. Its YAML and trigger/permission/step structure were checked locally; the workflow has not run on GitHub and provides no hosted preview URL yet.

Validation: `npm run verify` passes on Node 24. Astro has zero diagnostics; all six test files pass. Each base passes checks over 96 HTML files and 766 internal references with zero errors or archive warnings, including every canonical alias and intended preserved download. Original source HTML/Markdown/assets have no diff from `4544eec`; `git diff --check` passes; root build restored. Browser execution remains blocked by denied local socket binding (`Operation not permitted`), so responsive/keyboard/MathML/media/network acceptance remains open, separately from these static checks. No push, hosted deployment, Pages settings change or production cutover.

Next: perform the browser/media/external-resource checklist in `docs/preview-review.md` in a serving-capable environment; review the remaining content questions before requesting a hosted preview or production release.

## Research as a substantive portfolio section — 5 November 2026

Expanded Research from four short prose blocks into a structured overview and four detailed area pages: `/research/semantics/`, `/research/probability/`, `/research/concurrency/` and `/research/security/`. The overview introduces the research questions and relationship between specification, semantics and analysis; highlights ProbURel, RoboChart/PRISM and security-protocol animation; provides a navigable contribution index; and shows the original UVC human-state model and hospital intralogistics diagram with full-size links. Existing theme/project fragments remain valid, and homepage research cards now link directly to area pages.

The validated `researchAreas` collection covers 13 contributions: ProbURel, probabilistic designs, control-law diagrams, Abel’s limit theorem, RoboChart/PRISM, activity-diagram analysis, O-RAN, Circus model checking, the parser/typechecker, RoboChart interaction-tree animation, reactive relations, sound security animation and physical-layer security protocols. Each page explains the problem, approach and examples, with applicable software, recorded demos, projects and publications. All 20 canonical works appear through their original co-author/year metadata. The partial parser implementation and focused reactive-relations contribution remain explicit; no new proof, benchmark or public execution service is claimed. Sources and editorial choices are recorded only in `research-content-map.md` and metadata.

Added reusable ResearchMethod and ResearchContribution components and research-specific CSS using existing theme tokens. No dependency, client framework, external asset or new animation. Added `check:research` to the complete verifier.

Validation: `npm run verify` passes: Astro zero diagnostics, all six existing test files, root and `/research-preview/` builds and all output checks including the new research coverage check. Each base has 100 HTML files and 920 internal references with zero errors or archive warnings. All four existing theme anchors, the 70 archive aliases and 43 preserved downloads still pass. Root output restored; original source files/assets unchanged; `git diff --check` passes. Browser screenshots, actual visual/keyboard acceptance and media playback remain unverified in this restricted executor. No commit, push or deployment in this increment.

## UTP and Circus as the central research identity — 5 November 2026

Applied the user's clarification that UTP and Circus, modelling state-rich concurrent systems and verification through refinement checking are the most important part of the research. The homepage introduction/primary research link, mathematical illustration, selected bibliography and research-theme ordering now lead with this foundation. Research opens with the same framing and a Circus modelling → UTP semantics → refinement-checking panel; its first selected contribution is UTP/Circus, followed by ProbURel and RoboChart/PRISM. The detailed concurrency area is titled “UTP & Circus: State-Rich Concurrent Systems” and appears first. Its Circus contribution explains the modelling/refinement connection and links to the thesis, journal work, translator and case studies. The probabilistic-semantics area explicitly builds on UTP; the other research content, contribution boundaries and existing URLs remain intact.

Validation: `npm run verify` passes at root and preview bases, including checks for the leading UTP/Circus contribution and refinement-checking copy. Astro zero diagnostics, existing unit tests and all route/content/preservation/output checks pass; 100 HTML files and 920 internal references per base, zero errors/warnings. Root output restored. Browser visual acceptance remains pending. No commit, push or deployment.

## One research theme and application diagrams — 5 November 2026

Replaced the Research opening with the user's unified focus: modelling, verification and quantification of state-rich reactive, concurrent and distributed systems using Unifying Theories of Programming (UTP), Circus, CSP and Z. Added a prominent ResearchFocus section describing the three complementary activities, followed by application cards and native SVG conceptual diagrams for blockchains, security protocols and robotic systems. Existing research contributions are framed as strands within this theme; their detail pages and links are retained. Blockchain is included as the user-specified application domain, without inventing a publication, implementation or verification result. No image-generation dependency or client JavaScript was added; layouts use the existing theme tokens and collapse to one column on narrow screens.

Validation: complete root/preview verification passes; source preservation and links remain intact. Browser visual review remains pending. Changes are uncommitted; no push or deployment.

## Formal notation and development in the research introduction — 5 November 2026

Added development immediately after verification in the unified theme and its activity cards. The opening now reads “Modelling, verification, development & quantification.” Each activity includes native MathML notation: parallel composition, specification refinement, a successive-refinement chain and event probability. Accessible labels explain the symbols. These are schematic expressions introducing the methods, not claimed verification results. Development connects specifications and successive refinement to executable software. The four-column layout becomes two columns at intermediate widths and one on mobile.

Validation: Astro check, root build, internal links and research output checks pass; `git diff --check` passes. No new dependencies or remote maths assets. Browser visual/assistive-technology review remains pending. Changes remain uncommitted.

## Research title refinement — 5 November 2026

Replaced the oversized activity-list heading with “The mathematics of interacting systems.” The title uses a smaller responsive size (maximum 3rem instead of 4.5rem), balanced wrapping and a serif accent. Modelling, verification, development and quantification remain together as a compact supporting line; the precise system scope and formal notation remain below it. Astro check, root build, internal links and diff whitespace checks pass. Browser visual review remains pending; changes are uncommitted.

## Research title wording restored — 5 November 2026

Restored the user's exact preferred heading, “Modelling · Verification · Development · Quantification,” and removed the duplicate supporting line. The title now uses the full content width and a compact responsive size capped at 2rem, fitting a single desktop line while permitting wrapping on smaller screens. Root build, internal links and whitespace checks pass; browser visual review remains pending. Changes remain uncommitted.

## Temporal logic notation — 5 November 2026

Added the temporal-logic expression `□(p ⇒ ◇q)` alongside refinement in the Verification activity, with a spoken MathML label explaining “always, if p holds, q eventually holds.” Updated the description to name temporal logic. The expression illustrates a property form, not a verified result for a particular system. Astro check, root build and internal links pass; changes remain uncommitted.

## Academic CV development-server 404 — 5 November 2026

Reproduced the reported `/CV/Academic_CV-Kangfeng_Ye.pdf` 404 by invoking the installed Astro 7.4.5 browser-navigation route guard. Its filesystem lookup resolves that URL against the repository root and blocks the preserved root PDF, despite an identical copy under public/. The PDF itself is valid (four pages) and matches its preserved checksum.

Added a byte-identical public download at `/downloads/academic-cv.pdf`, which has no repository-root collision, and updated About and the rendered legacy CV link. Original PDFs and source HTML remain unchanged. A regression test checks exact PDF bytes and passes a browser-style request through the installed Astro guard. `npm run verify` passes, including the new test, root/preview builds and output/link checks. The original URL's guard response was reproduced as 404; the new URL passes the guard. Live HTTP/browser validation is still restricted by the environment. Root output restored; changes uncommitted.

## News timeline — 5 November 2026

Added a reusable NewsTimeline component for the News archive and the three homepage updates. Entries use semantic ordered lists with a vertical line and circular markers, dates on the left and content on the right; mobile stacks dates above the content beside the line. The archive retains its year navigation, all 46 announcement anchors, event ranges, expandable details and resource links. The compact homepage timeline links to the corresponding full entries. Styling follows existing theme tokens and adds no JavaScript.

Validation: Astro check reports zero diagnostics; root build, history-output checks and all internal links pass (100 HTML pages, 922 references, zero errors/warnings); whitespace checks pass. Browser visual review remains pending. Changes remain uncommitted.

## Linkable research interests summary — 5 November 2026

The old homepage's "Research interests and summary" section now has a rebuilt page at `/research/interests/`. It summarises all four research strands and their 13 contributions from `src/data/research-areas.json` (no duplicated copy) and links every entry to its detailed page anchor. The page keeps the original fragment id `insresearch-interests-and-summaryins`, and the homepage's legacy fragment target for that id now points at the rebuilt page instead of the raw archive, so existing deep links resolve to readable content. The research overview links to it twice: beside “Explore the contributions to this theme” in the hero, and from the contributions section heading.

## Light-theme dark panels — 5 November 2026

Two surfaces ignored the theme: the homepage "Security verification you can explore" featured band (`--feature` was a fixed dark navy) and the hero "Mathematical foundations" panel (fully hardcoded palette). Both now use the shared theme tokens, so the light theme renders them as light tinted panels and the dark theme keeps its existing contrast.

- `.feature` in `src/styles/global.css`: light `--feature` is `#e7efeb`; text, paragraphs, links, buttons and borders come from `--ink`, `--muted`, `--accent` and `--line`; the fixed mint overrides and the dark decorative pattern were replaced with `color-mix()` on the accent. The obsolete "keep the panel dark in both themes" comment is gone.
- `src/components/ResearchVisual.astro`: panel, header, caption and SVG take `--white`, `--ink`, `--muted`, `--accent`, `--line` and `--focus`; nothing is a fixed hex anymore.
- Removed the three decorative dots in the panel header. They looked like carousel pagination; there is no carousel.

Deliberately still dark in both themes: the selected-contribution preview matte and the case-study image frames (`research.css`), and video frames, which act as mattes for media.

Validation: Astro check, root build, 16 tests and internal links pass (101 pages, 962 references, 0 errors). No browser is available in this environment, so the light-theme result was reviewed statically only; screenshot review remains pending.

## Mathematical-foundations panel sharpened — 5 November 2026

The panel looked blurred because it carried a `transform: rotate(1deg)`, which forces the browser to resample the whole card, including its small text and 1px diagram strokes. The rotation and its rotated shadow are gone.

Type and diagram were raised too: header 0.64rem, context label 0.68rem, support line 0.76rem (was 0.55/0.58/0.65), diagram labels 8px → 10px in the 360-unit viewBox, figures 22px → 23px, equation 2.8rem → 3rem. Straight grid, axis and separator lines use `shape-rendering: crispEdges`; dashed transition arrow and node radii were adjusted so the markers no longer overlap the nodes.

Astro check, root build, internal links and 16 tests pass. No browser here, so sharpness was not visually confirmed.

## News authored as Markdown — 5 November 2026

Adding an announcement no longer means editing JSON. Each item is now one note in `src/content/news/<slug>.md`: frontmatter for `title`, `date`, `summary`, optional `eventDate`/`eventEndDate`, `resources` and `provenance`, plus an optional prose body shown behind “More details”. The filename is the id and the page anchor.

`scripts/build-news.mjs` compiles those notes into the existing `src/data/news.json`, which the validated `news` collection still reads, so page components, the history checks and the archive tests are unchanged. Frontmatter is a small YAML subset: `key: value` lines plus `key:` with indented `- field: value` items for `resources` and `provenance`; plain values need no quotes, and the parser rejects a list item outside a list or a missing required field instead of guessing. The generator sorts by filename, keeps `detail` optional and fails loudly on missing frontmatter or required fields. `npm run build:news` regenerates the file; `prebuild` and `pretest` run it automatically, and `scripts/build-news.test.mjs` fails when the committed JSON differs from the notes. Existing note filenames and frontmatter keep every current id, date, event range, resource and checksum.

News `provenance` is now optional (`.default([])`) so a hand-written announcement needs no invented source hash; migrated items keep their GitHub/archive entries, and the existing hash assertions still cover them. `scripts/migrate-supporting-history.py` now writes the same Markdown notes instead of JSON.

Validation: Astro check, build, 17 tests, links (101 pages, 962 references, 0 errors) and history output pass at the root base.

## News notes reload while developing — 5 November 2026

A newly added note did not appear because `src/data/news.json` is compiled, and a running `astro dev` only compiled it at startup. `astro.config.mjs` now registers a small Vite plugin: when a note under `src/content/news/` changes, it recompiles the JSON, which the content layer then reloads. Compilation errors are logged as `[news-notes] <file>: <problem>` and keep the previous data, so the dev server survives a malformed note. `predev`, `prebuild` and `pretest` still cover command-line runs.

Note for the current session: the running dev server had to be restarted once to load the new config (Astro 7 runs it as a background daemon; `npx astro dev stop` then `npm run dev`).

## Publication record clean-up — 30 November 2026

- **Clean citations.** Each record keeps its raw GitHub `venue` as provenance and gains a curated `citation` (and `doi` where one exists). Pages render only `citation`, which drops the export leftovers that visitors saw (`en,` prefixes, `(visited on …))`, a dangling `url:`, ISSN/ISBN strings, `p. 114 876`). Each DOI is shown once as a `doi:` link; a test asserts it matches the record's canonical URL.
- **QANAD accepted.** Following the 12 November 2026 acceptance news, `quantitative-activity-diagrams` is now a 2026 *Software and Systems Modeling* journal article titled “QANAD: A Model-Driven Framework for Quantitative Analysis and Synthesis of Activity Diagrams via Probabilistic Model Checking”, citing arXiv:2403.00169, whose v2 is the camera-ready version. The superseded 2024 preprint title and its archived BibTeX (`old_entry/publication/ye-2024-quantitative/cite.bib`, still preserved byte-for-byte) are no longer listed; `enrich-publications.py` no longer re-attaches that BibTeX, and both the archive test and the route audit exempt it explicitly (as with the superseded CV). The camera-ready arXiv v2 BibTeX supplied by the user is published at `public/downloads/bibtex/ye2026qanad.bib` and linked from the record, restoring 17 BibTeX links; its author list (Ye, Yan, Gerasimou) confirms the authors carried over from the preprint. The id and anchor are unchanged. Title, year and group are listed in `curatedFields`; `scripts/extract-content.py` now keeps those fields on re-extraction (re-run checked: all records identical). The authors are carried over from the preprint; please confirm them and add the DOI and volume once published. The GitHub `index.md` still lists the preprint.
- **News note fixed.** It was renamed to `2026-11-12-sosym-paper-accepted.md` to match its date; the typos (“vis”, the unmatched quote and parenthesis) are corrected, and it now links to the publication record.
- **Consistent groups.** The publications page maps source groups to Journal articles, Conference papers, Mechanised proofs, Book chapters, PhD thesis and Preprints. Anchor ids still derive from the source names, so existing links remain valid. Papers sort newest first within each group, and an unknown group fails the build.
- **Authorship emphasis.** “K. Ye” is shown in bold in every author list.
- **Homepage selection.** It now includes the 2026 physical-layer security paper first, followed by ProbURel, RoboChart/PRISM and Circus.
- **Venue error.** The Research page labelled the Circus paper “Formal Aspects of Computing”; it is in *Software Tools for Technology Transfer*.

Validation: Astro check reports zero diagnostics; `npm test` passes. A new citation test fails on the previous data and passes on the new. `npm run verify` passes at root and `/research-preview/` (104 pages, 1071 internal references, 0 errors), and the publication output check now also covers authorship emphasis, the absence of raw export strings and the homepage selection. No browser review was done. Changes are uncommitted.

## Scholarly and search metadata — 30 November 2026

- **ORCID** (`0000-0003-2460-7926`, supplied by the user) is now first among the hero profile links. About lists it as a plain “ORCID” link alongside the other profiles, at the user's request. All profile links come from `src/data/profile.ts` and carry `rel="me"`.
- **Person structured data.** The homepage `<head>` carries a schema.org `Person` (JSON-LD) with name and alternate name, ORCID identifier, role at IOHK, University of York, topics and `sameAs` for ORCID, GitHub, Scholar, DBLP and LinkedIn. It uses only facts already stated on the site.
- **Sitemap and robots.** `scripts/sitemap.mjs` is a local Astro integration with no new dependency. It writes `sitemap.xml` (31 canonical pages) and `robots.txt` with the base-aware sitemap URL. It leaves out redirect pages, `noindex` pages and the raw `legacy/` and `old_entry/` archives. The 70 old-site alias pages now also carry `noindex`. The preserved `public/Posts/…` redirect file is unchanged.
- **Icons and link preview.** Every page links `favicon.ico`, `favicon.svg` and `apple-touch-icon.png`. Pages now use `summary_large_image` with a 1200×630 `social-card.png` (name, tagline and a circular portrait crop of `pics/me.jpg`), plus `og:site_name`, `og:locale` and alt text. `BaseLayout` accepts per-page `image`/`imageAlt`. The raster images are generated by `scripts/make-site-images.py` (Pillow, Noto Sans); `favicon.svg` is hand-written in the same colours.
- **Tests.** `scripts/sitemap.test.mjs` adds unit tests for exclusion and XML escaping. `npm run check:metadata`, now part of `verify`, checks the built output at both bases: required files, base-correct sitemap and robots URLs, an absolute preview image and icons on every listed page, `noindex` on aliases, and the Person data and ORCID links.

Validation: Astro check reports zero diagnostics; 20 tests pass; `npm run verify` passes at root and `/research-preview/` (104 pages, 1195 internal references, 0 errors). Not checked here: how social platforms render the preview, Google Rich Results validation, and Search Console sitemap submission (needs production deployment and approval).

## IOG positioning, ongoing work and header portrait — 1 December 2026

- **Current role.** The user reports that IOHK is now IOG (iog.io). The hero, career timeline and Person data now say IOG. The 24 November 2025 news item still says IOHK, because that was accurate when it was announced.
- **Hero repositioned** around the user's description of their work: building and verifying formal models of concurrent and distributed systems; at IOG, mechanising CSP in Agda with process trees and using it to model and verify the Cardano peer-to-peer network (mini-protocols, a trace verifier for network logs, the connection manager's design and source code). UTP and Circus are presented as the research foundations. The homepage meta description matches, and the hero links to Ongoing work.
- **Ongoing work.**
  - Labels only; URLs unchanged. The nav label "Research Projects" is now "Ongoing work", and "Project history" is now "Projects" (Research page heading, back links, About link, two news resource labels). All 8 nav links are kept, as the user asked.
  - The CSP mechanisation (`csp-ptree-agda`, which the user marked as the most important) is the featured lead entry: retitled “Mechanising CSP in Agda with Process Trees” and shown full width on the homepage and the Ongoing work page.
  - Three new entries cover the user's public `agda-cardano-common` branches: the Cardano network and mini-protocol model, the trace verifier, and connection-manager verification. Their text is drawn from the branch READMEs (fetched 1 December 2026) and keeps those READMEs' stated limits: accepted log prefixes are not evidence of delivery, and the connection-manager results hold for the model, with no full model-to-Haskell refinement theorem.
  - The schema gains optional `context` and `featured` fields. A shared `OngoingWork` component renders both pages, and the homepage now has an Ongoing work section after the hero. The Circus model checker moves to the end of the list.
- **Header portrait.** `make-site-images.py` now also writes square face-crop avatars (96 and 144 px, about 3–6 KB) for the 48 px header at 2× and 3×, and a 480 px portrait used by the Person data and the one talk thumbnail. The header previously loaded the 3.4 MB original on every page. The original stays unchanged and remains the talk's recorded `thumbnailSource`. Regeneration is deterministic: existing icons and the card were byte-identical.
- **Checks.** `check:metadata` now also asserts the small header portrait, that no page uses the original portrait, 8 nav links including Ongoing work, the IOG role, and the CSP entry leading the homepage section. The sitemap count rises to 34.

Validation: Astro check reports zero diagnostics; 20 tests pass; `npm run verify` passes at root and `/research-preview/` (107 pages, 1280 internal references, 0 errors). External links to the IOG repositories returned HTTP 200 when fetched. No browser review was done. Changes are uncommitted.

## Hero name size — 1 December 2026

At the user's request, the hero name "Kangfeng (Randall) Ye" is smaller: `clamp(2rem, 3.6vw, 3.2rem)`, down from `clamp(2.6rem, 5vw, 4.6rem)`, with a 2rem mobile override. It now sits below the page-title scale (3.7rem maximum). Letter spacing is relaxed slightly to −0.045em to suit the smaller size. Build and link checks pass; reviewed statically only.

Follow-up, same day: the name now stays on one line. The hero overrides the global `h1 span { display:block }` with `display:inline`, so "(Randall) Ye" no longer breaks onto its own line. Sizes are matched to the hero text column, taking the name as about 11.4em wide: `clamp(2rem, 3.6vw, 3rem)` for the two-column hero, and `clamp(1.45rem, 7.2vw, 2.4rem)` below 760px, which fits down to 320px screens. The earlier 400px override was removed: it came before the base rule at equal specificity, so it never applied. The widths are estimates and still need checking in a browser.

## Production deploy workflow — 1 December 2026

Added `.github/workflows/deploy.yml` at the user's request. It is the production path to https://randallye.github.io/ via GitHub Pages: `npm ci`, then `npm run verify` (any failure stops deployment), then `configure-pages@v6`, `upload-pages-artifact@v5` and `deploy-pages@v5`. These are the latest majors per the GitHub releases API on 1 December 2026; checkout and setup-node use v7, matching `preview.yml`. It triggers on push to an `astro` branch, or manually. A job-level guard means it runs only in `RandallYe/RandallYe.github.io`, so pushes to `Ye_Homepage_Astro` never deploy.

The user still has to: push this branch to `RandallYe.github.io` as `astro`; set Settings → Pages → Source to GitHub Actions; and allow `astro` under Environments → github-pages → Deployment branches. Rollback is setting Pages back to deploy from `master` / root, which leaves the old site intact.

Validation: the YAML parses. A clean `git archive HEAD` export passed `npm ci` and `npm run verify` (20 tests; 107 pages and 1280 references at both bases; 0 errors), simulating the CI run. The workflow itself has not run on GitHub yet.

## AI and formal methods post — 1 December 2026

Added the user's new Markdown post `posts/formal_AI_workflow/ai-formal-software-engineering.md` (seven SVG figures) as `/posts/ai-formal-software-engineering/`.

- **Metadata from the source only.** Title from the level-one heading; summary from the italic standfirst; single author (first person, no co-authors named). The source has no date; the user confirmed 1 December 2026, recorded as `2026-12-01` with the label "1 December 2026".
- **Pipeline.** `scripts/migrate-markdown-post.mjs` renders the Markdown with `satteri` (already installed by Astro, now pinned as a dev dependency at 0.11.7), drops the title and standfirst, wraps each figure and its "Figure N." caption in `<figure>`, adds heading anchors and copies the source folder unchanged to `public/posts/formal_AI_workflow/`. The SHA-256 of the Markdown is recorded. Maths (`$…$`, one display equation) is rendered to MathML by the existing KaTeX step. The Markov-chain review notice is now limited to that post rather than to every post with maths. Post pages gain scrollable table and code-block styles.
- **Announced and linked.** A news note, `2026-12-01-ai-formal-methods-post`, links to the post. The four ongoing-work entries the post discusses link to it as a resource: CSP in Agda (`csp-ptree-agda`, its foundation), and the network model, trace verifier and connection manager (the three `agda-cardano-common` branches it names). The homepage has a new "Latest post" block after Ongoing work. It shows the newest post from the posts collection, using the existing thumbnail-entry layout.
- **Checks.** Tests rebuild the body from the source and compare it, and check the hash, the seven figures, eight MathML elements, the confirmed date, the news note and the project links. `check:posts` covers four posts, figure paths at both bases, the date, the homepage block, and the news and project links. The sitemap count rises to 35.
- **Figures.** Each SVG has an opaque white background, dark slate text and no scripts or external references. Superseded by the theme-aware figures below.

Validation: `npm run verify` passes (Astro check 0 diagnostics; 23 tests; 48 news records; 108 pages and 1319 internal references at `/` and `/research-preview/`, 0 errors; root build restored). Nothing has been checked in a browser yet. Changes are uncommitted.

### Follow-up: shorter reading list and theme-aware figures — 1 December 2026

- **Further reading.** At the user's request, the source Markdown no longer lists io-sim, Newcombe et al. (CACM 2015) or Cirstea et al. (SEFM 2024). csp-ptree-agda and agda-cardano-common remain. The source file was edited by the user's instruction, and the migration was re-run: public copy, SHA-256 (`1bfa2f1e…cd20`) and body are regenerated. The prose still links io-sim in section 6 and mentions IOSim in section 12 and in figures 5 and 6. These are in-text uses, not reading-list citations, and were left unchanged.
- **Theme-aware figures.** The theme is a `data-theme` attribute on `<html>`, set from the toggle or stored choice, with a `prefers-color-scheme` fallback when JavaScript is off. An SVG loaded through `<img>` cannot see that attribute. So `src/lib/themed-svg.ts` now inlines the post's SVGs at build time, in the post body (`inlinePostFigures`) and in the Posts and homepage thumbnails (`PostThumbnail.astro`). The SVG files are unchanged. Inlining prefixes each ID per figure, replaces `aria-labelledby` with the caption's alt text as `aria-label`, and rejects unsupported elements, scripts, inline styles and links.
- **Colours.** `global.css` maps each authored colour through `[fill]`/`[stroke]` attribute selectors to `--fig-*` tokens. The light values are the original colours. Dark values apply under `:root[data-theme="dark"]` and the no-JavaScript system-preference fallback. In dark mode, text and accent contrast is at least as high as in the light originals (computed). The forced white `img` background now applies only to raster figures, so the SEFM PNGs are unchanged.
- **Checks.** Tests confirm that inlining changes only IDs, references and labels; that every authored colour is mapped; that IDs are unique across the seven figures; and that the reading list is reduced. `check:posts` verifies the seven inline figures with captions, inline thumbnails, unique IDs and the absence of the removed references at both bases.
- **Visual check.** Headless Firefox screenshots, with the theme forced on copies of the built pages, of the post, Posts list and homepage in light and dark at 1280px, plus the homepage in dark at 320px, showed legible figures in both themes. Other browsers, keyboard use and screen readers were not checked.

### Follow-up: further reading points to Ongoing work — 1 December 2026

- At the user's request, the post's "Further reading" now links to this site's Ongoing work instead of GitHub. It has three items: the Ongoing work index (`/research-projects/`); "Mechanising CSP in Agda with Process Trees", which keeps its description; and one item linking the three Cardano project pages under their site titles, keeping "the three motivating branches linked above". The GitHub repository links were dropped from the list because each project page already links its source repository; the in-text GitHub links in sections 1 and 6 are unchanged. The source was edited and the migration re-run (SHA-256 `ee3f6b00…f8e`).
- Links are written in the Markdown as root-relative route paths. The migration script rejects any other internal form and checks that each route has a backing page or project note. At build time the post page checks every extension-less internal link against the generated routes (static pages, project slugs and post IDs) and fails on an unknown one. A deliberately broken link was confirmed to stop `astro build`. Links then go through `local()`, so they work under `/` and `/research-preview/`.
- Tests check the five routes, the matching project titles and the route check itself. `check:posts` confirms the links at the configured base, that their pages are built and that the list contains no GitHub links.

## QANAD revision-history post — 1 December 2026

Added "Three years, two journals, one paper: the revision history of QANAD" as `/posts/qanad-review-timeline/`.

- **Source and provenance.** Copied from the read-only manuscript repository (`ActivityDiagram2PRISM_manuscript/qanad-review-timeline.md`, SHA-256 `7506be5f…6df4`) to `posts/qanad_review_timeline/`. At the user's request, the published copy is edited for privacy (SHA-256 `7dc57cb4…7df3`): the guest editor is no longer named, per-reviewer and per-round attributions are removed, and the SoSyM editor's decision is described in general terms. The record's `origin` field holds the original path and hash and a note of the edits. Aggregate facts (such as 76 comments from three reviewers) are unchanged.
- **Metadata.** Title and summary come from the source's heading and italic standfirst. The date (1 December 2026) was confirmed by the user. The byline "With F. Yan and S. Gerasimou" is built from the `quantitative-activity-diagrams` author list in `publications.json`, minus the site owner.
- **Pipeline.** `scripts/migrate-markdown-post.mjs` now renders a list of Markdown posts (`MARKDOWN_POSTS`). Thumbnails are optional: this post has no figure, so its Posts entry has no image. Post records may also carry `publication`, `resources` and `origin`. Posts sharing a date are ordered by a new optional `sameDayOrder` field (higher was published later), then by id. The user asked for the QANAD post to lead, so it has `sameDayOrder: 1`. It is now first on the Posts list and is the homepage "Latest post", shown as a text-only card because it has no thumbnail.
- **Timeline.** The Markdown table under "The timeline at a glance" is turned into an ordered list. Each stage has visible labels, `<time>` dates and the outcome as text; the marker and badge colour only repeat the outcome. The table stays the only source of the dates. The conversion fails on unparseable or out-of-order dates. The length cell "—" (SoSyM original) is left out. Styles cover both themes and narrow screens. There is no animation.
- **Links.** The post links the camera-ready version on arXiv (2403.00169, labelled as in the acceptance news), the publication record and the news items for acceptance (12 November 2026) and first submission (29 February 2024). The acceptance news and the publication entry link back as "Related post". Resource routes are checked in the migration and at build time.
- **Checks.** Tests rebuild the record from its source and check the provenance, the removed names and labels, the timeline against the table, the co-authors and the links both ways. `check:posts` checks the built timeline, byline, links at both bases, QANAD leading the Posts list and the homepage, and the text-only homepage card. The sitemap count rises to 36.
- **Visual check.** Headless Firefox screenshots at 1280px and 320px, light and dark, show the timeline readable in both themes. These were taken before the homepage change. Other browsers and assistive technologies were not checked.

### Follow-up: QANAD framework figure — 2 December 2026

- **Source.** The user added `posts/qanad_review_timeline/detailed_framework.pdf` (SHA-256 `549dd84c…bb0a`): a one-page diagrams.net export (1188.96 × 325.92 pt), with text embedded as a subset of Arial. It shows the QANAD workflow, from annotated activity diagrams through EVL validation, ETL and EGL transformation, reference resolution and analysis by PMC, pMC and synthesis, to the modification and parameter-update feedback loops, with a legend for the UML and PRISM metamodels. The PDF's Subject metadata contains the diagrams.net source XML. It is neither published nor retained (see the follow-ups below).
- **Placement.** Figure 1 sits in "January 2026: from prose to rules", after the sentence saying the paper gained a high-level workflow section. The caption uses the diagram's own labels. The alt text describes each numbered step and both feedback loops. The edited copy therefore also differs from the original by this figure; the record's `origin.additions` now holds the committed SVG's path and hash (see the last follow-up below).
- **Format.** The PDF was converted once to `detailed_framework.svg` with `pdftocairo -svg` (poppler 26.01.0); the SVG is now the committed source (see the last follow-up below). It normalises the output without changing what is drawn: colours become hex, opacity attributes of 1 are dropped, and path and glyph coordinates are rounded to 1/100 pt; transform matrices keep full precision. That brings it from 179 KB to 126 KB. Text is drawn as glyph paths, so the alt text carries it. The figure goes through the existing inline theme pipeline: `themed-svg.ts` now also allows `use` and `clipPath` with references inside the same SVG (scoped like other IDs) and adds `role="img"` when it is missing. Five new colour tokens map black, white, blue, green and red to dark-mode values, with text contrast of at least 10.9:1. Diagrams wider than 2.5:1 keep a 720px minimum width inside a keyboard-focusable horizontal scroll container, so they stay legible on phones without the page itself scrolling sideways. The PDF was first linked from Resources; that link was removed in the follow-up below.
- **Thumbnail.** Not used at first; the author later chose to use it (see the follow-up below).
- **Checks.** Tests confirm the figure's hash in the provenance, the placement, caption and alt text, the reference scoping, that every colour is mapped and that links outside the SVG are rejected. `check:posts` checks the inline figure, the scroll container and the absence of an `<img>`. Headless Firefox screenshots at 1280px and 320px, light and dark, show the diagram correctly in both themes.

### Follow-up: unpublished sources and the framework thumbnail — 2 December 2026

- **PDF not published.** The "Framework diagram (PDF)" resource is removed, and the PDF is no longer copied anywhere under `public/`. `check:posts` fails if any `detailed_framework.*` file appears in the build.
- **Thumbnail.** The framework SVG is now the QANAD thumbnail, with alt text "Figure 1. The detailed QANAD framework". It uses the same inline, theme-aware mechanism as the AI post's Figure 1, so it shows on the Posts list and on the homepage "Latest post" card. `.visual-entry-figure` now centres the figure and adds a small inset. The 3.6:1 diagram is contained in the 16:10 panel at its own ratio, with the panel background above and below. At card size the labels cannot be read; the card shows the overall shape of the workflow. Weight: the homepage grows from 44.8 KB to 187.6 KB (10.1 KB to 42.5 KB gzipped). The Posts list grows from 13.4 KB to 156.2 KB, because the same figure is inlined again with scoped IDs. A lighter rendition was measured but not used. Coarser rounding saves only about 13 KB. Dropping the text glyphs would change the figure rather than simply render it smaller.
- **No public copies of Markdown posts.** `migrate-markdown-post.mjs` no longer copies `posts/formal_AI_workflow/` and `posts/qanad_review_timeline/` into `public/`. Both public folders were removed with `git rm -r`. The only things in them that the built pages referenced were the PDF link and the SVG figures. The figures are now read straight from `posts/` at build time (`src/lib/post-figures.ts` globs `/posts/**/*.svg`), and an `<img>` or thumbnail that points to a missing post SVG now fails the build. Source hashes are checked against `posts/`. As a result, the raw Markdown and SVG URLs published by commit 7ba0e12 (for example `/posts/formal_AI_workflow/ai-formal-software-engineering.md`) no longer resolve; no page linked to them. `public/posts/SEFM_DataMod/` and `public/Posts/` are unchanged. `posts/SEFM_DataMod/` is a byte-identical copy of `public/posts/SEFM_DataMod/` (8.4 MB) and is left as it is.

### Follow-up: the framework SVG becomes the committed source — 2 December 2026

- The author deleted `detailed_framework.pdf`; it is not recreated. `posts/qanad_review_timeline/detailed_framework.svg` (SHA-256 `5e0d8ddb…0aa1`), the already-normalised conversion, is now the committed source of Figure 1 and is kept byte for byte.
- The `pdftocairo` conversion step and the poppler dependency are removed from `migrate-markdown-post.mjs` and the tests. `origin.additions` now records the SVG's path and hash. The provenance note says the SVG was converted from the author's draw.io PDF export, which is not retained, and keeps that PDF's former SHA-256 (`549dd84c…bb0a`) for the record.
- Tests check the SVG hash and that no `detailed_framework.pdf` exists in `posts/`; `check:posts` still fails if any `detailed_framework.*` file is in the build. Running the migration twice gives byte-identical `posts.json`.

### Follow-up: the AI post is featured on the homepage — 2 December 2026

- At the author's request, `sameDayOrder: 1` moved from the QANAD post to "AI and Formal Methods: Towards Evidence-Driven Software Engineering". Both keep the date 1 December 2026; the AI post now leads the Posts list and is the homepage "Latest post", with its Figure 1 as the thumbnail. `posts.test.mjs` and `check:posts` expect the new order.

### Follow-up: timeline stage summaries — 2 December 2026

- **Content.** Each of the six timeline stages now has a short summary, a labelled list of two to four key changes, and a link to the section that tells that stage in full. The texts are drawn only from those sections, reusing the author's wording, and respect the approved privacy edits. "Key changes requested" for the first submission lists what the reviews asked for; later stages list what changed. The narrative sections are unchanged. The author approved the wording on 2 December 2026, so `origin.note` describes the summaries as author-approved.
- **Source convention.** The summaries live in the Markdown copy, right after the table, between `<!-- timeline-notes ... -->` and `<!-- /timeline-notes -->`. Each entry is a `### <Stage>` heading matching the table's Stage column, a `Section: [<heading>](#<anchor>)` line, a one-paragraph summary, a `Key changes…:` label and a one-line-per-item list. `==text==` marks the single most important change. The table remains the only copy of the dates. The migration removes the block from the prose and fails if a stage has no entry, an entry names a stage not in the table, an entry is malformed, has fewer than two or more than four changes, marks more than one change, or links to an anchor whose heading title differs.
- **Markup and layout.** Each timeline item keeps its stage, dates, outcome badge and marker, followed by the summary, a "Key changes" label that names the `<ul>` through `aria-labelledby`, and a "Read more in “…”" link. The highlighted change is a `<mark>`, which is bold and underlined as well as tinted, so it does not rely on colour. From 900px the dates sit in a left column with the notes alongside; narrower screens stack them. There is no animation.
- **Checks.** A new test checks each stage's summary, labelled list, single highlight and section link, and every failure mode above. `check:posts` checks the summaries, labelled lists, highlights and that each link's anchor exists on the page, at both bases.

### Follow-up: co-author acknowledgement — 2 December 2026

- At the author's request, the QANAD Acknowledgements now close with "I would like to thank my co-authors, Fang and Simon, for their work on the paper through every round of revision." Nothing else in the prose, the byline or the timeline notes changed. `origin.note` lists the added sentence among the differences from the original, and a test checks that it is the section's last paragraph.

### Follow-up: QANAD artefact link — 2 December 2026

- The QANAD post's Resources now list "QANAD tool and artefact (GitHub)" (https://github.com/RandallYe/QANAD) right after the camera-ready version. The prose is unchanged. The `quantitative-activity-diagrams` publication did not link the repository, and no publication had a code or artefact link to follow, so it gets the same label after its BibTeX entry. `research-areas.json` already linked it and is unchanged. A test checks both entries, and `check:posts` checks the link on the built post.

### Authored post: the formal analysis loop — 10 December 2026

- **Source and provenance.** The post is now the author's own Markdown, `posts/Iterated_analysis_of_code_with_formal/formal-analysis-loop.md` (SHA-256 `01773f12…aaaa`), supplied with the two diagrams on which it is built. Their wording, links, legends, tables and alt texts are authoritative and were kept: the only additions are the required italic standfirst and the removal of the SVGs' inline `background` style. This replaces the earlier draft built from `posts/Formal_Analysis_loop.html`, which was withdrawn; the HTML and `posts/formal_analysis_loop/` are deleted. Because the copy is the author's own, the record has no `origin` note and no `resources`; the GitHub and Ongoing-work links are inline in the prose.
- **Structure.** The post keeps the author's sequence: the six-stage loop and its legend, the two LeiosFetch rounds and their change table, the stage-by-stage table covering both analyses, the current status of each finding, and "What the checks do not establish". A standfirst, “Six stages, two independent checks on Cardano networking code, and a team that has the last word.”, follows the title so the renderer can build the page summary. The two tables stay Markdown tables; the migration turns each image paragraph into a `<figure>`, with no caption because the author supplied descriptive alt text instead.
- **Figures.** The author's `formal-analysis-loop-ring.svg` (1120×640) and `formal-analysis-loop-rounds-layers.svg` (1160×690) keep their authored dusk/plum palette: near-black `#1a0f1f` panels, plum `#8f7aa8`, lilac `#cdbfd6`, rose `#ff8fa3` and white type. The record sets `fixedPalette: true`; `themeSvg` then emits `data-fixed-palette="true"` and leaves every colour alone. White is the only authored colour the shared mapping claims, so one CSS rule after both dark-theme blocks, `:root .themed-figure[data-fixed-palette] { --fig-paper:#FFFFFF; }`, keeps authored white white in either theme. The dark-theme near-black plum card is intended. The root `style="background:#1a0f1f"` was removed (the full-canvas `rect` paints it); the block-level `style="paint-order:stroke"` is stored as the equivalent `paint-order` presentation attribute, so neither source SVG contains inline CSS and `themeSvg` keeps rejecting it.
- **Record plumbing.** `MARKDOWN_POSTS` now points `formal-analysis-loop` at the new folder and file (date `2026-12-10`, `10 December 2026`, two figures, thumbnail `formal-analysis-loop-ring.svg` with alt "The formal analysis loop", no resources, no origin, `fixedPalette: true`). `buildPostRecord` passes `fixedPalette` through; the posts schema, `inlinePostFigures`, `themedPostFigure`, `PostThumbnail` and both listing pages carry it so the article and thumbnail use the fixed palette. Running the migration drops the old record and puts the rebuilt one first in `posts.json`.
- **Checks.** `posts.test.mjs` expects the six ids and the rebuilt record (new path and source hash, date and dateLabel, exact title, the standfirst summary, two `<figure>` elements and no `<figcaption>`, the two ring/layers source paths, thumbnail, two tables, no h1, no `resources` or `origin`, `fixedPalette`). Its theming test checks the fixed marker, scoped IDs, a single aria-label and exact authored colours for both SVGs, and the `--fig-paper` rule. The renderer test also covers a source image with no caption. `check:posts` expects three `<img>` legacy thumbnails and three inlined figures on the Posts list, the new `The formal analysis loop` labels on the listing and homepage card, two uncaptioned fixed-palette figures with authored colours and no `style=` on the post, the eleven inline GitHub links, no published source folder and the new date. `check-metadata-output.py` still expects 37 sitemap pages because one post replaces another.

### Deploy runbook and closing-line edit — 11 December 2026

- The author deleted the closing line naming the `agda-cardano-common` repository and branch. The post migration was rerun so `src/data/posts.json` carries the new body and source hash, and `npm run verify` passed.
- Added `docs/publishing.md`: what is generated rather than edited (post Markdown → `posts.json`), the local compile/preview sequence (`node scripts/migrate-markdown-post.mjs`, `npm run verify`, `npm run build`, `npm run preview`), the production push (`git push pages redesign/astro:astro`, which triggers `deploy.yml`'s verify-then-deploy), how to check and roll back, and the constraint that this sandbox has no GitHub SSH credential. `README.md` points to it.
- No push or deployment was run; the live site still serves the earlier build.

### Authored post: a unified formal framework for blockchain — 17 December 2026

- **Source.** `posts/Unified_formal_framework_for_blockchain/bridge_gaps_from_theoretical_blockchain_consensus_papers_to_product_implementations.md` (SHA-256 `edd42f59…9246`) is the author's own Markdown. The only addition is the italic standfirst that the renderer needs for the page summary; its wording was drafted during integration from the post's own text and the author has not yet reviewed it. Wording, American spellings and the text diagram are unchanged. The date is the day the draft was added.
- **Record.** `unified-formal-framework-for-blockchain`, with maths on, no figures, thumbnail, resources or origin note. It is the newest post, so it leads the Posts list and is the homepage "Latest post", shown as the existing text-only card. No news note was added.
- **Checks.** `posts.test.mjs` covers the new record, including the diagram character for character and the four maths expressions; every other post must still have a thumbnail. `check:posts` expects seven posts and a homepage card without a figure, and the sitemap now has 38 pages. `docs/publishing.md` now lists the steps for adding a post.
- **Browser.** Headless Firefox, light and dark: at 1280px the diagram's columns line up, with small gaps between the vertical strokes of successive lines. At 320px the diagram scrolls inside its own box. The word “implementations:” in the title was too wide there and made the page overflow by 11px, so `posts/[slug].astro` now uses a smaller title size below 400px when a title has a word of 16 or more characters; no other post's title does. After that the page no longer overflows.
- No push or deployment was run.

### Follow-up: the framework diagram leads the unified framework post — 17 December 2026

- **Author's revision.** The author revised the Markdown (seven pillars, with temporal logic reasoning as pillar 5; LTL, CTL and $\text{PCTL}^*$; the updated text diagram and closing) and added `framework.png` (1500×820 RGB, SHA-256 `3d82e289…f8ae`). Their wording is kept. The revision referred to `./framework.svg`, which does not exist; the PNG is used instead. It also dropped the standfirst, which the renderer requires, so the earlier standfirst was restored unchanged; the author has still not reviewed it. The image line was moved from under "The Seven Pillars" heading to directly after the standfirst, so the diagram is the post's lead figure; its alt text is the author's. New source SHA-256 `36e2636e…e9ce`.
- **Record.** One uncaptioned figure, and `framework.png` is also the thumbnail on the Posts list and the homepage "Latest post" card, which is no longer text-only. Maths expressions rise from four to eight with the $\text{PCTL}^*$ additions. The heading containing it gets the anchor `looking-ahead-probabilistic-process-trees-and-textpctl-for-dse-qos`.
- **PNG figures.** `migrate-markdown-post.mjs` now accepts `.png` figures as well as `.svg`. `src/lib/post-figures.ts` bundles Markdown-post PNGs with `import.meta.glob` (Astro image metadata), so each becomes a hashed `_astro/` asset with its intrinsic size, and `posts/` stays unpublished. `inlinePostFigures` resolves only `<figure><img>` (what the migration emits) and adds `width`, `height` and `decoding="async"`; the lead image is not lazy-loaded. `PostThumbnail` resolves post PNG thumbnails the same way. An unknown post PNG fails the build. `posts/SEFM_DataMod/` is excluded: that report's images and thumbnail stay published from `public/posts/SEFM_DataMod/`. Because the bundled URL already carries the base, `posts/[slug].astro` no longer prefixes `_astro/` URLs again; without that, `/research-preview/` builds produced a doubled base.
- **Checks.** `posts.test.mjs` checks the lead figure, the thumbnail, the eight maths expressions, PNG acceptance and `./` rejection in the renderer, the PNG's size and the SEFM exclusion. `check:posts` checks that the article opens with the bundled PNG at its size without lazy-loading, that the asset exists in `dist/`, the listing and homepage card images, and that no `posts/` source folder is published.
- **Browser.** Headless Firefox at 1280px, light and dark, and at 320px in a frame: the image loads at 1500×820, leads the article and is 850×466 at desktop width. In dark theme it shows as a white panel with the post-image border. The 16:10 cards show the whole diagram. No page overflow at 320px; at that width the diagram's smallest labels are not legible inline.
- No push or deployment was run.

### Authored post: an animated Circus model of the steam boiler — 28 December 2026

- **Source.** `posts/202612-CircusMC_steam_boilder_animation/` holds the author's `readme.md` and `steam_boiler_story.html` (SHA-256 `ad37249c…c13c` as supplied). The Markdown has two additions: the italic standfirst that the renderer needs for the page summary, drafted during integration from the post's own text and not yet reviewed by the author, and a closing sentence, requested by the author, that links the Circus model checking project. The project's page links back under Resources. In the HTML, at the author's request, the references to deviations D16 and D19 and to “the deviations listed in the case's README” were removed, since that list is not published; the last now reads “with later corrections”, the Markdown's own wording. The hash is now `2f3c22bd…725a`. The folder name is kept as supplied. The date is the day the draft was added.
- **Record.** `steam-boiler-circus-animation`, without maths, figures, thumbnail, resources or origin note. It is the newest post, so it leads the Posts list and is the homepage "Latest post", as a text-only card. No news note was added.
- **Animation.** A new per-post `animation` setting in `migrate-markdown-post.mjs` writes `public/posts/steam-boiler-circus-animation/steam_boiler_story.html`: the source with its Google Fonts link replaced by relative `@font-face` rules, because the site loads no remote fonts. The five unmodified Barlow and Barlow Condensed files (latin, 110 KB) come from `@fontsource/barlow` and `@fontsource/barlow-condensed` 6.0.1 and are kept in `fonts/` beside the page with their OFL 1.1 licence. No dependency was added and the site's own typography is unchanged. The migration fails if that link is missing or another remote URL remains. The relative `<iframe>` and link resolve beside the post at either base, in the build and in `astro dev`.
- **Checks.** `posts.test.mjs` covers the record, the titled frame and the published copy; every other post must still have a thumbnail. `check:posts` expects eight posts, one frame on this post and none elsewhere, the five local fonts, both project links, no reference to the deviations, and a homepage card without a figure. The sitemap has 39 pages; the animation page itself is not listed. `npm run verify` passed at both bases.
- **Browser.** Headless Firefox at 1280px, light and dark, and at 320px in a frame: no page overflow, and the frame follows the site's theme toggle. With reduced motion the animation starts paused. All five hosted fonts load (Barlow is not installed on this machine), and every label fits at every step at 1280px and 320px in both themes, including `reportmode.emergencyStop`, “steam sensor failed” and `emergencyStop` in the timeline, which do not fit in an Arial-width fallback. The subscripts ₁ and ₂ are outside the packaged subsets and use a fallback font. Chrome, Safari and real phones were not checked.
- No push or deployment was run.

### Authored post: CircusMC, four tools on small locks — 28 December 2026

- **Source.** The author supplied `circusmc-three-locks.html` (SHA-256 `7cbc2895…b415` as supplied), a long Markdown version of the same material (`2775e75e…216f`) and ten PNG images. At the author's request the post uses the HTML and a short `readme.md` instead of the long Markdown. The short text was drafted during integration from the supplied material; the author approved the draft and asked for a title starting with “CircusMC:”, and later for “: what can happen next?” at its end. The title is “CircusMC: four tools, one question: what can happen next?”.
- **Files.** The long Markdown and `images/` were moved, not deleted, to `my_home_page/drafts/202612-CircusMC_lock_demo/`, outside this repository, because they were uncommitted and no other copy was found in the workspace. All hashes matched after the move. The HTML as supplied was copied there too, before the two edits below.
- **Record.** `circusmc-three-locks`, with one figure, `four-tools.svg`, which leads the post and is its thumbnail. `sameDayOrder: 1` puts it above the steam boiler post of the same date, so it is the homepage "Latest post". The Circus model checking project page links to it. No news note was added.
- **Picture.** The author's `four-tools.png` showed as a white box in the dark theme, so the post uses a theme-aware `four-tools.svg` (SHA-256 `956f1831…b025`), assembled during integration. Its four drawings are the ones the author's interactive page draws at run time, read from a scratch copy in headless Firefox at the PNG's column width; only the colours were changed, to those of the shared figure palette. The headings and captions are the page's own words as real text in the font stack of the site's other figures, so the captions break at different places from the PNG. `global.css` gains two fill mappings, blue and pale, for colours that were mapped only as strokes; no other figure uses them as fills. In a pixel comparison, all marks in the four drawings are within 2 px of the PNG at 1983×703, with none missing or added. The PNG stays in the drafts folder.
- **Interactive page.** It is a long article laid out for up to 1240px, so the post links to it instead of embedding it. A new `embeddedFonts` setting in `migrate-markdown-post.mjs` publishes the source file byte for byte, and fails if it links to Google Fonts, has a font that is not embedded or names a remote URL. The SIL OFL 1.1 texts for Literata and IBM Plex Mono, downloaded from the `google/fonts` repository, are kept beside it.
- **Edits to the interactive page.** Two, both approved by the author; the source and its published copy are now `749b1c6e…4175`. (1) The page embeds a reduced IBM Plex Mono, and the licence reserves the name “Plex” for unmodified versions, so the reduced font is now called CircusMC Mono, in the CSS and in the family, unique ID, full and PostScript name records of both embedded files. Its copyright and licence records are kept, and a CSS comment credits the original. Glyph outlines, metrics and character maps are identical to those supplied. Literata's licence reserves no name, so it is unchanged. (2) A “Back to the post” link (`./`) precedes the heading, in the page's own link and focus styles. With the font data masked, undoing the two edits gives the supplied file exactly.
- **Checks.** `posts.test.mjs` covers the record, the picture's colour mappings and node and step counts, the link, the published copy, the font names and back link, the licences and the rejected cases. `check:posts` expects nine posts, the picture inlined in the post, on the Posts list and on the homepage card, no published copy of it, no frame on this post, and a link back to it from the interactive page. The sitemap has 40 pages. With Node 24.22.2, `astro check`, all 36 Node tests, and the build and all nine output checks at both bases passed. They were run as separate parallel steps, with the preview build in a scratch copy, rather than through `npm run verify`.
- **Browser.** Headless Firefox: the post at 1280px and in a 320px frame, and the homepage card at 1280px, each in light and dark; the Posts list at 1280px in dark. At 320px the page does not overflow (scroll width 320), and the picture, 720px wide, scrolls in its own box. With DejaVu Sans, a wide font, in place of Arial, every heading and caption still fits its column. On local copies of the interactive page, all 26 enabled buttons, one of them a copy button, were clicked at 320px and 850px, in light and dark, with no script errors and no sideways page overflow. CircusMC Mono loads in both weights, and at 1280px the first 9000px of the page render as with the supplied font: the only differing pixels are faint ones in one scrolling code block, which varies as much between two runs of the same file. Not checked: what the copy button puts on the clipboard, Chrome, Safari and real phones.
- No push or deployment was run.

### Follow-up: a still as the steam boiler post's thumbnail — 29 December 2026

- **Image.** At the author's request the steam boiler post has a thumbnail: `steam-boiler-cycle-8.png` (1909×868, 117 KB, SHA-256 `68503a13…f9bb`), a still from the author's animation. The published page was opened at `#cycle-8` in headless Firefox, 1000px wide, light theme and reduced motion, and drawn at twice its size. The result was cropped to the boiler and the four processes and saved as a lossless PNG; nothing else was changed. The cycle's caption is left out because it describes the end of the cycle (“Pump 3 is repaired”), while the drawing shows its start, with pump 3 still failed.
- **Post.** The image first led the post as well. At the author's request it is now kept only on the Posts list, because the animation in the post opens on much the same picture. `readme.md` is again identical to its version of 28 December, and both HTML files are unchanged. The post is no longer a text-only card.
- **Checks.** `posts.test.mjs` requires a thumbnail for every post, and no image in this one. `check:posts` expects the post to open with its first paragraph, and two bundled PNG thumbnails on the Posts list. The homepage card is unchanged. With Node 24.22.2, `astro check`, all 36 Node tests, and the build and all nine output checks at both bases passed, run as separate parallel steps rather than through `npm run verify`.
- **Browser.** Headless Firefox at 1280px: the post in dark, and the Posts list in light; the list was also viewed in dark while the image still led the post. The still keeps its light-theme red in the dark theme. Chrome, Safari and real phones were not checked.
- No push or deployment was run.

### Authored post: a C++ program made from the Circus model — 31 December 2026

- **Source.** The author supplied `steam_boiler_control.html` (SHA-256 `2fc85e25…33b4`), a copy of the page in the Circus project, and asked for a post that says how the C++ program was made, the main idea, and how its behaviour is checked. `readme.md` was drafted from that project's documents, code and check results; the author has not yet reviewed its wording. In the page, at the author's request, the section “Make your own run” was removed: it had commands for the project's repository, which this site does not link to. The hash is now `dad7cd08…c7ee`. The folder name is kept as supplied.
- **Statements.** The post calls the result a refinement argument with machine-checked steps, not a proof, and says which parts are only tested. The Timer and sensor code in it is shortened from the program. It says that the code is not generated from the model and does not say who or what wrote it.
- **Record.** `steam-boiler-circus-to-cpp`, without maths, figures, resources or origin note. It is the newest post, so it leads the Posts list and is the homepage "Latest post". The Circus model checking project page links to it. No news note was added.
- **Thumbnail.** `steam-boiler-message-9.png` (1848×1134, 208 KB, SHA-256 `c65b9c0a…366e`), captured from the page in headless Firefox at twice its size, in the light theme with reduced motion, and cropped to the plant, the message and the report. It is not shown in the post, because the embedded page opens on much the same picture.
- **Checks.** In `posts.test.mjs`, the test of the published copy and its Barlow fonts is now a function that both steam boiler posts use. The new test also compares the number of runs with the page, the thumbnail's moment with the recorded report, and the Timer table with the rule in the text. `check:posts` expects ten posts, an embedded page on two of them, three bundled PNG thumbnails on the Posts list, and a homepage card with the new still. The sitemap has 41 pages. With Node 24.22.2, `npm run verify` passed at both bases, with 37 Node tests.
- **Browser.** Headless Firefox: the post at 1100px in light and dark and at 340px and 400px in light, the Posts list and the homepage card at 1280px in light. The embedded page follows the dark theme. Before it was supplied, every run, message and control of the page was used at 400px, 700px and 1240px without sideways scrolling or script errors. Chrome, Safari and real phones were not checked.
- No push or deployment was run.
