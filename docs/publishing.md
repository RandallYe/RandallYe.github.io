# Building and publishing

How a change gets from this checkout to https://randallye.github.io/.

## What is generated, not edited

- **Posts.** Markdown in `posts/<theme>/` is compiled into `src/data/posts.json` by `scripts/migrate-markdown-post.mjs`. The site reads the JSON, so editing a post's Markdown and rebuilding without the migration leaves the page unchanged. Never hand-edit the JSON.
- **Other records.** Publications, talks, news, posts and projects each have a generator under `scripts/`; `pretest`, `prebuild` and `predev` regenerate news only. If a source record changed, rerun its generator before building. `docs/progress.md` names the command for each migration.
- **Output.** `dist/` and `.astro/` are generated and git-ignored; never edit or commit them.

## Compile and preview locally

```sh
cd /home/rye/workspace/my_home_page/astro-redesign

# Only when a post's Markdown changed:
node scripts/migrate-markdown-post.mjs

npm run verify                 # check, tests, both bases, output and link checks
npm run build                  # writes dist/
npm run preview                # http://127.0.0.1:4321/
```

`npm run dev` serves the same records; it does not re-read a post's Markdown, so run the migration first.

## Add a new post

1. Put the Markdown, and any SVG or PNG figures, in `posts/<theme>/`. Reference a figure by bare filename (`![alt](fig.png)`, not `./fig.png`). SVGs are inlined and follow the theme; PNGs are bundled as hashed assets and keep their own colours. It must open with a plain `# Title` and then an italic one-line standfirst, which becomes the page summary.
2. Add an entry to `MARKDOWN_POSTS` in `scripts/migrate-markdown-post.mjs`: `id` (the URL slug), `dir`, `file`, `date`, `dateLabel`, `math` and `figures` (the exact number). `thumbnail` is optional; without one the post is listed as a text-only card. `animation` is optional too: it names a self-contained HTML page in the same folder that the post embeds with a relative `<iframe src>`, or only links to with a relative link (as the CircusMC locks post does, because its page is a long article). The migration writes a copy to `public/posts/<id>/` with its Google Fonts link replaced by local Barlow files, which must be in `public/posts/<id>/fonts/` with their licence (`ANIMATION_FONTS` lists them and their hashes), and fails if that link is missing or another remote URL remains; edit the source, never the copy. If the page carries its own fonts as `data:` URLs instead, set `embeddedFonts: true`: the copy is then byte-identical to the source in `posts/`, the migration fails if the page links to Google Fonts, has a font that is not embedded or names a remote URL, and the font licences go beside the copy in `public/posts/<id>/`. A reduced font counts as modified: if its licence reserves a font name, rename it in the CSS and in the font's own name records. Then run `node scripts/migrate-markdown-post.mjs`.
3. Update the checks that name the current posts, or `npm run verify` fails:
   - `scripts/posts.test.mjs`: the post ids, the order and a test for the new record;
   - `scripts/check-posts-output.py`: the slug list, listing thumbnails and order, unpublished folders, embedded frames, and the homepage "Latest post" card;
   - `scripts/check-metadata-output.py`: the sitemap page count.
4. Optionally announce it with a note in `src/content/news/`.

## Deploy

Production is built by GitHub Actions when `astro` is pushed to the `pages` remote (`git@github.com:RandallYe/RandallYe.github.io.git`):

```sh
cd /home/rye/workspace/my_home_page/astro-redesign

git fetch pages
git push pages redesign/astro:astro
```

What happens next, from `.github/workflows/deploy.yml`:

1. `npm ci`, then `npm run verify` — any failure stops the run, so nothing is published.
2. `configure-pages`, `upload-pages-artifact`, `deploy-pages`.
3. The new build appears at https://randallye.github.io/ once the run finishes, usually within a couple of minutes.

Check the run at https://github.com/RandallYe/RandallYe.github.io/actions, then load the changed page and confirm the edit is visible.

One-time GitHub settings, already in place: Pages source is GitHub Actions, and `astro` is allowed under Environments → github-pages → Deployment branches. The deploy job also has a repository guard, so pushes to `Ye_Homepage_Astro` (the `origin` mirror) never deploy.

The machine that pushes needs an SSH key registered with GitHub. This workspace's execution sandbox has none (`git fetch pages` fails with "Please make sure you have the correct access rights"), so run the push from your own terminal, or add the key to the environment first.

Production deployment requires the user's explicit approval; do not push to `pages` as an incidental part of local work.

## Rollback

Revert the offending commit and push again: the workflow rebuilds the previous content and deploys it. Re-running the last successful workflow from the Actions page restores that build for artifacts that still exist. Avoid force-pushing `astro`.

## Checklist after changing a post

- [ ] `node scripts/migrate-markdown-post.mjs` if the Markdown changed
- [ ] `npm run verify`
- [ ] open the page at `http://127.0.0.1:4321/` and confirm the change
- [ ] commit with a small imperative message
- [ ] `git push pages redesign/astro:astro`
- [ ] confirm the Actions run is green and the live page shows the change
