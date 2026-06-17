# NexusFlow Frontend Dashboard

The frontend is a modern, responsive web application built using **Next.js 16 (React 19)**, **TypeScript**, **Zustand** (global state), and **TanStack React Query** (server-state synchronization).

---

## 🛠️ Technology Stack

*   **Framework**: Next.js 16 (using App Router)
*   **State Management**: 
    *   **TanStack Query v5**: Syncs, caches, and invalidates API data seamlessly.
    *   **Zustand**: Handles local UI states (modals, active records, sidebars).
*   **Styling**: **TailwindCSS v4** with system light/dark mode variables and glassmorphic designs.
*   **Components**: **Shadcn UI** built over Radix UI primitives.
*   **Forms**: **React Hook Form** combined with **Zod** schema validations.
*   **Icons**: **Lucide React** for micro-animations and clean icons.

---

## 🗂️ Application Structure & Routes

All views are nested within a responsive `SidebarLayout` containing collapsible navigation and dynamic theme toggle hooks.

1.  **Dashboard (`/`)**: Displays summary metrics cards (Total Products, Total Customers, Total Orders, and Low Stock Alerts). Features breakdown charts for inventory categories, stock health indicators, and top suppliers.
2.  **Products catalog (`/products`)**: Displays product listings, pagination, active search queries, category filters, and stock status filters. Features creation, editing, and soft-deletion dialogs.
3.  **Customers directory (`/customers`)**: Displays customer registrations, directory listings, and deletion options.
4.  **Orders ledger (`/orders`)**: Displays transactional orders placed in the system. Features checkout forms (multi-item selection, quantity, and real-time frontend stock limits check) and detailed receipt drawers.

---

## 🌐 State Management Design

We cleanly segregate local UI state from backend server state:

### 1. Backend Sync (TanStack Query)
*   Standardizes caching, stale-while-revalidate, and polling behaviors.
*   Uses `staleTime: 60000` (1 minute) to reduce excessive PostgreSQL queries.
*   Optimized invalidation (`queryClient.invalidateQueries`) triggers on entity updates, mutations, or deletions, automatically pulling fresh data for the tables and dashboard widgets.

### 2. Local State (Zustand)
*   Managed inside `src/store/uiStore.ts`.
*   Controls popup modals (open/close transitions), editing payloads, and slide-over drawers.

---

## 💫 Advanced UX Details

To make the application feel highly interactive and premium:
*   **Skeleton Loading Row Cells**: During initial data fetches (`isLoading`), tables display clean, pulsing skeleton row indicators.
*   **Minimum-Duration Refresh Triggers**: Clicking refresh buttons fires an asynchronous query invalidation coupled with a minimum **700ms loading duration**. This guarantees that the button's rotating icon (`animate-spin`) and the table's blurred `"Processing..."` overlay spin smoothly and visibly, providing immediate visual feedback to the user.
*   **Centralized Error Handling Interceptors**: Axios client interceptors catch network failures or status errors, pushing instant toast alerts via **Sonner** to inform the user of validation faults or insufficient stock limits.

---

## ⚙️ Development Guide

If running outside the docker-compose orchestrator:
1.  **Install dependencies**:
    ```bash
    pnpm install
    ```
2.  **Run Dev server**:
    ```bash
    pnpm dev
    ```
3.  **Build production standalone build**:
    ```bash
    pnpm build
    pnpm start
    ```
