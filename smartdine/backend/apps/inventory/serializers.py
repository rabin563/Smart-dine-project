from rest_framework import serializers
from .models import InventoryItem

class InventoryItemSerializer(serializers.ModelSerializer):
    status = serializers.ReadOnlyField()
    
    class Meta:
        model = InventoryItem
        fields = ['id', 'name', 'quantity', 'unit', 'threshold', 'status', 'last_updated']
