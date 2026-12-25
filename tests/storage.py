"""Executar na raiz com python3 tests/storage.py (Playwright e Chromium)."""
import shutil
from playwright.sync_api import sync_playwright

def assets(route):
    name = route.request.url.split('/')[-1]
    if name in ('index.html', 'style.css', 'app.js'):
        route.fulfill(path='dist/' + name)
    else:
        route.abort()

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=shutil.which("chromium"))
    for width in (390, 1440):
        page = browser.new_page(viewport={'width': width, 'height': 850})
        page.route('**/*', assets)
        errors = []
        page.on('pageerror', lambda error: errors.append(error))
        page.goto('http://localhost/index.html')
        switch = page.locator('[data-act="switch"]')
        warning = page.locator('.storage-warning')
        page.evaluate("() => { window.originalWrite = Storage.prototype.setItem; Storage.prototype.setItem = () => {throw new DOMException()} }")
        switch.click(timeout=3000)
        assert warning.is_visible()
        assert page.evaluate('document.documentElement.scrollWidth') == width
        page.evaluate('Storage.prototype.setItem = window.originalWrite; true')
        switch.click()
        assert warning.count() == 0
        assert page.evaluate("JSON.parse(localStorage['turno-v1']).role") == 'worker'
        page.evaluate("localStorage['turno-v1']='{'")
        page.reload()
        switch.click()
        assert warning.is_visible()
        assert page.evaluate("localStorage['turno-v1']") == '{'
        assert not errors, errors
        print(width, 'OK')
    browser.close()
