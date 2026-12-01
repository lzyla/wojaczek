from django.contrib.auth import get_user_model
from django.test import TestCase, override_settings
from django.urls import reverse

from .admin import MediaBlockForm
from .models import Point, TrailCount


class GuideTests(TestCase):
    def setUp(self):
        self.point = Point.objects.create(title='Dom', title_en='House', description_en='A house.',
                                          lat=50, lng=18)

    @override_settings(STORAGES={
        'default': {'BACKEND': 'django.core.files.storage.InMemoryStorage'},
        'staticfiles': {'BACKEND': 'django.contrib.staticfiles.storage.StaticFilesStorage'},
    })
    def test_api_and_editor_preview(self):
        self.assertEqual(self.client.get(reverse('point-list')).json()[0]['title_en'], 'House')
        url = reverse('admin:content_point_change', args=[self.point.pk])
        self.assertEqual(self.client.get(url).status_code, 302)
        self.client.force_login(get_user_model().objects.create_superuser('editor'))
        response = self.client.get(url)
        self.assertContains(response, 'point-preview')
        self.assertContains(response, 'id_description_en')

    def test_trail_totals_and_invalid_submissions(self):
        url = reverse('trail-event')
        for _ in range(2):
            response = self.client.post(url, {'event': 'visit', 'point': self.point.pk})
            self.assertEqual(response.status_code, 204)
        self.assertEqual(self.client.post(url, {'event': 'other', 'point': self.point.pk}).status_code, 400)
        self.assertEqual(self.client.post(url, {'event': 'start', 'point': self.point.pk + 1}).status_code, 400)
        self.assertEqual(TrailCount.objects.get().count, 2)

    def test_editor_validates_active_media_fields_and_accepts_local_images(self):
        form = MediaBlockForm({'type': 'map', 'order': 0, 'map_lat': 91, 'map_lng': 18})
        self.assertIn('map_lat', form.errors)
        form = MediaBlockForm({'type': 'gallery', 'order': 0, 'gallery_json': '[{"caption":"x"}]'})
        self.assertIn('gallery_json', form.errors)
        form = MediaBlockForm({'type': 'photo', 'order': 0, 'photo_url': '/images/dom.jpg'})
        self.assertTrue(form.is_valid(), form.errors)
        self.assertEqual(form.save(commit=False).content['url'], '/images/dom.jpg')


    @override_settings(AI_RESERVATION_TOKEN='test-only', AI_DAILY_REQUEST_LIMIT=2, AI_DAILY_UNIT_BUDGET=10)
    def test_ai_budget_is_shared_and_rejects_excess_before_charging(self):
        url = reverse('ai-reservation')
        self.assertEqual(self.client.post(url, {'units': 5}).status_code, 403)
        def reserve(units):
            return self.client.post(url, {'units': units}, content_type='application/json',
                                    HTTP_AUTHORIZATION='Bearer test-only').status_code
        self.assertEqual(reserve(-1), 400)
        self.assertEqual(reserve(6), 204)
        self.assertEqual(reserve(5), 429)
        self.assertEqual(reserve(1), 204)
        self.assertEqual(reserve(1), 429)
