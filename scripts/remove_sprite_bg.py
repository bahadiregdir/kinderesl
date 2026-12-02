import os
from collections import deque
from PIL import Image

SPRITES = [
    "trophy.png",
    "mascot-red.png",
    "mascot-blue.png",
    "rocket-red.png",
    "rocket-blue.png",
    "car-red.png",
    "car-blue.png",
    "finish-flag.png",
    "moon.png",
]

ASSETS_DIR = os.path.join(
    os.getcwd(), "public", "games", "split-screen-race", "assets"
)

def is_near_white(r, g, b, thresh=235):
    return r >= thresh and g >= thresh and b >= thresh

def make_transparent(img_path):
    im = Image.open(img_path).convert("RGBA")
    w, h = im.size
    px = im.load()

    visited = bytearray(w * h)
    q = deque()

    # Seed from all border pixels that are near-white
    for x in range(w):
        for y in (0, h - 1):
            r, g, b, a = px[x, y]
            if is_near_white(r, g, b):
                idx = y * w + x
                if not visited[idx]:
                    visited[idx] = 1
                    q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            r, g, b, a = px[x, y]
            if is_near_white(r, g, b):
                idx = y * w + x
                if not visited[idx]:
                    visited[idx] = 1
                    q.append((x, y))

    while q:
        cx, cy = q.popleft()
        px[cx, cy] = (255, 255, 255, 0)
        for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                nidx = ny * w + nx
                if not visited[nidx]:
                    r, g, b, a = px[nx, ny]
                    if is_near_white(r, g, b, 228):
                        visited[nidx] = 1
                        q.append((nx, ny))

    # Trim transparent margins cleanly
    bbox = im.getbbox()
    if bbox:
        im = im.crop(bbox)

    im.save(img_path, "PNG")
    print(f"✓ Transparent PNG saved: {os.path.basename(img_path)} ({im.size[0]}x{im.size[1]})")

for name in SPRITES:
    p = os.path.join(ASSETS_DIR, name)
    if os.path.exists(p):
        make_transparent(p)
