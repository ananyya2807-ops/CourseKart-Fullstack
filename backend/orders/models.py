import uuid
from django.conf import settings
from django.db import models
from courses.models import Course


class Order(models.Model):
    STATUS_CHOICES = (
        ('placed', 'Placed'),
        ('shipped', 'Shipped'),
        ('delivered', 'Delivered'),
        ('cancelled', 'Cancelled'),
    )
    PAYMENT_CHOICES = (
        ('COD', 'COD'),
        ('ONLINE', 'ONLINE'),
    )
    INVOICE_CHOICES = (
        ('PERSONAL', 'PERSONAL'),
        ('COMPANY', 'COMPANY'),
    )

    order_number = models.CharField(max_length=40, unique=True, blank=True)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='orders')
    payment_method = models.CharField(max_length=20, choices=PAYMENT_CHOICES, default='COD')
    invoice_type = models.CharField(max_length=20, choices=INVOICE_CHOICES, default='PERSONAL')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='placed')
    is_paid = models.BooleanField(default=False)
    total_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)

    full_name = models.CharField(max_length=150)
    phone = models.CharField(max_length=30)
    address = models.TextField()
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=100)
    pincode = models.CharField(max_length=20)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at', '-id']

    def save(self, *args, **kwargs):
        if not self.order_number:
            self.order_number = f"CK-{uuid.uuid4().hex[:8].upper()}"
        super().save(*args, **kwargs)

    def sync_from_items(self):
        items = list(self.items.all())
        if not items:
            return
        statuses = [i.status for i in items]
        if all(s == 'cancelled' for s in statuses):
            self.status = 'cancelled'
        elif all(s == 'delivered' for s in statuses):
            self.status = 'delivered'
        elif any(s in ('delivered', 'shipped') for s in statuses):
            self.status = 'shipped'
        else:
            self.status = 'placed'

        if self.payment_method == 'ONLINE':
            self.is_paid = self.status != 'cancelled'
        else:
            self.is_paid = (self.status == 'delivered')
        self.save()

    def __str__(self):
        return f"{self.order_number} ({self.user.username})"


class OrderItem(models.Model):
    STATUS_CHOICES = (
        ('placed', 'Placed'),
        ('shipped', 'Shipped'),
        ('delivered', 'Delivered'),
        ('cancelled', 'Cancelled'),
    )

    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    course = models.ForeignKey(Course, on_delete=models.SET_NULL, null=True, blank=True, related_name='order_items')
    instructor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='sold_items',
    )
    course_title = models.CharField(max_length=200)
    course_academy = models.CharField(max_length=150)
    course_level = models.CharField(max_length=20, default='Beginner')
    course_image = models.URLField(max_length=500, blank=True, default='')
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)
    quantity = models.PositiveIntegerField(default=1)
    line_total = models.DecimalField(max_digits=12, decimal_places=2)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='placed')

    class Meta:
        ordering = ['id']

    def __str__(self):
        return f"{self.order.order_number} - {self.course_title} x{self.quantity}"
