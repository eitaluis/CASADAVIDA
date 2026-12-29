"""Pack checked-in Vinish CC BY4 and Kenney CC0 sprites into runtime atlas."""
from pathlib import Path
from PIL import Image
import base64
import io
root = Path(__file__).resolve().parents[1] / 'assets' / 'vfx'
base = root / 'impact-particles'
atlas = Image.new('RGBA', (512, 256))
names = ['spark', 'star_flare', 'smoke_wisp', 'rock_chunk', 'soft_puff', 'shard']
images = [Image.open(base / f'vinish-{n}.png') for n in names]
images += [Image.open(io.BytesIO(base64.b64decode((root / n).read_text()))) for n in ['kenney-spark-07.png.b64', 'kenney-smoke-03.png.b64']]
for k, im in enumerate(images):
    im = im.convert('RGBA')
    im.thumbnail((120, 120), Image.Resampling.LANCZOS)
    atlas.paste(im, ((k % 4) * 128 + 4, (k // 4) * 128 + 4))
atlas.save(base / 'particles-atlas.webp', lossless=True)
