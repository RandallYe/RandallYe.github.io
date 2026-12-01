"""Generate the favicon set and the link-preview (Open Graph) card.

Run from the repository root: python3 scripts/make-site-images.py
Outputs (committed): public/favicon.ico, public/apple-touch-icon.png, public/social-card.png,
and small derivatives of the 3.4 MB original portrait: public/pics/me-avatar-{96,144}.jpg
(square face crop for the 48 px header at 2x/3x) and public/pics/me-portrait-480.jpg.
public/favicon.svg is hand-written and uses the same colours.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / 'public'
FONTS = Path('/usr/share/fonts/truetype/noto')
# Light-theme tokens from src/styles/global.css.
PAPER, INK, MUTED, ACCENT, ACCENT_LIGHT = '#f6f8f7', '#172d3a', '#53646c', '#17675e', '#e7efeb'


def font(name, size):
    return ImageFont.truetype(str(FONTS / name), size)


def monogram(size):
    """Rounded accent square with a white "KY" monogram."""
    scale = 4  # draw large, then downsample for smooth edges
    big = size * scale
    image = Image.new('RGBA', (big, big), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    draw.rounded_rectangle((0, 0, big - 1, big - 1), radius=big * 0.22, fill=ACCENT)
    text_font = font('NotoSans-Bold.ttf', int(big * 0.46))
    draw.text((big / 2, big / 2), 'KY', font=text_font, fill='white', anchor='mm')
    return image.resize((size, size), Image.LANCZOS)


FACE_SQUARE = (495, 743, 2890, 3138)  # square crop around the face in pics/me.jpg (3303x4722)


def portrait_derivatives():
    original = Image.open(PUBLIC / 'pics/me.jpg').convert('RGB')
    face = original.crop(FACE_SQUARE)
    for size in (96, 144):
        face.resize((size, size), Image.LANCZOS).save(PUBLIC / f'pics/me-avatar-{size}.jpg', quality=85, optimize=True, progressive=True)
    width = 480
    original.resize((width, round(original.height * width / original.width)), Image.LANCZOS).save(
        PUBLIC / 'pics/me-portrait-480.jpg', quality=82, optimize=True, progressive=True)


def social_card():
    width, height = 1200, 630
    card = Image.new('RGB', (width, height), PAPER)
    draw = ImageDraw.Draw(card)
    draw.rectangle((0, 0, 16, height), fill=ACCENT)

    # Portrait: square crop around the face, masked to a circle.
    portrait = Image.open(PUBLIC / 'pics/me.jpg').convert('RGB').crop(FACE_SQUARE)
    diameter = 360
    portrait = portrait.resize((diameter, diameter), Image.LANCZOS)
    mask = Image.new('L', (diameter * 4, diameter * 4), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, diameter * 4 - 1, diameter * 4 - 1), fill=255)
    mask = mask.resize((diameter, diameter), Image.LANCZOS)
    left, top = width - diameter - 80, (height - diameter) // 2
    draw.ellipse((left - 10, top - 10, left + diameter + 10, top + diameter + 10), fill=ACCENT_LIGHT)
    card.paste(portrait, (left, top), mask)

    x = 90
    draw.text((x, 150), 'FORMAL METHODS · RESEARCH & ENGINEERING', font=font('NotoSans-Bold.ttf', 24), fill=ACCENT)
    draw.text((x, 200), 'Kangfeng', font=font('NotoSans-Bold.ttf', 76), fill=INK)
    draw.text((x, 290), '(Randall) Ye', font=font('NotoSans-Bold.ttf', 76), fill=INK)
    draw.text((x, 400), 'Formal methods, from foundations to tools', font=font('NotoSans-Regular.ttf', 28), fill=MUTED)
    draw.text((x, 500), 'randallye.github.io', font=font('NotoSansMono-Regular.ttf', 26), fill=ACCENT)
    return card


if __name__ == '__main__':
    monogram(180).convert('RGB').save(PUBLIC / 'apple-touch-icon.png', optimize=True)
    monogram(64).save(PUBLIC / 'favicon.ico', sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])
    social_card().save(PUBLIC / 'social-card.png', optimize=True)
    portrait_derivatives()
    print('Wrote favicon.ico, apple-touch-icon.png, social-card.png and portrait derivatives')
