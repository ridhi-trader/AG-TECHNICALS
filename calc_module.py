"""AG Calculator Pack: a paid monthly subscription (Razorpay Subscriptions / AutoPay).

Plan: Rs 1 paid now for a 5-day trial, then Rs 10,000 every month, charged automatically until the member cancels.
How it works:
  * POST /api/calc/subscribe  -> creates a Razorpay subscription (start_at = now + 5 days, Rs 1 "addon" is charged at once
    when the member authorises the mandate) and returns its id for Razorpay Checkout.
  * POST /api/calc/verify     -> checks Checkout's signature, marks the trial as started.
  * Razorpay webhooks (subscription.*) and a lazy sync keep the access window up to date.
  * GET  /api/calc/app.js     -> the calculators themselves, only sent to members whose access window is open.
  * POST /api/calc/cancel     -> stops future charges (access stays until the paid / trial period ends).
All amounts and dates are decided on the server; the browser only ever sends its own login token.
"""
import hashlib
import hmac as _hmac
import html as _html
import json
import os
import time
import uuid
import asyncio
from datetime import datetime, timedelta

import httpx
from fastapi import APIRouter, Request, HTTPException
from fastapi.responses import JSONResponse, Response
from pydantic import BaseModel

calc_router = APIRouter()

PRICE_PAISE = 1000000        # Rs 10,000 per month
TRIAL_PAISE = 100            # Rs 1 charged now for the trial
TRIAL_DAYS = 5
GRACE_DAYS = 1               # small cushion after a renewal date (bank delays)
PLAN_NAME = "AG Calculator Pack"
_LIVE = ("authenticated", "active", "pending", "granted")


def _cb():
    import chat_backend as cb   # imported late: chat_backend imports this module
    return cb


_ready = False


async def _ensure(conn):
    global _ready
    if _ready:
        return
    await conn.execute("""
        CREATE TABLE IF NOT EXISTS ag_subs (
            id SERIAL PRIMARY KEY,
            user_id INTEGER NOT NULL,
            email TEXT NOT NULL,
            rzp_sub_id TEXT UNIQUE NOT NULL,
            status TEXT DEFAULT 'created',
            trial BOOLEAN DEFAULT FALSE,
            cancelled BOOLEAN DEFAULT FALSE,
            paid_count INTEGER DEFAULT 0,
            access_until TIMESTAMP,
            next_charge TIMESTAMP,
            last_payment_id TEXT DEFAULT '',
            last_sync TIMESTAMP DEFAULT NOW(),
            created_at TIMESTAMP DEFAULT NOW()
        )""")
    await conn.execute("CREATE INDEX IF NOT EXISTS ag_subs_user ON ag_subs(user_id)")
    _ready = True


def _ts(unix):
    try:
        return datetime.utcfromtimestamp(int(unix)) if unix else None
    except Exception:
        return None


def _iso(dt):
    return (dt.isoformat() + "Z") if dt else ""


# ── Razorpay helpers ─────────────────────────────────────────────────────────
async def _rzp(method, path, body=None):
    cb = _cb()
    async with httpx.AsyncClient(timeout=25) as client:
        r = await client.request(method, "https://api.razorpay.com/v1" + path, auth=(cb._rzp_id(), cb._rzp_secret()), json=body)
    try:
        j = r.json()
    except Exception:
        j = {}
    return r.status_code, j


async def _plan_id(conn):
    """One Razorpay plan (Rs 10,000 / month). Created on first use and remembered in ag_config."""
    env = os.environ.get("RAZORPAY_CALC_PLAN_ID", "").strip()
    if env:
        return env
    key = f"calc_plan_id_{PRICE_PAISE}"
    row = await conn.fetchrow("SELECT value FROM ag_config WHERE key=$1", key)
    if row and row["value"]:
        return row["value"]
    code, j = await _rzp("POST", "/plans", {
        "period": "monthly", "interval": 1,
        "item": {"name": PLAN_NAME, "amount": PRICE_PAISE, "currency": "INR",
                 "description": "Monthly access to the AG trading calculators"}})
    if code != 200 or not j.get("id"):
        print(f"Razorpay plan error {code}: {str(j)[:300]}")
        return ""
    await conn.execute("INSERT INTO ag_config(key,value,updated_at) VALUES($1,$2,NOW()) ON CONFLICT(key) DO UPDATE SET value=$2,updated_at=NOW()", key, j["id"])
    return j["id"]


