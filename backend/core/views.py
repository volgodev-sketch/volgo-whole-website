import html
import mimetypes
import os
from pathlib import Path

from django.conf import settings
from django.http import FileResponse, Http404, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST

from .models import AdmissionEnquiry, ContactMessage, JobApplication

FRONTEND_DIR = Path(settings.FRONTEND_DIR).resolve()
NOTIFY_EMAIL = "volgo.dev@gmail.com"
SENDER_EMAIL = "onboarding@resend.dev"


def _send_notification(subject, body_html):
    """Send email notification when RESEND_API_KEY is configured."""
    api_key = os.environ.get("RESEND_API_KEY", "").strip()
    if not api_key:
        return
    try:
        import resend
        resend.api_key = api_key
        resend.Emails.send({
            "from": SENDER_EMAIL,
            "to": NOTIFY_EMAIL,
            "subject": subject,
            "html": body_html,
        })
    except Exception:
        # Do not break form submission if email delivery fails
        pass


@csrf_exempt
@require_POST
def apply_job(request):
    """Handle Careers job application form (supports CV file upload)."""
    name = request.POST.get("name", "").strip()
    email = request.POST.get("email", "").strip()
    phone = request.POST.get("phone", "").strip()
    team = request.POST.get("team", "").strip()
    role = request.POST.get("role", "").strip()
    built = request.POST.get("built", "").strip()

    if not all([name, email, phone, team, role, built]):
        return JsonResponse({"ok": False, "error": "Please fill in all required fields."}, status=400)

    portfolio = request.POST.get("portfolio", "").strip()
    linkedin = request.POST.get("linkedin", "").strip()
    app = JobApplication.objects.create(
        name=name,
        email=email,
        phone=phone,
        team=team,
        role=role,
        cv=request.FILES.get("cv"),
        portfolio=portfolio,
        linkedin=linkedin,
        built=built,
    )
    _send_notification(
        f"New Job Application: {role} ({name})",
        (
            f"<h3>New Job Application</h3>"
            f"<p><strong>Name:</strong> {html.escape(name)}</p>"
            f"<p><strong>Email:</strong> {html.escape(email)}</p>"
            f"<p><strong>Phone:</strong> {html.escape(phone)}</p>"
            f"<p><strong>Team:</strong> {html.escape(team)}</p>"
            f"<p><strong>Role:</strong> {html.escape(role)}</p>"
            f"<p><strong>Drive / Portfolio Link:</strong> {html.escape(portfolio) or 'N/A'}</p>"
            f"<p><strong>LinkedIn:</strong> {html.escape(linkedin) or 'N/A'}</p>"
            f"<p><strong>What they built:</strong><br>{html.escape(built)}</p>"
        ),
    )
    return JsonResponse({"ok": True, "id": app.id, "message": "Application received."})


@csrf_exempt
@require_POST
def admission_enquiry(request):
    """Handle Education & Trade study-abroad admission enquiry form."""
    student_name = request.POST.get("student_name", "").strip()
    phone = request.POST.get("phone", "").strip()
    email = request.POST.get("email", "").strip()
    level = request.POST.get("level", "").strip()

    if not all([student_name, phone, email, level]):
        return JsonResponse({"ok": False, "error": "Please fill in all required fields."}, status=400)

    country = request.POST.get("country", "").strip()
    field = request.POST.get("field", "").strip()
    message = request.POST.get("message", "").strip()
    enquiry = AdmissionEnquiry.objects.create(
        student_name=student_name,
        phone=phone,
        email=email,
        level=level,
        country=country,
        field=field,
        message=message,
    )
    _send_notification(
        f"New Admission Enquiry: {student_name}",
        (
            f"<h3>New Admission Enquiry</h3>"
            f"<p><strong>Student:</strong> {html.escape(student_name)}</p>"
            f"<p><strong>Phone:</strong> {html.escape(phone)}</p>"
            f"<p><strong>Email:</strong> {html.escape(email)}</p>"
            f"<p><strong>Level:</strong> {html.escape(level)}</p>"
            f"<p><strong>Country:</strong> {html.escape(country) or 'N/A'}</p>"
            f"<p><strong>Field:</strong> {html.escape(field) or 'N/A'}</p>"
            f"<p><strong>Message:</strong><br>{html.escape(message) or 'N/A'}</p>"
        ),
    )
    return JsonResponse({"ok": True, "id": enquiry.id, "message": "Enquiry received."})


@csrf_exempt
@require_POST
def contact_message(request):
    """Handle Contact page message form."""
    name = request.POST.get("name", "").strip()
    phone = request.POST.get("phone", "").strip()
    email = request.POST.get("email", "").strip()
    reason = request.POST.get("reason", "").strip()
    message = request.POST.get("message", "").strip()

    if not all([name, phone, email, reason, message]):
        return JsonResponse({"ok": False, "error": "Please fill in all required fields."}, status=400)

    msg = ContactMessage.objects.create(
        name=name,
        phone=phone,
        email=email,
        reason=reason,
        message=message,
    )
    _send_notification(
        f"New Contact Message: {reason} ({name})",
        (
            f"<h3>New Contact Message</h3>"
            f"<p><strong>Name:</strong> {html.escape(name)}</p>"
            f"<p><strong>Phone:</strong> {html.escape(phone)}</p>"
            f"<p><strong>Email:</strong> {html.escape(email)}</p>"
            f"<p><strong>Reason:</strong> {html.escape(reason)}</p>"
            f"<p><strong>Message:</strong><br>{html.escape(message)}</p>"
        ),
    )
    return JsonResponse({"ok": True, "id": msg.id, "message": "Message received."})


def serve_frontend(request, path=""):
    """Serve static pages and assets from ../frontend/ with clean URL support."""
    rel = path.lstrip("/")
    target = (FRONTEND_DIR / rel).resolve()

    # Prevent path traversal outside FRONTEND_DIR
    if FRONTEND_DIR not in target.parents and target != FRONTEND_DIR:
        raise Http404("Not found")

    # If directory, serve its index.html
    if target.is_dir():
        target = target / "index.html"

    if not target.exists() or not target.is_file():
        not_found = FRONTEND_DIR / "404.html"
        if not_found.exists():
            return FileResponse(open(not_found, "rb"), content_type="text/html; charset=utf-8", status=404)
        raise Http404("Page not found")

    content_type, _ = mimetypes.guess_type(str(target))
    return FileResponse(open(target, "rb"), content_type=content_type or "application/octet-stream")
