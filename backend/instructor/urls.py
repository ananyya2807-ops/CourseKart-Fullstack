from django.urls import path
from .views import (
    InstructorCourseListView,
    InstructorDashboardView,
    InstructorOrderAdvanceView,
    InstructorOrderListView,
)

urlpatterns = [
    path('courses/', InstructorCourseListView.as_view(), name='instructor-courses'),
    path('orders/', InstructorOrderListView.as_view(), name='instructor-orders'),
    path('orders/<int:item_id>/advance/', InstructorOrderAdvanceView.as_view(), name='instructor-order-advance'),
    path('dashboard/', InstructorDashboardView.as_view(), name='instructor-dashboard'),
]
