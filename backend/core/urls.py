from django.urls import path, re_path
from . import views

urlpatterns = [
    # API endpoints for the 3 site forms
    path("api/careers/apply/", views.apply_job, name="api_careers_apply"),
    path("api/admissions/enquire/", views.admission_enquiry, name="api_admissions_enquire"),
    path("api/contact/", views.contact_message, name="api_contact"),

    # Serve frontend HTML pages and static assets (/css/, /js/, /assets/, /about/, etc.)
    re_path(r"^(?P<path>.*)$", views.serve_frontend, name="frontend"),
]
