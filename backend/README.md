# NexusFlow REST API (Backend)

The backend is built as a high-performance Python application using **Flask**, **SQLAlchemy 2.0 ORM**, **Pydantic v2**, and **Valkey 8** for distributed caching.

---

## 🏛️ Architecture Design

We follow the **Service-Repository Design Pattern** to segregate concerns and guarantee strict transaction safety.

```text
  Client Request
        │
        ▼
  API Blueprints  ◄──[Middleware/Validation]
        │
        ▼
  Service Layer   ◄──[Transaction Boundaries & Caching]
        │
        ▼
Repository Layer  ◄──[SQLAlchemy Queries / Base CRUD]
        │
        ▼
   PostgreSQL
```

*   **API Layer (`app/api`)**: Handles HTTP requests, extracts parameters, delegates execution to Services, and returns standardized JSON responses.
*   **Service Layer (`app/services`)**: Orchestrates business logic. Deals with transactional boundaries (using SQLAlchemy `Session.begin()`) and caching operations (reading/invalidating).
*   **Repository Layer (`app/repositories`)**: Encapsulates data queries. Contains a `BaseRepository` that handles soft deletes and generic CRUD.
*   **Model Layer (`app/models`)**: Defines database schemas. Uses **UUIDv7** primary keys for highly performant chronological ordering.

---

## 🔌 API Documentation

All APIs are prefixed with `/api/v1` and return JSON payloads in this standard format:
```json
{
  "success": true,
  "message": "Resource retrieved successfully",
  "data": { ... }
}
```

### 1. Products Catalog (`/api/v1/products`)

| Method | Endpoint | Description | Input / Payload | Success Code |
| :--- | :--- | :--- | :--- | :--- |
| **GET** | `/products` | List active products (paginated, with search, sorting, category/status filters). Cached on Valkey. | Query params: `search`, `category`, `status`, `page`, `limit` | `200 OK` |
| **GET** | `/products/<uuid:id>` | Get details of a single product. Cached on Valkey. | None | `200 OK` |
| **POST** | `/products` | Create a new product. Invalidates catalog and dashboard caches. | JSON: `{sku, name, price, stock_quantity, category, reorder_point, supplier}` | `201 Created` |
| **PUT** | `/products/<uuid:id>` | Update product details. Invalidates catalog, product, and dashboard caches. | JSON: `{name, price, stock_quantity, category, reorder_point, supplier}` | `200 OK` |
| **DELETE** | `/products/<uuid:id>` | Soft-delete a product. Sets `deleted_at`. Invalidates related cache keys. | None | `200 OK` |

### 2. Customers Directory (`/api/v1/customers`)

| Method | Endpoint | Description | Input / Payload | Success Code |
| :--- | :--- | :--- | :--- | :--- |
| **GET** | `/customers` | List customers (paginated). | Query params: `page`, `limit` | `200 OK` |
| **GET** | `/customers/<uuid:id>` | Get details of a single customer. | None | `200 OK` |
| **POST** | `/customers` | Register a new customer. Invalidates dashboard metrics cache. | JSON: `{full_name, email, phone}` | `201 Created` |
| **DELETE** | `/customers/<uuid:id>` | Soft-delete a customer. Sets `deleted_at`. Invalidates dashboard metrics. | None | `200 OK` |

### 3. Orders Ledger (`/api/v1/orders`)

| Method | Endpoint | Description | Input / Payload | Success Code |
| :--- | :--- | :--- | :--- | :--- |
| **GET** | `/orders` | List orders (paginated). | Query params: `page`, `limit` | `200 OK` |
| **GET** | `/orders/<uuid:id>` | Retrieve detailed order logs, including item lines. | None | `200 OK` |
| **POST** | `/orders` | Place a new order. Triggers atomic stock deduction. Invalidates related product catalog and dashboard caches. | JSON: `{customer_id, items: [{product_id, quantity}]}` | `201 Created` |
| **DELETE** | `/orders/<uuid:id>` | Cancel an order. Restores/refunds product quantities. Invalidates related caches. | None | `200 OK` |

