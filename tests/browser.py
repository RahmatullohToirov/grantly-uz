"""Test Grantly in Chromium. Local tests intercept all HTTP and WebSocket traffic."""

import argparse
import json
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlsplit, unquote

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = "https://grantly.test"
LIVE = "https://grantly.uz/"
TODAY = datetime.now(timezone.utc).date().isoformat()
PROFILE = dict(
    id="fictional",
    field_of_study="Computer Science",
    education_level="Bachelor's Degree",
    gpa=3.2,
)
EXAMPLE = dict(
    eligible_fields=["Computer Science"],
    eligible_education_levels=["Undergraduate"],
    description="Example listing for testing the scholarship comparison.",
    category="Computing",
    amount=3000,
    location="Global",
    source_name="Sample program",
    link="https://example.org/",
)
SAMPLES = [
    dict(EXAMPLE, id="a", title="Campus Computing Award", min_gpa=3.5, deadline=TODAY),
    dict(EXAMPLE, id="b", title="Student Technology Award", min_gpa=3.2),
    dict(EXAMPLE, id="c", title="Computing Access Award", financial_need_required=True),
    dict(id="d", title="Award without structured criteria", deadline=None),
]


def mock(route):
    url = urlsplit(route.request.url)
    if url.hostname == "grantly.test":
        path = ROOT / "dist" / url.path.lstrip("/")
        if not path.is_file():
            path = ROOT / "dist/index.html"
        return route.fulfill(path=path)
    if not url.hostname.endswith(".supabase.co") or not url.path.startswith(
        "/rest/v1/"
    ):
        return route.abort()
    headers = {
        "Access-Control-Allow-Origin": ORIGIN,
        "Access-Control-Allow-Headers": "*",
        "Access-Control-Allow-Methods": "GET, HEAD, POST, OPTIONS",
    }
    if route.request.method == "OPTIONS":
        return route.fulfill(status=204, headers=headers)
    if route.request.method == "POST" and url.path == "/rest/v1/rpc/has_role":
        return route.fulfill(json=False, headers=headers)
    assert route.request.method in ("GET", "HEAD")
    name = url.path.split("/")[-1]
    records = {
        "profiles": [PROFILE],
        "user_favorites": [{"scholarships": SAMPLES[0]}],
        "scholarships": SAMPLES[1:2]
        if "title.ilike.%technology%" in unquote(url.query)
        else SAMPLES,
    }.get(name, [])
    if name == "profiles" and "vnd.pgrst.object" in route.request.headers.get(
        "accept", ""
    ):
        records = PROFILE
    return route.fulfill(json=records, headers=headers)


def open_page(browser, width, *, signed_in=False, live=False):
    ctx = browser.new_context(
        viewport={"width": width, "height": 850 if width > 600 else 740},
        service_workers="block",
    )
    if not live:
        ctx.route("**/*", mock)
        ctx.route_web_socket("**/*", lambda socket: None)
        if signed_in:
            # Construct an offline fixture for this local origin only.
            key = next(
                s.partition("=")[2].strip('"')
                for s in (ROOT / ".env").read_text().splitlines()
                if s.startswith("VITE_SUPABASE_PROJECT_ID=")
            )
            session = {
                "user": {
                    "id": "fictional",
                    "email": "demo@example.org",
                    "user_metadata": {},
                },
                "access_token": "local-example",
                "refresh_token": "local-example",
                "expires_at": 4000000000,
                "token_type": "bearer",
            }
            ctx.add_init_script(
                f"localStorage.setItem('sb-{key}-auth-token', {json.dumps(json.dumps(session))});"
            )
    page = ctx.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(7000)
    page.goto(
        LIVE if live else ORIGIN + ("/scholarships" if signed_in else "/"),
        timeout=35000,
    )
    page.evaluate("document.fonts.ready")
    return page, errors


def fit(page):
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (
        page.viewport_size,
        page.evaluate(
            """[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).map(e=>[e.tagName,e.className.toString().slice(0,44),Math.ceil(e.getBoundingClientRect().right)]).slice(0,12)"""
        ),
    )
    for dialog in page.get_by_role("dialog").all():
        assert dialog.evaluate("d=>d.scrollWidth<=d.clientWidth+1"), page.viewport_size