# ── State handling (shared by verify, webhook and lazy sync) ─────────────────
async def _apply(conn, sub_id, ent, payment_id=""):
    """Update our row from a Razorpay subscription entity. Returns the updated row."""
    row = await conn.fetchrow("SELECT * FROM ag_subs WHERE rzp_sub_id=$1", sub_id)
    if not row:
        return None
    status = str(ent.get("status") or row["status"])
    now = datetime.utcnow()
    access = row["access_until"]
    cur_end, start_at, charge_at = _ts(ent.get("current_end")), _ts(ent.get("start_at")), _ts(ent.get("charge_at"))
    cancelled = bool(row["cancelled"]) or status == "cancelled"
    if status == "authenticated" and start_at and row["trial"]:
        if not cancelled:
            access = max(access, start_at) if access else start_at
        elif not access:
            access = start_at
    elif status in ("active", "pending") and cur_end:
        if not cancelled:
            access = max(access or now, cur_end + timedelta(days=GRACE_DAYS))
        elif access is None:
            access = cur_end
    elif status in ("halted", "expired", "completed"):
        access = min(access, now) if access else now
    paid = int(ent.get("paid_count") or row["paid_count"] or 0)
    await conn.execute(
        "UPDATE ag_subs SET status=$1,cancelled=$2,paid_count=$3,access_until=$4,next_charge=$5,last_sync=NOW(),"
        "last_payment_id=CASE WHEN $6<>'' THEN $6 ELSE last_payment_id END WHERE rzp_sub_id=$7",
        status, cancelled, paid, access, charge_at or cur_end, payment_id or "", sub_id)
    return await conn.fetchrow("SELECT * FROM ag_subs WHERE rzp_sub_id=$1", sub_id)


async def _sync(conn, row):
    """Ask Razorpay for the current state (fallback when a webhook did not arrive)."""
    if not _cb()._pay_enabled() or row["rzp_sub_id"].startswith("grant-"):
        return row
    try:
        code, j = await _rzp("GET", f"/subscriptions/{row['rzp_sub_id']}")
        if code == 200 and j.get("id") == row["rzp_sub_id"]:
            return await _apply(conn, row["rzp_sub_id"], j) or row
    except Exception as ex:
        print(f"calc sync failed: {ex}")
    return row


async def _best_row(conn, uid):
    """The row that decides access: the one that gives the longest open access window."""
    rows = await conn.fetch("SELECT * FROM ag_subs WHERE user_id=$1 AND status<>'created' ORDER BY access_until DESC NULLS LAST, id DESC", uid)
    return rows


def _state(rows):
    now = datetime.utcnow()
    best = None
    for r in rows:
        if r["access_until"] and r["access_until"] > now:
            best = r
            break
    cur = best or (rows[0] if rows else None)
    if not cur:
        return {"access": False, "status": "none", "trial_used": False}
    return {"access": bool(best), "status": cur["status"], "cancelled": bool(cur["cancelled"]),
            "until": _iso(cur["access_until"]), "next_charge": _iso(cur["next_charge"]) if not cur["cancelled"] else "",
            "trial_used": True, "paid_count": cur["paid_count"], "trial": bool(cur["trial"]),
            "can_cancel": cur["status"] in ("authenticated", "active", "pending") and not cur["cancelled"]}


async def _user(conn, uid):
    return await conn.fetchrow("SELECT id,email,username FROM ag_users WHERE id=$1", uid)


def _mail(to, subject, body_html):
    cb = _cb()
    if not to or cb._is_int_email(to):
        return
    try:
        cb.send_email(to, subject, "<div style='font-family:Arial,sans-serif;max-width:520px'>" + body_html +
                      "<p style='color:#888;font-size:12px'>AG Technicals provides software tools. Results from calculators are mathematics on your inputs, not advice. "
                      "Manage or cancel any time at agtechnicals.com/calculators</p></div>")
    except Exception as ex:
        print(f"calc email failed: {ex}")