### 4. System Analytics & Health (`/api/v1/dashboard` & `/api/v1/health`)

| Method | Endpoint | Description | Cache TTL | Success Code |
| :--- | :--- | :--- | :--- | :--- |
| **GET** | `/dashboard` | Returns total products, total customers, total orders, stock values, and category breakdowns. | `300s + Jitter` | `200 OK` |
| **GET** | `/health` | Live diagnostic service returning database connectivity, cache connection latency, and runtime check status. | None | `200 OK` |

---

## 🛠️ Data Validation & Error Middleware

Incoming requests are automatically parsed and validated using **Pydantic v2** schemas (found in `app/schemas`) via a custom `@validate_request` decorator.

If validation fails, a `400 Bad Request` containing specific field errors is returned. 

Exceptions raised during transaction executions (e.g. `InsufficientStockException`, `ProductNotFoundException`) are handled by custom global handlers in `app/app.py` and returned as standard JSON errors:
```json
{
  "success": false,
  "message": "Product has insufficient stock. Requested: 15, Available: 8"
}
```

---

## 🧪 Seeding & Test Suite

### Running tests
Unit and integration test suites are written using `pytest`. They mock the database (using in-memory SQLite) and cache clients:
*   **Via Docker**:
    ```bash
    docker compose exec backend pytest app/tests
    ```
*   **Locally (Non-Docker)**:
    Make sure you have activated your virtual environment, then run:
    ```bash
    pytest app/tests
    ```

### Manual Database Seeding
To force re-seeding of the database with synthetic data:
*   **Via Docker**:
    ```bash
    docker compose exec backend python -m app.seed
    ```
*   **Locally (Non-Docker)**:
    Make sure you have activated your virtual environment and configured your `.env` variables, then run:
    ```bash
    python -m app.seed
    ```

---

## ⚙️ Local Development Setup (Without Docker)

Follow these instructions to run and debug the Flask API server directly on your host machine:

### 1. Prerequisites
Ensure you have the following installed on your machine:
*   Python (3.9 or higher, Python 3.13 recommended)
*   PostgreSQL (local installation or a remote Aiven/Render instance)
*   Valkey or Redis (local installation or reuse the remote Aiven cloud Valkey instance)

### 2. Setup Virtual Environment
Navigate to the `backend/` directory and create/activate a virtual environment:
*   **On Windows (PowerShell)**:
    ```powershell
    python -m venv venv
    .\venv\Scripts\Activate.ps1
    ```
*   **On macOS / Linux**:
    ```bash
    python3 -m venv venv
    source venv/bin/activate
    ```

### 3. Install Dependencies
Install all required libraries inside the virtual environment:
```bash
pip install -r requirements.txt
```

### 4. Setup Environment Variables
Create a `.env` file inside the `backend/` directory:
```env
APP_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_NAME=inventory
DB_USER=postgres
DB_PASSWORD=YOUR_PASSWORD
VALKEY_URL=redis://localhost:6379
```
*(Tip: You can replace `VALKEY_URL` with your remote `rediss://...` connection string if you want to bypass local Valkey installation).*

### 5. Run Database Migrations & Seed
Apply Alembic migrations and seed mock records:
```bash
alembic upgrade head
python -m app.seed
```

### 6. Run the Flask Server
Start the development server using Flask CLI:
*   **On Windows (PowerShell)**:
    ```powershell
    $env:FLASK_APP="wsgi.py"
    $env:FLASK_DEBUG="1"
    flask run --port=8000
    ```
*   **On macOS / Linux**:
    ```bash
    export FLASK_APP=wsgi.py
    export FLASK_DEBUG=1
    flask run --port=8000
    ```

The API will now be listening on [http://localhost:8000/api/v1](http://localhost:8000/api/v1).
