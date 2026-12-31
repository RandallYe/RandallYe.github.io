# Content inventory and migration map

Audit: 4 November 2026. Sources: https://randallye.github.io/ and https://github.com/RandallYe/RandallYe.github.io (master). See `live-site-audit.txt` for the rendered source inspected before implementation. This is an audit snapshot, not a byte-for-byte backup.

## Repository and preservation status

The supplied workspace initially contained only the guide and brief. The user subsequently supplied a clean clone at `/home/rye/workspace/RandallYe.github.io`. A local clone now lives in `astro-redesign/`, on `redesign/astro`, descended from upstream `master` at `4544eec`. The initial audit commit was brought across; original history and all 19 tracked legacy files remain unchanged. No upstream pushes or production changes occurred.

`docs/legacy-assets.json` records the paths, sizes and SHA-256 digests of all 17 original binary/static assets. They are copied byte-for-byte to `public/` at their original paths. `index.html` and `index.md` remain unchanged at the repository root. The original homepage is served at `/legacy/` with relative file URLs adjusted for Astro's base path; the original Markdown is downloadable at `/legacy/index.md`. `docs/legacy-links.json` records 37 original IDs and 175 href/src occurrences.

Upstream root observed: `index.html`, `index.md`, `CV/`, `pics/`, `SEFM2024/`, `Cheddar/Cheddar_20250715/`, `posts/SEFM_DataMod/`.

| Existing content | Destination / preservation policy |
| --- | --- |
| Name, biography, career, education, contacts | `/about/` and home; retain IOHK wording pending preference review |
| Probabilistic programming, Z/Circus, CSP, graphical notation, security research | `/research/`; source remains linked for detailed descriptions |
| Journal articles (5), conference papers (8), formal proofs (1), chapters (3), thesis (1), preprints (2) | `/publications/`, 20 records with source authors, venue, year and URL |
| News: general, papers, events | Selected dated home items; full archive migration pending Phase 3 |
| Talks, award, projects, academic activities, footnotes | Talks and About summaries; full detail and archive migration pending Phase 3 |
| Empty Showcases section | `/tools/` and security animation detail |
| `index.html` and legacy fragment identifiers | Original page retained at `/legacy/`; all 37 exact IDs inventoried |
| `/pics/me.jpg` | Existing portrait URL identified; preserved locally and reused in the hero |
| `/SEFM2024/SEFM2024_presentation.pdf` | Preserve exact path; preserved locally and linked through the configured base |
| `/Cheddar/Cheddar_20250715/CHEDDAR_York_P3.2_20250715.pdf` | Same policy |
| `/CV/`, other pictures and downloads | All 17 assets inventoried with checksums; CV is `CV/Academic_CV-Kangfeng_Ye.pdf` |
| `/Posts/SEFM_DataMod/cheddar_updates.html` | Historical mixed-case URL preserved as a static redirect to the migrated `/posts/sefm-datamod-report/` article; original report remains at `posts/SEFM_DataMod/SEFM_DataMod_2024.html` |

## Security demonstration resources

- Paper: https://doi.org/10.1007/978-3-031-77382-2_3 — linked on homepage and repository; DOI fetch unavailable through audit tool.
- Co-authors: K. Ye, R. Metere, P. Yadav; SEFM 2024, pp. 33–51.
- Video: https://www.youtube.com/watch?v=8FO6KT6EMqM — actual MWC2025 news destination found; playback/oEmbed could not be fetched. Clearly mark playback unverified, retain external watch fallback; no fabricated poster or transcript.
- Source: https://github.com/RandallYe/Animation_of_Security_Protocols — README inspected.
- Old model links `/tree/master/NSPK` and `/tree/master/Diffie_Hellman` could not be fetched. README gives current early-framework models under `User_Guided_Verification_Security/NSPKP/NSPK3/NSPK3.thy` and `User_Guided_Verification_Security/Diffie_Hellman/DH_v1/DH.thy`; both file pages inspected.
- README distinguishes early SEFM framework from newer generic framework. Do not attribute newer results to the 2024 paper.
- Running generated animators needs GHC; regenerating code needs patched Isabelle/UTP. Web UI uses Haskell/Yesod. No hosted interactive endpoint verified.

## Other reviewed sources

ProbURel: https://github.com/RandallYe/probabilistic_programming_utp/tree/main/probability/probabilistic_relations

Circus translator: https://github.com/RandallYe/Circus2ZCSP

Interaction trees: https://github.com/isabelle-utp/interaction-trees

QANAD: https://github.com/RandallYe/QANAD

