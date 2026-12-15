import django_filters
from .models import Course


class CourseFilter(django_filters.FilterSet):
    category = django_filters.CharFilter(field_name='category', lookup_expr='iexact')
    academy = django_filters.CharFilter(field_name='academy', lookup_expr='iexact')
    rating = django_filters.NumberFilter(field_name='rating', lookup_expr='gte')
    is_pro = django_filters.BooleanFilter(field_name='is_pro')

    class Meta:
        model = Course
        fields = ['category', 'academy', 'rating', 'is_pro']
