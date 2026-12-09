#!/usr/bin/env python3
"""
NammaLocal — Lightweight REST API + SQLite + Static File Server (Zero external dependencies).
Run: python3 server.py
"""

import hashlib
import hmac
import json
import os
import re
import secrets
import sqlite3
import time
from datetime import datetime, timezone
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, quote, urlparse

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(ROOT_DIR, "nammalocal.db")
PORT = int(os.environ.get("PORT", "8080"))
SECRET_KEY = os.environ.get("NAMMALOCAL_SECRET", "nammalocal-dev-secret-key").encode("utf-8")
PLATFORM_WA_NUMBER = "919000000000"

# In-memory session token store: token -> biz_id
SESSIONS: dict[str, str] = {}
RATE_CACHE: dict[str, list[float]] = {}

MOBILE_RE = re.compile(r"^[6-9]\d{9}$")
FSSAI_RE = re.compile(r"^\d{14}$")
PIN_RE = re.compile(r"^\d{4}$")


def check_rate_limit(key: str, max_hits: int = 2, window_sec: int = 600) -> bool:
    now = time.time()
    hits = [t for t in RATE_CACHE.get(key, []) if now - t < window_sec]
    if len(hits) >= max_hits:
        RATE_CACHE[key] = hits
        return False
    hits.append(now)
    RATE_CACHE[key] = hits
    return True


def sanitize_text(val: object, max_len: int = 300) -> str:
    if val is None:
        return ""
    s = re.sub(r"<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>", "", str(val), flags=re.I)
    s = s.replace("<", "").replace(">", "").strip()
    return s[:max_len]


