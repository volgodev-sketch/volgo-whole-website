from django.db import models


class JobApplication(models.Model):
    name = models.CharField(max_length=150)
    email = models.EmailField()
    phone = models.CharField(max_length=30)
    team = models.CharField(max_length=100)
    role = models.CharField(max_length=150)
    cv = models.FileField(upload_to="cvs/", blank=True, null=True)
    portfolio = models.URLField(blank=True)
    linkedin = models.URLField(blank=True)
    built = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.name} — {self.role} ({self.team})"


class AdmissionEnquiry(models.Model):
    student_name = models.CharField(max_length=150)
    phone = models.CharField(max_length=30)
    email = models.EmailField()
    level = models.CharField(max_length=100)
    country = models.CharField(max_length=100, blank=True)
    field = models.CharField(max_length=150, blank=True)
    message = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name_plural = "Admission enquiries"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.student_name} — {self.level} ({self.country or 'Any'})"


class ContactMessage(models.Model):
    name = models.CharField(max_length=150)
    phone = models.CharField(max_length=30)
    email = models.EmailField()
    reason = models.CharField(max_length=100)
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.name} — {self.reason}"
