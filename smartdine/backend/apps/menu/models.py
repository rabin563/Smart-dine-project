from django.db import models
from cloudinary_storage.storage import MediaCloudinaryStorage

class Category(models.Model):
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    image = models.ImageField(upload_to='categories/', storage=MediaCloudinaryStorage(), blank=True, null=True)

    @property
    def image_url(self):
        if self.image:
            return self.image.url
        return ""

    def __str__(self):
        return self.name

class MenuItem(models.Model):
    name = models.CharField(max_length=200)
    description = models.TextField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name='items')
    image = models.ImageField(upload_to='menu_items/', storage=MediaCloudinaryStorage(), blank=True, null=True)
    image_url = models.URLField(max_length=500, blank=True, help_text="Fallback URL if image not uploaded")
    is_available = models.BooleanField(default=True)
    popularity_score = models.IntegerField(default=0)
    ingredients = models.TextField(help_text="Comma-separated ingredients for AI analysis")
    variations = models.TextField(blank=True, null=True, default='{}', help_text="Serialized JSON mapping for variations like {'Veg': 150, 'Non-Veg': 200}")

    def save(self, *args, **kwargs):
        if self.image:
            self.image_url = self.image.url
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name
