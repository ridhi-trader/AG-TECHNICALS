"""Blog email list + automatic "new article" emails.

* POST /api/blog/subscribe   - double opt-in: sends a confirm link, nobody gets mail until they confirm
* GET  /api/blog/confirm     - confirms the address
* GET  /api/blog/unsub       - one-click unsubscribe (signed link, also used in every email)
* blog_notify_loop()         - runs in the background; whenever blog_data.ARTICLES has an article that was never mailed,
                               it emails all confirmed subscribers once (ag_blog_sent remembers what was sent)
* notify_post()              - same for a post published from the admin "updates" feed
"""
import asyncio
import hashlib
import hmac as _hmac
import html as _html
import re
import urllib.parse

from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse, HTMLResponse
from pydantic import BaseModel

blog_router = APIRouter()
SITE = "https://www.agtechnicals.com"
DAILY_CAP = 250            # stay under the free-plan daily limit of the mail provider
_EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def _cb():
    import chat_backend as cb
    return cb


_ready = False


async def _ensure(conn):
    global _ready
    if _ready:
        return
    await conn.execute("""CREATE TABLE IF NOT EXISTS ag_subscribers (
        email TEXT PRIMARY KEY, confirmed BOOLEAN DEFAULT FALSE, created_at TIMESTAMP DEFAULT NOW(), confirmed_at TIMESTAMP)""")
    await conn.execute("CREATE TABLE IF NOT EXISTS ag_blog_sent (slug TEXT PRIMARY KEY, sent_at TIMESTAMP DEFAULT NOW(), sent_count INTEGER DEFAULT 0)")
    _ready = True


def _sig(email, purpose):
    key = _cb()._tok_key() + b"|blog|" + purpose.encode()
    return _hmac.new(key, email.encode(), hashlib.sha256).hexdigest()[:32]


def _link(path, email, purpose):
    return f"{SITE}/api/blog/{path}?e={urllib.parse.quote(email)}&t={_sig(email, purpose)}"


def _page(title, msg):
    t, m = _html.escape(title), _html.escape(msg)
    return HTMLResponse(f"<!DOCTYPE html><html><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><meta name='robots' content='noindex'>"
                        f"<title>{t}</title></head><body style='background:#000;color:#fff;font-family:Arial,sans-serif;text-align:center;padding:70px 20px'>"
                        f"<h2 style='color:#f5c542'>{t}</h2><p style='color:#bdbdbd;max-width:420px;margin:14px auto'>{m}</p>"
                        f"<p><a style='color:#f5c542' href='/blog'>Go to the blog</a></p></body></html>")


class SubReq(BaseModel):
    email: str


@blog_router.post("/api/blog/subscribe")
async def blog_subscribe(req: SubReq, request: Request):
    cb = _cb()
    cb.rate_limit(request, "blogsub", 6, 3600)
    email = (req.email or "").strip().lower()[:120]
    if not _EMAIL_RE.match(email) or cb._is_int_email(email):
        return JSONResponse({"ok": False, "error": "Please enter a valid email."})
    cb.rate_limit(request, "blogsubmail", 2, 3600, ident=email)   # one address cannot be mail-bombed
    pool = await cb.get_db()
    if not pool:
        return JSONResponse({"ok": False, "error": "Service busy. Please try again."})
    async with pool.acquire() as conn:
        await _ensure(conn)
        row = await conn.fetchrow("SELECT confirmed FROM ag_subscribers WHERE email=$1", email)
        if row and row["confirmed"]:
            return JSONResponse({"ok": True, "message": "You are already subscribed."})
        await conn.execute("INSERT INTO ag_subscribers(email) VALUES($1) ON CONFLICT DO NOTHING", email)
    try:
        await asyncio.to_thread(cb.send_email, email, "Confirm your subscription — AG Technicals",
            "<div style='font-family:Arial,sans-serif;max-width:480px'><h2>One click to confirm</h2>"
            "<p>Please confirm that you want to get new AG Technicals articles by email.</p>"
            f"<p><a href='{_link('confirm', email, 'confirm')}' style='background:#f5c542;color:#000;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold'>Confirm subscription</a></p>"
            "<p style='color:#888;font-size:12px'>If you did not ask for this, ignore this email and you will not be subscribed.</p></div>")
    except Exception as ex:
        print(f"blog confirm email failed: {ex}")
        return JSONResponse({"ok": False, "error": "Could not send the confirmation email right now. Please try again later."})
    return JSONResponse({"ok": True, "message": "Almost done. Check your email and click the confirm link."})


@blog_router.get("/api/blog/confirm")
async def blog_confirm(e: str = "", t: str = ""):
    email = (e or "").strip().lower()[:120]
    if not _EMAIL_RE.match(email) or not _hmac.compare_digest(_sig(email, "confirm"), t or ""):
        return _page("Link not valid", "This confirmation link is not valid.")
    pool = await _cb().get_db()
    if not pool:
        return _page("Please try again", "Service busy, try the link again in a minute.")
    async with pool.acquire() as conn:
        await _ensure(conn)
        await conn.execute("UPDATE ag_subscribers SET confirmed=TRUE, confirmed_at=NOW() WHERE email=$1", email)
    return _page("You are subscribed", "Thank you. You will get an email when a new article is published. You can unsubscribe from any email.")


