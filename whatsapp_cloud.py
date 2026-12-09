"""
Meta WhatsApp Business Cloud API & OTP Delivery Adapter (Zero external dependencies).
Reads WABA_* and SMS_WEBHOOK_URL from environment variables.
When env vars are unset, operates cleanly in Sandbox Simulator Mode without failing.
"""

import hashlib
import hmac
import json
import os
import urllib.error
import urllib.request


def get_waba_config() -> dict:
    phone_id = os.environ.get("WABA_PHONE_NUMBER_ID", "").strip()
    token = os.environ.get("WABA_ACCESS_TOKEN", "").strip()
    verify_token = os.environ.get("WABA_VERIFY_TOKEN", "nammalocal_verify_2026").strip()
    app_secret = os.environ.get("WABA_APP_SECRET", "").strip()
    platform_number = os.environ.get("PLATFORM_WA_NUMBER", "919000000000").strip()
    sms_webhook = os.environ.get("SMS_WEBHOOK_URL", "").strip()
    return {
        "configured": bool(phone_id and token),
        "phone_number_id": phone_id,
        "access_token": token,
        "verify_token": verify_token,
        "app_secret": app_secret,
        "platform_number": platform_number,
        "sms_webhook": sms_webhook,
    }


def _normalize_e164_india(phone: str) -> str:
    digits = "".join(ch for ch in str(phone or "") if ch.isdigit())
    if len(digits) == 10:
        return f"91{digits}"
    return digits


def _post_graph_api(payload: dict) -> dict:
    cfg = get_waba_config()
    if not cfg["configured"]:
        return {"ok": True, "mode": "sandbox", "payload": payload}

    url = f"https://graph.facebook.com/v21.0/{cfg['phone_number_id']}/messages"
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        method="POST",
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {cfg['access_token']}",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=8) as resp:
            return {"ok": True, "mode": "live", "response": json.loads(resp.read().decode("utf-8"))}
    except urllib.error.HTTPError as exc:
        err_body = exc.read().decode("utf-8", errors="replace")
        return {"ok": False, "mode": "live", "status": exc.code, "error": err_body}
    except Exception as exc:
        return {"ok": False, "mode": "live", "error": str(exc)}


def send_whatsapp_text(to_phone: str, body: str) -> dict:
    payload = {
        "messaging_product": "whatsapp",
        "to": _normalize_e164_india(to_phone),
        "type": "text",
        "text": {"preview_url": False, "body": body},
    }
    return _post_graph_api(payload)


def send_whatsapp_interactive(to_phone: str, body: str, buttons: list[dict]) -> dict:
    """
    buttons: [{"id": "ACCEPT:ORD-4821", "title": "Accept Order"}, ...]
    """
    payload = {
        "messaging_product": "whatsapp",
        "to": _normalize_e164_india(to_phone),
        "type": "interactive",
        "interactive": {
            "type": "button",
            "body": {"text": body},
            "action": {
                "buttons": [
                    {
                        "type": "reply",
                        "reply": {
                            "id": str(b["id"])[:256],
                            "title": str(b["title"])[:20],
                        },
                    }
                    for b in buttons[:3]
                ]
            },
        },
    }
    return _post_graph_api(payload)


def send_otp_message(phone: str, otp_code: str, channel: str = "whatsapp") -> dict:
    cfg = get_waba_config()
    text = f"LocalMarket verification code: {otp_code}. Valid for 5 minutes. Do not share this code."

    if channel == "sms" and cfg["sms_webhook"]:
        req = urllib.request.Request(
            cfg["sms_webhook"],
            data=json.dumps({"phone": _normalize_e164_india(phone), "message": text, "otp": otp_code}).encode("utf-8"),
            method="POST",
            headers={"Content-Type": "application/json"},
        )
        try:
            with urllib.request.urlopen(req, timeout=6) as resp:
                return {"ok": True, "mode": "live_sms", "status": resp.status}
        except Exception as exc:
            return {"ok": False, "mode": "live_sms", "error": str(exc)}

    if cfg["configured"]:
        return send_whatsapp_text(phone, text)

    return {"ok": True, "mode": "sandbox", "dev_otp": otp_code}


def verify_meta_signature(raw_body: bytes, signature_header: str) -> bool:
    cfg = get_waba_config()
    secret = cfg["app_secret"]
    if not secret:
        return True
    if not signature_header or not signature_header.startswith("sha256="):
        return False
    expected = "sha256=" + hmac.new(secret.encode("utf-8"), raw_body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, signature_header.strip())
