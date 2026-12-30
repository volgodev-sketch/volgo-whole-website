import base64
import html
import json
import mimetypes
import os
import urllib.error
import urllib.parse
import urllib.request
from http.server import BaseHTTPRequestHandler

NOTIFY_EMAIL = "volgo.dev@gmail.com"
SENDER_EMAIL = "onboarding@resend.dev"


class handler(BaseHTTPRequestHandler):
    def _respond(self, status, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        api_key = os.environ.get("RESEND_API_KEY", "").strip()
        if not api_key:
            self._respond(500, {"ok": False, "error": "RESEND_API_KEY is not configured."})
            return

        length = int(self.headers.get("Content-Length", 0))
        raw = self.rfile.read(length) if length > 0 else b""
        ctype = self.headers.get("Content-Type", "")

        fields = {}
        attachments = []
        if "application/json" in ctype:
            try:
                data = json.loads(raw.decode("utf-8"))
                if isinstance(data, dict):
                    fields = {str(k): str(v) for k, v in data.items()}
            except Exception:
                fields = {}
        elif "application/x-www-form-urlencoded" in ctype:
            parsed = urllib.parse.parse_qs(raw.decode("utf-8", errors="replace"), keep_blank_values=True)
            fields = {k: ", ".join(v) for k, v in parsed.items()}
        elif "multipart/form-data" in ctype:
            boundary = None
            for part in ctype.split(";"):
                part = part.strip()
                if part.startswith("boundary="):
                    boundary = part.split("=", 1)[1].strip('"')
                    break
            if boundary:
                sep = ("--" + boundary).encode("utf-8")
                for chunk in raw.split(sep):
                    if b"Content-Disposition" not in chunk:
                        continue
                    head_body = chunk.split(b"\r\n\r\n", 1)
                    if len(head_body) != 2:
                        continue
                    header_txt = head_body[0].decode("utf-8", errors="replace")
                    body_bytes = head_body[1]
                    if body_bytes.endswith(b"\r\n"):
                        body_bytes = body_bytes[:-2]
                    if body_bytes.endswith(b"--"):
                        body_bytes = body_bytes[:-2]
                    if body_bytes.endswith(b"\r\n"):
                        body_bytes = body_bytes[:-2]

                    if 'filename="' in header_txt:
                        fname = ""
                        for seg in header_txt.split(";"):
                            seg = seg.strip()
                            if seg.startswith("filename="):
                                fname = seg.split("=", 1)[1].strip().strip('"')
                                break
                        # Remove any trailing newline/quote artifacts
                        fname = fname.splitlines()[0].strip()
                        if fname and body_bytes:
                            att_type = mimetypes.guess_type(fname)[0] or "application/octet-stream"
                            attachments.append({
                                "filename": fname,
                                "content": base64.b64encode(body_bytes).decode("ascii"),
                                "content_type": att_type,
                            })
                            fields["attachment"] = fname
                        continue

                    name = None
                    for seg in header_txt.split(";"):
                        seg = seg.strip()
                        if seg.startswith("name="):
                            name = seg.split("=", 1)[1].strip().strip('"')
                            break
                    if name:
                        val = body_bytes.decode("utf-8", errors="replace").strip()
                        fields[name] = val

        subject_name = fields.get("name") or fields.get("student_name") or "Website Visitor"
        subject_tag = fields.get("reason") or fields.get("role") or fields.get("level") or "Enquiry"
        subject = f"VolGO Form: {subject_tag} ({subject_name})"

        rows = "".join(
            f"<p><strong>{html.escape(k.replace('_', ' ').title())}:</strong> {html.escape(v)}</p>"
            for k, v in fields.items()
            if v
        )
        body_html = f"<h3>New Website Submission</h3>{rows or '<p>(No fields received)</p>'}"

        email_payload = {
            "from": SENDER_EMAIL,
            "to": [NOTIFY_EMAIL],
            "subject": subject,
            "html": body_html,
        }
        if attachments:
            email_payload["attachments"] = attachments

        req = urllib.request.Request(
            "https://api.resend.com/emails",
            data=json.dumps(email_payload).encode("utf-8"),
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
                "User-Agent": "VolGO-Site/1.0",
            },
            method="POST",
        )

        try:
            with urllib.request.urlopen(req, timeout=20) as resp:
                resp.read()
            self._respond(200, {"ok": True, "message": "Sent successfully."})
        except urllib.error.HTTPError as e:
            err_body = e.read().decode("utf-8", errors="replace")
            self._respond(502, {"ok": False, "error": err_body or str(e)})
        except Exception as e:
            self._respond(500, {"ok": False, "error": str(e)})
