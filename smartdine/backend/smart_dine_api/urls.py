from django.contrib import admin
from django.urls import path, include
from rest_framework import routers
from apps.menu.views import CategoryViewSet, MenuItemViewSet
from apps.orders.views import OrderViewSet
from apps.reservations.views import ReservationViewSet
from apps.inventory.views import InventoryItemViewSet
from apps.recommendations.views import RecommendationViewSet
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from apps.users.views import CustomTokenObtainPairView, UserViewSet

router = routers.DefaultRouter()
router.register(r'categories', CategoryViewSet)
router.register(r'menu-items', MenuItemViewSet)
router.register(r'orders', OrderViewSet)
router.register(r'reservations', ReservationViewSet)
router.register(r'inventory', InventoryItemViewSet)
router.register(r'recommendations', RecommendationViewSet, basename='recommendations')
router.register(r'users', UserViewSet)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include(router.urls)),
    path('api/token/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
]
