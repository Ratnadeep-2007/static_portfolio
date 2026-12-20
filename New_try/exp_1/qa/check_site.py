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
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=ROOT.parent)) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        url = f'http://127.0.0.1:{server.server_port}/{quote(ROOT.name)}/'
        with sync_playwright() as driver:
            browser = driver.chromium.launch(
                executable_path=str(EDGE) if EDGE.exists() else None,
                args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
            )
            desktop = browser.new_context(viewport={'width': 1440, 'height': 1000}, permissions=['clipboard-read', 'clipboard-write'])
            page = desktop.new_page()
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.on('response', lambda response: errors.append(response.url) if response.status >= 400 else None)
            assert page.goto(url).ok, 'Portfolio entry point is missing under the repository subpath'
            expect(page.get_by_role('heading', name='Ratnadeep Patil')).to_be_visible()
            page.locator('body').focus()
            page.keyboard.press('Tab')
            expect(page.get_by_role('link', name='Skip to content')).to_be_focused()
            page.keyboard.press('Enter')
            expect(page).to_have_url(url + '#main')
            page.goto(url)
            scene = page.locator('[data-stage]')
            expect(scene).to_have_attribute('data-renderer', 'webgl', timeout=15000)
            expect(scene).to_have_attribute('data-signal-step', 'input')
            expect(page.get_by_role('button', name='Separate layers')).to_be_visible()
            page.locator('.portrait img').evaluate("image => { image.loading = 'eager'; return image.decode(); }")
            page.wait_for_timeout(900)
            page.screenshot(path=str(ROOT / 'qa' / 'desktop.png'), full_page=True)
            page.wait_for_timeout(2450)
            before = scene.locator('canvas').screenshot()
            page.evaluate("window.scrollTo({ top: 235, behavior: 'instant' })")
            expect(scene).to_have_attribute('data-signal-step', 'process')
            page.wait_for_timeout(620)
            assert scene.locator('canvas').screenshot() != before, 'Scroll did not change the rendering'
            page.evaluate("window.scrollTo({ top: 440, behavior: 'instant' })")
            expect(scene).to_have_attribute('data-signal-step', 'evidence')
            page.evaluate("window.scrollTo({ top: 0, behavior: 'instant' })")
            expect(scene).to_have_attribute('data-signal-step', 'input')
            page.get_by_role('button', name='Separate layers').click()
            expect(page.get_by_role('button', name='Separate layers')).to_have_attribute('aria-pressed', 'true')
            expect(scene).to_have_attribute('data-signal-step', 'evidence')
            page.wait_for_timeout(800)
            assert scene.locator('canvas').screenshot() != before, 'Layer control did not change the rendering'
            page.get_by_role('link', name='See my work').click()
            expect(page).to_have_url(url + '#work')
            expect(page.get_by_role('navigation').get_by_role('link', name='Work')).to_have_attribute('aria-current', 'location')
            for project, art, animation in (
                ('olyder', '.verdict', 'verdict-in'),
                ('synora', '.atlas-wires', 'wires-in'),
                ('termwise', '.chart i', 'bars-in'),
                ('contextguard', '.review-status', 'verdict-in'),
            ):
                cover = page.locator(f'#{project} .cover')
                cover.scroll_into_view_if_needed()
                expect(cover).to_have_class(re.compile(r'\bcover-animated\b'))
                assert cover.locator(art).first.evaluate('(node) => getComputedStyle(node).animationName') == animation
            page.locator('#olyder summary').click()
            expect(page.locator('#olyder details')).to_have_attribute('open', '')
            assert page.request.get(url + 'assets/resume.pdf').headers['content-type'] == 'application/pdf'
            page.get_by_role('button', name='Copy email').click()
            expect(page.get_by_role('status')).to_have_text('Email copied.')
            assert '@' in page.evaluate('navigator.clipboard.readText()')
            assert not errors, errors
            page.goto(url)
            expect(scene).to_have_attribute('data-renderer', 'webgl')
            page.emulate_media(reduced_motion='reduce')
            expect(scene).to_have_attribute('data-renderer', 'poster')
            expect(scene).not_to_have_attribute('data-signal-step', re.compile('.+'))
            expect(page.get_by_role('button', name='Separate layers')).to_have_count(0)
            for width in (320, 390, 650, 651, 768, 1024):
                mobile = browser.new_page(viewport={'width': width, 'height': 900}, reduced_motion='reduce', is_mobile=True, has_touch=True)
                assert mobile.goto(url).ok
                expect(mobile.locator('[data-stage]')).to_have_attribute('data-renderer', 'poster')
                assert mobile.locator('.stage-poster img').evaluate('image => image.decode().then(() => image.naturalWidth)') == 850
                assert mobile.evaluate('document.documentElement.scrollWidth === window.innerWidth'), f'Horizontal overflow at {width}px'
                if width == 390:
                    mobile.locator('#termwise .cover').scroll_into_view_if_needed()
                    assert mobile.locator('#termwise .chart i').first.evaluate('(node) => getComputedStyle(node).animationName') == 'none'
                    mobile.locator('.portrait img').evaluate("image => { image.loading = 'eager'; return image.decode(); }")
                    mobile.screenshot(path=str(ROOT / 'qa' / 'mobile.png'), full_page=True)
                mobile.close()
            touch = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
            touch.goto(url)
            touch_scene = touch.locator('[data-stage]')
            expect(touch_scene).to_have_attribute('data-renderer', 'webgl')
            touch_scene.evaluate("""stage => {
                const rect = stage.getBoundingClientRect();
                const start = Math.max(0, scrollY + rect.top - innerHeight * .47);
                window.scrollTo({top: start + Math.max(220, rect.height * .84) / 2, behavior: 'instant'});
            }""")
            expect(touch_scene).to_have_attribute('data-signal-step', 'process')
            assert touch_scene.evaluate('stage => stage.getBoundingClientRect().bottom > 120')
            touch.get_by_role('button', name='Separate layers').tap()
            expect(touch.get_by_role('button', name='Separate layers')).to_have_attribute('aria-pressed', 'true')
            touch.close()
            no_js = browser.new_page(java_script_enabled=False)
            no_js.goto(url)
            no_js.locator('#synora summary').click()
            expect(no_js.locator('#synora details')).to_have_attribute('open', '')
            expect(no_js.get_by_role('link', name='Email me')).to_have_attribute('href', re.compile('^mailto:'))
            local = browser.new_page()
            local.goto((ROOT / 'index.html').as_uri())
            expect(local.locator('[data-stage]')).to_have_attribute('data-renderer', 'webgl')
            browser.close()
            no_webgl = driver.chromium.launch(executable_path=str(EDGE) if EDGE.exists() else None, args=['--disable-webgl'])
            fallback = no_webgl.new_page()
            fallback.goto(url)
            fallback.wait_for_function("() => typeof window.PortfolioScene?.mount === 'function'")
            expect(fallback.locator('[data-stage]')).to_have_attribute('data-renderer', 'poster')
            expect(fallback.locator('.stage-poster img')).to_be_visible()
            no_webgl.close()
        server.shutdown()
        thread.join()
    print('VERDICT: PASS | WebGL, scroll phases, project cover animations, touch, static fallbacks, keyboard, case studies, clipboard, resume, and responsive widths')


if __name__ == '__main__':
    check()
