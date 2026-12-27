from rest_framework import viewsets, permissions, response
from rest_framework.decorators import action
from .services import RecommendationService
from apps.menu.serializers import MenuItemSerializer
from apps.orders.models import OrderItem

class RecommendationViewSet(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]

    def list(self, request):
        user = request.user
        if user.is_anonymous:
            # For guests, return popular items instead or an empty list
            popular_items = RecommendationService.get_popular_items()
            serializer = MenuItemSerializer(popular_items, many=True)
            return response.Response(serializer.data)
            
        # Get user historical orders
        user_orders_items = OrderItem.objects.filter(order__user=user).values_list('menu_item', flat=True)
        from apps.menu.models import MenuItem
        history_items = MenuItem.objects.filter(id__in=user_orders_items)
        
        recommendations = RecommendationService.get_recommendations(history_items)
        serializer = MenuItemSerializer(recommendations, many=True)
        return response.Response(serializer.data)

    @action(detail=False, methods=['get'], permission_classes=[permissions.AllowAny])
    def popular(self, request):
        popular_items = RecommendationService.get_popular_items()
        serializer = MenuItemSerializer(popular_items, many=True)
        return response.Response(serializer.data)
