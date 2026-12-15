from decimal import Decimal
from rest_framework import serializers
from .models import Cart, CartItem


class CartItemSerializer(serializers.ModelSerializer):
    course_title = serializers.CharField(source='course.title', read_only=True)
    course_academy = serializers.CharField(source='course.academy', read_only=True)
    course_level = serializers.CharField(source='course.level', read_only=True)
    course_price = serializers.DecimalField(source='course.price', max_digits=10, decimal_places=2, read_only=True)
    course_image = serializers.CharField(source='course.imageUrl', read_only=True)
    is_pro = serializers.BooleanField(source='course.is_pro', read_only=True)
    subtotal = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = (
            'id',
            'course',
            'course_title',
            'course_academy',
            'course_level',
            'course_price',
            'course_image',
            'is_pro',
            'quantity',
            'subtotal',
        )

    def get_subtotal(self, obj):
        return f"{(obj.course.price * obj.quantity):.2f}"


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total_items = serializers.SerializerMethodField()
    total_price = serializers.SerializerMethodField()

    class Meta:
        model = Cart
        fields = ('id', 'items', 'total_items', 'total_price')

    def get_total_items(self, obj):
        return sum(item.quantity for item in obj.items.all())

    def get_total_price(self, obj):
        total = sum((item.course.price * item.quantity for item in obj.items.all()), Decimal('0.00'))
        return f"{total:.2f}"
