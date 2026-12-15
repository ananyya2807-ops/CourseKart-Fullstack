from decimal import Decimal
from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from cart.models import Cart
from .models import Order, OrderItem
from .serializers import CheckoutSerializer, OrderSerializer


class OrderListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        orders = Order.objects.filter(user=request.user).prefetch_related('items')
        return Response(OrderSerializer(orders, many=True).data)

    @transaction.atomic
    def post(self, request):
        serializer = CheckoutSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        cart = Cart.objects.filter(user=request.user).prefetch_related('items__course__instructor').first()
        if not cart or not cart.items.exists():
            return Response({"detail": "Your cart is empty."}, status=status.HTTP_400_BAD_REQUEST)

        addr = serializer.validated_data['address']
        payment_method = serializer.validated_data['payment_method']
        invoice_type = serializer.validated_data['invoice_type']

        total = Decimal('0.00')
        for item in cart.items.all():
            total += item.course.price * item.quantity

        order = Order.objects.create(
            user=request.user,
            payment_method=payment_method,
            invoice_type=invoice_type,
            status='placed',
            is_paid=(payment_method == 'ONLINE'),
            total_amount=total,
            full_name=str(addr['full_name']).strip(),
            phone=str(addr['phone']).strip(),
            address=str(addr['address']).strip(),
            city=str(addr['city']).strip(),
            state=str(addr['state']).strip(),
            pincode=str(addr['pincode']).strip(),
        )

        for item in cart.items.all():
            course = item.course
            line_total = course.price * item.quantity
            OrderItem.objects.create(
                order=order,
                course=course,
                instructor=course.instructor,
                course_title=course.title,
                course_academy=course.academy,
                course_level=course.level,
                course_image=course.imageUrl,
                unit_price=course.price,
                quantity=item.quantity,
                line_total=line_total,
                status='placed',
            )

        cart.items.all().delete()
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)


class OrderDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        order = get_object_or_404(Order.objects.prefetch_related('items'), pk=pk, user=request.user)
        return Response(OrderSerializer(order).data)


class OrderCancelView(APIView):
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request, pk):
        order = get_object_or_404(Order.objects.prefetch_related('items'), pk=pk, user=request.user)
        if order.status != 'placed':
            return Response(
                {"detail": "Only orders in 'placed' status can be cancelled."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        order.status = 'cancelled'
        order.is_paid = False
        order.save()
        order.items.all().update(status='cancelled')
        return Response(OrderSerializer(order).data, status=status.HTTP_200_OK)
