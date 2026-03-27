from django.db import models
from django.contrib.auth.models import User


class Goal(models.Model):
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('completed', 'Completed'),
        ('paused', 'Paused'),
    ]

    SAVING_MODE_CHOICES = [
        ('roundoff', 'Round-Off'),
        ('percentage', 'Percentage'),
        ('fixed', 'Fixed Amount'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='goals')
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    target_amount = models.DecimalField(max_digits=10, decimal_places=2)
    saved_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    daily_target = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    saving_mode = models.CharField(max_length=20, choices=SAVING_MODE_CHOICES, default='fixed')
    saving_value = models.DecimalField(max_digits=6, decimal_places=2, default=0)  # % or amount
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')
    emoji = models.CharField(max_length=10, default='🎯')
    deadline = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.title} ({self.user.username})"

    @property
    def progress_percentage(self):
        if self.target_amount == 0:
            return 0
        return round((float(self.saved_amount) / float(self.target_amount)) * 100, 1)

    @property
    def remaining_amount(self):
        return float(self.target_amount) - float(self.saved_amount)
