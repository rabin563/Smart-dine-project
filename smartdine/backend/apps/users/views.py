from rest_framework import viewsets, permissions, response
from rest_framework.decorators import action
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.views import TokenObtainPairView
from .models import User
from .serializers import UserSerializer

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        data['role'] = self.user.role
        data['username'] = self.user.username
        data['email'] = self.user.email
        return data

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer

class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all().order_by('-date_joined')
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        role = getattr(user, 'role', 'customer')
        if role in ['admin', 'staff']:
            return User.objects.all()
        return User.objects.filter(id=user.id)

    def get_permissions(self):
        if self.action in ['destroy']:
            # Allow both Django staff and users with role='admin'
            return [permissions.IsAuthenticated()] # We'll check role in destroy
        return super().get_permissions()

    def destroy(self, request, *args, **kwargs):
        role = getattr(request.user, 'role', 'customer')
        if role != 'admin' and not request.user.is_staff:
            return response.Response({"detail": "Not authorized to delete users"}, status=403)
        return super().destroy(request, *args, **kwargs)

    @action(detail=False, methods=['get', 'patch', 'put'])
    def me(self, request):
        serializer = self.get_serializer(request.user, data=request.data, partial=True) if request.method in ['PATCH', 'PUT'] else self.get_serializer(request.user)
        if request.method in ['PATCH', 'PUT']:
            serializer.is_valid(raise_exception=True)
            serializer.save()
        return response.Response(serializer.data)
