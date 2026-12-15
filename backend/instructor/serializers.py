from rest_framework import serializers
from courses.models import Course
from orders.models import OrderItem


class InstructorCourseSerializer(serializers.ModelSerializer):
    image_url = serializers.CharField(source='imageUrl', required=False, allow_blank=True)

    class Meta:
        model = Course
        fields = (
            'id',
            'title',
            'academy',
            'level',
            'duration_hours',
            'category',
            'price',
            'imageUrl',
            'image_url',
            'rating',
            'total_reviews',
            'availability',
            'is_pro',
            'description',
            'instructor',
        )
        read_only_fields = ('id', 'rating', 'total_reviews', 'instructor')


class InstructorOrderItemSerializer(serializers.ModelSerializer):
    order_number = serializers.CharField(source='order.order_number', read_only=True)
    order_id = serializers.IntegerField(source='order.id', read_only=True)
    buyer_username = serializers.CharField(source='order.user.username', read_only=True)
    invoice_type = serializers.CharField(source='order.invoice_type', read_only=True)
    payment_method = serializers.CharField(source='order.payment_method', read_only=True)
    created_at = serializers.DateTimeField(source='order.created_at', read_only=True)

    class Meta:
        model = OrderItem
        fields = (
            'id',
            'order_id',
            'order_number',
            'buyer_username',
            'invoice_type',
            'payment_method',
            'course_title',
            'course_academy',
            'course_level',
            'quantity',
            'unit_price',
            'line_total',
            'status',
            'created_at',
        )
