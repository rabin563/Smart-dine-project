from django.db import models

class InventoryItem(models.Model):
    name = models.CharField(max_length=200)
    quantity = models.DecimalField(max_digits=10, decimal_places=2)
    unit = models.CharField(max_length=50) # e.g., kg, liters
    threshold = models.DecimalField(max_digits=10, decimal_places=2, help_text="Minimum quantity before alert")
    last_updated = models.DateTimeField(auto_now=True)

    @property
    def status(self):
        if self.quantity <= 0:
            return 'Out of Stock'
        if self.quantity <= self.threshold:
            return 'Low Stock'
        return 'In Stock'

    def __str__(self):
        return self.name
