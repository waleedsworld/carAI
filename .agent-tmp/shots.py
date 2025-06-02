import os
from playwright.sync_api import sync_playwright

EXE = os.path.expanduser(
    "~/Library/Caches/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-mac-arm64/chrome-headless-shell"
)
OUT = "/Volumes/moodular/waleed_codes/work/carAI/docs/media"
os.makedirs(OUT, exist_ok=True)
BASE = "http://127.0.0.1:4548"

shots = [
    ("home-desktop.png", "/", 1366, 900, False),
    ("snap-ai-desktop.png", "/snap-ai", 1366, 900, False),
    ("search-desktop.png", "/search", 1366, 900, False),
    ("home-mobile.png", "/", 390, 844, True),
]

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=EXE)
    for name, path, w, h, mobile in shots:
        pg = b.new_page(viewport={"width": w, "height": h},
                        device_scale_factor=2, is_mobile=mobile)
        try:
            pg.goto(BASE + path, wait_until="networkidle", timeout=45000)
        except Exception as e:
            print("nav warn", path, e)
            pg.goto(BASE + path, wait_until="load", timeout=45000)
        pg.wait_for_timeout(3500)
        pg.screenshot(path=os.path.join(OUT, name))
        print("saved", name)
        pg.close()
    b.close()
print("done")
