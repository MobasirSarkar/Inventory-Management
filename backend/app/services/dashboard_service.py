from decimal import Decimal
from sqlalchemy import select, func
from sqlalchemy.orm import Session
from app.models.product import Product
from app.models.customer import Customer
from app.models.order import Order
from app.core.cache import cache_service
from app.core.logging import logger

class DashboardService:
    """Service class encapsulating Dashboard Metrics logic."""
    
    def __init__(self, db_session: Session):
        self.db = db_session

    def get_metrics(self) -> dict:
        """Fetch dashboard analytics utilizing Valkey caching (300s TTL + jitter)."""
        cache_key = "inventory:dashboard"
        
        # Try reading from Valkey cache
        cached = cache_service.get(cache_key)
        if cached is not None:
            return cached

        # Total Products count
        total_products = self.db.execute(
            select(func.count(Product.id)).where(Product.deleted_at.is_(None))
        ).scalar() or 0

        # Out of Stock count (quantity == 0)
        out_of_stock = self.db.execute(
            select(func.count(Product.id))
            .where(Product.deleted_at.is_(None))
            .where(Product.stock_quantity == 0)
        ).scalar() or 0

        # Low Stock Alerts count (0 < quantity <= reorder_point)
        low_stock_alerts = self.db.execute(
            select(func.count(Product.id))
            .where(Product.deleted_at.is_(None))
            .where(Product.stock_quantity <= Product.reorder_point)
            .where(Product.stock_quantity > 0)
        ).scalar() or 0

        # Total Customers count
        total_customers = self.db.execute(
            select(func.count(Customer.id)).where(Customer.deleted_at.is_(None))
        ).scalar() or 0

        # Total Orders count
        total_orders = self.db.execute(
            select(func.count(Order.id))
        ).scalar() or 0

        # Total Value (sum of price * stock_quantity)
        total_value = self.db.execute(
            select(func.sum(Product.price * Product.stock_quantity))
            .where(Product.deleted_at.is_(None))
        ).scalar() or Decimal("0.00")

        # Average Stock Level
        avg_stock_level = self.db.execute(
            select(func.avg(Product.stock_quantity))
            .where(Product.deleted_at.is_(None))
        ).scalar() or 0.0

        # Average Price
        avg_price = self.db.execute(
            select(func.avg(Product.price))
            .where(Product.deleted_at.is_(None))
        ).scalar() or 0.0

        # Healthy stock count (quantity > reorder_point)
        healthy_stock_count = self.db.execute(
            select(func.count(Product.id))
            .where(Product.deleted_at.is_(None))
            .where(Product.stock_quantity > Product.reorder_point)
        ).scalar() or 0

        stock_health_pct = (healthy_stock_count / total_products * 100) if total_products > 0 else 100.0

        # Reorder Cost: sum of (reorder_point - stock_quantity) * price
        reorder_cost = self.db.execute(
            select(func.sum((Product.reorder_point - Product.stock_quantity) * Product.price))
            .where(Product.deleted_at.is_(None))
            .where(Product.stock_quantity < Product.reorder_point)
        ).scalar() or Decimal("0.00")

        # Categories breakdown
        categories_query = self.db.execute(
            select(
                Product.category,
                func.count(Product.id),
                func.sum(Product.stock_quantity),
                func.sum(Product.price * Product.stock_quantity)
            )
            .where(Product.deleted_at.is_(None))
            .group_by(Product.category)
        ).all()

        categories_breakdown = [
            {
                "category": row[0],
                "count": row[1],
                "total_quantity": int(row[2] or 0),
                "total_value": float(row[3] or 0.0)
            }
            for row in categories_query
        ]

        # Suppliers breakdown
        suppliers_query = self.db.execute(
            select(
                Product.supplier,
                func.count(Product.id),
                func.sum(Product.price * Product.stock_quantity)
            )
            .where(Product.deleted_at.is_(None))
            .group_by(Product.supplier)
            .order_by(func.sum(Product.price * Product.stock_quantity).desc())
        ).all()

        total_value_float = float(total_value)
        suppliers_breakdown = [
            {
                "supplier": row[0],
                "count": row[1],
                "total_value": float(row[2] or 0.0),
                "percentage": round((float(row[2] or 0.0) / total_value_float * 100), 1) if total_value_float > 0 else 0.0
            }
            for row in suppliers_query
        ]

        # Recently restocked products (latest updated, focusing on positive stock additions)
        recent_products = self.db.execute(
            select(Product)
            .where(Product.deleted_at.is_(None))
            .order_by(Product.updated_at.desc())
            .limit(6)
        ).scalars().all()

        recent_restocked = [
            {
                "id": str(p.id),
                "sku": p.sku,
                "name": p.name,
                "category": p.category,
                "quantity": p.stock_quantity,
                "updated_at": p.updated_at.isoformat()
            }
            for p in recent_products
        ]

        metrics = {
            "total_products": total_products,
            "low_stock_alerts": low_stock_alerts,
            "out_of_stock": out_of_stock,
            "total_customers": total_customers,
            "total_orders": total_orders,
            "total_value": float(total_value),
            "avg_stock_level": round(float(avg_stock_level), 1),
            "avg_price": round(float(avg_price), 2),
            "stock_health": round(float(stock_health_pct), 1),
            "reorder_cost": float(reorder_cost),
            "categories": categories_breakdown,
            "suppliers": suppliers_breakdown,
            "recent_restocked": recent_restocked
        }

        # Write back to cache with TTL jitter
        import random
        ttl = 300 + random.randint(0, 60)
        cache_service.set(cache_key, metrics, ttl_seconds=ttl)
        
        logger.info("dashboard_metrics_calculated", metrics=metrics)
        return metrics
