from django.conf import settings
from django.db import models


class Course(models.Model):
    LEVEL_CHOICES = (
        ('Beginner', 'Beginner'),
        ('Intermediate', 'Intermediate'),
        ('Advanced', 'Advanced'),
    )
    CATEGORY_CHOICES = (
        ('Programming', 'Programming'),
        ('Design', 'Design'),
        ('Data Science', 'Data Science'),
        ('Business', 'Business'),
        ('Music', 'Music'),
    )
    AVAILABILITY_CHOICES = (
        ('Open', 'Open'),
        ('Closed', 'Closed'),
    )

    title = models.CharField(max_length=200)
    academy = models.CharField(max_length=150)
    level = models.CharField(max_length=20, choices=LEVEL_CHOICES, default='Beginner')
    duration_hours = models.PositiveIntegerField(default=10)
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    imageUrl = models.URLField(max_length=500, blank=True, default='')
    rating = models.FloatField(default=4.5)
    total_reviews = models.PositiveIntegerField(default=120)
    availability = models.CharField(max_length=20, choices=AVAILABILITY_CHOICES, default='Open')
    is_pro = models.BooleanField(default=False)
    description = models.TextField(blank=True, default='')
    instructor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='courses',
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['id']

    def __str__(self):
        return f"{self.id}: {self.title}"
