from django.utils import timezone
from datetime import timedelta
from rest_framework import viewsets, permissions, response, exceptions
from .models import Reservation
from .serializers import ReservationSerializer

class ReservationViewSet(viewsets.ModelViewSet):
    queryset = Reservation.objects.all().order_by('-date', '-time')
    serializer_class = ReservationSerializer
    
    def get_permissions(self):
        if self.action == 'create':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        if user.is_anonymous:
            return Reservation.objects.none()
        role = getattr(user, 'role', 'customer')
        if role in ['admin', 'staff']:
            return Reservation.objects.all()
        return Reservation.objects.filter(user=user)
    
    def perform_create(self, serializer):
        if self.request.user.is_authenticated:
            serializer.save(user=self.request.user, updated_by=self.request.user)
        else:
            serializer.save()

    def perform_update(self, serializer):
        instance = self.get_object()
        user = self.request.user
        # Enforce 20-minute limit for non-staff/non-admin
        role = getattr(user, 'role', 'customer')
        if role not in ['admin', 'staff']:
            time_diff = timezone.now() - instance.created_at
            if time_diff > timedelta(minutes=20):
                raise exceptions.PermissionDenied(
                    "Modification window expired. Changes allowed only within 20 minutes of booking."
                )
        
        serializer.save(updated_by=self.request.user)
