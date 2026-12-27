from rest_framework import serializers
from .models import Order, OrderItem
from apps.menu.serializers import MenuItemSerializer

class OrderItemSerializer(serializers.ModelSerializer):
    menu_item_details = MenuItemSerializer(source='menu_item', read_only=True)

    class Meta:
        model = OrderItem
        fields = ['id', 'menu_item', 'menu_item_details', 'quantity', 'price']

class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    updated_by_username = serializers.CharField(source='updated_by.username', read_only=True, default='Manual/System')
    
    class Meta:
        model = Order
        fields = ['id', 'user', 'table_number', 'total_price', 'status', 'items', 'created_at', 'updated_at', 'updated_by_username']
