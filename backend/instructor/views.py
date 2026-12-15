from datetime import timedelta
from decimal import Decimal
from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics, status
from rest_framework.exceptions import PermissionDenied
from rest_framework.filters import SearchFilter
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from courses.models import Course
from orders.models import OrderItem
from .serializers import InstructorCourseSerializer, InstructorOrderItemSerializer


def require_instructor(user):
    if not user or not user.is_authenticated or getattr(user, 'user_type', None) != 'instructor':
        raise PermissionDenied("Only instructor accounts can access this resource.")


class InstructorCourseListView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = InstructorCourseSerializer
    filter_backends = [SearchFilter]
    search_fields = ['title', 'academy']

    def get_queryset(self):
        require_instructor(self.request.user)
        return Course.objects.filter(instructor=self.request.user).order_by('id')


class InstructorOrderListView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = InstructorOrderItemSerializer

    def get_queryset(self):
        require_instructor(self.request.user)
        return OrderItem.objects.filter(instructor=self.request.user).select_related('order', 'order__user').order_by('-id')


class InstructorOrderAdvanceView(APIView):
    permission_classes = [IsAuthenticated]

    NEXT_STATUS = {
        'placed': 'shipped',
        'shipped': 'delivered',
    }

    @transaction.atomic
    def post(self, request, item_id):
        require_instructor(request.user)
        item = get_object_or_404(OrderItem.objects.select_related('order'), pk=item_id, instructor=request.user)

        next_st = self.NEXT_STATUS.get(item.status)
        if not next_st:
            return Response(
                {"detail": f"Cannot advance item from status '{item.status}'."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        item.status = next_st
        item.save()
        item.order.sync_from_items()

        return Response(InstructorOrderItemSerializer(item).data, status=status.HTTP_200_OK)


class InstructorDashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        require_instructor(request.user)
        items = list(OrderItem.objects.filter(instructor=request.user).select_related('order'))
        active_items = [i for i in items if i.status != 'cancelled']

        total_revenue = sum((i.line_total for i in active_items), Decimal('0.00'))
        total_seats_sold = sum((i.quantity for i in active_items), 0)
        distinct_orders = len({i.order_id for i in active_items})
        courses_count = Course.objects.filter(instructor=request.user).count()

        still_to_grant_access = [i for i in items if i.status == 'placed']
        still_to_grant_count = sum(i.quantity for i in still_to_grant_access)

        # Last 7 days chart (oldest to newest)
        today = timezone.now().date()
        last_7_days = []
        for offset in range(6, -1, -1):
            day = today - timedelta(days=offset)
            day_revenue = sum(
                (i.line_total for i in active_items if i.order.created_at.date() == day),
                Decimal('0.00'),
            )
            day_seats = sum(
                (i.quantity for i in active_items if i.order.created_at.date() == day),
                0,
            )
            last_7_days.append({
                'date': day.isoformat(),
                'label': day.strftime('%a %d'),
                'revenue': f"{day_revenue:.2f}",
                'seats': day_seats,
            })

        # Top courses by revenue
        course_stats = {}
        for i in active_items:
            key = i.course_title
            if key not in course_stats:
                course_stats[key] = {'title': key, 'seats': 0, 'revenue': Decimal('0.00')}
            course_stats[key]['seats'] += i.quantity
            course_stats[key]['revenue'] += i.line_total

        top_courses = sorted(
            course_stats.values(),
            key=lambda x: x['revenue'],
            reverse=True,
        )[:5]
        top_courses_formatted = [
            {'title': c['title'], 'seats': c['seats'], 'revenue': f"{c['revenue']:.2f}"}
            for c in top_courses
        ]

        # Items by status
        status_counts = {'placed': 0, 'shipped': 0, 'delivered': 0, 'cancelled': 0}
        for i in items:
            if i.status in status_counts:
                status_counts[i.status] += 1

        return Response({
            'cards': {
                'total_revenue': f"{total_revenue:.2f}",
                'total_seats_sold': total_seats_sold,
                'total_orders': distinct_orders,
                'courses_count': courses_count,
            },
            'still_to_grant_access': {
                'items_count': len(still_to_grant_access),
                'seats_count': still_to_grant_count,
            },
            'last_7_days': last_7_days,
            'top_courses': top_courses_formatted,
            'items_by_status': status_counts,
        })
