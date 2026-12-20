import argparse
from functools import partial
from http.server import ThreadingHTTPServer
from io import BytesIO
from threading import Thread

from PIL import Image, ImageOps
from playwright.sync_api import expect, sync_playwright

from check_experiments import EDGE, ROOT, QuietHandler


def capture(poster_only):
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=ROOT)) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        base = f'http://127.0.0.1:{server.server_port}/'
        try:
            with sync_playwright() as driver:
                browser = driver.chromium.launch(
                    executable_path=str(EDGE) if EDGE.exists() else None,
                    args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
                )
                if poster_only:
                    page = browser.new_page(viewport={'width': 1440, 'height': 900}, device_scale_factor=2)
                    page.goto(base + 'exp_2/')
                    expect(page.locator('[data-model]')).to_have_attribute('data-renderer', 'webgl')
                    page.wait_for_timeout(900)
                    page.add_style_tag(content='html,body,.measure{background:transparent!important;border-color:transparent!important}'
                                       '.measure-frame,.measure-header,.measure-footer{visibility:hidden!important}')
                    screenshot = page.locator('.measure canvas').screenshot(omit_background=True)
                    poster = Image.open(BytesIO(screenshot)).convert('RGBA').resize((840, 608), Image.Resampling.LANCZOS)
                    assert poster.getchannel('A').getextrema() == (0, 255), 'Empty inspection model capture'
                    poster.save(ROOT / 'exp_2' / 'assets' / 'inspection.webp', quality=90, method=6)
                else:
                    previews = ROOT / 'previews'
                    previews.mkdir(exist_ok=True)
                    for name in ('exp_1', 'exp_2', 'exp_3'):
                        page = browser.new_page(viewport={'width': 1440, 'height': 900})
                        page.goto(base + name + '/')
                        page.evaluate('document.fonts.ready')
                        expect(page.locator('[data-model], [data-stage]')).to_have_attribute('data-renderer', 'webgl')
                        page.wait_for_timeout(1100)
                        screenshot = Image.open(BytesIO(page.screenshot()))
                        ImageOps.fit(screenshot, (640, 400), centering=(.5, 0)).save(previews / f'{name}.webp', quality=86, method=6)
                        page.close()
                browser.close()
        finally:
            server.shutdown()


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--poster-only', action='store_true')
    capture(parser.parse_args().poster_only)
