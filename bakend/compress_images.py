from pathlib import Path
from PIL import Image

src = Path("media/solar_systems")
out = Path("compressed")
out.mkdir(exist_ok=True)

for p in src.glob("*.png"):
    img = Image.open(p).convert("RGB")
    img.thumbnail((1000, 1000))
    img.save(out / (p.stem + ".jpg"), "JPEG", quality=80, optimize=True)
    print(p.name, "done")