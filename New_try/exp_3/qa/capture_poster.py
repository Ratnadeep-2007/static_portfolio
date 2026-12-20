from functools import partial
from http.server import ThreadingHTTPServer
from io import BytesIO
from threading import Thread

from PIL import Image
from playwright.sync_api import expect, sync_playwright

from check_site import EDGE, ROOT, QuietHandler


with ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=ROOT)) as server:
    Thread(target=server.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as driver:
            browser = driver.chromium.launch(
                executable_path=str(EDGE) if EDGE.exists() else None,
                args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
            )
            page = browser.new_page(viewport={'width': 1440, 'height': 960}, device_scale_factor=2)
            page.goto(f'http://127.0.0.1:{server.server_port}/')
            expect(page.locator('[data-stage]')).to_have_attribute('data-renderer', 'webgl', timeout=15000)
            page.wait_for_timeout(1200)
            page.add_style_tag(
                content=(
                    'html,body,.stage{background:transparent!important;border-color:transparent!important;box-shadow:none!important}'
                    '.stage-hud{visibility:hidden!important}'
                )
            )
            pixels = page.locator('.stage canvas').screenshot(omit_background=True)
            poster = Image.open(BytesIO(pixels)).resize((1200, 580), Image.Resampling.LANCZOS)
            if poster.getchannel('A').getextrema() != (0, 255):
                raise RuntimeError('Poster capture did not include transparent background + opaque 3D model')
            poster.save(ROOT / 'assets' / 'hero-poster.webp', quality=91, method=6)
            print('Captured hero-poster.webp:', poster.size)
            browser.close()
    finally:
        server.shutdown()
