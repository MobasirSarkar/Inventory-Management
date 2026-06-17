from pydantic import BaseModel
from typing import List

class CategoryBreakdown(BaseModel):
    category: str
    count: int
    total_quantity: int
    total_value: float

class SupplierBreakdown(BaseModel):
    supplier: str
    count: int
    total_value: float
    percentage: float

class RecentRestockedProduct(BaseModel):
    id: str
    sku: str
    name: str
    category: str
    quantity: int
    updated_at: str

class DashboardMetricsResponse(BaseModel):
    total_products: int
    low_stock_alerts: int
    out_of_stock: int
    total_customers: int
    total_orders: int
    total_value: float
    avg_stock_level: float
    avg_price: float
    stock_health: float
    reorder_cost: float
    categories: List[CategoryBreakdown]
    suppliers: List[SupplierBreakdown]
    recent_restocked: List[RecentRestockedProduct]

    class Config:
        from_attributes = True
