# VolGO Website (Frontend + Django Backend)

Organized into clean `frontend/`, `backend/`, and `scripts/` folders.

## Folder Structure

```text
VolGO/
├── frontend/                  # HTML pages, CSS, JS, images, SEO files
│   ├── index.html
│   ├── 404.html
│   ├── about/
│   ├── careers/               # Form posts to /api/careers/apply/
│   ├── construction-project-management/
│   ├── contact/               # Form posts to /api/contact/
│   ├── creative-studio/
│   ├── education-trade/       # Form posts to /api/admissions/enquire/
│   ├── technology/
│   ├── travel-hospitality/
│   ├── assets/
│   ├── css/style.css
│   └── js/main.js
├── backend/                   # Django backend project
│   ├── manage.py
│   ├── requirements.txt
│   ├── volgo_backend/         # Project settings, URLs, WSGI/ASGI
│   └── core/                  # Models, Admin, API endpoints & frontend serving
│       ├── models.py          # JobApplication, AdmissionEnquiry, ContactMessage
│       ├── admin.py
│       ├── views.py
│       └── urls.py
└── scripts/
    └── greenery.py            # SVG plant generator script
```

## Setup & Run (Django)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py makemigrations
python manage.py migrate
python manage.py createsuperuser   # optional, to view submissions in /admin/
python manage.py runserver
```

Then open:
- Website: `http://127.0.0.1:8000/`
- Django Admin: `http://127.0.0.1:8000/admin/`

## API Endpoints

| Endpoint | Method | Form |
|---|---|---|
| `/api/careers/apply/` | `POST` | Careers job application (supports CV upload to `backend/media/cvs/`) |
| `/api/admissions/enquire/` | `POST` | Education & Trade admission enquiry |
| `/api/contact/` | `POST` | Contact page message |
