"""Verify selected posts, original figures, internal anchors and server-rendered maths."""
from pathlib import Path
from html.parser import HTMLParser
import os
from urllib.parse import urljoin

ROOT = Path(__file__).resolve().parents[1] / 'dist'
BASE = '/' + os.environ.get('ASTRO_BASE', '/').strip('/')
BASE = BASE.rstrip('/') + '/'

class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.math = 0
        self.images = []
        self.figures = []
        self.ids = []
        self.links = []
        self.feed(path.read_text())
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'math': self.math += 1
        if 'id' in attrs: self.ids.append(attrs['id'])
        if tag == 'svg' and 'themed-figure' in attrs.get('class', '').split(): self.figures.append(attrs)
        if tag == 'img' and ('/old_entry/post/' in attrs.get('src', '') or '/posts/SEFM_DataMod/' in attrs.get('src', '') or '/posts/formal_AI_workflow/' in attrs.get('src', '')): self.images.append(attrs)
        if tag == 'a': self.links.append(attrs.get('href', ''))

index = ROOT / 'posts/index.html'
assert index.is_file()
listing = Page(index)
assert len(listing.images) == 3 and len(listing.figures) == 1, 'expected one thumbnail per post, the SVG one inlined'
assert all(image.get('alt') and image.get('src', '').startswith(BASE) for image in listing.images)
assert listing.figures[0].get('role') == 'img' and listing.figures[0].get('aria-label', '').startswith('Figure 1. ')
assert not any('/posts/formal_AI_workflow/' in image.get('src', '') for image in listing.images)
for slug in ['temporal-logic', 'steady-state-probabilities', 'sefm-datamod-report', 'ai-formal-software-engineering']:
    assert BASE + f'posts/{slug}/' in listing.links
    path = ROOT / f'posts/{slug}/index.html'
    page = Page(path)
    assert (page.images or page.figures) and all(image.get('alt') for image in page.images)
    assert len(page.ids) == len(set(page.ids)), f'{slug}: duplicate IDs'
    if slug == 'sefm-datamod-report':
        assert len(page.images) == 6
        assert all(image['src'].startswith(BASE + 'posts/SEFM_DataMod/') for image in page.images)
        assert 'https://arxiv.org/abs/2410.00676' in page.links
        assert 'https://arxiv.org/abs/2411.03943' in page.links
    elif slug == 'temporal-logic':
        assert all(image['src'].startswith(BASE + 'old_entry/') for image in page.images)
    elif slug == 'ai-formal-software-engineering':
        # Figures are inlined so they follow the theme toggle; none remain as <img>.
        assert not any('/posts/formal_AI_workflow/' in image.get('src', '') for image in page.images)
        assert [figure.get('aria-label', '')[:10] for figure in page.figures] == [f'Figure {n}. ' for n in range(1, 8)]
        assert all(figure.get('role') == 'img' and figure.get('viewbox') for figure in page.figures)
        assert path.read_text().count('<figcaption>Figure ') == 7
        assert page.math == 8, page.math
        text = path.read_text()
        assert '1 December 2026' in text and 'Date to be confirmed' not in text and 'Working notes — technical review' not in text and 'katex-error' not in text
        assert 'https://github.com/input-output-hk/csp-ptree-agda' in page.links
        assert 'https://doi.org/10.1145/2699417' not in page.links and 'https://arxiv.org/abs/2404.16075' not in page.links
        reading = path.read_text().split('id="further-reading"', 1)[1].split('<hr>', 1)[0]
        routes = ['research-projects/', 'research-projects/csp-agda-interaction-trees/', 'research-projects/cardano-network-csp/', 'research-projects/cardano-trace-verifier/', 'research-projects/cardano-connection-manager/']
        assert [f'href="{BASE}{route}"' in reading for route in routes] == [True] * 5, 'further reading should link to Ongoing work at the configured base'
        assert all((ROOT / route / 'index.html').is_file() for route in routes)
        assert 'github.com' not in reading
    if slug == 'steady-state-probabilities':
        assert page.math > 50, page.math
        assert 'Working notes — technical review' in path.read_text()
        assert 'katex-error' not in path.read_text()
    elif slug == 'temporal-logic':
        assert page.math == 0
        assert 'https://plato.stanford.edu/entries/logic-temporal/' in page.links
for excluded in ['quantum-superposition', 'stochastic', 'bdi-model', 'robosoft-evolving-robot', 'robosoft-testing-robotic-systems']:
    assert not (ROOT / f'posts/{excluded}/index.html').exists()
assert BASE + 'posts/sefm-datamod-report/' in listing.links
alias = ROOT / 'Posts/SEFM_DataMod/cheddar_updates.html'
assert alias.exists()
redirect_page = Page(alias)
redirect = next((href for href in redirect_page.links if 'sefm-datamod-report' in href), None)
assert redirect and urljoin(BASE + 'Posts/SEFM_DataMod/cheddar_updates.html', redirect) == BASE + 'posts/sefm-datamod-report/'
latest = BASE + 'posts/ai-formal-software-engineering/'
home = Page(ROOT / 'index.html')
assert latest in home.links and BASE + 'posts/' in home.links, 'home page should feature the latest post'
assert len(home.figures) == 1 and home.figures[0].get('aria-label') == 'Figure 1. From current strands to continuous assurance'
assert len(home.ids) == len(set(home.ids)), 'home: duplicate IDs'
assert latest in Page(ROOT / 'news/index.html').links
for project in ['csp-agda-interaction-trees', 'cardano-network-csp', 'cardano-trace-verifier', 'cardano-connection-manager']:
    assert latest in Page(ROOT / f'research-projects/{project}/index.html').links, project
print(f'Post output checks passed at {BASE}: four posts, inline theme-aware SVG figures and thumbnails, latest-post home feature, Ongoing work further reading, news and ongoing-work links, original figures/references, native MathML and archive exclusions.')
