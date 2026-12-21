from django.contrib import admin
from .models import AdmissionEnquiry, ContactMessage, JobApplication


@admin.register(JobApplication)
class JobApplicationAdmin(admin.ModelAdmin):
    list_display = ("name", "role", "team", "email", "phone", "created_at")
    list_filter = ("team", "created_at")
    search_fields = ("name", "email", "role", "built")
    readonly_fields = ("created_at",)


@admin.register(AdmissionEnquiry)
class AdmissionEnquiryAdmin(admin.ModelAdmin):
    list_display = ("student_name", "level", "country", "field", "email", "phone", "created_at")
    list_filter = ("level", "country", "created_at")
    search_fields = ("student_name", "email", "field", "message")
    readonly_fields = ("created_at",)


@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ("name", "reason", "email", "phone", "created_at")
    list_filter = ("reason", "created_at")
    search_fields = ("name", "email", "message")
    readonly_fields = ("created_at",)
