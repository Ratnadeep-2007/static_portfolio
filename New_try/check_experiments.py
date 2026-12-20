from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parent
EDGE = Path(r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe')


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


def verify():
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=ROOT.parent)) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            with sync_playwright() as driver:
                browser = driver.chromium.launch(
                    executable_path=str(EDGE) if EDGE.exists() else None,
                    args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
                )
                base = f'http://127.0.0.1:{server.server_port}/New_try/'
                names = ('exp_1', 'exp_2', 'exp_3')
                for experiment in names:
                    assert (ROOT / experiment / 'index.html').exists(), f'{experiment} has no entry page'
                for experiment in names:
                    desktop = browser.new_page(viewport={'width': 1440, 'height': 960})
                    errors = []
                    desktop.on('pageerror', lambda error: errors.append(str(error)))
                    desktop.on('response', lambda response: errors.append(response.url) if response.status >= 400 else None)
                    assert desktop.goto(base + experiment + '/').ok
                    expect(desktop.locator('h1')).to_have_count(1)
                    assert 'Ratnadeep Patil' in desktop.title()
                    for project in ('Olyder', 'Synora', 'TermWise-AI', 'ContextGurd'):
                        assert desktop.locator(f'a[href*="/{project}"]').count(), (experiment, project)
                    assert desktop.request.get(base + experiment + '/assets/resume.pdf').ok
                    if experiment == 'exp_2':
                        model = desktop.locator('[data-model]')
                        expect(model).to_have_attribute('data-renderer', 'webgl')
                        desktop.wait_for_timeout(750)
                        before = model.locator('canvas').screenshot()
                        desktop.get_by_role('button', name='Rotate model right').click()
                        desktop.wait_for_timeout(500)
                        assert before != model.locator('canvas').screenshot(), 'Rotation controls did not change the model'
                        expect(desktop.locator('[data-verdict]')).to_have_text('FAIL')
                        desktop.get_by_role('radio', name='Fixed calculation').check()
                        expect(desktop.locator('[data-verdict]')).to_have_text('PASS')
                        desktop.get_by_role('radio', name='Regression').check()
                        expect(desktop.locator('[data-observed]')).to_have_text('100.00')
                    else:
                        expect(desktop.locator('[data-stage]')).to_have_attribute('data-renderer', 'webgl')
                        if experiment == 'exp_3':
                            synora = desktop.get_by_role('button', name='02 Synora')
                            synora.click()
                            expect(synora).to_have_attribute('aria-pressed', 'true')
                    assert not errors, (experiment, errors)
                    desktop.close()
                    mobile = browser.new_page(viewport={'width': 320, 'height': 850}, reduced_motion='reduce', is_mobile=True, has_touch=True)
                    assert mobile.goto(base + experiment + '/').ok
                    mobile.evaluate('document.fonts.ready')
                    assert mobile.evaluate('document.documentElement.scrollWidth === window.innerWidth'), f'Overflow in {experiment} at 320px'
                    if experiment == 'exp_2':
                        expect(mobile.locator('[data-model]')).to_have_attribute('data-renderer', 'poster')
                        poster = mobile.locator('.model-poster')
                    else:
                        expect(mobile.locator('[data-stage]')).to_have_attribute('data-renderer', 'poster')
                        poster = mobile.locator('.stage-poster img')
                    assert poster.evaluate('image => image.decode().then(() => image.naturalWidth)') > 0
                    mobile.close()
                    local = browser.new_page(java_script_enabled=False)
                    local.goto((ROOT / experiment / 'index.html').as_uri())
                    expect(local.locator('h1')).to_be_visible()
                    assert local.locator('a[href^="mailto:"]').count(), experiment
                    local.close()
                touch = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
                touch.goto(base + 'exp_2/')
                expect(touch.locator('[data-model]')).to_have_attribute('data-renderer', 'webgl')
                touch.get_by_role('button', name='Rotate model left').tap()
                touch.get_by_role('radio', name='Fixed calculation').check()
                expect(touch.locator('[data-verdict]')).to_have_text('PASS')
                touch.close()
                file_webgl = browser.new_page()
                file_webgl.goto((ROOT / 'exp_2' / 'index.html').as_uri())
                expect(file_webgl.locator('[data-model]')).to_have_attribute('data-renderer', 'webgl')
                file_webgl.close()
                compare = browser.new_page()
                compare.goto((ROOT / 'index.html').as_uri())
                assert all(compare.locator(f'a[href="./{name}/index.html"]').count() for name in names)
                assert compare.locator('img').evaluate_all('images => Promise.all(images.map(image => image.decode())).then(() => images.length === 3)')
                browser.close()
        finally:
            server.shutdown()
            thread.join()
    print('VERDICT: PASS | three entries, Three.js controls, comparison previews, project links, resumes, 320px layout, posters, offline access, and pricing replay')


if __name__ == '__main__':
    verify()
