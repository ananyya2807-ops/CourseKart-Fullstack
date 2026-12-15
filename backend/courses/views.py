from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import generics, permissions, status
from rest_framework.exceptions import NotAuthenticated, PermissionDenied
from rest_framework.filters import OrderingFilter, SearchFilter
from rest_framework.response import Response

from .filters import CourseFilter
from .models import Course
from .serializers import CourseSerializer


def visible_courses_for_user(user):
    qs = Course.objects.all()
    if not user or not user.is_authenticated:
        return qs.filter(is_pro=False)
    return qs


class IsInstructorOwner(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return (
            request.user
            and request.user.is_authenticated
            and getattr(request.user, 'user_type', None) == 'instructor'
            and obj.instructor_id == request.user.id
        )


class CourseListCreateView(generics.ListCreateAPIView):
    serializer_class = CourseSerializer
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_class = CourseFilter
    search_fields = ['title', 'academy']
    ordering_fields = ['price', 'rating', 'duration_hours', 'id']
    ordering = ['id']

    def get_permissions(self):
        if self.request.method == 'POST':
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]

    def get_queryset(self):
        is_pro_param = self.request.query_params.get('is_pro')
        user = self.request.user
        if is_pro_param and is_pro_param.lower() in ('true', '1', 'yes'):
            if not user or not user.is_authenticated:
                raise NotAuthenticated("Authentication credentials were not provided.")
            return Course.objects.filter(is_pro=True)
        return visible_courses_for_user(user)

    def perform_create(self, serializer):
        if getattr(self.request.user, 'user_type', None) != 'instructor':
            raise PermissionDenied("Only instructors can create courses.")
        serializer.save(instructor=self.request.user)


class CourseDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = CourseSerializer
    permission_classes = [IsInstructorOwner]

    def get_object(self):
        pk = self.kwargs.get('pk')
        try:
            course = Course.objects.get(pk=pk)
        except Course.DoesNotExist:
            from django.http import Http404
            raise Http404("Course not found.")

        user = self.request.user
        if course.is_pro and (not user or not user.is_authenticated):
            raise NotAuthenticated("Please log in to view Pro Bundle courses.")

        if self.request.method in ('PUT', 'PATCH', 'DELETE'):
            if not user or not user.is_authenticated:
                raise NotAuthenticated("Authentication credentials were not provided.")
            if getattr(user, 'user_type', None) != 'instructor' or course.instructor_id != user.id:
                raise PermissionDenied("You do not have permission to modify or delete this course.")

        return course

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        self.perform_destroy(instance)
        return Response(status=status.HTTP_204_NO_CONTENT)
