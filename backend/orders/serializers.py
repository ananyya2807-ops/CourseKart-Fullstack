from rest_framework import serializers
from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = (
            'id',
            'course',
            'course_title',
            'course_academy',
            'course_level',
            'course_image',
            'unit_price',
            'quantity',
            'line_total',
            'status',
        )


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    item_count = serializers.SerializerMethodField()
    can_cancel = serializers.SerializerMethodField()
    address = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = (
            'id',
            'order_number',
            'payment_method',
            'invoice_type',
            'status',
            'is_paid',
            'total_amount',
            'item_count',
            'can_cancel',
            'address',
            'created_at',
            'items',
        )

    def get_item_count(self, obj):
        return sum(i.quantity for i in obj.items.all())

    def get_can_cancel(self, obj):
        return obj.status == 'placed'

    def get_address(self, obj):
        return {
            'full_name': obj.full_name,
            'phone': obj.phone,
            'address': obj.address,
            'city': obj.city,
            'state': obj.state,
            'pincode': obj.pincode,
        }


class CheckoutSerializer(serializers.Serializer):
    payment_method = serializers.ChoiceField(choices=['COD', 'ONLINE'])
    invoice_type = serializers.ChoiceField(choices=['PERSONAL', 'COMPANY'])
    address = serializers.DictField()

    def validate_address(self, addr):
        required_fields = ['full_name', 'phone', 'address', 'city', 'state', 'pincode']
        missing = [k for k in required_fields if not str(addr.get(k, '')).strip()]
        if missing:
            raise serializers.ValidationError(f"Missing address fields: {', '.join(missing)}")
        return addr
