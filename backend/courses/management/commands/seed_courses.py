from datetime import timedelta
from decimal import Decimal
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.utils import timezone

from cart.models import Cart
from courses.models import Course
from orders.models import Order, OrderItem

User = get_user_model()

PRO_IDS = {9, 11, 18, 20, 42, 50}

CATEGORIES_PLAN = [
    ('Programming', 15),
    ('Design', 14),
    ('Data Science', 13),
    ('Business', 12),
]

ACADEMIES = [
    'CodeCraft Academy',
    'PixelForge Studio',
    'DataPulse Institute',
    'VentureScale School',
    'CloudNest Labs',
]

LEVELS = ['Beginner', 'Intermediate', 'Advanced']

TITLE_TEMPLATES = {
    'Programming': [
        'Python for Absolute Beginners',
        'Full-Stack Web Development Bootcamp',
        'Modern React & TypeScript Patterns',
        'Django REST APIs in Production',
        'Data Structures & Algorithms Mastery',
        'System Design for Developers',
        'Docker & Kubernetes Essentials',
        'Go Concurrency & Microservices',
        'SQL & Database Internals',
        'Automated Testing with PyTest',
        'GraphQL API Architecture',
        'Linux Command Line & Shell Scripting',
        'Rust Systems Programming',
        'Clean Architecture in Node.js',
        'Enterprise Cloud Engineering Bundle',
    ],
    'Design': [
        'UI/UX Design Foundations',
        'Figma Design Systems at Scale',
        'Typography & Visual Hierarchy',
        'Interaction Design & Prototyping',
        'Mobile App Interface Craft',
        'Design Critique & Portfolio Lab',
        'Accessibility (WCAG) for Designers',
        'Color Theory for Digital Products',
        'Motion Design Principles',
        'User Research & Usability Testing',
        'Wireframing to High-Fidelity UI',
        'Brand Identity & Logo Systems',
        'Web Layout & Responsive Grids',
        'Complete Product Design Pro Bundle',
    ],
    'Data Science': [
        'Python Data Analysis with Pandas',
        'Statistics & Probability for Data',
        'Machine Learning Fundamentals',
        'SQL for Data Analysts',
        'Data Visualization & Storytelling',
        'Feature Engineering & XGBoost',
        'Natural Language Processing Basics',
        'Deep Learning with PyTorch',
        'Time Series Forecasting',
        'A/B Testing & Experimentation',
        'Big Data Pipelines with Spark',
        'Model Evaluation & Explainability',
        'Applied AI & ML Engineering Bundle',
    ],
    'Business': [
        'Product Management Essentials',
        'Financial Modeling & Unit Economics',
        'B2B Growth & Go-To-Market',
        'Agile Delivery & Sprint Leadership',
        'Pricing Strategy & Monetization',
        'Customer Discovery & Interviews',
        'Operations & Process Optimization',
        'Data-Driven Decision Making',
        'Startup Fundraising & Pitching',
        'Strategic Partnerships & Sales',
        'Analytics for Business Teams',
        'Executive Strategy & Ops Bundle',
    ],
}