Profile destinations from live site: https://github.com/RandallYe ; https://www.linkedin.com/in/randallye ; https://scholar.google.com/citations?hl=en&user=PbLkCR8AAAAJ ; https://dblp.org/pid/193/5774.html . Scholar returned 403; others remain recorded rather than asserted healthy.

## Release prerequisites

File-level inventory and asset preservation are complete. Still verify all outbound links, check archived equations in a browser, and verify video manually. No production cutover until these gaps and the user review are resolved.

## Expanded scope: historical old_entry export

The original inventory above covers only the latest GitHub homepage. On 4 November 2026 the user identified `/home/rye/workspace/web/old_entry` as an additional source and confirmed that GitHub is authoritative for current facts. The old export contains substantial missing authored material, including seven blogs and local research recordings. See `old-entry-analysis.md`, `old-entry-inventory.json` and `old-entry-merge-map.md`; the remaining roadmap is now `homepage-plan-v2.md`. These resources were initially inventoried without copying; the preservation update below records the selected binaries now recovered into this repository. Earlier statements of complete preservation apply to the 17 latest-site assets only.

### Preservation and first migration update

Selected historical resources are now preserved: `docs/old-entry-assets.json` records 81 original resources plus one approved genuine preview, with hashes and source-page dependencies. `docs/canonical-content-map.json` links historic publication versions to the 20 existing current works. `/tools/probabilistic-relations/` and its new-host old_entry redirect are implemented; the other archived content pages remain planned. Source directories and the original latest-site HTML/Markdown are unchanged. Recovered bytes and working page routes are distinct from browser/playback verification.

The other three recovered research showcase pages and corresponding new-host old_entry redirects are now implemented: `/tools/robochart-prism/`, `/tools/robochart-chemical-detector/`, `/tools/robochart-patrol-robot/`. Their original videos and figures are linked to existing canonical publications. The resource manifest now contains 87 assets, including six deliberately selected genuine image derivatives. Blogs and other historical pages are still pending; video/browser acceptance is separate from content migration.

`showcase/engineer_lfr/` is now migrated to `/tools/line-following-robot/`, with all three original videos, recovered figures and controller ZIP. It remains an explicitly dated engineering case study with no claim that planned formal verification was completed. Its missing physical-model image is still missing. The asset manifest now includes 91 preserved files.

### Selected blog migration

Per the user's revised scope, only `post/temporal-logic/index.html` and `post/steady_state_probabilities/index.html` are migrated, to `/posts/temporal-logic/` and `/posts/steady-state-probabilities/`. Full text, original dates, references and three original figures are retained. `src/data/posts.json` records source hashes; `scripts/migrate-selected-posts.py` reproduces extraction from the read-only archive. KaTeX renders equations to native MathML at build time. Known scientific issues remain visibly flagged in the historical notes. All other authored blog pages remain out of scope, overriding the earlier seven-post recommendation.

A new post authored for this site, `posts/formal_AI_workflow/ai-formal-software-engineering.md`, is published at `/posts/ai-formal-software-engineering/`. The source folder is not published: `scripts/migrate-markdown-post.mjs` regenerates the record, and the seven SVG figures are inlined from `posts/` at build time. The source has no date; the author confirmed 1 December 2026. It is announced in news and linked from the related ongoing-work entries and the homepage.

A second authored post, `/posts/qanad-review-timeline/`, is an edited copy of `ActivityDiagram2PRISM_manuscript/qanad-review-timeline.md` (original SHA-256 `7506be5f313743b12439dff10cc84111a00ee4f8630b87fea7786aeefbcf6df4`). The guest editor's name, reviewer numbers and close paraphrase of editor correspondence were removed at the author's request. The original's path and hash and a note of the edits are recorded in the post record's `origin` field. Its framework figure, `posts/qanad_review_timeline/detailed_framework.svg`, is the committed source; it was converted from the author's draw.io PDF export, which is not retained.

A third authored post, `posts/Iterated_analysis_of_code_with_formal/formal-analysis-loop.md`, is published at `/posts/formal-analysis-loop/` (10 December 2026). It is the author's own revision of the formal-analysis-loop note: six stages from pinning upstream code to rechecking after review, two LeiosFetch rounds and the change between them, the division of work between the author, the AI stages and the mechanical checks, and the current status of each finding. It is accompanied by the author's two diagrams, `formal-analysis-loop-ring.svg` and `formal-analysis-loop-rounds-layers.svg`; the ring also serves as the Post thumbnail and homepage "Latest post" image. Their dusk/plum palette is fixed by design, so the record sets `fixedPalette: true` and the rendered figures keep their authored colours in both site themes instead of using the shared recolouring palette. The earlier HTML explainer and its redrawn SVGs (`posts/Formal_Analysis_loop.html`, `posts/formal_analysis_loop/`) were withdrawn and deleted.

