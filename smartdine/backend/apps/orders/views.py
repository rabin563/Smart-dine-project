from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Order, OrderItem
from .serializers import OrderSerializer, OrderItemSerializer
from apps.menu.models import MenuItem

class OrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.all().order_by('-created_at')
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        role = getattr(user, 'role', 'customer')
        if role in ['admin', 'staff']:
            return Order.objects.all().order_by('-created_at')
        return Order.objects.filter(user=user).order_by('-created_at')

    def perform_create(self, serializer):
        # Initial create of Order object
        order = serializer.save(user=self.request.user, updated_by=self.request.user)

    def perform_update(self, serializer):
        serializer.save(updated_by=self.request.user)

    @action(detail=False, methods=['post'], permission_classes=[permissions.AllowAny])
    def place_order(self, request):
        items_data = request.data.get('items', [])
        table = request.data.get('table_number', '0')
        guest_name = request.data.get('guest_name')
        
        if not items_data:
            return Response({"error": "No items in order"}, status=status.HTTP_400_BAD_REQUEST)
        
        # Link to user if authenticated, else use guest_name
        user = request.user if request.user.is_authenticated else None
        
        order = Order.objects.create(
            user=user, 
            guest_name=guest_name if not user else None,
            table_number=table
        )
        total = 0
        
        for item in items_data:
            menu_item = MenuItem.objects.get(id=item['menu_item_id'])
            qty = item.get('quantity', 1)
            OrderItem.objects.create(order=order, menu_item=menu_item, quantity=qty, price=menu_item.price)
            total += menu_item.price * qty
        
        order.total_price = total
        order.save()
        
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)
