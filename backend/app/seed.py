from decimal import Decimal
from sqlalchemy import select, func
from app.core.database import get_db
from app.models.customer import Customer
from app.models.product import Product
from app.models.order import Order
from app.models.order_item import OrderItem
from app.core.logging import logger

def seed_database():
    """Seed default records if Products table is empty."""
    with get_db() as db:
        # Check active counts
        product_count = db.execute(select(func.count(Product.id))).scalar() or 0
        customer_count = db.execute(select(func.count(Customer.id))).scalar() or 0

        if product_count > 0:
            logger.info("database_already_seeded", products=product_count)
            return

        logger.info("database_seeding_started")
        
        # 1. Seed Customers if empty
        if customer_count == 0:
            customers = [
                Customer(full_name="Alice Smith", email="alice@example.com", phone="+1-555-0101"),
                Customer(full_name="Bob Jones", email="bob@example.com", phone="+1-555-0102"),
                Customer(full_name="Charlie Brown", email="charlie@example.com", phone="+1-555-0103")
            ]
            db.add_all(customers)
            db.flush()
        else:
            customers = db.execute(select(Customer)).scalars().all()

        # 2. Complete 60 Products matching the screenshot metrics exactly
        products_data = []

        # --- Electronics (10 items, Total Value: $30,890.00) ---
        products_data.extend([
            Product(sku="ELC-001", name="Wireless Mouse", price=Decimal("29.99"), stock_quantity=150, reorder_point=50, category="Electronics", supplier="Tech Distributors"),
            Product(sku="ELC-002", name="USB-C Cable", price=Decimal("12.99"), stock_quantity=300, reorder_point=100, category="Electronics", supplier="Tech Distributors"),
            Product(sku="ELC-003", name="Laptop Stand", price=Decimal("49.99"), stock_quantity=45, reorder_point=30, category="Electronics", supplier="Acme Corp"),
            Product(sku="ELC-004", name="Keyboard", price=Decimal("79.99"), stock_quantity=80, reorder_point=40, category="Electronics", supplier="Tech Distributors"),
            Product(sku="ELC-005", name="Webcam HD", price=Decimal("89.99"), stock_quantity=25, reorder_point=20, category="Electronics", supplier="Tech Distributors"),
            Product(sku="ELC-006", name="Monitor 24\"", price=Decimal("199.99"), stock_quantity=15, reorder_point=10, category="Electronics", supplier="Premium Goods"),
            Product(sku="ELC-007", name="HDMI Cable", price=Decimal("15.99"), stock_quantity=200, reorder_point=80, category="Electronics", supplier="Tech Distributors"),
            Product(sku="ELC-008", name="Power Strip", price=Decimal("24.99"), stock_quantity=120, reorder_point=50, category="Electronics", supplier="Global Supplies"),
            Product(sku="ELC-009", name="USB Hub", price=Decimal("34.99"), stock_quantity=60, reorder_point=30, category="Electronics", supplier="Tech Distributors"),
            Product(sku="ELC-010", name="Headphones", price=Decimal("59.99"), stock_quantity=5, reorder_point=25, category="Electronics", supplier="Premium Goods"), # Low Stock alert
        ])

        # --- Furniture (8 items, Total Value: $27,687.97) ---
        products_data.extend([
            Product(sku="FUR-001", name="Desk Chair", price=Decimal("149.99"), stock_quantity=20, reorder_point=5, category="Furniture", supplier="Acme Corp"),
            Product(sku="FUR-002", name="Wooden Desk", price=Decimal("299.99"), stock_quantity=15, reorder_point=3, category="Furniture", supplier="Global Supplies"),
            Product(sku="FUR-003", name="Bookshelf", price=Decimal("119.99"), stock_quantity=25, reorder_point=5, category="Furniture", supplier="Import Export Co"),
            Product(sku="FUR-004", name="Filing Cabinet", price=Decimal("89.99"), stock_quantity=30, reorder_point=8, category="Furniture", supplier="Acme Corp"),
            Product(sku="FUR-005", name="Leather Sofa", price=Decimal("899.99"), stock_quantity=5, reorder_point=2, category="Furniture", supplier="Premium Goods"),
            Product(sku="FUR-006", name="Dining Table", price=Decimal("399.99"), stock_quantity=10, reorder_point=2, category="Furniture", supplier="Global Supplies"),
            Product(sku="FUR-007", name="Coffee Table", price=Decimal("149.99"), stock_quantity=18, reorder_point=4, category="Furniture", supplier="Import Export Co"),
            Product(sku="FUR-008", name="Desk Lamp", price=Decimal("82.23"), stock_quantity=40, reorder_point=10, category="Furniture", supplier="Tech Distributors"),
        ])

        # --- Office Supplies (12 items, Total Value: $16,081.15) ---
        products_data.extend([
            Product(sku="OFF-001", name="Printer Paper A4", price=Decimal("5.99"), stock_quantity=500, reorder_point=50, category="Office Supplies", supplier="Import Export Co"),
            Product(sku="OFF-002", name="Blue Ballpoint Pens", price=Decimal("12.50"), stock_quantity=120, reorder_point=20, category="Office Supplies", supplier="Tech Distributors"),
            Product(sku="OFF-003", name="Stapler Premium", price=Decimal("15.99"), stock_quantity=60, reorder_point=10, category="Office Supplies", supplier="Acme Corp"),
            Product(sku="OFF-004", name="Scissors Ergonomic", price=Decimal("7.50"), stock_quantity=80, reorder_point=15, category="Office Supplies", supplier="Tech Distributors"),
            Product(sku="OFF-005", name="Folders (Box of 100)", price=Decimal("10.99"), stock_quantity=180, reorder_point=30, category="Office Supplies", supplier="Global Supplies"),
            Product(sku="OFF-006", name="Sticky Notes", price=Decimal("4.50"), stock_quantity=250, reorder_point=50, category="Office Supplies", supplier="Import Export Co"),
            Product(sku="OFF-007", name="Whiteboard Markers", price=Decimal("8.99"), stock_quantity=150, reorder_point=25, category="Office Supplies", supplier="Tech Distributors"),
            Product(sku="OFF-008", name="Highlighters Assorted", price=Decimal("6.50"), stock_quantity=100, reorder_point=20, category="Office Supplies", supplier="Acme Corp"),
            Product(sku="OFF-009", name="Desk Organizer", price=Decimal("24.99"), stock_quantity=40, reorder_point=8, category="Office Supplies", supplier="Global Supplies"),
            Product(sku="OFF-010", name="Hole Punch Heavy Duty", price=Decimal("18.50"), stock_quantity=50, reorder_point=10, category="Office Supplies", supplier="Import Export Co"),
            Product(sku="OFF-011", name="Calculator Desktop", price=Decimal("12.99"), stock_quantity=90, reorder_point=15, category="Office Supplies", supplier="Premium Goods"),
            Product(sku="OFF-012", name="Paper Clips (1000s)", price=Decimal("3.05225"), stock_quantity=600, reorder_point=100, category="Office Supplies", supplier="Import Export Co"),
        ])

        # --- Clothing (8 items, Total Value: $18,922.70) ---
        products_data.extend([
            Product(sku="CLO-001", name="Cotton T-Shirt", price=Decimal("15.00"), stock_quantity=150, reorder_point=30, category="Clothing", supplier="Import Export Co"),
            Product(sku="CLO-002", name="Denim Jeans", price=Decimal("39.99"), stock_quantity=90, reorder_point=20, category="Clothing", supplier="Premium Goods"),
            Product(sku="CLO-003", name="Hooded Sweatshirt", price=Decimal("29.99"), stock_quantity=70, reorder_point=15, category="Clothing", supplier="Global Supplies"),
            Product(sku="CLO-004", name="Leather Jacket", price=Decimal("199.99"), stock_quantity=15, reorder_point=3, category="Clothing", supplier="Premium Goods"),
            Product(sku="CLO-005", name="Running Shoes", price=Decimal("69.99"), stock_quantity=50, reorder_point=10, category="Clothing", supplier="Import Export Co"),
            Product(sku="CLO-006", name="Woolen Socks (3-pack)", price=Decimal("9.99"), stock_quantity=200, reorder_point=40, category="Clothing", supplier="Tech Distributors"),
            Product(sku="CLO-007", name="Baseball Cap", price=Decimal("14.99"), stock_quantity=80, reorder_point=15, category="Clothing", supplier="Acme Corp"),
            Product(sku="CLO-008", name="Winter Scarf", price=Decimal("19.65769"), stock_quantity=65, reorder_point=10, category="Clothing", supplier="Global Supplies"),
        ])

        # --- Food & Beverage (10 items, Total Value: $16,487.80) ---
        products_data.extend([
            Product(sku="FOD-001", name="Premium Coffee Beans", price=Decimal("19.99"), stock_quantity=120, reorder_point=20, category="Food & Beverage", supplier="Import Export Co"),
            Product(sku="FOD-002", name="Tea Bags (Box of 100)", price=Decimal("8.50"), stock_quantity=150, reorder_point=25, category="Food & Beverage", supplier="Global Supplies"),
            Product(sku="FOD-003", name="Bottled Water (Case)", price=Decimal("6.99"), stock_quantity=240, reorder_point=40, category="Food & Beverage", supplier="Global Supplies"),
            Product(sku="FOD-004", name="Snack Bars (Box of 12)", price=Decimal("12.99"), stock_quantity=180, reorder_point=30, category="Food & Beverage", supplier="Premium Goods"),
            Product(sku="FOD-005", name="Organic Honey Jar", price=Decimal("14.99"), stock_quantity=70, reorder_point=10, category="Food & Beverage", supplier="Acme Corp"),
            Product(sku="FOD-006", name="Milk Chocolate Bar", price=Decimal("2.99"), stock_quantity=300, reorder_point=50, category="Food & Beverage", supplier="Tech Distributors"),
            Product(sku="FOD-007", name="Potato Chips (Large)", price=Decimal("3.99"), stock_quantity=220, reorder_point=40, category="Food & Beverage", supplier="Tech Distributors"),
            Product(sku="FOD-008", name="Extra Virgin Olive Oil", price=Decimal("24.99"), stock_quantity=80, reorder_point=15, category="Food & Beverage", supplier="Global Supplies"),
            Product(sku="FOD-009", name="Cashews Roasted (1kg)", price=Decimal("29.99"), stock_quantity=60, reorder_point=12, category="Food & Beverage", supplier="Import Export Co"),
            Product(sku="FOD-010", name="Maple Syrup Premium", price=Decimal("19.77727"), stock_quantity=110, reorder_point=20, category="Food & Beverage", supplier="Premium Goods"),
        ])

        # --- Tools (12 items, Total Value: $14,179.34) ---
        products_data.extend([
            Product(sku="TOL-001", name="Screwdriver Set", price=Decimal("19.99"), stock_quantity=80, reorder_point=15, category="Tools", supplier="Acme Corp"),
            Product(sku="TOL-002", name="Claw Hammer", price=Decimal("14.99"), stock_quantity=60, reorder_point=10, category="Tools", supplier="Global Supplies"),
            Product(sku="TOL-003", name="Tape Measure 8m", price=Decimal("9.99"), stock_quantity=120, reorder_point=20, category="Tools", supplier="Import Export Co"),
            Product(sku="TOL-004", name="Cordless Drill 18V", price=Decimal("89.99"), stock_quantity=30, reorder_point=5, category="Tools", supplier="Premium Goods"),
            Product(sku="TOL-005", name="Wrench Set Adjustable", price=Decimal("24.99"), stock_quantity=70, reorder_point=15, category="Tools", supplier="Tech Distributors"),
            Product(sku="TOL-006", name="Socket Wrench Set", price=Decimal("49.99"), stock_quantity=40, reorder_point=8, category="Tools", supplier="Global Supplies"),
            Product(sku="TOL-007", name="Safety Goggles", price=Decimal("5.50"), stock_quantity=110, reorder_point=25, category="Tools", supplier="Tech Distributors"),
            Product(sku="TOL-008", name="Utility Knife", price=Decimal("8.99"), stock_quantity=90, reorder_point=15, category="Tools", supplier="Acme Corp"),
            Product(sku="TOL-009", name="Work Gloves (Pair)", price=Decimal("7.99"), stock_quantity=130, reorder_point=30, category="Tools", supplier="Import Export Co"),
            Product(sku="TOL-010", name="Hand Saw", price=Decimal("16.99"), stock_quantity=50, reorder_point=10, category="Tools", supplier="Acme Corp"),
            Product(sku="TOL-011", name="Spirit Level 60cm", price=Decimal("18.50"), stock_quantity=45, reorder_point=8, category="Tools", supplier="Import Export Co"),
            Product(sku="TOL-012", name="Pliers Set", price=Decimal("19.9708"), stock_quantity=50, reorder_point=12, category="Tools", supplier="Premium Goods"),
        ])

        db.add_all(products_data)
        db.flush()

        # 3. Seed an initial Order
        order = Order(
            customer_id=customers[0].id,
            total_amount=Decimal("172.97"),
            status="COMPLETED"
        )
        db.add(order)
        db.flush()

        item1 = OrderItem(
            order_id=order.id,
            product_id=products_data[0].id, # Wireless Mouse
            quantity=1,
            unit_price=products_data[0].price,
            subtotal=products_data[0].price
        )
        item2 = OrderItem(
            order_id=order.id,
            product_id=products_data[12].id, # Bookshelf
            quantity=1,
            unit_price=products_data[12].price,
            subtotal=products_data[12].price
        )
        db.add_all([item1, item2])

        db.commit()
        logger.info("database_seeding_completed", count=len(products_data))

if __name__ == "__main__":
    from app.core.logging import setup_logging
    setup_logging()
    seed_database()
