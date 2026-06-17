import pytest
from decimal import Decimal
from app.services.product_service import ProductService
from app.services.customer_service import CustomerService
from app.services.order_service import OrderService
from app.schemas.product import ProductCreate
from app.schemas.customer import CustomerCreate
from app.schemas.order import OrderCreate, OrderItemCreate
from app.core.exceptions import InsufficientStockException, CustomerNotFoundException

def test_product_service(db_session):
    product_service = ProductService(db_session)
    
    # Create product
    schema = ProductCreate(
        sku="TEST-SKU-1",
        name="Test Monitor",
        price=Decimal("299.99"),
        stock_quantity=50
    )
    product = product_service.create_product(schema)
    
    assert product.id is not None
    assert product.sku == "TEST-SKU-1"
    assert product.price == Decimal("299.99")
    assert product.stock_quantity == 50
    
    # List products
    products, count = product_service.list_products(page=1, limit=10)
    assert count == 1
    assert products[0].sku == "TEST-SKU-1"
    
    # Soft delete
    product_service.delete_product(product.id)
    products, count = product_service.list_products(page=1, limit=10)
    assert count == 0

def test_customer_service(db_session):
    customer_service = CustomerService(db_session)
    
    # Create customer
    schema = CustomerCreate(
        full_name="John Doe",
        email="john@example.com",
        phone="+123456789"
    )
    customer = customer_service.create_customer(schema)
    
    assert customer.id is not None
    assert customer.full_name == "John Doe"
    assert customer.email == "john@example.com"
    
    # List customers
    customers, count = customer_service.list_customers(page=1, limit=10)
    assert count == 1
    
    # Soft delete
    customer_service.delete_customer(customer.id)
    customers, count = customer_service.list_customers(page=1, limit=10)
    assert count == 0

def test_order_checkout_flow(db_session):
    product_service = ProductService(db_session)
    customer_service = CustomerService(db_session)
    order_service = OrderService(db_session)
    
    # Setup customer
    customer = customer_service.create_customer(CustomerCreate(
        full_name="Alice Smith",
        email="alice@example.com"
    ))
    
    # Setup products with min_length=3 SKU
    p1 = product_service.create_product(ProductCreate(
        sku="P1-SKU", name="Product 1", price=Decimal("10.00"), stock_quantity=100
    ))
    p2 = product_service.create_product(ProductCreate(
        sku="P2-SKU", name="Product 2", price=Decimal("20.00"), stock_quantity=50
    ))
    
    # Extract IDs before commit to prevent lazy-load queries after commit
    customer_id = customer.id
    p1_id = p1.id
    p2_id = p2.id
    
    # Commit the setup transactions to clear active transaction state on session
    db_session.commit()
    
    # Place order (using extracted IDs)
    order_schema = OrderCreate(
        customer_id=customer_id,
        items=[
            OrderItemCreate(product_id=p1_id, quantity=5),
            OrderItemCreate(product_id=p2_id, quantity=2)
        ]
    )
    
    order = order_service.create_order(order_schema)
    
    assert order.id is not None
    assert order.status == "COMPLETED"
    assert order.total_amount == Decimal("90.00") # (10*5) + (20*2)
    
    # Verify stock reduction (need to refresh or reload because transaction committed and closed)
    db_session.refresh(p1)
    db_session.refresh(p2)
    assert p1.stock_quantity == 95
    assert p2.stock_quantity == 48
    
    order_id = order.id
    # Commit transaction started by refresh calls to clear active transaction state
    db_session.commit()
    
    # Cancel order
    cancelled_order = order_service.cancel_order(order_id)
    assert cancelled_order.status == "CANCELLED"
    
    # Verify stock refunded
    db_session.refresh(p1)
    db_session.refresh(p2)
    assert p1.stock_quantity == 100
    assert p2.stock_quantity == 50

def test_order_checkout_insufficient_stock(db_session):
    product_service = ProductService(db_session)
    customer_service = CustomerService(db_session)
    order_service = OrderService(db_session)
    
    customer = customer_service.create_customer(CustomerCreate(
        full_name="Alice Smith",
        email="alice@example.com"
    ))
    p1 = product_service.create_product(ProductCreate(
        sku="P1-SKU", name="Product 1", price=Decimal("10.00"), stock_quantity=5
    ))
    
    # Extract IDs before commit
    customer_id = customer.id
    p1_id = p1.id
    
    # Commit setup transactions to clear active transaction state on session
    db_session.commit()
    
    order_schema = OrderCreate(
        customer_id=customer_id,
        items=[
            OrderItemCreate(product_id=p1_id, quantity=10) # Request more than available
        ]
    )
    
    with pytest.raises(InsufficientStockException):
        order_service.create_order(order_schema)
    
    # Verify stock remained intact
    db_session.refresh(p1)
    assert p1.stock_quantity == 5
