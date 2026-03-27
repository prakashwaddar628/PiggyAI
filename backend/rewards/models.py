from django.db import models
from django.contrib.auth.models import User


class Reward(models.Model):
    CATEGORY_CHOICES = [
        ('streak', 'Streak Reward'),
        ('goal', 'Goal Completion'),
        ('challenge', 'Challenge'),
        ('bonus', 'Bonus'),
    ]

    title = models.CharField(max_length=200)
    description = models.TextField()
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='bonus')
    coins_amount = models.PositiveIntegerField(default=0)
    badge_emoji = models.CharField(max_length=10, default='🎁')
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return self.title


class UserReward(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='user_rewards')
    reward = models.ForeignKey(Reward, on_delete=models.CASCADE)
    coins_earned = models.PositiveIntegerField(default=0)
    earned_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-earned_at']

    def __str__(self):
        return f"{self.user.username} - {self.reward.title}"


class Challenge(models.Model):
    title = models.CharField(max_length=200)
    description = models.TextField()
    target_coins = models.PositiveIntegerField(default=50)
    duration_days = models.PositiveIntegerField(default=7)
    emoji = models.CharField(max_length=10, default='🏆')
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return self.title