class Command(BaseCommand):
    help = 'Seed demo accounts (Priya, Arjun), 54 courses (6 Pro Bundles), and optional sample orders.'

    def add_arguments(self, parser):
        parser.add_argument(
            '--with-orders',
            action='store_true',
            help='Also create 6 delivered orders across the last 7 days for dashboard charts.',
        )

    def handle(self, *args, **options):
        priya, created_p = User.objects.get_or_create(
            username='Priya',
            defaults={
                'email': 'priya@coursekart.local',
                'user_type': 'instructor',
            },
        )
        priya.set_password('secret123')
        priya.user_type = 'instructor'
        priya.save()

        arjun, created_a = User.objects.get_or_create(
            username='Arjun',
            defaults={
                'email': 'arjun@coursekart.local',
                'user_type': 'learner',
            },
        )
        arjun.set_password('secret123')
        arjun.user_type = 'learner'
        arjun.save()

        Cart.objects.get_or_create(user=priya)
        Cart.objects.get_or_create(user=arjun)

        course_id = 1
        for category, count in CATEGORIES_PLAN:
            titles = TITLE_TEMPLATES[category]
            for idx in range(count):
                cid = course_id
                course_id += 1
                is_pro = cid in PRO_IDS
                academy = ACADEMIES[(cid - 1) % len(ACADEMIES)]
                if cid == 9:
                    academy = 'CodeCraft Academy'
                level = LEVELS[(cid - 1) % len(LEVELS)]
                duration_hours = 12 + ((cid * 7) % 56)
                if cid == 8:
                    title = 'Python for Absolute Beginners'
                    price = Decimal('799.00')
                    level = 'Beginner'
                elif cid == 9:
                    title = 'Full-Stack Web Development Bootcamp'
                    price = Decimal('4999.00')
                    level = 'Intermediate'
                    duration_hours = 64
                else:
                    title = titles[idx % len(titles)]
                    base_price = 699 + ((cid * 230) % 3800)
                    if is_pro:
                        base_price = max(base_price, 3999)
                    price = Decimal(f"{base_price}.00")

                rating = round(3.8 + ((cid * 13) % 12) / 10.0, 1)
                if rating > 5.0:
                    rating = 4.9
                total_reviews = 45 + ((cid * 37) % 650)
                availability = 'Closed' if cid % 17 == 0 else 'Open'
                image_url = f"https://picsum.photos/seed/course{cid}/400/225"
                description = (
                    f"{title} taught by {academy}. Includes hands-on projects, "
                    f"{duration_hours} hours of on-demand video lessons, and practical exercises."
                )

                Course.objects.update_or_create(
                    id=cid,
                    defaults={
                        'title': title,
                        'academy': academy,
                        'level': level,
                        'duration_hours': duration_hours,
                        'category': category,
                        'price': price,
                        'imageUrl': image_url,
                        'rating': rating,
                        'total_reviews': total_reviews,
                        'availability': availability,
                        'is_pro': is_pro,
                        'description': description,
                        'instructor': priya,
                    },
                )

        if options['with_orders']:
            sample_specs = [
                (6, 'COD', 'PERSONAL', [(8, 2)]),
                (5, 'ONLINE', 'COMPANY', [(9, 1)]),
                (4, 'COD', 'PERSONAL', [(1, 1), (2, 1)]),
                (2, 'ONLINE', 'COMPANY', [(16, 2)]),
                (1, 'COD', 'PERSONAL', [(30, 1)]),
                (0, 'ONLINE', 'COMPANY', [(43, 1), (8, 1)]),
            ]
            now = timezone.now()
            for day_offset, payment_method, invoice_type, items_spec in sample_specs:
                order_number = f"CK-SEED-D{day_offset}"
                if Order.objects.filter(order_number=order_number).exists():
                    continue
                total = Decimal('0.00')
                order_items_to_create = []
                for course_pk, qty in items_spec:
                    c = Course.objects.get(pk=course_pk)
                    line_total = c.price * qty
                    total += line_total
                    order_items_to_create.append((c, qty, line_total))

                order = Order.objects.create(
                    order_number=order_number,
                    user=arjun,
                    payment_method=payment_method,
                    invoice_type=invoice_type,
                    status='delivered',
                    is_paid=True,
                    total_amount=total,
                    full_name='Arjun Mehta',
                    phone='9876501234',
                    address='42 Banjara Hills Road 3',
                    city='Hyderabad',
                    state='Telangana',
                    pincode='500034',
                )
                Order.objects.filter(pk=order.pk).update(created_at=now - timedelta(days=day_offset))

                for c, qty, line_total in order_items_to_create:
                    OrderItem.objects.create(
                        order=order,
                        course=c,
                        instructor=c.instructor,
                        course_title=c.title,
                        course_academy=c.academy,
                        course_level=c.level,
                        course_image=c.imageUrl,
                        unit_price=c.price,
                        quantity=qty,
                        line_total=line_total,
                        status='delivered',
                    )

        self.stdout.write(self.style.SUCCESS('Seeded Priya, Arjun, and 54 CourseKart courses successfully.'))