A fourth authored post, `posts/Unified_formal_framework_for_blockchain/bridge_gaps_from_theoretical_blockchain_consensus_papers_to_product_implementations.md`, is published at `/posts/unified-formal-framework-for-blockchain/` (17 December 2026). It sets out the author's seven-pillar vision for connecting consensus papers to production implementations and places the current IOG work in it. The author's Markdown is kept as supplied, with an italic standfirst added for the page summary. The author's framework diagram, `framework.png` (1500×820, SHA-256 `3d82e289…f8ae`), leads the post and is its thumbnail; it is bundled as a hashed asset under `_astro/`, so the source folder is still not published. The text diagram in a code block is kept as well.

A fifth authored post, `posts/202612-CircusMC_steam_boilder_animation/readme.md`, is published at `/posts/steam-boiler-circus-animation/` (28 December 2026). It presents one recorded run of a steam boiler control program specified in Circus. The author's Markdown is kept as supplied, with an italic standfirst added for the page summary and, at the author's request, a link to the ongoing Circus model checking project, whose page links back. It embeds the author's animation, `steam_boiler_story.html` (SHA-256 `2f3c22bd…725a`; `ad37249c…c13c` as first supplied, before its references to an unpublished list of deviations were removed at the author's request). The published copy, `public/posts/steam-boiler-circus-animation/steam_boiler_story.html`, is generated from it with the Google Fonts link replaced by local fonts: five unmodified Barlow and Barlow Condensed files (latin subset, 110 KB) from `@fontsource/barlow` and `@fontsource/barlow-condensed` 6.0.1, kept in `fonts/` beside it with their SIL Open Font License 1.1 text. Their SHA-256 hashes are in `ANIMATION_FONTS` in `scripts/migrate-markdown-post.mjs`. Its thumbnail on the Posts list, `steam-boiler-cycle-8.png` (1909×868, SHA-256 `68503a13…f9bb`), was added on 29 December 2026 at the author's request. It is a still captured from the published animation at the start of cycle 8, cropped to the boiler and the four processes; the post itself does not show it.

A sixth authored post, `posts/202612-CircusMC_lock_demo/readme.md`, is published at `/posts/circusmc-three-locks/` (28 December 2026). It introduces the author's interactive page, `circusmc-three-locks.html` (SHA-256 `749b1c6e…4175`; `7cbc2895…b415` as first supplied, before the author approved a new name for one embedded font and a link back to the post), which follows CircusMC's animator, model checker, graph export and refinement checker on small locks. The post links to the page rather than embedding it. The published copy, `public/posts/circusmc-three-locks/circusmc-three-locks.html`, is byte-identical to the source; its fonts, a subset of Literata and CircusMC Mono, a renamed subset of IBM Plex Mono, are embedded in the page, and their SIL Open Font License 1.1 texts, from the `google/fonts` repository, are kept beside it. The picture `four-tools.svg` (SHA-256 `956f1831…b025`) leads the post, is its thumbnail and follows the site theme. It was assembled during integration from the four overview drawings of the author's interactive page, in the layout of the author's `four-tools.png` (1983×703, SHA-256 `60bd27ce…62f8`), which has a fixed white background and is kept with the drafts. The author's longer Markdown version, its ten images and the page as first supplied are not published and are kept outside this repository, in `my_home_page/drafts/202612-CircusMC_lock_demo/`.

A seventh authored post, `posts/20261231-CircusMC_steam_boilder_control/readme.md`, is published at `/posts/steam-boiler-circus-to-cpp/` (31 December 2026). It explains how a C++ program was made from the Circus model of the steam boiler control program, and how its behaviour is checked against the model. It embeds the author's page `steam_boiler_control.html` (SHA-256 `dad7cd08…c7ee`; `2fc85e25…33b4` as supplied, before its section with commands was removed at the author's request), eleven recorded runs of the program with a simulated boiler. The published copy, `public/posts/steam-boiler-circus-to-cpp/steam_boiler_control.html`, is generated from it with the Google Fonts link replaced by the same five local Barlow files as for the animation post, kept in `fonts/` beside it with their SIL Open Font License 1.1 text. Its thumbnail, `steam-boiler-message-9.png` (1848×1134, SHA-256 `c65b9c0a…366e`), is a still from the page: message 9 of the run in which pump 3 is blocked. The post links to the animation post and to the Circus model checking project, whose page links back.