def demo(browser, width, live, capture):
    page, errors = open_page(browser, width, live=live)
    button = page.get_by_role("button", name="Try a sample match")
    expect(button).to_be_visible()
    fit(page)
    if capture and width == 1360:
        page.screenshot(path=ROOT / "docs/home.png", animations="disabled")
    button.click()
    modal = page.get_by_role("dialog")
    expect(modal).to_contain_text("Fictional example")
    expect(modal).to_contain_text("Your GPA is below the listed minimum.")
    requests = []
    page.on("request", lambda r: requests.append(r.resource_type))
    if capture and width == 1360:
        modal.screenshot(path=ROOT / "docs/example.png", animations="disabled")
    for gpa, status in [
        ("3.5", "Listed checks match"),
        ("Not shared", "Needs review"),
        ("3.9", "Listed checks match"),
        ("3.2", "Possible mismatch"),
    ]:
        modal.get_by_role("button", name=gpa, exact=True).click()
        expect(modal.get_by_role("status")).to_contain_text(status)
        fit(page)
    assert not (set(requests) & {"fetch", "xhr"}), requests
    page.keyboard.press("Escape")
    expect(modal).to_have_count(0)
    expect(button).to_be_focused()
    assert not errors, errors
    page.context.close()
    print("Sample GPA, dialog, keyboard and overflow passed", width)


def protected(browser, width, capture):
    page, errors = open_page(browser, width, signed_in=True)
    expect(
        page.get_by_role("heading", name="Scholarship opportunities")
    ).to_be_visible()
    requests = []
    page.on("request", lambda r: requests.append(urlsplit(r.url).path))
    panel = page.get_by_role("tabpanel")
    expect(panel.get_by_text("Listed checks match")).to_have_count(1)
    expect(panel.get_by_text("Needs review")).to_have_count(2)
    expect(panel.get_by_text("Possible mismatch")).to_have_count(1)
    fit(page)
    requests.clear()
    search = page.get_by_role("textbox", name="Search scholarships")
    search.fill("Technology")
    expect(panel.get_by_role("button", name="View Details")).to_have_count(1)
    expect(panel.get_by_text("Student Technology Award")).to_be_visible()
    expect(page.get_by_role("tab", name="Saved (0)")).to_be_visible()
    search.fill("")
    expect(panel.get_by_role("button", name="View Details")).to_have_count(4)
    assert (
        "/rest/v1/user_favorites" not in requests
        and "/rest/v1/user_applications" not in requests
    )
    select = page.get_by_role("combobox", name="Profile comparison")
    for status, count in [("match", 1), ("review", 2), ("conflict", 1)]:
        select.select_option(status)
        expect(panel.get_by_role("button", name="View Details")).to_have_count(count)
    page.get_by_role("tab", name="Saved").click()
    expect(panel.get_by_text("Possible mismatch")).to_be_visible()
    panel.get_by_role("button", name="View Details").click()
    dialog = page.get_by_role("dialog")
    expect(dialog.get_by_text("Due today", exact=True)).to_be_visible()
    expect(dialog.get_by_role("button", name="Unsave scholarship")).to_be_visible()
    dialog.get_by_role("tab", name="Checks").click()
    expect(dialog).to_contain_text("Your GPA is below the listed minimum.")
    fit(page)
    if capture and width == 1360:
        dialog.screenshot(path=ROOT / "docs/checks.png", animations="disabled")
    dialog.get_by_role("button", name="Apply Now").click()
    expect(page.get_by_role("dialog", name="Before You Apply")).to_contain_text(
        "Your GPA is below"
    )
    page.keyboard.press("Escape")
    expect(page.get_by_role("dialog", name="Before You Apply")).to_have_count(0)
    page.keyboard.press("Escape")
    expect(dialog).to_have_count(0)
    select.select_option("all")
    page.get_by_role("tab", name="Suggested").click()
    expect(panel.get_by_text("Campus Computing Award")).to_have_count(0)
    expect(panel.get_by_text("Student Technology Award")).to_be_visible()
    page.get_by_role("tab", name="Due soon").click()
    expect(panel.get_by_text("Campus Computing Award")).to_be_visible()
    expect(panel.get_by_text("Due today", exact=True)).to_be_visible()
    page.goto(ORIGIN + "/dashboard")
    expect(page.get_by_text("Today", exact=True)).to_be_visible()
    expect(page.get_by_text("Listed checks match", exact=True)).to_have_count(1)
    expect(page.get_by_text("Needs review", exact=True)).to_have_count(2)
    expect(page.get_by_text("Campus Computing Award", exact=True)).to_have_count(1)
    fit(page)
    assert not errors, errors
    page.context.close()
    print(
        "Offline search, saved, checks, pre-apply, suggestions, dates and dashboard passed",
        width,
    )


if __name__ == "__main__":
    args = argparse.ArgumentParser()
    opts = args.add_mutually_exclusive_group()
    opts.add_argument(
        "--live",
        action="store_true",
        help="Test only the signed-out sample at grantly.uz",
    )
    opts.add_argument(
        "--capture", action="store_true", help="Save screenshots from the local build"
    )
    options = args.parse_args()
    with sync_playwright() as driver:
        browser = driver.chromium.launch()
        for w in [1360, 390] if options.live else [1360, 1024, 768, 390, 320]:
            demo(browser, w, options.live, options.capture)
        if not options.live:
            for w in (1360, 390, 320):
                protected(browser, w, options.capture)
        browser.close()