# ── Public API ───────────────────────────────────────────────────────────────
@calc_router.get("/api/calc/info")
async def calc_info(request: Request):
    cb = _cb()
    out = {"ok": True, "enabled": cb._pay_enabled(), "price": PRICE_PAISE // 100, "trial_price": TRIAL_PAISE // 100, "trial_days": TRIAL_DAYS, "logged_in": False}
    try:
        uid = cb._tok_uid(request)
    except HTTPException:
        return JSONResponse(out, headers={"Cache-Control": "no-store"})
    pool = await cb.get_db()
    if not pool:
        return JSONResponse(out)
    async with pool.acquire() as conn:
        await _ensure(conn)
        rows = await _best_row(conn, uid)
        # lazy sync: renewal date is near / passed and we have not heard from Razorpay for a while
        now = datetime.utcnow()
        for r in rows[:1]:
            if r["status"] in ("authenticated", "active", "pending") and not r["cancelled"] and r["access_until"] and r["access_until"] < now + timedelta(days=1) \
                    and (now - (r["last_sync"] or now)).total_seconds() > 300:
                await _sync(conn, r)
                rows = await _best_row(conn, uid)
        out.update({"logged_in": True})
        out.update(_state(rows))
    return JSONResponse(out, headers={"Cache-Control": "no-store"})


@calc_router.post("/api/calc/subscribe")
async def calc_subscribe(request: Request):
    cb = _cb()
    cb.rate_limit(request, "calcsub", 8, 900)
    uid = cb._tok_uid(request)
    if not cb._pay_enabled():
        return JSONResponse({"ok": False, "error": "Online payments are not enabled yet. Please contact us on WhatsApp or Telegram."})
    pool = await cb.get_db()
    if not pool:
        return JSONResponse({"ok": False, "error": "Service busy. Please try again."})
    async with pool.acquire() as conn:
        await _ensure(conn)
        u = await _user(conn, uid)
        if not u:
            raise HTTPException(status_code=401, detail="Please log in again.")
        email = (u["email"] or "").strip().lower()
        rows = await _best_row(conn, uid)
        st = _state(rows)
        if st["access"]:
            return JSONResponse({"ok": False, "error": "Your Calculator Pack is already active."})
        # one trial per member (also matched by email so a second account cannot repeat it)
        used = bool(rows) or bool(await conn.fetchval("SELECT 1 FROM ag_subs WHERE LOWER(email)=$1 AND status<>'created' LIMIT 1", email))
        plan = await _plan_id(conn)
        if not plan:
            return JSONResponse({"ok": False, "error": "Could not start the subscription. Please try again in a few minutes or contact support."})
        body = {"plan_id": plan, "total_count": 120, "customer_notify": 1,
                "notes": {"user_id": str(uid), "email": email, "product": PLAN_NAME}}
        trial = not used
        if trial:
            body["start_at"] = int(time.time()) + TRIAL_DAYS * 86400
            body["addons"] = [{"item": {"name": f"{TRIAL_DAYS}-day trial", "amount": TRIAL_PAISE, "currency": "INR"}}]
        try:
            code, j = await _rzp("POST", "/subscriptions", body)
        except Exception as ex:
            print(f"Razorpay subscription error: {ex}")
            return JSONResponse({"ok": False, "error": "Could not start payment. Please try again."})
        if code != 200 or not j.get("id"):
            print(f"Razorpay subscription error {code}: {str(j)[:300]}")
            return JSONResponse({"ok": False, "error": "Could not start the subscription. Auto-pay may not be enabled on the payment account yet. Please contact support."})
        await conn.execute("INSERT INTO ag_subs(user_id,email,rzp_sub_id,status,trial) VALUES($1,$2,$3,'created',$4)", uid, email, j["id"], trial)
    return JSONResponse({"ok": True, "subscription_id": j["id"], "key_id": cb._rzp_id(), "trial": trial,
                         "pay_now": (TRIAL_PAISE if trial else PRICE_PAISE) // 100, "name": PLAN_NAME,
                         "email": "" if cb._is_int_email(email) else email, "username": u["username"] or ""})


class CalcVerifyReq(BaseModel):
    razorpay_payment_id: str
    razorpay_subscription_id: str
    razorpay_signature: str


@calc_router.post("/api/calc/verify")
async def calc_verify(req: CalcVerifyReq, request: Request):
    cb = _cb()
    cb.rate_limit(request, "calcverify", 20, 900)
    uid = cb._tok_uid(request)
    if not cb._pay_enabled():
        return JSONResponse({"ok": False})
    expected = _hmac.new(cb._rzp_secret().encode(), f"{req.razorpay_payment_id}|{req.razorpay_subscription_id}".encode(), hashlib.sha256).hexdigest()
    if not _hmac.compare_digest(expected, req.razorpay_signature):
        return JSONResponse({"ok": False, "error": "Payment could not be verified. If money was deducted, contact support@agtechnicals.com with your payment ID."})
    pool = await cb.get_db()
    if not pool:
        return JSONResponse({"ok": False})
    async with pool.acquire() as conn:
        await _ensure(conn)
        row = await conn.fetchrow("SELECT * FROM ag_subs WHERE rzp_sub_id=$1 AND user_id=$2", req.razorpay_subscription_id, uid)
        if not row:
            raise HTTPException(status_code=403, detail="Not your subscription.")
        first = row["status"] == "created"
        ent = {}
        try:
            code, j = await _rzp("GET", f"/subscriptions/{row['rzp_sub_id']}")
            if code == 200:
                ent = j
        except Exception as ex:
            print(f"calc verify fetch failed: {ex}")
        if not ent.get("status") or ent.get("status") == "created":
            # signature is valid, so the mandate was authorised; use the plan we asked for
            ent["status"] = "authenticated" if row["trial"] else "active"
            if row["trial"]:
                ent["start_at"] = ent.get("start_at") or int(time.time()) + TRIAL_DAYS * 86400
            else:
                ent["current_end"] = ent.get("current_end") or int(time.time()) + 31 * 86400
        new = await _apply(conn, row["rzp_sub_id"], ent, req.razorpay_payment_id)
        if not new["access_until"] or new["access_until"] < datetime.utcnow():
            await conn.execute("UPDATE ag_subs SET access_until=$1 WHERE id=$2", datetime.utcnow() + timedelta(days=1), new["id"])
            new = await conn.fetchrow("SELECT * FROM ag_subs WHERE id=$1", new["id"])
        rows = await _best_row(conn, uid)
    if first:
        until = new["access_until"].strftime("%d %b %Y") if new["access_until"] else ""
        if new["trial"]:
            _mail(new["email"], "Your 5-day Calculator Pack trial has started",
                  f"<h2>Welcome to the AG Calculator Pack</h2><p>You paid <b>Rs 1</b> and your <b>{TRIAL_DAYS}-day trial</b> is open now.</p>"
                  f"<p><b>Rs {PRICE_PAISE // 100:,}</b> will be charged automatically on <b>{until}</b> and then every month, until you cancel. "
                  f"To avoid any charge, cancel before that date from the Calculators page.</p>")
        else:
            _mail(new["email"], "AG Calculator Pack is active", f"<h2>Calculator Pack active</h2><p>Your monthly plan of <b>Rs {PRICE_PAISE // 100:,}</b> is active. Cancel any time from the Calculators page.</p>")
        try:
            await cb.admin_ping(f"CALCULATOR PACK {'TRIAL' if new['trial'] else 'SUBSCRIBED'}\n{new['email']}")
        except Exception:
            pass
    return JSONResponse({"ok": True, **_state(rows)})


@calc_router.post("/api/calc/cancel")
async def calc_cancel(request: Request):
    cb = _cb()
    cb.rate_limit(request, "calccancel", 10, 900)
    uid = cb._tok_uid(request)
    pool = await cb.get_db()
    if not pool:
        return JSONResponse({"ok": False})
    async with pool.acquire() as conn:
        await _ensure(conn)
        row = await conn.fetchrow("SELECT * FROM ag_subs WHERE user_id=$1 AND status IN ('authenticated','active','pending') AND cancelled=FALSE ORDER BY id DESC LIMIT 1", uid)
        if not row:
            return JSONResponse({"ok": False, "error": "No active subscription to cancel."})
        if not row["rzp_sub_id"].startswith("grant-"):
            at_end = 1 if row["status"] == "active" else 0
            try:
                code, j = await _rzp("POST", f"/subscriptions/{row['rzp_sub_id']}/cancel", {"cancel_at_cycle_end": at_end})
            except Exception as ex:
                print(f"calc cancel error: {ex}")
                code, j = 0, {}
            if code != 200:
                print(f"calc cancel failed {code}: {str(j)[:300]}")
                return JSONResponse({"ok": False, "error": "Could not cancel right now. Please try again or write to support@agtechnicals.com and we will cancel it for you."})
        await conn.execute("UPDATE ag_subs SET cancelled=TRUE, next_charge=NULL WHERE id=$1", row["id"])
        rows = await _best_row(conn, uid)
        until = row["access_until"].strftime("%d %b %Y") if row["access_until"] else ""
    _mail(row["email"], "Your Calculator Pack subscription is cancelled",
          f"<h2>Cancelled</h2><p>No further charges will be made. You can keep using the calculators until <b>{until}</b>.</p>")
    return JSONResponse({"ok": True, **_state(rows)})


@calc_router.get("/api/calc/app.js")
async def calc_app(request: Request):
    cb = _cb()
    cb.rate_limit(request, "calcapp", 120, 600)
    uid = cb._tok_uid(request)
    pool = await cb.get_db()
    if not pool:
        raise HTTPException(status_code=503, detail="Service busy.")
    async with pool.acquire() as conn:
        await _ensure(conn)
        st = _state(await _best_row(conn, uid))
    if not st["access"]:
        return JSONResponse({"ok": False, "error": "Calculator Pack is not active."}, status_code=402)
    from calc_app_src import CALC_JS
    return Response(CALC_JS, media_type="application/javascript", headers={"Cache-Control": "no-store", "X-Robots-Tag": "noindex"})


# ── Webhook events (called from chat_backend.pay_webhook after the signature check) ──
async def handle_webhook_event(ev):
    event = str(ev.get("event") or "")
    if not event.startswith("subscription."):
        return False
    payload = ev.get("payload") or {}
    ent = (payload.get("subscription") or {}).get("entity") or {}
    sid = ent.get("id")
    if not sid:
        return True
    cb = _cb()
    pool = await cb.get_db()
    if not pool:
        return True
    pay = (payload.get("payment") or {}).get("entity") or {}
    pid = str(pay.get("id") or "")
    async with pool.acquire() as conn:
        await _ensure(conn)
        before = await conn.fetchrow("SELECT * FROM ag_subs WHERE rzp_sub_id=$1", sid)
        if not before:
            return True
        row = await _apply(conn, sid, ent, pid if event == "subscription.charged" else "")
    if not row:
        return True
    if event == "subscription.charged" and pid and pid != (before["last_payment_id"] or ""):
        amt = int(pay.get("amount") or 0) // 100
        nxt = row["next_charge"].strftime("%d %b %Y") if row["next_charge"] and not row["cancelled"] else ""
        if amt >= PRICE_PAISE // 100:
            _mail(row["email"], "Payment received: AG Calculator Pack",
                  f"<h2>Payment received</h2><p>We received <b>Rs {amt:,}</b> for the AG Calculator Pack. Your access is extended."
                  f"{(' Next charge: <b>' + nxt + '</b>.') if nxt else ''}</p><p>Payment ID: {_html.escape(pid)}</p>")
            try:
                await cb.admin_ping(f"CALCULATOR PACK PAYMENT Rs {amt:,}\n{row['email']}")
            except Exception:
                pass
    elif event in ("subscription.halted",) and (before["status"] != "halted"):
        _mail(row["email"], "Calculator Pack: payment failed",
              "<h2>Payment failed</h2><p>We could not collect your monthly payment, so access is paused. "
              "Subscribe again from the Calculators page to continue.</p>")
    return True


# ── Admin ────────────────────────────────────────────────────────────────────
@calc_router.get("/api/admin/calc-subs")
async def admin_calc_subs(request: Request):
    cb = _cb()
    cb.verify_admin_token(request)
    pool = await cb.get_db()
    if not pool:
        return JSONResponse({"ok": False, "subs": []})
    async with pool.acquire() as conn:
        await _ensure(conn)
        rows = await conn.fetch("SELECT * FROM ag_subs WHERE status<>'created' ORDER BY id DESC LIMIT 300")
    now = datetime.utcnow()
    return JSONResponse({"ok": True, "subs": [
        {"id": r["id"], "email": r["email"], "status": r["status"], "trial": r["trial"], "cancelled": r["cancelled"], "paid_count": r["paid_count"],
         "access_until": _iso(r["access_until"]), "active": bool(r["access_until"] and r["access_until"] > now), "created": str(r["created_at"])[:16]} for r in rows]})


class CalcGrantReq(BaseModel):
    email: str
    days: int


@calc_router.post("/api/admin/calc-grant")
async def admin_calc_grant(req: CalcGrantReq, request: Request):
    """Give a member free access for N days (gift / support). No money moves."""
    cb = _cb()
    cb.verify_admin_token(request)
    days = max(1, min(int(req.days), 365))
    pool = await cb.get_db()
    if not pool:
        return JSONResponse({"ok": False})
    async with pool.acquire() as conn:
        await _ensure(conn)
        u = await conn.fetchrow("SELECT id,email FROM ag_users WHERE LOWER(email)=$1", (req.email or "").strip().lower())
        if not u:
            return JSONResponse({"ok": False, "error": "No member with this email."})
        await conn.execute("INSERT INTO ag_subs(user_id,email,rzp_sub_id,status,trial,access_until) VALUES($1,$2,$3,'granted',FALSE,$4)",
                           u["id"], (u["email"] or "").lower(), "grant-" + uuid.uuid4().hex[:12], datetime.utcnow() + timedelta(days=days))
    return JSONResponse({"ok": True})
