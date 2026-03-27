from django.db import models
from django.contrib.auth.models import User


class SMSLog(models.Model):
    CATEGORY_CHOICES = [
        ('credit', 'Credit / Income'),
        ('debit', 'Debit / Expense'),
        ('unknown', 'Unknown'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='sms_logs')
    raw_content = models.TextField()
    amount = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='unknown')
    merchant_name = models.CharField(max_length=200, blank=True)
    auto_saved_amount = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    goal = models.ForeignKey(
        'goals.Goal', on_delete=models.SET_NULL, null=True, blank=True, related_name='sms_contributions'
    )
    received_at = models.DateTimeField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-received_at']

    def __str__(self):
        return f"{self.user.username} | {self.category} | ₹{self.amount}"
