from rest_framework import serializers
from .models import Reservation

class ReservationSerializer(serializers.ModelSerializer):
    updated_by_username = serializers.CharField(source='updated_by.username', read_only=True, default='Initial Booking')
    
    class Meta:
        model = Reservation
        fields = '__all__'
