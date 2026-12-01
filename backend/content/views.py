from django.db import transaction
from django.db.models import F
from django.utils.timezone import localdate
from rest_framework import serializers, status
from django.conf import settings
from django.utils.crypto import constant_time_compare
from .models import TrailCount, DailyAiBudget
from rest_framework.generics import ListAPIView
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Point, Poem, Letter, GalleryImage, TimelineEvent, AudioFile, SiteSettings
from .serializers import (
    PointSerializer, PoemSerializer, LetterSerializer,
    GalleryImageSerializer, TimelineEventSerializer, AudioFileSerializer,
    SiteSettingsSerializer,
)


class PointListView(ListAPIView):
    queryset = Point.objects.prefetch_related('media_blocks').all()
    serializer_class = PointSerializer


class PoemListView(ListAPIView):
    queryset = Poem.objects.all()
    serializer_class = PoemSerializer


class LetterListView(ListAPIView):
    queryset = Letter.objects.all()
    serializer_class = LetterSerializer


class GalleryImageListView(ListAPIView):
    queryset = GalleryImage.objects.all()
    serializer_class = GalleryImageSerializer


class TimelineEventListView(ListAPIView):
    queryset = TimelineEvent.objects.all()
    serializer_class = TimelineEventSerializer


class AudioFileListView(ListAPIView):
    queryset = AudioFile.objects.all()
    serializer_class = AudioFileSerializer


class SiteSettingsView(APIView):
    def get(self, request):
        settings = SiteSettings.load()
        return Response(SiteSettingsSerializer(settings).data)


class TrailEventInput(serializers.Serializer):
    event = serializers.ChoiceField(choices=TrailCount.EVENTS)
    point = serializers.PrimaryKeyRelatedField(queryset=Point.objects.all())


class TrailEventView(APIView):
    authentication_classes = []

    def post(self, request):
        payload = TrailEventInput(data=request.data)
        payload.is_valid(raise_exception=True)
        with transaction.atomic():
            counter, _ = TrailCount.objects.get_or_create(date=localdate(), **payload.validated_data)
            TrailCount.objects.filter(pk=counter.pk).update(count=F('count') + 1)
        return Response(status=status.HTTP_204_NO_CONTENT)


class AiReservationView(APIView):
    authentication_classes = []

    def post(self, request):
        token = settings.AI_RESERVATION_TOKEN
        if not token or not constant_time_compare(request.headers.get('Authorization', ''), 'Bearer ' + token):
            return Response(status=status.HTTP_403_FORBIDDEN)
        units = request.data.get('units') if isinstance(request.data, dict) else None
        if type(units) is not int or not 1 <= units <= 100000:
            return Response(status=status.HTTP_400_BAD_REQUEST)
        if settings.AI_DAILY_REQUEST_LIMIT < 1 or units > settings.AI_DAILY_UNIT_BUDGET:
            return Response(status=status.HTTP_429_TOO_MANY_REQUESTS)
        with transaction.atomic():
            budget, _ = DailyAiBudget.objects.get_or_create(day=localdate())
            reserved = DailyAiBudget.objects.filter(
                pk=budget.pk, requests__lt=settings.AI_DAILY_REQUEST_LIMIT,
                units__lte=settings.AI_DAILY_UNIT_BUDGET - units,
            ).update(requests=F('requests') + 1, units=F('units') + units)
        return Response(status=status.HTTP_204_NO_CONTENT if reserved else status.HTTP_429_TOO_MANY_REQUESTS)
