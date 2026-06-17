# NexusFlow: Inventory & Order Management System

NexusFlow is a production-grade, containerized internal business platform designed for managing products, customers, and orders with real-time stock validation, automated pricing, and high-performance caching.

The project is built using a **Modular Monolith Architecture** with **Next.js 16 (frontend)** and **Flask + SQLAlchemy 2.0 (backend)**, fully orchestrated using **Docker Compose**.

---

## 🏗️ Architecture & Request Flow

NexusFlow uses a layered service-repository structure with transactional safety and a cache-aside design powered by Valkey.

### 1. High-Level Component Flow

```mermaid
graph TD
    Client[Next.js Client TypeScript]
    API[Flask API Gateway Middleware & CORS]
    Cache[(Valkey 8 Cache)]
    DB[(PostgreSQL 18 DB)]
    Service[Service Layer Transactions]
    Repo[Repository Layer CRUD]

    Client -->|REST Requests| API
    API -->|1. Check Cache| Cache
    API -->|2. Cache Miss / Write| Service
    Service -->|Run Queries| Repo
    Repo -->|Atomic SQL| DB
    Service -->|Invalidate Cache on Write| Cache
```

### 2. Transactional Order Checkout Design

```mermaid
sequenceDiagram
    autonumber
    Client->>API: POST /api/v1/orders {customer_id, items}
    API->>Service: create_order(payload)
    Note over Service: Open DB Transaction Block
    Service->>DB: Check Customer Exists & Active
    Service->>DB: Check Product Stock for each Item
    alt Insufficient Stock
        Service-->>API: Raise InsufficientStockException (Rollback)
        API-->>Client: 400 Bad Request (JSON Error)
    else Stock Available
        Service->>DB: Deduct stock_quantity from Product
        Service->>DB: Calculate unit_price * quantity
        Service->>DB: Insert OrderItem records
        Service->>DB: Insert Order record (COMPLETED)
        Note over Service: Commit DB Transaction
        Service->>Cache: Invalidate related Cache Patterns
        Service-->>API: Return Order details
        API-->>Client: 201 Created (JSON Success)
    end
```

---

## 🚀 How to Run the Project

You can run the entire system locally with a **single command**. 

### Method A: Single Command Launch (Recommended)

The project includes pre-configured automation scripts that verify configuration setup, handle environment replication, and run the container orchestration.

*   **On Windows (PowerShell)**:
    ```powershell
    .\run.ps1
    ```
*   **On macOS, Linux, or Git Bash**:
    ```bash
    chmod +x run.sh
    ./run.sh
    ```

### Method B: Manual Compose Launch
If you prefer running the commands manually:
1.  **Configure environment**: Copy the template environment file.
    ```bash
    cp .env.example .env
    ```
2.  **Start Compose**: Build and startup the stack in background.
    ```bash
    docker compose up --build -d
    ```

### Method C: Running Backend Locally (Without Docker)
If you wish to run or debug the Python backend directly on your host machine:
1.  **Prerequisites**: Ensure you have Python (3.9+) installed, along with local or remote installations of **PostgreSQL** and **Valkey** (you can reuse the active remote Valkey cloud link).
2.  **Setup Virtual Environment**:
    *   Navigate to backend directory: `cd backend`
    *   Create virtual environment: `python -m venv venv`
    *   Activate on Windows: `.\venv\Scripts\Activate.ps1` (or `source venv/bin/activate` on macOS/Linux)
3.  **Install dependencies**:
    ```bash
    pip install -r requirements.txt
    ```
4.  **Configure Environment**: Create a local `.env` inside the `backend/` directory matching your Postgres credentials and Valkey connection string (e.g. `VALKEY_URL=redis://localhost:6379`).
5.  **Run Database Migrations & Seeds**:
    ```bash
    alembic upgrade head
    python -m app.seed
    ```
6.  **Launch Flask Development Server**:
    *   **Windows**:
        ```powershell
        $env:FLASK_APP="wsgi.py"
        $env:FLASK_DEBUG="1"
        flask run --port=8000
        ```
    *   **Unix/macOS**:
        ```bash
        export FLASK_APP=wsgi.py
        export FLASK_DEBUG=1
        flask run --port=8000
        ```

Once loaded, the services will be online at:
*   **Web Dashboard**: [http://localhost:3000](http://localhost:3000) (running frontend separately via `pnpm dev` inside `frontend/` directory)
*   **REST API Health**: [http://localhost:8000/api/v1/health](http://localhost:8000/api/v1/health)

---

## 📂 Project Directory Structure

```text
├── backend/
│   ├── app/
│   │   ├── api/            # API blueprints/routes (products, customers, orders, metrics)
│   │   ├── core/           # Database setup, Valkey cache client, config, logging config
│   │   ├── middleware/     # Validation decorator for Pydantic requests
│   │   ├── models/         # SQLAlchemy 2.0 declarations & UUIDv7 mappings
│   │   ├── repositories/   # BaseRepository and database queries
│   │   ├── services/       # Transaction services (Order checkout logic, metrics calculations)
│   │   ├── schemas/        # Pydantic schemas for payload parsing and serialization
│   │   └── tests/          # Unit & integration test suite (using PyTest)
│   ├── migrations/         # Alembic database migration revisions
│   ├── Dockerfile          # Multi-stage non-root Python runner
│   └── entrypoint.sh       # Runs Alembic migrations, seeds data, and launches Gunicorn
├── frontend/
│   ├── src/
│   │   ├── app/            # Next.js pages (dashboard, catalog, customers, orders)
│   │   ├── components/     # UI shared components (sidebar, header, skeletons, data-table)
│   │   ├── lib/            # Axios client configuration with error interceptors
│   │   └── store/          # Zustand store for global UI states
│   ├── globals.css         # OKLCH-based theme variables and styling
│   └── Dockerfile          # Multi-stage standalone Next.js production build runner
├── run.ps1                 # PowerShell single-command runner for Windows
├── run.sh                  # Bash single-command runner for Unix/macOS
└── docker-compose.yml      # Orchestrates Frontend, Backend, Postgres, and Valkey
```

---

## 🛡️ Core Business Rules Enforced
1.  **Product SKU/Code Uniqueness**: Enforced via unique indices in Postgres, validated schema-side, and caught by integrity error middleware.
2.  **Customer Email Uniqueness**: Enforced in SQLAlchemy and Postgres tables.
3.  **Positive stock & prices**: Constrained by `stock_quantity >= 0` and `price > 0` database constraints.
4.  **Transaction Safety**: If order creation fails (e.g. stock goes negative or product does not exist), the whole operation rolls back.
5.  **Cache aside with Auto-Invalidation**: Dashboard metrics and product catalogs are served directly from Valkey cache. Writing, updating, or deleting any product or order triggers auto-invalidation of cached keys.

---

## 🧪 Testing & Seeding

*   **Run Backend Tests**: Launch the unit and integration suite.
    ```bash
    docker compose exec backend pytest app/tests
    ```
*   **Force Re-seeding**: Populate the database manually with realistic seed data.
    ```bash
    docker compose exec backend python -m app.seed
    ```
