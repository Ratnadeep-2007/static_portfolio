from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re
from threading import Thread
from urllib.parse import quote

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[1]
EDGE = Path(r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe')


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


def check():
    # Serve from New_try/ parent (static_port) or New_try to verify subpath routing
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=ROOT.parent.parent)) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        url = f'http://127.0.0.1:{server.server_port}/{quote(ROOT.parent.name)}/{quote(ROOT.name)}/'
        with sync_playwright() as driver:
            browser = driver.chromium.launch(
                executable_path=str(EDGE) if EDGE.exists() else None,
                args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
            )
            desktop = browser.new_context(
                viewport={'width': 1440, 'height': 1000},
                permissions=['clipboard-read', 'clipboard-write'],
            )
            page = desktop.new_page()
            errors = []
            page.on('pageerror', lambda err: errors.append(str(err)))
            page.on('response', lambda res: errors.append(f'{res.status} {res.url}') if res.status >= 400 else None)

            assert page.goto(url).ok, 'Entry point failed under subpath'
            expect(page.get_by_role('heading', name='Ratnadeep Patil.')).to_be_visible()

            # Skip link keyboard test
            page.locator('body').focus()
            page.keyboard.press('Tab')
            expect(page.get_by_role('link', name='Skip to content')).to_be_focused()
            page.keyboard.press('Enter')
            expect(page).to_have_url(url + '#main')

            page.goto(url)
            scene = page.locator('[data-stage]')
            expect(scene).to_have_attribute('data-renderer', 'webgl', timeout=15000)
            expect(page.get_by_role('button', name='Expand formation')).to_be_visible()
            page.locator('.portrait-frame img').evaluate("img => { img.loading = 'eager'; return img.decode(); }")
            page.wait_for_timeout(1000)
            page.screenshot(path=str(ROOT / 'qa' / 'desktop.png'), full_page=True)

            # Test scroll reaction
            page.wait_for_timeout(3100)
            before = scene.locator('canvas').screenshot()
            page.evaluate("window.scrollTo({ top: 320, behavior: 'instant' })")
            page.wait_for_timeout(600)
            assert scene.locator('canvas').screenshot() != before, 'Scroll did not change 3D rendering'

            # Test Expand formation toggle + node focus button
            page.evaluate("window.scrollTo({ top: 0, behavior: 'instant' })")
            page.wait_for_timeout(300)
            before_expand = scene.locator('canvas').screenshot()
            page.get_by_role('button', name='Expand formation').click()
            expect(page.get_by_role('button', name='Gather formation')).to_have_attribute('aria-pressed', 'true')
            page.wait_for_timeout(650)
            assert scene.locator('canvas').screenshot() != before_expand, 'Expand button did not change 3D rendering'

            page.get_by_role('button', name='02 Synora').click()
            expect(page.get_by_role('button', name='02 Synora')).to_have_attribute('aria-pressed', 'true')
            expect(page.locator('[data-readout]')).to_contain_text('Synora')

            # Anchor nav + details + PDF + clipboard
            page.get_by_role('link', name='Explore postcards').click()
            expect(page).to_have_url(url + '#work')
            expect(page.get_by_role('navigation').get_by_role('link', name='Work')).to_have_attribute('aria-current', 'location')

            page.locator('#olyder summary').click()
            expect(page.locator('#olyder details')).to_have_attribute('open', '')

            assert page.request.get(url + 'assets/resume.pdf').headers['content-type'] == 'application/pdf'

            page.get_by_role('button', name='Copy email').click()
            expect(page.get_by_role('status')).to_have_text('Email copied.')
            assert '@' in page.evaluate('navigator.clipboard.readText()')
            assert not errors, errors

            # Reduced motion check
            page.goto(url)
            expect(scene).to_have_attribute('data-renderer', 'webgl')
            page.emulate_media(reduced_motion='reduce')
            expect(scene).to_have_attribute('data-renderer', 'poster')
            expect(page.get_by_role('button', name='Expand formation')).to_have_count(0)
            desktop.close()

            # Responsive widths (reduced-motion poster check + zero overflow)
            for width in (320, 370, 390, 650, 651, 768, 1024):
                mobile = browser.new_page(
                    viewport={'width': width, 'height': 900},
                    reduced_motion='reduce',
                    is_mobile=True,
                    has_touch=True,
                )
                assert mobile.goto(url).ok
                expect(mobile.locator('[data-stage]')).to_have_attribute('data-renderer', 'poster')
                assert mobile.locator('.stage-poster img').evaluate('img => img.decode().then(() => img.naturalWidth)') == 1200
                assert mobile.evaluate('document.documentElement.scrollWidth === window.innerWidth'), f'Overflow at {width}px'
                if width <= 650:
                    hdr_ok = mobile.evaluate('''() => {
                        const r = document.querySelector('.resume-pill').getBoundingClientRect();
                        const navOk = [...document.querySelectorAll('.nav a')].every(a => a.getBoundingClientRect().height >= 44);
                        return r.right <= window.innerWidth && navOk;
                    }''')
                    assert hdr_ok, f'Header fit or nav target height failed at {width}px'
                if width == 390:
                    mobile.locator('.portrait-frame img').evaluate("img => { img.loading = 'eager'; return img.decode(); }")
                    mobile.screenshot(path=str(ROOT / 'qa' / 'mobile.png'), full_page=True)
                mobile.close()

            # Touch WebGL mobile check
            touch = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
            touch.goto(url)
            expect(touch.locator('[data-stage]')).to_have_attribute('data-renderer', 'webgl', timeout=15000)
            touch.get_by_role('button', name='Expand formation').tap()
            expect(touch.get_by_role('button', name='Gather formation')).to_have_attribute('aria-pressed', 'true')
            assert touch.evaluate('document.documentElement.scrollWidth === window.innerWidth'), 'Overflow on mobile WebGL'
            touch.close()

            # No-JS check
            no_js = browser.new_page(java_script_enabled=False)
            no_js.goto(url)
            expect(no_js.get_by_role('heading', name='Ratnadeep Patil.')).to_be_visible()
            no_js.locator('#synora summary').click()
            expect(no_js.locator('#synora details')).to_have_attribute('open', '')
            expect(no_js.get_by_role('link', name='Email me')).to_have_attribute('href', re.compile('^mailto:'))
            no_js.close()

            # Direct file:// opening check (with error listener)
            local = browser.new_page()
            local_errors = []
            local.on('pageerror', lambda err: local_errors.append(str(err)))
            local.goto((ROOT / 'index.html').as_uri())
            expect(local.locator('[data-stage]')).to_have_attribute('data-renderer', 'webgl', timeout=15000)
            assert not local_errors, local_errors
            local.close()

            browser.close()

            # WebGL disabled fallback
            no_webgl = driver.chromium.launch(
                executable_path=str(EDGE) if EDGE.exists() else None,
                args=['--disable-webgl'],
            )
            fallback = no_webgl.new_page()
            fallback.goto(url)
            fallback.wait_for_function("() => typeof window.Exp3HeroScene?.mount === 'function'")
            expect(fallback.locator('[data-stage]')).to_have_attribute('data-renderer', 'poster')
            expect(fallback.locator('.stage-poster img')).to_be_visible()
            no_webgl.close()

        server.shutdown()
        thread.join()
    print('VERDICT: PASS | exp_3 WebGL, scroll, poster fallback, file://, subpath, keyboard, postcards, clipboard, and responsive widths')


if __name__ == '__main__':
    check()
