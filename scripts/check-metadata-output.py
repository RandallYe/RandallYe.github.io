"""Verify built scholarly/search metadata: sitemap, robots, icons, link previews and Person data."""
from pathlib import Path
import json
import os
import re

ROOT = Path(__file__).resolve().parents[1] / 'dist'
BASE = '/' + os.environ.get('ASTRO_BASE', '/').strip('/')
BASE = BASE.rstrip('/') + '/'
SITE = 'https://randallye.github.io'
ORCID = 'https://orcid.org/0000-0003-2460-7926'

for name in ('favicon.ico', 'favicon.svg', 'apple-touch-icon.png', 'social-card.png', 'robots.txt', 'sitemap.xml'):
    assert (ROOT / name).is_file(), name

robots = (ROOT / 'robots.txt').read_text()
assert f'Sitemap: {SITE}{BASE}sitemap.xml' in robots, robots

locs = re.findall(r'<loc>([^<]+)</loc>', (ROOT / 'sitemap.xml').read_text())
assert len(locs) == 34, len(locs)
assert f'{SITE}{BASE}' in locs and f'{SITE}{BASE}publications/' in locs
for loc in locs:
    assert loc.startswith(SITE + BASE), loc
    page = ROOT / loc[len(SITE + BASE):] / 'index.html'
    html = page.read_text()
    assert 'http-equiv="refresh"' not in html and 'noindex' not in html, loc
    # Every listed page carries an absolute link-preview image and the icon set.
    assert f'<meta property="og:image" content="{SITE}{BASE}social-card.png">' in html, loc
    assert f'<link rel="icon" href="{BASE}favicon.svg" type="image/svg+xml">' in html, loc

alias = next((ROOT / 'old_entry').rglob('index.html')).read_text()
assert '<meta name="robots" content="noindex">' in alias

home = (ROOT / 'index.html').read_text()
head = home.split('</head>', 1)[0]
person = json.loads(re.search(r'<script type="application/ld\+json"[^>]*>(.*?)</script>', head, re.S).group(1))
assert person['@type'] == 'Person' and person['identifier']['value'] == '0000-0003-2460-7926'
assert person['url'] == f'{SITE}{BASE}' and ORCID in person['sameAs']
assert f'href="{ORCID}" rel="me"' in home
assert f'href="{ORCID}" rel="me">ORCID</a>' in (ROOT / 'about/index.html').read_text()

# Header portrait: a small derivative, never the 3.4 MB original.
header = re.search(r'<img class="header-portrait"[^>]*>', home).group()
assert 'me-avatar-96.jpg' in header and 'pics/me.jpg' not in header, header
assert (ROOT / 'pics/me-avatar-96.jpg').stat().st_size < 20_000
assert 'pics/me.jpg' not in home and 'pics/me.jpg' not in (ROOT / 'talks/index.html').read_text()

# Current role and ongoing work: IOG, with the CSP mechanisation as the lead entry.
nav = re.search(r'<nav id="main-nav"[\s\S]*?</nav>', home).group()
assert nav.count('<a') == 8 and '>Ongoing work</a>' in nav
assert 'href="https://iog.io/"' in home and 'iohk.io' not in home and person['worksFor']['name'] == 'IOG'
ongoing = home[home.index('id="ongoing-work"'):]
assert ongoing.index('csp-agda-interaction-trees/') < ongoing.index('cardano-network-csp/'), 'CSP mechanisation must lead'

print(f'Metadata checks passed at {BASE}: {len(locs)} sitemap pages, robots, icons, link previews, ORCID and Person data, small header portrait, IOG role and ongoing-work lead.')
