import json
import logging
from rest_framework import serializers
from .models import Category, MenuItem

logger = logging.getLogger(__name__)

class CategorySerializer(serializers.ModelSerializer):
    image_url_display = serializers.SerializerMethodField(read_only=True)
    image = serializers.ImageField(required=False, allow_null=True)

    class Meta:
        model = Category
        fields = ['id', 'name', 'description', 'image', 'image_url', 'image_url_display']
        read_only_fields = ['image_url', 'image_url_display']

    def get_image_url_display(self, obj):
        if obj.image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.image.url)
            return obj.image.url
        return ""

class MenuItemSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    image_display_url = serializers.SerializerMethodField(read_only=True)
    image = serializers.ImageField(required=False, allow_null=True)
    variations_data = serializers.SerializerMethodField(read_only=True)
    
    class Meta:
        model = MenuItem
        fields = [
            'id', 'name', 'description', 'price', 'category', 'category_name', 
            'image', 'image_url', 'is_available', 'popularity_score', 
            'ingredients', 'image_display_url', 'variations', 'variations_data'
        ]

    def get_image_display_url(self, obj):
        if obj.image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.image.url)
            return obj.image.url
        return obj.image_url

    def get_variations_data(self, obj):
        if not obj.variations:
            return {}
        if isinstance(obj.variations, dict):
            return obj.variations
        try:
            return json.loads(obj.variations)
        except:
            return {}

    def to_internal_value(self, data):
        # Create a mutable copy if it's a QueryDict
        if hasattr(data, 'dict'):
            data = data.copy()
            
        # Ensure variations is a JSON string if it's arriving as a dict/list
        if 'variations' in data:
            val = data.get('variations')
            if val and not isinstance(val, str):
                data['variations'] = json.dumps(val)
            elif not val:
                data['variations'] = "{}"
        
        # Parse is_available if it's arriving as a string from form-data
        if 'is_available' in data:
            val = data.get('is_available')
            if isinstance(val, str):
                data['is_available'] = val.lower() == 'true'
        
        # Strip 'image' if it's an empty string or 'null' string
        if 'image' in data:
            img = data.get('image')
            if img in ['', 'null', 'undefined', 'None']:
                data.pop('image')
                
        return super().to_internal_value(data)