def get_db() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db(seed_businesses: list[dict] | None = None, seed_orders: list[dict] | None = None) -> None:
    conn = get_db()
    cur = conn.cursor()
    cur.executescript(
        """
        CREATE TABLE IF NOT EXISTS businesses (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            owner_name TEXT NOT NULL,
            vertical TEXT NOT NULL,
            state TEXT NOT NULL,
            city TEXT NOT NULL,
            area TEXT NOT NULL,
            street TEXT NOT NULL,
            private_door_no TEXT NOT NULL,
            phone TEXT NOT NULL,
            email TEXT,
            pin TEXT NOT NULL,
            upi_id TEXT,
            fssai_number TEXT,
            is_open INTEGER DEFAULT 1,
            same_day_ready INTEGER DEFAULT 1,
            pure_veg INTEGER DEFAULT 0,
            supports_pickup INTEGER DEFAULT 1,
            supports_delivery INTEGER DEFAULT 1,
            delivery_radius_km REAL DEFAULT 2.5,
            hours TEXT,
            bio TEXT
        );

        CREATE TABLE IF NOT EXISTS items (
            id TEXT PRIMARY KEY,
            biz_id TEXT NOT NULL,
            name TEXT NOT NULL,
            category TEXT NOT NULL,
            price REAL NOT NULL,
            prep_time TEXT,
            in_stock INTEGER DEFAULT 1,
            diet TEXT DEFAULT 'na',
            attributes_json TEXT DEFAULT '{}',
            FOREIGN KEY (biz_id) REFERENCES businesses(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS orders (
            id TEXT PRIMARY KEY,
            biz_id TEXT NOT NULL,
            customer_name TEXT NOT NULL,
            customer_phone TEXT NOT NULL,
            fulfillment_mode TEXT NOT NULL,
            customer_address TEXT,
            status TEXT NOT NULL,
            created_at TEXT NOT NULL,
            items_json TEXT NOT NULL,
            total REAL NOT NULL,
            FOREIGN KEY (biz_id) REFERENCES businesses(id)
        );
        """
    )

    if seed_businesses:
        existing = cur.execute("SELECT COUNT(*) AS cnt FROM businesses").fetchone()["cnt"]
        if existing == 0:
            for b in seed_businesses:
                cur.execute(
                    """
                    INSERT INTO businesses (
                        id, name, owner_name, vertical, state, city, area, street,
                        private_door_no, phone, email, pin, upi_id, fssai_number,
                        is_open, same_day_ready, pure_veg, supports_pickup,
                        supports_delivery, delivery_radius_km, hours, bio
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        b["id"], b["name"], b["ownerName"], b["vertical"], b["state"],
                        b["city"], b["area"], b["street"], b["privateDoorNo"],
                        b["phone"], b.get("email", ""), b.get("pin", "1234"),
                        b.get("upiId", ""), b.get("fssaiNumber", ""),
                        int(bool(b.get("isOpen", True))),
                        int(bool(b.get("sameDayReady", True))),
                        int(bool(b.get("pureVeg", False))),
                        int(bool(b.get("supportsPickup", True))),
                        int(bool(b.get("supportsDelivery", True))),
                        float(b.get("deliveryRadiusKm", 2.5)),
                        b.get("hours", "8:00 AM - 8:00 PM"),
                        b.get("bio", ""),
                    ),
                )
                for it in b.get("items", []):
                    cur.execute(
                        """
                        INSERT INTO items (id, biz_id, name, category, price, prep_time, in_stock, diet, attributes_json)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        (
                            it["id"], b["id"], it["name"], it["category"], float(it["price"]),
                            it.get("prepTime", "30 mins"), int(bool(it.get("inStock", True))),
                            it.get("diet", "na"), json.dumps(it.get("attributes", {})),
                        ),
                    )
            for o in (seed_orders or []):
                cur.execute(
                    """
                    INSERT INTO orders (id, biz_id, customer_name, customer_phone, fulfillment_mode, customer_address, status, created_at, items_json, total)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        o["id"], o["bizId"], o["customerName"], o["customerPhone"],
                        o["fulfillmentMode"], o.get("customerAddress", ""),
                        o["status"], o["createdAt"], json.dumps(o["items"]), float(o["total"]),
                    ),
                )
    conn.commit()
    conn.close()


def row_to_business(row: sqlite3.Row, items: list[dict], include_private: bool = False) -> dict:
    biz = {
        "id": row["id"],
        "name": row["name"],
        "ownerName": row["owner_name"],
        "vertical": row["vertical"],
        "state": row["state"],
        "city": row["city"],
        "area": row["area"],
        "street": row["street"],
        "phone": row["phone"] if include_private else "",
        "email": (row["email"] or "") if include_private else "",
        "contactBadge": "WhatsApp Verified • Shared on Acceptance",
        "upiId": row["upi_id"] or "",
        "fssaiNumber": row["fssai_number"] or "",
        "isOpen": bool(row["is_open"]),
        "sameDayReady": bool(row["same_day_ready"]),
        "pureVeg": bool(row["pure_veg"]),
        "supportsPickup": bool(row["supports_pickup"]),
        "supportsDelivery": bool(row["supports_delivery"]),
        "deliveryRadiusKm": row["delivery_radius_km"],
        "hours": row["hours"] or "",
        "bio": row["bio"] or "",
        "items": items,
    }
    if include_private:
        biz["privateDoorNo"] = row["private_door_no"]
    return biz


def row_to_item(row: sqlite3.Row) -> dict:
    return {
        "id": row["id"],
        "name": row["name"],
        "category": row["category"],
        "price": row["price"],
        "prepTime": row["prep_time"] or "",
        "inStock": bool(row["in_stock"]),
        "diet": row["diet"] or "na",
        "attributes": json.loads(row["attributes_json"] or "{}"),
    }


def row_to_order(row: sqlite3.Row) -> dict:
    return {
        "id": row["id"],
        "bizId": row["biz_id"],
        "customerName": row["customer_name"],
        "customerPhone": row["customer_phone"],
        "fulfillmentMode": row["fulfillment_mode"],
        "customerAddress": row["customer_address"] or "",
        "status": row["status"],
        "createdAt": row["created_at"],
        "items": json.loads(row["items_json"] or "[]"),
        "total": row["total"],
    }


class NammaLocalHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT_DIR, **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def _send_json(self, payload: dict | list, status: int = 200) -> None:
        data = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def _read_json_body(self) -> dict:
        length = int(self.headers.get("Content-Length", "0") or "0")
        if length <= 0:
            return {}
        raw = self.rfile.read(length)
        return json.loads(raw.decode("utf-8"))

    def _require_owner_biz_id(self) -> str | None:
        auth_header = self.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:].strip()
            return SESSIONS.get(token)
        return None

    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path

        if path == "/api/health":
            return self._send_json({"ok": True, "service": "NammaLocal"})

        if path == "/api/bootstrap":
            conn = get_db()
            biz_rows = conn.execute("SELECT * FROM businesses").fetchall()
            item_rows = conn.execute("SELECT * FROM items").fetchall()
            items_by_biz: dict[str, list[dict]] = {}
            for r in item_rows:
                items_by_biz.setdefault(r["biz_id"], []).append(row_to_item(r))
            businesses = [
                row_to_business(b, items_by_biz.get(b["id"], []), include_private=False)
                for b in biz_rows
            ]
            conn.close()
            return self._send_json({"businesses": businesses})

        if path == "/api/orders/lookup":
            qs = parse_qs(parsed.query)
            order_id = sanitize_text((qs.get("id") or [""])[0], 24).upper()
            phone = re.sub(r"\D", "", (qs.get("phone") or [""])[0])[-10:]
            if not order_id or not MOBILE_RE.match(phone):
                return self._send_json({"error": "Valid Order ID and 10-digit mobile number required."}, 400)

            conn = get_db()
            row = conn.execute(
                "SELECT * FROM orders WHERE UPPER(id) = ? AND customer_phone = ?",
                (order_id, phone),
            ).fetchone()
            if not row:
                conn.close()
                return self._send_json({"error": "Order not found for this Order ID and mobile number."}, 404)

            order = row_to_order(row)
            biz_row = conn.execute("SELECT * FROM businesses WHERE id = ?", (order["bizId"],)).fetchone()
            conn.close()
            revealed_door = None
            revealed_phone = None
            if biz_row and order["status"] in ("accepted", "preparing", "ready", "completed"):
                revealed_door = biz_row["private_door_no"]
                revealed_phone = biz_row["phone"]
            return self._send_json({
                "order": order,
                "business": {
                    "id": biz_row["id"],
                    "name": biz_row["name"],
                    "area": biz_row["area"],
                    "street": biz_row["street"],
                    "phone": revealed_phone,
                    "contactBadge": "WhatsApp Verified • Shared on Acceptance",
                    "upiId": biz_row["upi_id"],
                    "privateDoorNo": revealed_door,
                } if biz_row else None,
            })

        if path == "/api/owner/orders":
            biz_id = self._require_owner_biz_id()
            if not biz_id:
                return self._send_json({"error": "Unauthorized"}, 401)
            conn = get_db()
            rows = conn.execute(
                "SELECT * FROM orders WHERE biz_id = ? ORDER BY created_at DESC", (biz_id,)
            ).fetchall()
            biz_row = conn.execute("SELECT * FROM businesses WHERE id = ?", (biz_id,)).fetchone()
            item_rows = conn.execute("SELECT * FROM items WHERE biz_id = ?", (biz_id,)).fetchall()
            conn.close()
            return self._send_json({
                "orders": [row_to_order(r) for r in rows],
                "business": row_to_business(biz_row, [row_to_item(i) for i in item_rows], include_private=True),
            })

        return super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        path = parsed.path
        body = self._read_json_body()

        if path == "/api/seed-init":
            init_db(body.get("businesses", []), body.get("orders", []))
            return self._send_json({"ok": True})

        if path == "/api/auth/login":
            identifier = sanitize_text(body.get("identifier", ""), 100).lower()
            pin = sanitize_text(body.get("pin", ""), 8)
            conn = get_db()
            rows = conn.execute("SELECT * FROM businesses").fetchall()
            matched = None
            for r in rows:
                if (r["phone"] == identifier or (r["email"] or "").lower() == identifier) and r["pin"] == pin:
                    matched = r
                    break
            if not matched:
                conn.close()
                return self._send_json({"error": "Invalid mobile/email or 4-digit PIN."}, 401)
            item_rows = conn.execute("SELECT * FROM items WHERE biz_id = ?", (matched["id"],)).fetchall()
            conn.close()
            token = secrets.token_urlsafe(24)
            SESSIONS[token] = matched["id"]
            return self._send_json({
                "token": token,
                "business": row_to_business(matched, [row_to_item(i) for i in item_rows], include_private=True),
            })

        if path == "/api/auth/register":
            name = sanitize_text(body.get("name"), 120)
            owner_name = sanitize_text(body.get("ownerName"), 80)
            phone = re.sub(r"\D", "", str(body.get("phone", "")))[-10:]
            pin = sanitize_text(body.get("pin", "1234"), 4)
            if not name or not owner_name or not MOBILE_RE.match(phone) or not PIN_RE.match(pin):
                return self._send_json({"error": "Valid business name, owner name, 10-digit mobile, and 4-digit PIN required."}, 400)

            biz_id = f"biz-{secrets.token_hex(4)}"
            conn = get_db()
            conn.execute(
                """
                INSERT INTO businesses (
                    id, name, owner_name, vertical, state, city, area, street,
                    private_door_no, phone, email, pin, upi_id, fssai_number,
                    is_open, same_day_ready, pure_veg, supports_pickup,
                    supports_delivery, delivery_radius_km, hours, bio
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    biz_id, name, owner_name,
                    sanitize_text(body.get("vertical", "kitchen"), 30),
                    sanitize_text(body.get("state", "Tamil Nadu"), 40),
                    sanitize_text(body.get("city", "Chennai"), 40),
                    sanitize_text(body.get("area", "Velachery"), 50),
                    sanitize_text(body.get("street", ""), 140),
                    sanitize_text(body.get("privateDoorNo", ""), 140),
                    phone,
                    sanitize_text(body.get("email", ""), 100),
                    pin,
                    sanitize_text(body.get("upiId", ""), 80),
                    sanitize_text(body.get("fssaiNumber", ""), 14),
                    1, 1, int(bool(body.get("pureVeg", False))),
                    int(bool(body.get("supportsPickup", True))),
                    int(bool(body.get("supportsDelivery", True))),
                    float(body.get("deliveryRadiusKm", 2.5)),
                    sanitize_text(body.get("hours", "8:00 AM - 8:00 PM"), 60),
                    sanitize_text(body.get("bio", ""), 300),
                ),
            )
            first_item = body.get("firstItem")
            if first_item and sanitize_text(first_item.get("name")):
                conn.execute(
                    """
                    INSERT INTO items (id, biz_id, name, category, price, prep_time, in_stock, diet, attributes_json)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        f"item-{secrets.token_hex(4)}", biz_id,
                        sanitize_text(first_item.get("name"), 120),
                        sanitize_text(first_item.get("category", "General"), 60),
                        max(1.0, float(first_item.get("price", 100))),
                        sanitize_text(first_item.get("prepTime", "30 mins"), 40),
                        1,
                        sanitize_text(first_item.get("diet", "na"), 10),
                        json.dumps(first_item.get("attributes", {})),
                    ),
                )
            conn.commit()
            biz_row = conn.execute("SELECT * FROM businesses WHERE id = ?", (biz_id,)).fetchone()
            item_rows = conn.execute("SELECT * FROM items WHERE biz_id = ?", (biz_id,)).fetchall()
            conn.close()
            token = secrets.token_urlsafe(24)
            SESSIONS[token] = biz_id
            return self._send_json({
                "token": token,
                "business": row_to_business(biz_row, [row_to_item(i) for i in item_rows], include_private=True),
            }, 201)

        if path == "/api/orders/initiate":
            # 1. Honeypot & fast-bot check
            company_website = str(body.get("company_website", "") or "").strip()
            if company_website != "":
                # Silently pretend success so crawlers do not adapt
                return self._send_json({"status": "queued", "order_id": "ORD-0000", "honeypot": True})

            form_rendered_at = float(body.get("form_rendered_at") or 0)
            if form_rendered_at <= 0 or (time.time() - form_rendered_at) < 1.5:
                return self._send_json({"error": "Submission too fast. Please wait a moment and try again.", "code": "err_too_fast"}, 400)

            turnstile_token = sanitize_text(body.get("turnstile_token", ""), 120)
            if not turnstile_token:
                return self._send_json({"error": "Please complete the human verification check.", "code": "err_turnstile"}, 400)

            biz_id = sanitize_text(body.get("bizId"), 40)
            customer_name = sanitize_text(body.get("customerName"), 80)
            customer_phone = re.sub(r"\D", "", str(body.get("customerPhone", "")))[-10:]
            mode = "delivery" if body.get("fulfillmentMode") == "delivery" else "pickup"
            address = sanitize_text(body.get("customerAddress", ""), 200)
            raw_items = body.get("items") or []

            if not biz_id or not customer_name or not MOBILE_RE.match(customer_phone) or not raw_items:
                return self._send_json({"error": "Invalid order details or mobile number."}, 400)
            if mode == "delivery" and not address:
                return self._send_json({"error": "Delivery address is required."}, 400)

            # 2. Rate-limit by IP (max 3 / 10 mins) and by customer phone (max 2 unaccepted / 10 mins)
            client_ip = self.client_address[0] if self.client_address else "unknown"
            if not check_rate_limit(f"ip:{client_ip}", max_hits=3, window_sec=600):
                return self._send_json({"error": "Too many requests from this IP. Try again shortly.", "code": "err_rate_limit"}, 429)
            if not check_rate_limit(f"phone:{customer_phone}", max_hits=2, window_sec=600):
                return self._send_json({"error": "Too many unaccepted orders (max 2 per 10 mins).", "code": "err_rate_limit"}, 429)

            sanitized_items = []
            total = 0.0
            for it in raw_items:
                qty = max(1, min(20, int(it.get("qty", 1))))
                price = max(0.0, float(it.get("price", 0)))
                total += qty * price
                sanitized_items.append({
                    "itemId": sanitize_text(it.get("itemId"), 40),
                    "name": sanitize_text(it.get("name"), 140),
                    "qty": qty,
                    "price": price,
                    "note": sanitize_text(it.get("note", ""), 120),
                })

            order_id = f"ORD-{secrets.randbelow(9000) + 1000}"
            sig = hmac.new(SECRET_KEY, f"{order_id}:{customer_phone}".encode("utf-8"), hashlib.sha256).hexdigest()[:8]
            created_at = datetime.now(timezone.utc).isoformat()
            conn = get_db()
            biz_row = conn.execute("SELECT name FROM businesses WHERE id = ?", (biz_id,)).fetchone()
            store_label = biz_row["name"] if biz_row else biz_id
            conn.execute(
                """
                INSERT INTO orders (id, biz_id, customer_name, customer_phone, fulfillment_mode, customer_address, status, created_at, items_json, total)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (order_id, biz_id, customer_name, customer_phone, mode, address, "pending_verification", created_at, json.dumps(sanitized_items), total),
            )
            conn.commit()
            conn.close()

            wa_text = f"Hi NammaLocal, confirming Order #{order_id} (Ref:{sig}) for {store_label}."
            buyer_wa_url = f"https://wa.me/{PLATFORM_WA_NUMBER}?text={quote(wa_text)}"

            return self._send_json({
                "status": "awaiting_buyer_whatsapp",
                "order_id": order_id,
                "ref_sig": sig,
                "buyer_whatsapp_url": buyer_wa_url,
                "order": {
                    "id": order_id,
                    "bizId": biz_id,
                    "customerName": customer_name,
                    "customerPhone": customer_phone,
                    "fulfillmentMode": mode,
                    "customerAddress": address,
                    "status": "pending_verification",
                    "refSig": sig,
                    "buyerWhatsappUrl": buyer_wa_url,
                    "createdAt": created_at,
                    "items": sanitized_items,
                    "total": total,
                },
            }, 201)

        if path == "/api/orders/confirm-buyer-whatsapp":
            order_id = sanitize_text(body.get("orderId", ""), 24).upper()
            phone = re.sub(r"\D", "", str(body.get("phone", "")))[-10:]
            conn = get_db()
            row = conn.execute(
                "SELECT * FROM orders WHERE UPPER(id) = ? AND customer_phone = ?",
                (order_id, phone),
            ).fetchone()
            if not row:
                conn.close()
                return self._send_json({"error": "Order not found."}, 404)
            if row["status"] == "pending_verification":
                conn.execute("UPDATE orders SET status = 'placed' WHERE id = ?", (row["id"],))
                conn.commit()
            conn.close()
            return self._send_json({"ok": True, "status": "placed", "orderId": row["id"]})

        if path == "/api/orders":
            biz_id = sanitize_text(body.get("bizId"), 40)
            customer_name = sanitize_text(body.get("customerName"), 80)
            customer_phone = re.sub(r"\D", "", str(body.get("customerPhone", "")))[-10:]
            mode = "delivery" if body.get("fulfillmentMode") == "delivery" else "pickup"
            address = sanitize_text(body.get("customerAddress", ""), 200)
            raw_items = body.get("items") or []

            if not biz_id or not customer_name or not MOBILE_RE.match(customer_phone) or not raw_items:
                return self._send_json({"error": "Invalid order details or mobile number."}, 400)
            if mode == "delivery" and not address:
                return self._send_json({"error": "Delivery address is required."}, 400)

            sanitized_items = []
            total = 0.0
            for it in raw_items:
                qty = max(1, min(20, int(it.get("qty", 1))))
                price = max(0.0, float(it.get("price", 0)))
                total += qty * price
                sanitized_items.append({
                    "itemId": sanitize_text(it.get("itemId"), 40),
                    "name": sanitize_text(it.get("name"), 140),
                    "qty": qty,
                    "price": price,
                    "note": sanitize_text(it.get("note", ""), 120),
                })

            order_id = f"ORD-{secrets.randbelow(9000) + 1000}"
            created_at = datetime.now(timezone.utc).isoformat()
            conn = get_db()
            conn.execute(
                """
                INSERT INTO orders (id, biz_id, customer_name, customer_phone, fulfillment_mode, customer_address, status, created_at, items_json, total)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (order_id, biz_id, customer_name, customer_phone, mode, address, "placed", created_at, json.dumps(sanitized_items), total),
            )
            conn.commit()
            conn.close()
            return self._send_json({
                "order": {
                    "id": order_id,
                    "bizId": biz_id,
                    "customerName": customer_name,
                    "customerPhone": customer_phone,
                    "fulfillmentMode": mode,
                    "customerAddress": address,
                    "status": "placed",
                    "createdAt": created_at,
                    "items": sanitized_items,
                    "total": total,
                }
            }, 201)

        if path.startswith("/api/orders/") and path.endswith("/cancel"):
            order_id = path.split("/")[3]
            phone = re.sub(r"\D", "", str(body.get("phone", "")))[-10:]
            conn = get_db()
            row = conn.execute(
                "SELECT * FROM orders WHERE UPPER(id) = ? AND customer_phone = ?",
                (order_id.upper(), phone),
            ).fetchone()
            if not row:
                conn.close()
                return self._send_json({"error": "Order not found."}, 404)
            if row["status"] in ("preparing", "ready", "completed", "cancelled"):
                conn.close()
                return self._send_json({"error": "Order cannot be cancelled once preparation has started."}, 409)
            conn.execute("UPDATE orders SET status = 'cancelled' WHERE id = ?", (row["id"],))
            conn.commit()
            conn.close()
            return self._send_json({"ok": True, "status": "cancelled"})

        if path == "/api/owner/items":
            biz_id = self._require_owner_biz_id()
            if not biz_id:
                return self._send_json({"error": "Unauthorized"}, 401)
            item_id = f"item-{secrets.token_hex(4)}"
            name = sanitize_text(body.get("name"), 140)
            category = sanitize_text(body.get("category", "General"), 60)
            price = max(1.0, float(body.get("price", 50)))
            prep_time = sanitize_text(body.get("prepTime", "30 mins"), 40)
            diet = sanitize_text(body.get("diet", "na"), 10)
            attrs = body.get("attributes") or {}
            conn = get_db()
            conn.execute(
                """
                INSERT INTO items (id, biz_id, name, category, price, prep_time, in_stock, diet, attributes_json)
                VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)
                """,
                (item_id, biz_id, name, category, price, prep_time, diet, json.dumps(attrs)),
            )
            conn.commit()
            conn.close()
            return self._send_json({
                "item": {
                    "id": item_id, "name": name, "category": category, "price": price,
                    "prepTime": prep_time, "inStock": True, "diet": diet, "attributes": attrs,
                }
            }, 201)

        return self._send_json({"error": "Not found"}, 404)

    def do_PATCH(self):
        parsed = urlparse(self.path)
        path = parsed.path
        body = self._read_json_body()
        biz_id = self._require_owner_biz_id()
        if not biz_id:
            return self._send_json({"error": "Unauthorized"}, 401)

        if path == "/api/owner/business":
            conn = get_db()
            if "isOpen" in body:
                conn.execute("UPDATE businesses SET is_open = ? WHERE id = ?", (int(bool(body["isOpen"])), biz_id))
            if "hours" in body:
                conn.execute("UPDATE businesses SET hours = ? WHERE id = ?", (sanitize_text(body["hours"], 60), biz_id))
            if "fssaiNumber" in body:
                fssai = sanitize_text(body["fssaiNumber"], 14)
                if fssai and not FSSAI_RE.match(fssai):
                    conn.close()
                    return self._send_json({"error": "FSSAI must be 14 digits."}, 400)
                conn.execute("UPDATE businesses SET fssai_number = ? WHERE id = ?", (fssai, biz_id))
            conn.commit()
            conn.close()
            return self._send_json({"ok": True})

        if path.startswith("/api/owner/orders/") and path.endswith("/status"):
            order_id = path.split("/")[4]
            new_status = sanitize_text(body.get("status"), 20)
            if new_status not in ("placed", "accepted", "preparing", "ready", "completed", "cancelled"):
                return self._send_json({"error": "Invalid status"}, 400)
            conn = get_db()
            res = conn.execute(
                "UPDATE orders SET status = ? WHERE id = ? AND biz_id = ?",
                (new_status, order_id, biz_id),
            )
            conn.commit()
            conn.close()
            if res.rowcount == 0:
                return self._send_json({"error": "Order not found for your store"}, 404)
            return self._send_json({"ok": True, "status": new_status})

        if path.startswith("/api/owner/items/"):
            item_id = path.split("/")[4]
            conn = get_db()
            if "inStock" in body:
                res = conn.execute(
                    "UPDATE items SET in_stock = ? WHERE id = ? AND biz_id = ?",
                    (int(bool(body["inStock"])), item_id, biz_id),
                )
                conn.commit()
                conn.close()
                if res.rowcount == 0:
                    return self._send_json({"error": "Item not found"}, 404)
                return self._send_json({"ok": True})
            conn.close()

        return self._send_json({"error": "Not found"}, 404)

    def do_DELETE(self):
        parsed = urlparse(self.path)
        path = parsed.path
        biz_id = self._require_owner_biz_id()
        if not biz_id:
            return self._send_json({"error": "Unauthorized"}, 401)
        if path.startswith("/api/owner/items/"):
            item_id = path.split("/")[4]
            conn = get_db()
            conn.execute("DELETE FROM items WHERE id = ? AND biz_id = ?", (item_id, biz_id))
            conn.commit()
            conn.close()
            return self._send_json({"ok": True})
        return self._send_json({"error": "Not found"}, 404)


if __name__ == "__main__":
    init_db()
    server = ThreadingHTTPServer(("127.0.0.1", PORT), NammaLocalHandler)
    print(f"NammaLocal server running at http://127.0.0.1:{PORT}")
    server.serve_forever()
