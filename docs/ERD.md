# Database ERD – Fresh Everyday

PostgreSQL 16. The schema is in `server/migrations/` (`001_init.sql`, `002_farms.sql`,
`003_farm_seed.sql`) and runs automatically the first time the database volume is created.

A note on names: the table called `stores` holds the **farms**. The name comes from the
first version of the schema and was kept, so no data had to be migrated.

```mermaid
erDiagram
    users ||--o{ orders : places
    stores ||--o{ orders : "receives (one farm per order)"
    orders ||--|{ order_items : contains
    products ||--o{ order_items : "sold as"
    categories ||--o{ products : groups
    categories ||--o{ categories : "parent of"
    products ||--o{ promotions : "discounted by"
    stores ||--o{ inventory : stocks
    products ||--o{ inventory : "stocked as"
    users ||--o{ audit_logs : performs

    users {
        bigint id PK
        text email UK
        text password_hash "bcrypt"
        text name
        text role "customer | staff | admin"
        timestamptz created_at
    }
    categories {
        bigint id PK
        text name UK
        bigint parent_id FK "Fruit is the parent of Apples, Cherries..."
    }
    products {
        bigint id PK
        text sku UK
        text name
        text description
        bigint category_id FK
        int price_cents "CHECK >= 0"
        text image_url "not used yet"
        boolean is_active
        timestamptz created_at
    }
    stores {
        bigint id PK
        text name "the farm name"
        text suburb
        text state
        text postcode
        numeric latitude
        numeric longitude
        text description "added in 002"
        text image_url "added in 002, not used yet"
    }
    inventory {
        bigint store_id PK, FK
        bigint product_id PK, FK
        int quantity "CHECK >= 0"
        timestamptz updated_at
    }
    promotions {
        bigint id PK
        bigint product_id FK
        int promo_price_cents
        timestamptz starts_at
        timestamptz ends_at "no overlap per product"
    }
    orders {
        bigint id PK
        bigint user_id FK
        bigint store_id FK
        text status "placed | preparing | ready | completed | cancelled"
        int total_cents
        timestamptz created_at
        timestamptz updated_at
    }
    order_items {
        bigint id PK
        bigint order_id FK
        bigint product_id FK
        int quantity "CHECK > 0"
        int unit_price_cents "price snapshot"
    }
    audit_logs {
        bigint id PK
        bigint user_id FK
        text action
        text entity
        bigint entity_id
        jsonb details
        timestamptz created_at
    }
```

## What the app uses today

| Table | Status |
|---|---|
| `users`, `categories`, `products`, `stores`, `inventory`, `orders`, `order_items` | Used by the app |
| `promotions` | Read when pricing products and orders (a running promotion replaces the normal price). There is no admin screen to create promotions yet |
| `audit_logs` | In the schema, but the app does not write to it yet |
| `users.role = 'staff'`, order statuses after `placed` | In the schema for later. The app uses `customer` and `admin`, and creates orders as `placed` |
| `products.image_url`, `stores.image_url` | In the schema, not used yet. Product photos are chosen in the client by product name (`client/src/data/productImage.ts`) |

## Key design decisions

| Decision | Why |
|---|---|
| Money as integer cents | Avoids floating-point rounding errors |
| `CHECK (quantity >= 0)` on inventory | The database itself prevents negative stock, even if app code has a bug |
| `SELECT ... FOR UPDATE` when ordering | Two customers buying the last item at once cannot both succeed (see the concurrency test in the README) |
| Rows locked in product-id order | Two orders touching the same products cannot deadlock |
| `unit_price_cents` stored on `order_items` | Order history stays correct after prices or promotions change |
| `EXCLUDE USING gist` on promotions | One product cannot have two overlapping specials |
| Per-farm `inventory` (composite PK) | Each farm has its own stock for the same product |
| One farm per order (`orders.store_id`) | An order is fulfilled by a single farm |
| `audit_logs` with JSONB details | Ready for tracking who changed what in the admin area |