@blog_router.get("/api/blog/unsub")
async def blog_unsub(e: str = "", t: str = ""):
    email = (e or "").strip().lower()[:120]
    if not _EMAIL_RE.match(email) or not _hmac.compare_digest(_sig(email, "unsub"), t or ""):
        return _page("Link not valid", "This unsubscribe link is not valid.")
    pool = await _cb().get_db()
    if not pool:
        return _page("Please try again", "Service busy, try the link again in a minute.")
    async with pool.acquire() as conn:
        await _ensure(conn)
        await conn.execute("DELETE FROM ag_subscribers WHERE email=$1", email)
    return _page("Unsubscribed", "You will not get any more emails from the blog.")


def _mail_html(title, desc, url, email):
    e = _html.escape
    return ("<div style='font-family:Arial,sans-serif;max-width:520px'>"
            f"<p style='color:#c9960c;font-size:12px;font-weight:bold;letter-spacing:1px'>NEW ON THE AG TECHNICALS BLOG</p><h2>{e(title)}</h2>"
            f"<p style='color:#444;line-height:1.6'>{e(desc)}</p>"
            f"<p><a href='{e(url)}' style='background:#f5c542;color:#000;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold'>Read the article</a></p>"
            "<p style='color:#888;font-size:12px;line-height:1.6'>AG Technicals provides software tools and education. Nothing here is investment advice, a tip or a signal.<br>"
            f"<a href='{e(_link('unsub', email, 'unsub'))}'>Unsubscribe</a></p></div>")


async def _send_to_subscribers(title, desc, url):
    cb = _cb()
    pool = await cb.get_db()
    if not pool:
        return 0
    async with pool.acquire() as conn:
        await _ensure(conn)
        subs = [r["email"] for r in await conn.fetch("SELECT email FROM ag_subscribers WHERE confirmed=TRUE ORDER BY created_at LIMIT $1", DAILY_CAP)]
    sent = 0
    for em in subs:
        try:
            await asyncio.to_thread(cb.send_email, em, title, _mail_html(title, desc, url, em))
            sent += 1
        except Exception as ex:
            print(f"blog mail to subscriber failed: {ex}")
        await asyncio.sleep(0.3)
    return sent


async def _claim(slug):
    """True only for the first caller for this slug (so a restart never mails the same article twice)."""
    pool = await _cb().get_db()
    if not pool:
        return False
    async with pool.acquire() as conn:
        await _ensure(conn)
        return bool(await conn.fetchval("INSERT INTO ag_blog_sent(slug) VALUES($1) ON CONFLICT DO NOTHING RETURNING 1", slug))


async def _record(slug, n):
    pool = await _cb().get_db()
    if pool:
        async with pool.acquire() as conn:
            await conn.execute("UPDATE ag_blog_sent SET sent_count=$1 WHERE slug=$2", n, slug)


async def notify_new_articles():
    from blog_data import ARTICLES
    for a in ARTICLES:
        if await _claim(a["slug"]):
            n = await _send_to_subscribers(a["title"], a["desc"], f"{SITE}/blog/{a['slug']}")
            await _record(a["slug"], n)
            print(f"[blog] {a['slug']}: emailed {n} subscribers")


async def notify_post(pid, title, body, link):
    """New post from the admin feed."""
    try:
        if not await _claim(f"post-{pid}"):
            return
        text = (body or "").strip()
        n = await _send_to_subscribers(title or "New update from AG Technicals", text[:300], link if (link or "").startswith("https://") else f"{SITE}/blog")
        await _record(f"post-{pid}", n)
    except Exception as ex:
        print(f"[blog] notify_post failed: {ex}")


async def blog_notify_loop():
    await asyncio.sleep(90)
    while True:
        try:
            await notify_new_articles()
        except Exception as ex:
            print(f"[blog] notify loop error: {ex}")
        await asyncio.sleep(3600)


@blog_router.get("/api/admin/blog-subscribers")
async def admin_subscribers(request: Request):
    cb = _cb()
    cb.verify_admin_token(request)
    pool = await cb.get_db()
    if not pool:
        return JSONResponse({"ok": False})
    async with pool.acquire() as conn:
        await _ensure(conn)
        rows = await conn.fetch("SELECT email,confirmed,created_at FROM ag_subscribers ORDER BY created_at DESC LIMIT 500")
        sent = await conn.fetch("SELECT slug,sent_at,sent_count FROM ag_blog_sent ORDER BY sent_at DESC LIMIT 50")
    return JSONResponse({"ok": True, "subscribers": [{"email": r["email"], "confirmed": r["confirmed"], "created": str(r["created_at"])[:16]} for r in rows],
                         "sent": [{"slug": r["slug"], "at": str(r["sent_at"])[:16], "count": r["sent_count"]} for r in sent]})
