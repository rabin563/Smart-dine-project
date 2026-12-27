import os
import django
import sys

# Setup Django environment
sys.path.append(os.getcwd())
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'smart_dine_api.settings')
django.setup()

from apps.menu.models import Category, MenuItem
from django.contrib.auth import get_user_model

User = get_user_model()

def seed():
    print("Seeding database...")
    
    # 1. Create Default Admin
    admin_username = 'admin@smartdine.com'
    if not User.objects.filter(username=admin_username).exists():
        admin = User.objects.create_superuser(admin_username, 'admin@smartdine.com', 'admin123')
        admin.role = 'admin'
        admin.save()
        print(f"Created Admin: {admin_username} / admin123")

    # Create Default Staff
    staff_username = 'staff@smartdine.com'
    if not User.objects.filter(username=staff_username).exists():
        staff = User.objects.create_user(staff_username, 'staff@smartdine.com', 'staff123')
        staff.role = 'staff'
        staff.is_staff = True
        staff.save()
        print(f"Created Staff: {staff_username} / staff123")

    # Create Additional Staff
    staff2_username = 'waiter@smartdine.com'
    if not User.objects.filter(username=staff2_username).exists():
        staff2 = User.objects.create_user(staff2_username, 'waiter@smartdine.com', 'staff123')
        staff2.role = 'staff'
        staff2.is_staff = True
        staff2.save()
        print(f"Created Staff: {staff2_username} / staff123")

    # 2. Create Regular Customers
    customers = [
        {'username': 'john.doe@gmail.com', 'email': 'john.doe@gmail.com', 'password': 'customer123', 'phone': '9876543210'},
        {'username': 'jane_smith@outlook.com', 'email': 'jane_smith@outlook.com', 'password': 'customer123', 'phone': '9812345678'},
        {'username': 'bob.ross@art.com', 'email': 'bob.ross@art.com', 'password': 'customer123', 'phone': '9801112223'},
    ]
    
    for customer in customers:
        if not User.objects.filter(username=customer['username']).exists():
            obj = User.objects.create_user(customer['username'], customer['email'], customer['password'])
            obj.role = 'customer'
            obj.phone_number = customer['phone']
            obj.save()
            print(f"Created Customer: {customer['username']} / {customer['password']}")
    
    # 2. Categories
    cats = {
        'Appetizers': 'Small starters to begin your meal',
        'Main Course': 'Delicious and hearty main dishes',
        'Desserts': 'Sweet treats to end on a high note',
        'Drinks': 'Refreshing beverages and cocktails',
    }
    
    cat_objs = {}
    for name, desc in cats.items():
        obj, _ = Category.objects.get_or_create(name=name, defaults={'description': desc})
        cat_objs[name] = obj
        print(f"Ensured Category: {name}")

    # 3. Menu Items
    items = [
        {
            'name': 'Truffle Mushroom Risotto',
            'price': 18.50,
            'cat': 'Main Course',
            'desc': 'Creamy Arborio rice with wild mushrooms and truffle oil infusion.',
            'ingredients': 'rice, mushroom, truffle oil, parmesan, onion'
        },
        {
            'name': 'Grilled Seabass',
            'price': 24.99,
            'cat': 'Main Course',
            'desc': 'Fresh seabass with lemon butter sauce and seasonal greens.',
            'ingredients': 'seabass, lemon, butter, asparagus, garlic'
        },
        {
            'name': 'Classic Beef Carpaccio',
            'price': 14.50,
            'cat': 'Appetizers',
            'desc': 'Thinly sliced raw beef topped with arugula and balsamic glaze.',
            'ingredients': 'beef, arugula, balsamic, olive oil'
        },
        {
            'name': 'Lava Chocolate Cake',
            'price': 9.99,
            'cat': 'Desserts',
            'desc': 'Warm chocolate cake with a melting heart and vanilla gelato.',
            'ingredients': 'chocolate, egg, sugar, flour, vanilla'
        },
        {
            'name': 'Signature Berry Mocktail',
            'price': 7.50,
            'cat': 'Drinks',
            'desc': 'A refreshing blend of fresh berries, lime, and mint.',
            'ingredients': 'strawberry, blueberry, mint, lime, soda'
        }
    ]

    for item in items:
        MenuItem.objects.get_or_create(
            name=item['name'],
            defaults={
                'price': item['price'],
                'category': cat_objs[item['cat']],
                'description': item['desc'],
                'ingredients': item['ingredients']
            }
        )
        print(f"Ensured MenuItem: {item['name']}")

    print("Database seeding completed.")

if __name__ == '__main__':
    seed()
